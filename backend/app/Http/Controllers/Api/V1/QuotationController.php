<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Company;
use App\Models\Hotel;
use App\Models\ItineraryLibraryItem;
use App\Models\Lead;
use App\Models\LeadActivity;
use App\Models\Package;
use App\Models\Quotation;
use App\Models\QuotationApproval;
use App\Models\QuotationDay;
use App\Models\QuotationEvent;
use App\Models\QuotationItem;
use App\Models\User;
use App\Models\Vehicle;
use App\Services\AuditService;
use App\Services\NumberingService;
use App\Services\CommunicationService;
use App\Services\QuotationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpKernel\Exception\HttpException;

class QuotationController extends Controller
{
    public function __construct(
        private readonly AuditService $auditService,
        private readonly NumberingService $numberingService,
        private readonly QuotationService $quotationService,
        private readonly CommunicationService $commService
    ) {}

    public function index(Request $request): JsonResponse
    {
        $perPage = min(max((int) $request->integer('page_size', 20), 1), 100);
        $query = $this->scopedQuery($request->user())
            ->with(['lead:id,lead_no,contact_name', 'customer:id,name', 'agent:id,trading_name', 'preparer:id,name']);

        if ($search = $request->string('search')->trim()->toString()) {
            $query->where('quotation_no', 'like', "%{$search}%");
        }
        if ($status = $request->string('status')->trim()->toString()) {
            $query->where('status', $status);
        }
        if ($leadId = $request->string('lead_id')->trim()->toString()) {
            $query->where('lead_id', $leadId);
        }

        $paginated = $query->orderByDesc('created_at')->orderByDesc('revision_no')->paginate($perPage);

        return response()->json([
            'data' => $paginated->items(),
            'meta' => [
                'current_page' => $paginated->currentPage(),
                'last_page' => $paginated->lastPage(),
                'per_page' => $paginated->perPage(),
                'total' => $paginated->total(),
            ],
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'lead_id' => ['nullable', 'uuid', 'exists:leads,id', 'required_without_all:customer_id,agent_id'],
            'customer_id' => ['nullable', 'uuid', 'exists:customers,id', 'required_without_all:lead_id,agent_id'],
            'agent_id' => ['nullable', 'uuid', 'exists:agents,id', 'required_without_all:lead_id,customer_id'],
            'package_id' => ['nullable', 'uuid', 'exists:packages,id'],
            'issue_date' => ['required', 'date'],
            'valid_until' => ['required', 'date', 'after_or_equal:issue_date'],
            'travel_start' => ['nullable', 'date'],
            'travel_end' => ['nullable', 'date', 'after_or_equal:travel_start'],
            'pax_snapshot' => ['nullable', 'array'],
            'terms' => ['nullable', 'string'],
            'inclusions' => ['nullable', 'string'],
            'exclusions' => ['nullable', 'string'],
            'payment_schedule' => ['nullable', 'array'],
            'cancellation_policy' => ['nullable', 'string'],
            'items' => ['nullable', 'array'],
            'items.*.service_type' => ['required_with:items', 'string', 'max:60'],
            'items.*.description' => ['required_with:items', 'string', 'max:255'],
            'items.*.qty' => ['required_with:items', 'numeric', 'min:0.01'],
            'items.*.unit_rate' => ['required_with:items', 'numeric', 'min:0'],
            'items.*.discount' => ['sometimes', 'numeric', 'min:0'],
            'items.*.tax_amount' => ['sometimes', 'numeric', 'min:0'],
            'items.*.cost_snapshot' => ['sometimes', 'numeric', 'min:0'],
        ]);

        $company = Company::active();
        $user = $request->user();

        $quotation = DB::transaction(function () use ($data, $company, $user) {
            $quotationNo = $this->numberingService->nextNumber($company->id, 'quotation');
            $lead = !empty($data['lead_id']) ? Lead::find($data['lead_id']) : null;
            $pkg = !empty($data['package_id']) ? Package::with(['services', 'days.destination'])->find($data['package_id']) : null;

            $quotation = Quotation::create([
                'company_id' => $company->id,
                'quotation_no' => $quotationNo,
                'revision_no' => 1,
                'lead_id' => $data['lead_id'] ?? null,
                'customer_id' => $data['customer_id'] ?? null,
                'agent_id' => $data['agent_id'] ?? null,
                'package_id' => $data['package_id'] ?? null,
                'title' => $pkg?->name ?? ($lead?->destination_name ? "{$lead->destination_name} Custom Package" : null),
                'destinations_route' => $lead?->destination_name,
                'issue_date' => $data['issue_date'],
                'valid_until' => $data['valid_until'],
                'status' => 'draft',
                'travel_start' => $data['travel_start'] ?? $lead?->travel_start,
                'travel_end' => $data['travel_end'] ?? $lead?->travel_end,
                'pax_snapshot' => $data['pax_snapshot'] ?? ($lead ? ['adults' => $lead->adults, 'children' => $lead->children, 'infants' => $lead->infants] : null),
                'terms' => $data['terms'] ?? null,
                'inclusions' => $data['inclusions'] ?? null,
                'exclusions' => $data['exclusions'] ?? null,
                'payment_schedule' => $data['payment_schedule'] ?? null,
                'cancellation_policy' => $data['cancellation_policy'] ?? null,
                'prepared_by' => $user->id,
            ]);

            if (!empty($data['items'])) {
                foreach ($data['items'] as $item) {
                    QuotationItem::create([
                        'quotation_id' => $quotation->id,
                        'day_no' => 1,
                        'service_type' => $item['service_type'],
                        'description' => $item['description'],
                        'qty' => $item['qty'],
                        'unit_rate' => $item['unit_rate'],
                        'net_cost' => $item['unit_rate'],
                        'discount' => $item['discount'] ?? '0.00',
                        'tax_amount' => $item['tax_amount'] ?? '0.00',
                        'cost_snapshot' => $item['cost_snapshot'] ?? '0.00',
                    ]);
                }
            } elseif ($pkg) {
                // X-10: Snapshot package services at creation time so package edits never alter this quote
                foreach ($pkg->services as $svc) {
                    $rate = bcmul((string) $svc->unit_cost, (string) max(1, $svc->nights_days), 2);
                    QuotationItem::create([
                        'quotation_id' => $quotation->id,
                        'day_no' => 1,
                        'service_type' => $svc->service_type,
                        'description' => $svc->description,
                        'qty' => $svc->quantity,
                        'unit_rate' => $rate,
                        'net_cost' => $rate,
                        'discount' => '0.00',
                        'tax_amount' => '0.00',
                        'cost_snapshot' => $svc->total_cost,
                    ]);
                }
                foreach ($pkg->days as $d) {
                    QuotationDay::create([
                        'quotation_id' => $quotation->id,
                        'day_no' => $d->day_no,
                        'destination_name' => $d->destination?->name ?? $lead?->destination_name,
                        'title' => $d->title,
                        'description' => $d->description,
                    ]);
                }
            }

            $this->quotationService->recalculate($quotation);
            $this->auditService->log('quotation.create', 'quotation', $quotation->id, null, $quotation->fresh()->toArray());

            return $quotation;
        });

        return response()->json([
            'data' => $quotation->fresh(['items', 'lead', 'customer', 'agent']),
        ], 201);
    }

    public function show(Request $request, Quotation $quotation): JsonResponse
    {
        $this->authorizeQuotationAccess($request->user(), $quotation);

        if ($quotation->days()->count() === 0) {
            $start = $quotation->travel_start ? $quotation->travel_start->copy() : now('Asia/Kolkata');
            $end = $quotation->travel_end ? $quotation->travel_end->copy() : $start->copy();
            $totalDays = max(1, min(30, $start->diffInDays($end) + 1));
            $defaultDest = $quotation->destinations_route ?: $quotation->lead?->destination_name;
            for ($d = 1; $d <= $totalDays; $d++) {
                QuotationDay::firstOrCreate(
                    ['quotation_id' => $quotation->id, 'day_no' => $d],
                    [
                        'day_date' => $start->copy()->addDays($d - 1)->toDateString(),
                        'destination_name' => $defaultDest,
                        'title' => "Day {$d}",
                    ]
                );
            }
        }

        $quotation->load([
            'days',
            'items',
            'approvals',
            'events',
            'package:id,package_code,name,duration_nights,duration_days',
            'lead:id,lead_no,lead_type,contact_name,salutation,mobile,email,destination_name,adults,children,infants,agent_id',
            'lead.agent:id,agent_code,trading_name,legal_name,gstin',
            'customer:id,name,mobile,email',
            'agent:id,agent_code,trading_name,legal_name,gstin',
            'preparer:id,name',
            'approver:id,name',
        ]);
        $revisions = Quotation::where('quotation_no', $quotation->quotation_no)
            ->orderByDesc('revision_no')
            ->get(['id', 'quotation_no', 'revision_no', 'status', 'grand_total', 'created_at']);

        return response()->json([
            'data' => $quotation,
            'meta' => [
                'revisions' => $revisions,
                'requires_approval' => $this->quotationService->requiresApproval($quotation->preparer, $quotation),
                'pricing_summary' => $this->quotationService->recalculateBuilder($quotation, false),
            ],
        ]);
    }

    public function calculate(Request $request, Quotation $quotation): JsonResponse
    {
        $this->authorizeQuotationAccess($request->user(), $quotation);
        if (in_array($quotation->status, ['accepted', 'withdrawn'], true)) {
            throw new HttpException(400, 'Cannot modify an accepted or withdrawn quotation.');
        }

        $data = $request->validate([
            'items' => ['sometimes', 'array'],
            'items.*.service_type' => ['required_with:items', 'string', 'max:60'],
            'items.*.description' => ['required_with:items', 'string', 'max:255'],
            'items.*.qty' => ['required_with:items', 'numeric', 'min:0.01'],
            'items.*.unit_rate' => ['required_with:items', 'numeric', 'min:0'],
            'items.*.discount' => ['sometimes', 'numeric', 'min:0'],
            'items.*.tax_amount' => ['sometimes', 'numeric', 'min:0'],
            'items.*.cost_snapshot' => ['sometimes', 'numeric', 'min:0'],
        ]);

        if (isset($data['items'])) {
            DB::transaction(function () use ($quotation, $data) {
                $quotation->items()->delete();
                foreach ($data['items'] as $item) {
                    QuotationItem::create([
                        'quotation_id' => $quotation->id,
                        'service_type' => $item['service_type'],
                        'description' => $item['description'],
                        'qty' => $item['qty'],
                        'unit_rate' => $item['unit_rate'],
                        'discount' => $item['discount'] ?? '0.00',
                        'tax_amount' => $item['tax_amount'] ?? '0.00',
                        'cost_snapshot' => $item['cost_snapshot'] ?? '0.00',
                    ]);
                }
            });
        }

        $freshQ = $quotation->fresh('items');
        $usesBuilder = !isset($data['items']) && (
            (float) ($freshQ->base_markup_percent ?? 0) > 0
            || (float) ($freshQ->extra_markup ?? 0) > 0
            || (float) ($freshQ->cgst_percent ?? 0) > 0
            || (float) ($freshQ->sgst_percent ?? 0) > 0
            || (float) ($freshQ->igst_percent ?? 0) > 0
            || (float) ($freshQ->tcs_percent ?? 0) > 0
            || $freshQ->items->contains(fn ($i) => (int) ($i->hotel_option ?? 0) > 0 || (float) ($i->net_cost ?? 0) > 0)
        );
        $totals = $usesBuilder
            ? $this->quotationService->recalculateBuilder($freshQ)
            : $this->quotationService->recalculate($freshQ);

        return response()->json([
            'data' => [
                ...$totals,
                'requires_approval' => $this->quotationService->requiresApproval($quotation->preparer, $quotation->fresh()),
            ],
        ]);
    }

    public function submitApproval(Request $request, Quotation $quotation): JsonResponse
    {
        $this->authorizeQuotationAccess($request->user(), $quotation);
        $data = $request->validate(['remarks' => ['nullable', 'string', 'max:500']]);

        DB::transaction(function () use ($request, $quotation, $data) {
            $quotation->update(['status' => 'pending_approval']);
            QuotationApproval::create([
                'quotation_id' => $quotation->id,
                'revision_no' => $quotation->revision_no,
                'requested_by' => $request->user()->id,
                'status' => 'pending',
                'remarks' => $data['remarks'] ?? null,
            ]);
            $this->auditService->log('quotation.submit_approval', 'quotation', $quotation->id);
        });

        return response()->json(['data' => $quotation->fresh()]);
    }

    public function approve(Request $request, Quotation $quotation): JsonResponse
    {
        $this->authorizeQuotationAccess($request->user(), $quotation);
        // X-11: approver must differ from preparer
        if ($quotation->prepared_by === $request->user()->id) {
            throw new HttpException(403, 'Approver must differ from quotation preparer.');
        }

        $data = $request->validate(['remarks' => ['nullable', 'string', 'max:500']]);

        DB::transaction(function () use ($request, $quotation, $data) {
            $quotation->update([
                'status' => 'approved',
                'approver_id' => $request->user()->id,
            ]);

            QuotationApproval::where('quotation_id', $quotation->id)
                ->where('revision_no', $quotation->revision_no)
                ->where('status', 'pending')
                ->update([
                    'approver_id' => $request->user()->id,
                    'status' => 'approved',
                    'remarks' => $data['remarks'] ?? 'Approved',
                ]);

            $this->auditService->log('quotation.approve', 'quotation', $quotation->id, null, ['approver_id' => $request->user()->id]);
        });

        return response()->json(['data' => $quotation->fresh()]);
    }

    public function rejectApproval(Request $request, Quotation $quotation): JsonResponse
    {
        $this->authorizeQuotationAccess($request->user(), $quotation);
        $data = $request->validate(['remarks' => ['required', 'string', 'max:500']]);

        DB::transaction(function () use ($request, $quotation, $data) {
            $quotation->update(['status' => 'rejected']);
            QuotationApproval::where('quotation_id', $quotation->id)
                ->where('revision_no', $quotation->revision_no)
                ->where('status', 'pending')
                ->update([
                    'approver_id' => $request->user()->id,
                    'status' => 'rejected',
                    'remarks' => $data['remarks'],
                ]);
            $this->auditService->log('quotation.reject_approval', 'quotation', $quotation->id, null, ['remarks' => $data['remarks']]);
        });

        return response()->json(['data' => $quotation->fresh()]);
    }

    public function send(Request $request, Quotation $quotation): JsonResponse
    {
        $this->authorizeQuotationAccess($request->user(), $quotation);
        $data = $request->validate([
            'channel' => ['required', 'in:email,whatsapp'],
        ]);

        if ($this->quotationService->requiresApproval($quotation->preparer, $quotation) && $quotation->status !== 'approved') {
            throw ValidationException::withMessages([
                'status' => ['Discount exceeds approval limit; manager approval is required before sending.'],
            ]);
        }

        DB::transaction(function () use ($request, $quotation, $data) {
            $quotation->update(['status' => 'sent']);

            $recipient = $data['channel'] === 'whatsapp'
                ? ($quotation->customer?->mobile ?? $quotation->agent?->mobile ?? $quotation->lead?->mobile)
                : ($quotation->customer?->email ?? $quotation->agent?->email ?? $quotation->lead?->email);
            if ($recipient) {
                $this->commService->dispatchMessage([
                    'recipient' => $recipient,
                    'channel' => $data['channel'],
                    'body' => "Quotation {$quotation->quotation_no} (Rev {$quotation->revision_no}) — Total INR {$quotation->grand_total}.",
                    'related_type' => $quotation->customer_id ? 'customer' : ($quotation->agent_id ? 'agent' : 'lead'),
                    'related_id' => $quotation->customer_id ?? $quotation->agent_id ?? $quotation->lead_id,
                ], $request->user());
            }

            QuotationEvent::create([
                'quotation_id' => $quotation->id,
                'event_type' => 'sent',
                'actor_id' => $request->user()->id,
                'metadata' => ['channel' => $data['channel']],
                'occurred_at' => now(),
            ]);

            if ($quotation->lead) {
                $quotation->lead->update([
                    'status' => 'quoted',
                    'version' => $quotation->lead->version + 1,
                ]);
                LeadActivity::create([
                    'lead_id' => $quotation->lead->id,
                    'actor_id' => $request->user()->id,
                    'type' => 'quotation.sent',
                    'description' => "Quotation {$quotation->quotation_no} Rev {$quotation->revision_no} sent via {$data['channel']}",
                    'occurred_at' => now(),
                ]);
            }

            $this->auditService->log('quotation.send', 'quotation', $quotation->id, null, ['channel' => $data['channel']]);
        });

        return response()->json(['data' => $quotation->fresh()]);
    }

    public function revise(Request $request, Quotation $quotation): JsonResponse
    {
        $this->authorizeQuotationAccess($request->user(), $quotation);
        $nextRev = (int) Quotation::where('company_id', $quotation->company_id)
            ->where('quotation_no', $quotation->quotation_no)
            ->max('revision_no') + 1;

        $revised = DB::transaction(function () use ($request, $quotation, $nextRev) {
            $newQ = $quotation->replicate(['accepted_at', 'accepted_revision', 'approver_id']);
            $newQ->revision_no = $nextRev;
            $newQ->status = 'draft';
            $newQ->prepared_by = $request->user()->id;
            $newQ->save();

            foreach ($quotation->days as $day) {
                $copyDay = $day->replicate();
                $copyDay->quotation_id = $newQ->id;
                $copyDay->save();
            }

            foreach ($quotation->items as $item) {
                $copy = $item->replicate();
                $copy->quotation_id = $newQ->id;
                $copy->save();
            }

            QuotationEvent::create([
                'quotation_id' => $newQ->id,
                'event_type' => 'revised',
                'actor_id' => $request->user()->id,
                'metadata' => ['from_revision' => $quotation->revision_no],
                'occurred_at' => now(),
            ]);

            $this->auditService->log('quotation.revise', 'quotation', $newQ->id, null, ['revision_no' => $nextRev]);

            return $newQ;
        });

        return response()->json(['data' => $revised->fresh(['days', 'items'])], 201);
    }

    public function withdraw(Request $request, Quotation $quotation): JsonResponse
    {
        $this->authorizeQuotationAccess($request->user(), $quotation);
        $quotation->update(['status' => 'withdrawn']);
        QuotationEvent::create([
            'quotation_id' => $quotation->id,
            'event_type' => 'withdrawn',
            'actor_id' => $request->user()->id,
            'occurred_at' => now(),
        ]);
        $this->auditService->log('quotation.withdraw', 'quotation', $quotation->id);
        return response()->json(['data' => $quotation->fresh()]);
    }

    public function accept(Request $request, Quotation $quotation): JsonResponse
    {
        $this->authorizeQuotationAccess($request->user(), $quotation);
        if ($quotation->valid_until->lt(today())) {
            throw ValidationException::withMessages([
                'valid_until' => ['Expired quotation cannot be accepted without extending validity.'],
            ]);
        }

        if (in_array($quotation->status, ['withdrawn', 'rejected'], true)) {
            throw new HttpException(400, 'Withdrawn or rejected quotation cannot be accepted.');
        }

        DB::transaction(function () use ($request, $quotation) {
            $quotation->update([
                'status' => 'accepted',
                'accepted_at' => now(),
                'accepted_revision' => $quotation->revision_no,
            ]);
            QuotationEvent::create([
                'quotation_id' => $quotation->id,
                'event_type' => 'accepted',
                'actor_id' => $request->user()->id,
                'occurred_at' => now(),
            ]);
            $this->auditService->log('quotation.accept', 'quotation', $quotation->id, null, ['accepted_revision' => $quotation->revision_no]);
        });

        return response()->json(['data' => $quotation->fresh()]);
    }

    public function requestRevision(Request $request, Quotation $quotation): JsonResponse
    {
        $this->authorizeQuotationAccess($request->user(), $quotation);
        $data = $request->validate(['remarks' => ['nullable', 'string', 'max:500']]);
        $quotation->update(['status' => 'revision_requested']);
        QuotationEvent::create([
            'quotation_id' => $quotation->id,
            'event_type' => 'revision_requested',
            'actor_id' => $request->user()->id,
            'metadata' => ['remarks' => $data['remarks'] ?? null],
            'occurred_at' => now(),
        ]);
        return response()->json(['data' => $quotation->fresh()]);
    }

    public function extendValidity(Request $request, Quotation $quotation): JsonResponse
    {
        $this->authorizeQuotationAccess($request->user(), $quotation);
        $data = $request->validate([
            'valid_until' => ['required', 'date', 'after_or_equal:today'],
        ]);

        $nextStatus = $quotation->status === 'expired' ? 'sent' : $quotation->status;
        $quotation->update([
            'valid_until' => $data['valid_until'],
            'status' => $nextStatus,
        ]);

        QuotationEvent::create([
            'quotation_id' => $quotation->id,
            'event_type' => 'extended',
            'actor_id' => $request->user()->id,
            'metadata' => ['valid_until' => $data['valid_until']],
            'occurred_at' => now(),
        ]);
        $this->auditService->log('quotation.extend_validity', 'quotation', $quotation->id, null, ['valid_until' => $data['valid_until']]);

        return response()->json(['data' => $quotation->fresh()]);
    }

    public function pdf(Request $request, Quotation $quotation): JsonResponse
    {
        $this->authorizeQuotationAccess($request->user(), $quotation);
        $quotation->load(['days', 'items:id,quotation_id,day_no,event_date,hotel_option,service_type,description,qty,unit_rate,discount,taxable_value,tax_amount,total,meal_plan,room_type,star_rating,check_in,check_out,start_time,end_time,notes', 'customer:id,name', 'agent:id,trading_name']);
        return response()->json(['data' => $quotation]);
    }

    public function updateBuilder(Request $request, Quotation $quotation): JsonResponse
    {
        $this->authorizeQuotationAccess($request->user(), $quotation);
        if (in_array($quotation->status, ['accepted', 'withdrawn'], true)) {
            throw new HttpException(400, 'Cannot modify an accepted or withdrawn quotation.');
        }

        $data = $request->validate([
            'title' => ['nullable', 'string', 'max:200'],
            'destinations_route' => ['nullable', 'string', 'max:255'],
            'cover_photo_url' => ['nullable', 'string', 'max:255'],
            'travel_start' => ['nullable', 'date'],
            'travel_end' => ['nullable', 'date', 'after_or_equal:travel_start'],
            'terms' => ['nullable', 'string'],
            'inclusions' => ['nullable', 'string'],
            'exclusions' => ['nullable', 'string'],
            'cancellation_policy' => ['nullable', 'string'],
            'early_bird_offer' => ['nullable', 'string', 'max:255'],
            'days' => ['sometimes', 'array'],
            'days.*.day_no' => ['required_with:days', 'integer', 'min:1', 'max:60'],
            'days.*.day_date' => ['nullable', 'date'],
            'days.*.destination_name' => ['nullable', 'string', 'max:120'],
            'days.*.title' => ['nullable', 'string', 'max:200'],
            'days.*.description' => ['nullable', 'string'],
        ]);

        DB::transaction(function () use ($quotation, $data) {
            $days = $data['days'] ?? null;
            unset($data['days']);
            $quotation->update($data);

            if (is_array($days)) {
                $keepDayNos = [];
                foreach ($days as $day) {
                    $keepDayNos[] = (int) $day['day_no'];
                    QuotationDay::updateOrCreate(
                        ['quotation_id' => $quotation->id, 'day_no' => (int) $day['day_no']],
                        [
                            'day_date' => $day['day_date'] ?? null,
                            'destination_name' => $day['destination_name'] ?? null,
                            'title' => $day['title'] ?? null,
                            'description' => $day['description'] ?? null,
                        ]
                    );
                }
                if (count($keepDayNos) > 0) {
                    $quotation->days()->whereNotIn('day_no', $keepDayNos)->delete();
                }
            }
        });

        return response()->json(['data' => $quotation->fresh(['days', 'items'])]);
    }

    public function storeItem(Request $request, Quotation $quotation): JsonResponse
    {
        $this->authorizeQuotationAccess($request->user(), $quotation);
        if (in_array($quotation->status, ['accepted', 'withdrawn'], true)) {
            throw new HttpException(400, 'Cannot modify an accepted or withdrawn quotation.');
        }

        $data = $request->validate([
            'day_no' => ['nullable', 'integer', 'min:1', 'max:60'],
            'event_date' => ['nullable', 'date'],
            'hotel_option' => ['sometimes', 'integer', 'min:0', 'max:3'],
            'service_type' => ['required', 'string', 'max:60'],
            'description' => ['required', 'string', 'max:255'],
            'qty' => ['sometimes', 'numeric', 'min:0.01'],
            'net_cost' => ['sometimes', 'numeric', 'min:0'],
            'markup_percent' => ['sometimes', 'numeric', 'min:0', 'max:500'],
            'unit_rate' => ['sometimes', 'numeric', 'min:0'],
            'discount' => ['sometimes', 'numeric', 'min:0'],
            'meal_plan' => ['nullable', 'string', 'max:40'],
            'room_type' => ['nullable', 'string', 'max:100'],
            'star_rating' => ['nullable', 'integer', 'min:1', 'max:5'],
            'check_in' => ['nullable', 'date'],
            'check_out' => ['nullable', 'date'],
            'start_time' => ['nullable', 'string', 'max:20'],
            'end_time' => ['nullable', 'string', 'max:20'],
            'notes' => ['nullable', 'string'],
        ]);

        $item = DB::transaction(function () use ($quotation, $data) {
            $net = (float) ($data['net_cost'] ?? $data['unit_rate'] ?? 0);
            $mk = (float) ($data['markup_percent'] ?? 0);
            $rate = isset($data['net_cost']) ? round($net * (1 + $mk / 100), 2) : (float) ($data['unit_rate'] ?? 0);

            $item = QuotationItem::create([
                'quotation_id' => $quotation->id,
                'day_no' => $data['day_no'] ?? 1,
                'event_date' => $data['event_date'] ?? null,
                'hotel_option' => $data['hotel_option'] ?? (strtolower($data['service_type']) === 'accommodation' ? 1 : 0),
                'service_type' => $data['service_type'],
                'description' => $data['description'],
                'qty' => $data['qty'] ?? 1,
                'unit_rate' => number_format($rate, 2, '.', ''),
                'net_cost' => number_format($net, 2, '.', ''),
                'markup_percent' => number_format($mk, 2, '.', ''),
                'meal_plan' => $data['meal_plan'] ?? null,
                'room_type' => $data['room_type'] ?? null,
                'star_rating' => $data['star_rating'] ?? null,
                'check_in' => $data['check_in'] ?? null,
                'check_out' => $data['check_out'] ?? null,
                'start_time' => $data['start_time'] ?? null,
                'end_time' => $data['end_time'] ?? null,
                'notes' => $data['notes'] ?? null,
                'discount' => $data['discount'] ?? '0.00',
            ]);

            $this->quotationService->recalculateBuilder($quotation->fresh());
            return $item->fresh();
        });

        return response()->json([
            'data' => $item,
            'meta' => ['pricing_summary' => $this->quotationService->recalculateBuilder($quotation->fresh(['items']), false)],
        ], 201);
    }

    public function updateItem(Request $request, QuotationItem $item): JsonResponse
    {
        $quotation = $item->quotation;
        $this->authorizeQuotationAccess($request->user(), $quotation);
        if (in_array($quotation->status, ['accepted', 'withdrawn'], true)) {
            throw new HttpException(400, 'Cannot modify an accepted or withdrawn quotation.');
        }

        $data = $request->validate([
            'day_no' => ['sometimes', 'integer', 'min:1', 'max:60'],
            'event_date' => ['nullable', 'date'],
            'hotel_option' => ['sometimes', 'integer', 'min:0', 'max:3'],
            'service_type' => ['sometimes', 'string', 'max:60'],
            'description' => ['sometimes', 'string', 'max:255'],
            'qty' => ['sometimes', 'numeric', 'min:0.01'],
            'net_cost' => ['sometimes', 'numeric', 'min:0'],
            'markup_percent' => ['sometimes', 'numeric', 'min:0', 'max:500'],
            'unit_rate' => ['sometimes', 'numeric', 'min:0'],
            'discount' => ['sometimes', 'numeric', 'min:0'],
            'meal_plan' => ['nullable', 'string', 'max:40'],
            'room_type' => ['nullable', 'string', 'max:100'],
            'star_rating' => ['nullable', 'integer', 'min:1', 'max:5'],
            'check_in' => ['nullable', 'date'],
            'check_out' => ['nullable', 'date'],
            'start_time' => ['nullable', 'string', 'max:20'],
            'end_time' => ['nullable', 'string', 'max:20'],
            'notes' => ['nullable', 'string'],
        ]);

        DB::transaction(function () use ($item, $quotation, $data) {
            if ((isset($data['net_cost']) || isset($data['markup_percent'])) && !isset($data['unit_rate'])) {
                $net = (float) ($data['net_cost'] ?? $item->net_cost ?? 0);
                $mk = (float) ($data['markup_percent'] ?? $item->markup_percent ?? 0);
                $data['unit_rate'] = number_format(round($net * (1 + $mk / 100), 2), 2, '.', '');
            }
            $item->update($data);
            $this->quotationService->recalculateBuilder($quotation->fresh());
        });

        return response()->json([
            'data' => $item->fresh(),
            'meta' => ['pricing_summary' => $this->quotationService->recalculateBuilder($quotation->fresh(['items']), false)],
        ]);
    }

    public function destroyItem(Request $request, QuotationItem $item): JsonResponse
    {
        $quotation = $item->quotation;
        $this->authorizeQuotationAccess($request->user(), $quotation);
        if (in_array($quotation->status, ['accepted', 'withdrawn'], true)) {
            throw new HttpException(400, 'Cannot modify an accepted or withdrawn quotation.');
        }

        DB::transaction(function () use ($item, $quotation) {
            $item->delete();
            $this->quotationService->recalculateBuilder($quotation->fresh());
        });

        return response()->json([
            'data' => ['deleted' => true],
            'meta' => ['pricing_summary' => $this->quotationService->recalculateBuilder($quotation->fresh(['items']), false)],
        ]);
    }

    public function updatePricing(Request $request, Quotation $quotation): JsonResponse
    {
        $this->authorizeQuotationAccess($request->user(), $quotation);
        if (in_array($quotation->status, ['accepted', 'withdrawn'], true)) {
            throw new HttpException(400, 'Cannot modify an accepted or withdrawn quotation.');
        }

        $data = $request->validate([
            'pricing_mode' => ['sometimes', 'in:total,per_traveller'],
            'gst_mode' => ['sometimes', 'in:on_total,on_markup'],
            'base_markup_percent' => ['sometimes', 'numeric', 'min:0', 'max:500'],
            'extra_markup' => ['sometimes', 'numeric', 'min:0'],
            'discount_total' => ['sometimes', 'numeric', 'min:0'],
            'cgst_percent' => ['sometimes', 'numeric', 'min:0', 'max:50'],
            'sgst_percent' => ['sometimes', 'numeric', 'min:0', 'max:50'],
            'igst_percent' => ['sometimes', 'numeric', 'min:0', 'max:50'],
            'tcs_percent' => ['sometimes', 'numeric', 'min:0', 'max:50'],
            'currency' => ['sometimes', 'string', 'max:10'],
            'selected_option' => ['sometimes', 'integer', 'min:1', 'max:3'],
            'early_bird_offer' => ['nullable', 'string', 'max:255'],
        ]);

        $quotation->update($data);
        $totals = $this->quotationService->recalculateBuilder($quotation->fresh());

        return response()->json([
            'data' => $quotation->fresh(['days', 'items']),
            'meta' => ['pricing_summary' => $totals],
        ]);
    }

    public function library(Request $request): JsonResponse
    {
        $section = $request->string('section_type')->trim()->toString();
        $search = $request->string('search')->trim()->toString();

        $libQuery = ItineraryLibraryItem::where('is_active', true);
        if ($section !== '') {
            $libQuery->where('section_type', $section);
        }
        if ($search !== '') {
            $libQuery->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                    ->orWhere('destination_name', 'like', "%{$search}%")
                    ->orWhere('description', 'like', "%{$search}%");
            });
        }

        $items = $libQuery->orderBy('title')->get()->map(fn ($i) => [
            'id' => $i->id,
            'source' => 'library',
            'section_type' => $i->section_type,
            'destination_name' => $i->destination_name,
            'title' => $i->title,
            'description' => $i->description,
            'default_net_cost' => $i->default_net_cost,
            'default_markup_percent' => $i->default_markup_percent,
            'meal_plan' => $i->meal_plan,
            'room_type' => $i->room_type,
            'star_rating' => $i->star_rating,
        ])->values()->all();

        // Also surface real Hotels & Vehicles from Supply Masters when matching section
        if ($section === '' || $section === 'Accommodation') {
            $hq = Hotel::with('destination:id,name')->where('is_active', true);
            if ($search !== '') {
                $hq->where('name', 'like', "%{$search}%");
            }
            foreach ($hq->limit(25)->get() as $h) {
                $items[] = [
                    'id' => 'hotel-' . $h->id,
                    'source' => 'hotel_master',
                    'section_type' => 'Accommodation',
                    'destination_name' => $h->destination?->name,
                    'title' => $h->name,
                    'description' => $h->address ?: "{$h->category} accommodation",
                    'default_net_cost' => '3200.00',
                    'default_markup_percent' => '0.00',
                    'meal_plan' => 'MAP',
                    'room_type' => 'Deluxe',
                    'star_rating' => (int) filter_var($h->category, FILTER_SANITIZE_NUMBER_INT) ?: 4,
                ];
            }
        }

        if ($section === '' || $section === 'Transportation') {
            $vq = Vehicle::query();
            if ($search !== '') {
                $vq->where('category', 'like', "%{$search}%");
            }
            foreach ($vq->limit(25)->get() as $v) {
                $items[] = [
                    'id' => 'vehicle-' . $v->id,
                    'source' => 'vehicle_master',
                    'section_type' => 'Transportation',
                    'destination_name' => null,
                    'title' => "{$v->category} ({$v->registration_no})",
                    'description' => "Private {$v->category} · {$v->capacity} seats",
                    'default_net_cost' => '1500.00',
                    'default_markup_percent' => '0.00',
                    'meal_plan' => null,
                    'room_type' => null,
                    'star_rating' => null,
                ];
            }
        }

        return response()->json(['data' => $items]);
    }

    private function scopedQuery(User $user)
    {
        $query = $this->scopeCompany(Quotation::query(), $user);
        $scope = $user->permissionScope('quotations', 'view');

        if ($scope === 'own') {
            $query->where(function ($q) use ($user) {
                $q->where('prepared_by', $user->id)
                    ->orWhereHas('lead', fn ($lq) => $lq->where('owner_user_id', $user->id));
            });
        } elseif ($scope === 'team') {
            $team = $user->employee?->department;
            $query->where(function ($q) use ($user, $team) {
                $q->where('prepared_by', $user->id)
                    ->orWhereHas('lead', function ($lq) use ($user, $team) {
                        $lq->where('owner_user_id', $user->id);
                        if ($team) {
                            $lq->orWhere('team', $team);
                        }
                    });
            });
        }

        return $query;
    }

    private function authorizeQuotationAccess(User $user, Quotation $quotation): void
    {
        $this->ensureSameTenant($quotation, $user);
        $scope = $user->permissionScope('quotations', 'view');

        if ($scope === 'own') {
            $isPrepared = $quotation->prepared_by === $user->id;
            $isLeadOwner = $quotation->lead && $quotation->lead->owner_user_id === $user->id;
            if (!$isPrepared && !$isLeadOwner) {
                throw new HttpException(403, 'Forbidden: cannot access another executive\'s quotation.');
            }
        } elseif ($scope === 'team') {
            $team = $user->employee?->department;
            $isPrepared = $quotation->prepared_by === $user->id;
            $isLeadOwner = $quotation->lead && $quotation->lead->owner_user_id === $user->id;
            $isTeam = $team && $quotation->lead && $quotation->lead->team === $team;
            if (!$isPrepared && !$isLeadOwner && !$isTeam) {
                throw new HttpException(403, 'Forbidden: cannot access another executive\'s quotation.');
            }
        }
    }
}
