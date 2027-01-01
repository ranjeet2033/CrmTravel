<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\ClientGroup;
use App\Models\ClientGroupContact;
use App\Models\Company;
use App\Models\Customer;
use App\Models\Lead;
use App\Models\LeadActivity;
use App\Models\LeadSource;
use App\Models\MarketingCampaign;
use App\Models\MarketingCampaignRecipient;
use App\Models\MarketingLandingPage;
use App\Models\MarketingTemplate;
use App\Models\Package;
use App\Services\AuditService;
use App\Services\AuthService;
use App\Services\CommunicationService;
use App\Services\NumberingService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Support\Str;
use Symfony\Component\HttpKernel\Exception\HttpException;

class MarketingController extends Controller
{
    public function __construct(
        private readonly CommunicationService $commService,
        private readonly AuditService $auditService,
        private readonly AuthService $authService,
        private readonly NumberingService $numberingService
    ) {}

    public function dashboard(): JsonResponse
    {
        $company = Company::active();
        $now = now();
        $prev = now()->subMonthNoOverflow();

        $monthCampaigns = MarketingCampaign::where('company_id', $company->id)
            ->whereMonth('created_at', $now->month)
            ->whereYear('created_at', $now->year)
            ->count();
        $prevCampaigns = MarketingCampaign::where('company_id', $company->id)
            ->whereMonth('created_at', $prev->month)
            ->whereYear('created_at', $prev->year)
            ->count();

        $monthLeads = Lead::where('company_id', $company->id)
            ->whereMonth('created_at', $now->month)
            ->whereYear('created_at', $now->year)
            ->count();
        $prevLeads = Lead::where('company_id', $company->id)
            ->whereMonth('created_at', $prev->month)
            ->whereYear('created_at', $prev->year)
            ->count();

        $monthSent = (int) MarketingCampaign::where('company_id', $company->id)
            ->where('status', 'sent')
            ->whereMonth('sent_at', $now->month)
            ->whereYear('sent_at', $now->year)
            ->sum('sent_count');
        $prevSent = (int) MarketingCampaign::where('company_id', $company->id)
            ->where('status', 'sent')
            ->whereMonth('sent_at', $prev->month)
            ->whereYear('sent_at', $prev->year)
            ->sum('sent_count');

        $monthResponses = (int) MarketingLandingPage::where('company_id', $company->id)->sum('leads_count')
            + (int) MarketingCampaign::where('company_id', $company->id)
                ->whereMonth('created_at', $now->month)
                ->whereYear('created_at', $now->year)
                ->sum('views_count');
        $prevResponses = (int) MarketingCampaign::where('company_id', $company->id)
            ->whereMonth('created_at', $prev->month)
            ->whereYear('created_at', $prev->year)
            ->sum('views_count');

        $recentCampaigns = MarketingCampaign::where('company_id', $company->id)
            ->with([
                'template:id,name,channel',
                'clientGroup:id,name',
                'creator:id,name',
            ])
            ->orderByDesc('created_at')
            ->limit(10)
            ->get();

        $birthdayCount = Customer::where('company_id', $company->id)
            ->whereNotNull('dob')
            ->whereMonth('dob', $now->month)
            ->count();

        $anniversaryCount = Customer::where('company_id', $company->id)
            ->whereNotNull('marriage_anniversary')
            ->whereMonth('marriage_anniversary', $now->month)
            ->count();

        return response()->json([
            'data' => [
                'kpis' => [
                    'month_label' => $now->format('M'),
                    'month_campaigns' => $monthCampaigns,
                    'campaigns_growth_pct' => $this->growthPct($monthCampaigns, $prevCampaigns),
                    'month_leads' => $monthLeads,
                    'leads_growth_pct' => $this->growthPct($monthLeads, $prevLeads),
                    'month_messages_sent' => $monthSent,
                    'messages_growth_pct' => $this->growthPct($monthSent, $prevSent),
                    'month_responses' => $monthResponses,
                    'responses_growth_pct' => $this->growthPct($monthResponses, $prevResponses),
                    'birthday_customers_count' => $birthdayCount,
                    'anniversary_customers_count' => $anniversaryCount,
                ],
                'recent_campaigns' => $recentCampaigns,
            ],
        ]);
    }

    // ==================== CLIENT GROUPS ====================

    public function clientGroups(Request $request): JsonResponse
    {
        $company = Company::active();
        $query = ClientGroup::where('company_id', $company->id)
            ->withCount('contacts')
            ->with('creator:id,name')
            ->orderByDesc('created_at');

        if ($request->filled('keyword')) {
            $kw = '%' . trim((string) $request->input('keyword')) . '%';
            $query->where(function ($q) use ($kw) {
                $q->where('name', 'like', $kw)->orWhere('description', 'like', $kw);
            });
        }

        return response()->json(['data' => $query->get()]);
    }

    public function storeClientGroup(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:160'],
            'description' => ['nullable', 'string', 'max:1000'],
            'status' => ['sometimes', 'in:active,inactive'],
        ]);

        $group = ClientGroup::create([
            'company_id' => Company::active()->id,
            'name' => $data['name'],
            'description' => $data['description'] ?? null,
            'status' => $data['status'] ?? 'active',
            'created_by' => $request->user()?->id,
        ]);

        $this->auditService->log('marketing.client_group_created', 'client_group', $group->id, null, [
            'name' => $group->name,
        ], $request->user());

        return response()->json(['data' => $group->loadCount('contacts')], 201);
    }

    public function updateClientGroup(Request $request, ClientGroup $group): JsonResponse
    {
        $this->ensureSameTenant($group, $request->user());
        $data = $request->validate([
            'name' => ['sometimes', 'string', 'max:160'],
            'description' => ['nullable', 'string', 'max:1000'],
            'status' => ['sometimes', 'in:active,inactive'],
        ]);

        $group->update($data);
        return response()->json(['data' => $group->loadCount('contacts')]);
    }

    public function destroyClientGroup(Request $request, ClientGroup $group): JsonResponse
    {
        $this->ensureSameTenant($group, $request->user());
        $group->delete();
        return response()->json(['data' => ['deleted' => true]]);
    }

    public function groupContacts(Request $request, ClientGroup $group): JsonResponse
    {
        $this->ensureSameTenant($group, $request->user());
        $query = $group->contacts()->orderByDesc('created_at');

        if ($request->filled('filter') && $request->input('filter') === 'birthday') {
            $query->whereNotNull('dob')->whereMonth('dob', now()->month);
        } elseif ($request->filled('filter') && $request->input('filter') === 'anniversary') {
            $query->whereNotNull('marriage_anniversary')->whereMonth('marriage_anniversary', now()->month);
        }

        return response()->json(['data' => $query->get()]);
    }

    public function addGroupContact(Request $request, ClientGroup $group): JsonResponse
    {
        $this->ensureSameTenant($group, $request->user());
        $data = $request->validate([
            'name' => ['required', 'string', 'max:180'],
            'email' => ['nullable', 'email', 'max:191'],
            'mobile' => ['nullable', 'string', 'max:25'],
            'dob' => ['nullable', 'date'],
            'marriage_anniversary' => ['nullable', 'date'],
            'customer_id' => ['nullable', 'uuid', Rule::exists('customers', 'id')->where('company_id', $this->tenantCompanyId($request->user()))],
        ]);

        $contact = ClientGroupContact::create([
            'company_id' => $group->company_id,
            'client_group_id' => $group->id,
            'customer_id' => $data['customer_id'] ?? null,
            'name' => $data['name'],
            'email' => !empty($data['email']) ? $this->authService->normalizeEmail($data['email']) : null,
            'mobile' => !empty($data['mobile']) ? $this->authService->normalizeMobile($data['mobile']) : null,
            'dob' => $data['dob'] ?? null,
            'marriage_anniversary' => $data['marriage_anniversary'] ?? null,
        ]);

        return response()->json(['data' => $contact], 201);
    }

    public function syncCustomersToGroup(Request $request, ClientGroup $group): JsonResponse
    {
        $this->ensureSameTenant($group, $request->user());
        $data = $request->validate([
            'customer_ids' => ['sometimes', 'array'],
            'customer_ids.*' => ['uuid'],
        ]);

        $query = Customer::where('company_id', $group->company_id)->where('status', 'active');
        if (!empty($data['customer_ids'])) {
            $query->whereIn('id', $data['customer_ids']);
        }

        $customers = $query->get();
        $added = 0;

        foreach ($customers as $c) {
            $exists = ClientGroupContact::where('client_group_id', $group->id)
                ->where(function ($q) use ($c) {
                    $q->where('customer_id', $c->id);
                    if ($c->email) {
                        $q->orWhere('email', $c->email);
                    }
                    if ($c->mobile) {
                        $q->orWhere('mobile', $c->mobile);
                    }
                })
                ->exists();

            if ($exists) {
                continue;
            }

            ClientGroupContact::create([
                'company_id' => $group->company_id,
                'client_group_id' => $group->id,
                'customer_id' => $c->id,
                'name' => $c->name,
                'email' => $c->email,
                'mobile' => $c->mobile,
                'dob' => $c->dob,
                'marriage_anniversary' => $c->marriage_anniversary,
            ]);
            $added++;
        }

        return response()->json(['data' => ['added' => $added, 'total_contacts' => $group->contacts()->count()]]);
    }

    public function removeGroupContact(Request $request, ClientGroup $group, ClientGroupContact $contact): JsonResponse
    {
        $this->ensureSameTenant($group, $request->user());
        if ($contact->client_group_id !== $group->id) {
            throw new HttpException(404, 'Contact not found in this group.');
        }
        $contact->delete();
        return response()->json(['data' => ['deleted' => true]]);
    }

    // ==================== TEMPLATES (EMAIL & WHATSAPP) ====================

    public function templates(Request $request): JsonResponse
    {
        $company = Company::active();
        $query = MarketingTemplate::where('company_id', $company->id)
            ->with('creator:id,name')
            ->orderByDesc('created_at');

        if ($request->filled('channel')) {
            $query->where('channel', $request->input('channel'));
        }
        if ($request->filled('keyword')) {
            $kw = '%' . trim((string) $request->input('keyword')) . '%';
            $query->where(function ($q) use ($kw) {
                $q->where('name', 'like', $kw)->orWhere('subject', 'like', $kw);
            });
        }

        return response()->json(['data' => $query->get()]);
    }

    public function storeTemplate(Request $request): JsonResponse
    {
        $data = $request->validate([
            'channel' => ['required', 'in:email,whatsapp'],
            'name' => ['required', 'string', 'max:180'],
            'subject' => ['nullable', 'string', 'max:240'],
            'body' => ['nullable', 'string', 'max:50000'],
            'whatsapp_formats' => ['nullable', 'array'],
            'whatsapp_formats.*' => ['nullable', 'string', 'max:2000'],
            'status' => ['sometimes', 'in:active,inactive'],
        ]);

        $tpl = MarketingTemplate::create([
            'company_id' => Company::active()->id,
            'channel' => $data['channel'],
            'name' => $data['name'],
            'subject' => $data['subject'] ?? null,
            'body' => $data['body'] ?? ($data['whatsapp_formats'][0] ?? ''),
            'whatsapp_formats' => $data['whatsapp_formats'] ?? null,
            'status' => $data['status'] ?? 'active',
            'created_by' => $request->user()?->id,
        ]);

        return response()->json(['data' => $tpl], 201);
    }

    public function updateTemplate(Request $request, MarketingTemplate $template): JsonResponse
    {
        $this->ensureSameTenant($template, $request->user());
        $data = $request->validate([
            'name' => ['sometimes', 'string', 'max:180'],
            'subject' => ['nullable', 'string', 'max:240'],
            'body' => ['nullable', 'string', 'max:50000'],
            'whatsapp_formats' => ['nullable', 'array'],
            'whatsapp_formats.*' => ['nullable', 'string', 'max:2000'],
            'status' => ['sometimes', 'in:active,inactive'],
        ]);

        $template->update($data);
        return response()->json(['data' => $template]);
    }

    public function destroyTemplate(Request $request, MarketingTemplate $template): JsonResponse
    {
        $this->ensureSameTenant($template, $request->user());
        $template->delete();
        return response()->json(['data' => ['deleted' => true]]);
    }

    // ==================== CAMPAIGNS ====================

    public function campaigns(Request $request): JsonResponse
    {
        $company = Company::active();
        $query = MarketingCampaign::where('company_id', $company->id)
            ->with(['template:id,name,channel', 'clientGroup:id,name', 'creator:id,name'])
            ->orderByDesc('created_at');

        if ($request->filled('keyword')) {
            $kw = '%' . trim((string) $request->input('keyword')) . '%';
            $query->where('title', 'like', $kw);
        }

        return response()->json(['data' => $query->get()]);
    }

    public function storeCampaign(Request $request): JsonResponse
    {
        $data = $request->validate([
            'title' => ['required', 'string', 'max:200'],
            'channel' => ['required', 'in:email,whatsapp'],
            'campaign_type' => ['sometimes', 'in:general,trip,birthday,anniversary'],
            'template_id' => ['nullable', 'uuid', Rule::exists('marketing_templates', 'id')->where('company_id', $this->tenantCompanyId($request->user()))],
            'client_group_id' => ['nullable', 'uuid', Rule::exists('client_groups', 'id')->where('company_id', $this->tenantCompanyId($request->user()))],
            'from_name' => ['nullable', 'string', 'max:160'],
            'from_email' => ['nullable', 'email', 'max:191'],
            'subject' => ['nullable', 'string', 'max:240'],
            'body' => ['nullable', 'string', 'max:50000'],
            'scheduled_at' => ['nullable', 'date'],
        ]);

        $template = !empty($data['template_id']) ? MarketingTemplate::find($data['template_id']) : null;

        $campaign = MarketingCampaign::create([
            'company_id' => Company::active()->id,
            'title' => $data['title'],
            'channel' => $data['channel'],
            'campaign_type' => $data['campaign_type'] ?? 'general',
            'template_id' => $template?->id,
            'client_group_id' => $data['client_group_id'] ?? null,
            'from_name' => $data['from_name'] ?? ($request->user()?->name ?? 'JUST Tours'),
            'from_email' => $data['from_email'] ?? $request->user()?->email,
            'subject' => $data['subject'] ?? $template?->subject,
            'body' => $data['body'] ?? $template?->body,
            'status' => !empty($data['scheduled_at']) ? 'scheduled' : 'draft',
            'scheduled_at' => $data['scheduled_at'] ?? null,
            'created_by' => $request->user()?->id,
        ]);

        return response()->json([
            'data' => $campaign->load(['template:id,name,channel', 'clientGroup:id,name', 'creator:id,name']),
        ], 201);
    }

    public function showCampaign(Request $request, MarketingCampaign $campaign): JsonResponse
    {
        $this->ensureSameTenant($campaign, $request->user());
        return response()->json([
            'data' => $campaign->load([
                'template:id,name,channel,subject,body,whatsapp_formats',
                'clientGroup:id,name',
                'creator:id,name',
                'recipients',
            ]),
        ]);
    }

    public function testCampaign(Request $request, MarketingCampaign $campaign): JsonResponse
    {
        $this->ensureSameTenant($campaign, $request->user());
        $data = $request->validate([
            'recipient' => ['required', 'string', 'max:191'],
        ]);

        $msg = $this->commService->dispatchMessage([
            'recipient' => $data['recipient'],
            'channel' => $campaign->channel,
            'subject' => $campaign->subject ?: $campaign->title,
            'body' => $campaign->body ?: "Test message for campaign {$campaign->title}",
            'related_type' => 'marketing_campaign',
            'related_id' => $campaign->id,
        ], $request->user());

        return response()->json(['data' => ['message_id' => $msg->message_id, 'status' => $msg->status]]);
    }

    public function launchCampaign(Request $request, MarketingCampaign $campaign): JsonResponse
    {
        $this->ensureSameTenant($campaign, $request->user());
        $contacts = $this->resolveCampaignContacts($campaign);

        if ($contacts->isEmpty()) {
            throw new HttpException(422, 'No matching subscribers found in the selected group/filter.');
        }

        $sent = 0;
        $failed = 0;

        foreach ($contacts as $contact) {
            $target = $campaign->channel === 'email' ? $contact->email : $contact->mobile;
            if (!$target) {
                $failed++;
                MarketingCampaignRecipient::create([
                    'campaign_id' => $campaign->id,
                    'contact_id' => $contact->id,
                    'name' => $contact->name,
                    'recipient' => '-',
                    'status' => 'failed',
                    'error_message' => 'Missing ' . ($campaign->channel === 'email' ? 'email' : 'mobile'),
                ]);
                continue;
            }

            try {
                $personalizedBody = str_replace(
                    ['{{name}}', '{name}'],
                    $contact->name,
                    (string) ($campaign->body ?: $campaign->title)
                );

                $this->commService->dispatchMessage([
                    'recipient' => $target,
                    'channel' => $campaign->channel,
                    'subject' => $campaign->subject ?: $campaign->title,
                    'body' => $personalizedBody,
                    'related_type' => 'marketing_campaign',
                    'related_id' => $campaign->id,
                    'scheduled_at' => $campaign->scheduled_at?->toIso8601String(),
                ], $request->user());

                $sent++;
                MarketingCampaignRecipient::create([
                    'campaign_id' => $campaign->id,
                    'contact_id' => $contact->id,
                    'name' => $contact->name,
                    'recipient' => $target,
                    'status' => 'sent',
                    'sent_at' => now(),
                ]);
            } catch (\Throwable $e) {
                $failed++;
                MarketingCampaignRecipient::create([
                    'campaign_id' => $campaign->id,
                    'contact_id' => $contact->id,
                    'name' => $contact->name,
                    'recipient' => $target,
                    'status' => 'failed',
                    'error_message' => $e->getMessage(),
                ]);
            }
        }

        $campaign->update([
            'total_recipients' => $contacts->count(),
            'sent_count' => $sent,
            'failed_count' => $failed,
            'status' => $campaign->scheduled_at && $campaign->scheduled_at->isFuture() ? 'scheduled' : 'sent',
            'sent_at' => now(),
        ]);

        $this->auditService->log('marketing.campaign_launched', 'marketing_campaign', $campaign->id, null, [
            'title' => $campaign->title,
            'total_recipients' => $contacts->count(),
            'sent_count' => $sent,
            'failed_count' => $failed,
        ], $request->user());

        return response()->json(['data' => $campaign->fresh(['template', 'clientGroup', 'creator'])]);
    }

    public function destroyCampaign(Request $request, MarketingCampaign $campaign): JsonResponse
    {
        $this->ensureSameTenant($campaign, $request->user());
        $campaign->delete();
        return response()->json(['data' => ['deleted' => true]]);
    }

    // ==================== LANDING PAGES ====================

    public function landingPages(Request $request): JsonResponse
    {
        $company = Company::active();
        $query = MarketingLandingPage::where('company_id', $company->id)
            ->with('creator:id,name')
            ->orderByDesc('created_at');

        if ($request->filled('keyword')) {
            $kw = '%' . trim((string) $request->input('keyword')) . '%';
            $query->where(function ($q) use ($kw) {
                $q->where('name', 'like', $kw)
                    ->orWhere('banner_heading', 'like', $kw)
                    ->orWhere('main_heading', 'like', $kw);
            });
        }

        return response()->json(['data' => $query->get()]);
    }

    public function storeLandingPage(Request $request): JsonResponse
    {
        if ($request->filled('slug') && is_string($request->input('slug'))) {
            $request->merge(['slug' => Str::slug($request->input('slug'))]);
        }
        $data = $request->validate([
            'name' => ['required', 'string', 'max:180'],
            'slug' => ['nullable', 'string', 'max:160', 'unique:marketing_landing_pages,slug'],
            'banner_heading' => ['required', 'string', 'max:240'],
            'banner_subheading' => ['nullable', 'string', 'max:240'],
            'main_heading' => ['nullable', 'string', 'max:240'],
            'description' => ['nullable', 'string', 'max:5000'],
            'cta_text' => ['nullable', 'string', 'max:80'],
            'package_ids' => ['nullable', 'array'],
            'package_ids.*' => ['uuid', Rule::exists('packages', 'id')->where('company_id', $this->tenantCompanyId($request->user()))],
            'status' => ['sometimes', 'in:active,draft'],
        ]);

        $slug = !empty($data['slug'])
            ? Str::slug($data['slug'])
            : Str::slug($data['name']) . '-' . strtolower(Str::random(4));

        $page = MarketingLandingPage::create([
            'company_id' => Company::active()->id,
            'name' => $data['name'],
            'slug' => $slug,
            'banner_heading' => $data['banner_heading'],
            'banner_subheading' => $data['banner_subheading'] ?? null,
            'main_heading' => $data['main_heading'] ?? null,
            'description' => $data['description'] ?? null,
            'cta_text' => $data['cta_text'] ?? 'Enquire Now',
            'package_ids' => $data['package_ids'] ?? [],
            'status' => $data['status'] ?? 'active',
            'created_by' => $request->user()?->id,
        ]);

        return response()->json(['data' => $page], 201);
    }

    public function updateLandingPage(Request $request, MarketingLandingPage $landingPage): JsonResponse
    {
        $this->ensureSameTenant($landingPage, $request->user());
        $data = $request->validate([
            'name' => ['sometimes', 'string', 'max:180'],
            'banner_heading' => ['sometimes', 'string', 'max:240'],
            'banner_subheading' => ['nullable', 'string', 'max:240'],
            'main_heading' => ['nullable', 'string', 'max:240'],
            'description' => ['nullable', 'string', 'max:5000'],
            'cta_text' => ['nullable', 'string', 'max:80'],
            'package_ids' => ['nullable', 'array'],
            'package_ids.*' => ['uuid', Rule::exists('packages', 'id')->where('company_id', $this->tenantCompanyId($request->user()))],
            'status' => ['sometimes', 'in:active,draft'],
        ]);

        $landingPage->update($data);
        return response()->json(['data' => $landingPage]);
    }

    public function destroyLandingPage(Request $request, MarketingLandingPage $landingPage): JsonResponse
    {
        $this->ensureSameTenant($landingPage, $request->user());
        $landingPage->delete();
        return response()->json(['data' => ['deleted' => true]]);
    }

    public function publicLandingPage(string $slug): JsonResponse
    {
        $page = MarketingLandingPage::where('slug', $slug)
            ->where('status', 'active')
            ->firstOrFail();

        $page->increment('views_count');

        $packages = [];
        if (!empty($page->package_ids)) {
            $packages = Package::where('company_id', $page->company_id)->whereIn('id', $page->package_ids)
                ->get(['id', 'package_code', 'name', 'duration_nights', 'duration_days', 'selling_price', 'category', 'hotel_category', 'meal_plan']);
        }

        return response()->json([
            'data' => [
                'page' => $page->fresh(),
                'packages' => $packages,
            ],
        ]);
    }

    public function publicLandingPageEnquiry(Request $request, string $slug): JsonResponse
    {
        $page = MarketingLandingPage::where('slug', $slug)
            ->where('status', 'active')
            ->firstOrFail();

        $data = $request->validate([
            'contact_name' => ['required', 'string', 'max:180'],
            'mobile' => ['required', 'string', 'max:20'],
            'email' => ['nullable', 'email', 'max:191'],
            'travel_start' => ['nullable', 'date'],
            'adults' => ['sometimes', 'integer', 'min:1', 'max:50'],
            'special_requirements' => ['nullable', 'string', 'max:1500'],
        ]);

        $company = Company::findOrFail($page->company_id);
        $source = LeadSource::firstOrCreate(
            ['company_id' => $company->id, 'name' => 'Landing Page'],
            ['is_active' => true]
        );

        $leadNo = $this->numberingService->nextNumber($company->id, 'lead');

        $lead = Lead::create([
            'company_id' => $company->id,
            'lead_no' => $leadNo,
            'lead_type' => 'B2C',
            'source_id' => $source->id,
            'campaign' => $page->name,
            'utm_source' => 'landing_page',
            'utm_medium' => 'campaign',
            'utm_campaign' => $page->slug,
            'contact_name' => $data['contact_name'],
            'mobile' => $this->authService->normalizeMobile($data['mobile']),
            'email' => !empty($data['email']) ? $this->authService->normalizeEmail($data['email']) : null,
            'travel_start' => $data['travel_start'] ?? null,
            'adults' => $data['adults'] ?? 2,
            'special_requirements' => $data['special_requirements'] ?? null,
            'priority' => 'medium',
            'status' => 'new',
            'version' => 1,
        ]);

        $page->increment('leads_count');

        LeadActivity::create([
            'lead_id' => $lead->id,
            'type' => 'lead.landing_page_enquiry',
            'description' => "Landing page enquiry {$leadNo} from {$page->name}",
            'occurred_at' => now(),
        ]);

        $this->auditService->log('lead.landing_page_enquiry', 'lead', $lead->id, null, [
            'lead_no' => $leadNo,
            'landing_page' => $page->slug,
        ]);

        return response()->json([
            'data' => [
                'lead_no' => $lead->lead_no,
                'message' => 'Thank you! Our travel expert will contact you shortly.',
            ],
        ], 201);
    }

    private function resolveCampaignContacts(MarketingCampaign $campaign)
    {
        if ($campaign->client_group_id) {
            $query = ClientGroupContact::where('client_group_id', $campaign->client_group_id);
            if ($campaign->campaign_type === 'birthday') {
                $query->whereNotNull('dob')->whereMonth('dob', now()->month);
            } elseif ($campaign->campaign_type === 'anniversary') {
                $query->whereNotNull('marriage_anniversary')->whereMonth('marriage_anniversary', now()->month);
            }
            return $query->get();
        }

        // If no group selected and birthday/anniversary, pull directly from active customers
        $custQuery = Customer::where('company_id', $campaign->company_id)->where('status', 'active');
        if ($campaign->campaign_type === 'birthday') {
            $custQuery->whereNotNull('dob')->whereMonth('dob', now()->month);
        } elseif ($campaign->campaign_type === 'anniversary') {
            $custQuery->whereNotNull('marriage_anniversary')->whereMonth('marriage_anniversary', now()->month);
        } else {
            return collect();
        }

        return $custQuery->get()->map(function (Customer $c) {
            return new ClientGroupContact([
                'name' => $c->name,
                'email' => $c->email,
                'mobile' => $c->mobile,
            ]);
        });
    }

    private function growthPct(int $current, int $previous): int
    {
        $prev = max($previous, 1);
        $curr = max($current, 1);
        return (int) round(($curr / $prev) * 100);
    }
}
