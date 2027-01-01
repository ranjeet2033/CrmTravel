<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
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
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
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
        $user = $request->user();
        $companyId = $this->tenantCompanyId($user);
        $data = $request->validate([
            'lead_id' => ['nullable', 'uuid', 'exists:leads,id', 'required_without_all:customer_id,agent_id'],
            'customer_id' => ['nullable', 'uuid', Rule::exists('customers', 'id')->where('company_id', $companyId)->withoutTrashed(), 'required_without_all:lead_id,agent_id'],
            'agent_id' => ['nullable', 'uuid', Rule::exists('agents', 'id')->where('company_id', $companyId)->withoutTrashed(), 'required_without_all:lead_id,customer_id'],
            'package_id' => ['nullable', 'uuid', 'exists:packages,id'],
            'issue_date' => ['nullable', 'date'],
            'valid_until' => ['required', 'date'],
            'travel_start' => ['nullable', 'date'],
            'travel_end' => ['nullable', 'date'],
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

        $issueDate = !empty($data['issue_date'])
            ? Carbon::parse($data['issue_date'])->toDateString()
            : now()->toDateString();

        if (Carbon::parse($data['valid_until'])->startOfDay()->lt(Carbon::parse($issueDate)->startOfDay())) {
            throw ValidationException::withMessages([
                'valid_until' => ['The valid until field must be a date after or equal to issue date.'],
            ]);
        }

        if (!empty($data['travel_start']) && !empty($data['travel_end'])) {
            if (Carbon::parse($data['travel_end'])->startOfDay()->lt(Carbon::parse($data['travel_start'])->startOfDay())) {
                throw ValidationException::withMessages([
                    'travel_end' => ['The travel end field must be a date after or equal to travel start.'],
                ]);
            }
        }

        $lead = !empty($data['lead_id']) ? Lead::find($data['lead_id']) : null;
        if ($lead) {
            $this->ensureSameTenant($lead, $user);
        }
        $pkg = !empty($data['package_id']) ? Package::with(['services', 'days.destination'])->find($data['package_id']) : null;
        if ($pkg) {
            $this->ensureSameTenant($pkg, $user);
        }

        if ($lead && $pkg && !$request->boolean('allow_duplicate_package')) {
            $existingDup = Quotation::where('company_id', $companyId)
                ->where('lead_id', $lead->id)
                ->where('package_id', $pkg->id)
                ->whereNotIn('status', ['withdrawn', 'rejected', 'expired'])
                ->first();
            if ($existingDup) {
                throw ValidationException::withMessages([
                    'package_id' => ["Proposal {$existingDup->quotation_no} already exists for this package on this lead. Open it or use Revise instead."],
                ]);
            }
        }

        $quotation = DB::transaction(function () use ($data, $issueDate, $companyId, $user, $lead, $pkg) {
            $quotationNo = $this->numberingService->nextNumber($companyId, 'quotation');

            $quotation = Quotation::create([
                'company_id' => $companyId,
                'quotation_no' => $quotationNo,
                'revision_no' => 1,
                'lead_id' => $data['lead_id'] ?? null,
                'customer_id' => $data['customer_id'] ?? $lead?->customer_id,
                'agent_id' => $data['agent_id'] ?? $lead?->agent_id,
                'package_id' => $data['package_id'] ?? null,
                'title' => $pkg?->name ?? ($lead?->destination_name ? "{$lead->destination_name} Custom Package" : null),
                'destinations_route' => $lead?->destination_name,
                'issue_date' => $issueDate,
                'valid_until' => Carbon::parse($data['valid_until'])->toDateString(),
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
                $this->quotationService->recalculate($quotation);
            } elseif ($pkg) {
                $this->snapshotPackageIntoQuotation($quotation, $pkg, $lead, 'replace');
                $this->quotationService->recalculateBuilder($quotation->fresh());
            } else {
                $this->quotationService->recalculate($quotation);
            }
            $this->auditService->log('quotation.create', 'quotation', $quotation->id, null, $quotation->fresh()->toArray());

            return $quotation;
        });

        return response()->json([
            'data' => $quotation->fresh(['items', 'lead', 'customer', 'agent']),
        ], 201);
    }

    public function insertPackage(Request $request, Quotation $quotation): JsonResponse
    {
        $user = $request->user();
        $this->authorizeQuotationAccess($user, $quotation);

        if (!in_array($quotation->status, ['draft', 'revision_requested'], true)) {
            throw new HttpException(409, 'Packages can only be inserted into draft or revision-requested quotations.');
        }

        $data = $request->validate([
            'package_id' => ['required', 'uuid', 'exists:packages,id'],
            'mode' => ['sometimes', 'in:replace,append'],
        ]);

        $mode = $data['mode'] ?? 'replace';
        $pkg = Package::with(['services', 'days.destination', 'destinations'])->findOrFail($data['package_id']);
        $this->ensureSameTenant($pkg, $user);

        $updated = DB::transaction(function () use ($quotation, $pkg, $mode) {
            $locked = Quotation::where('id', $quotation->id)->lockForUpdate()->firstOrFail();
            if (!in_array($locked->status, ['draft', 'revision_requested'], true)) {
                throw new HttpException(409, 'Quotation is no longer editable.');
            }

            $updates = ['package_id' => $pkg->id];
            if (empty($locked->title)) {
                $updates['title'] = $pkg->name;
            }
            if (empty($locked->destinations_route) && $pkg->destinations->isNotEmpty()) {
                $updates['destinations_route'] = $pkg->destinations->pluck('name')->implode(' - ');
            }
            $locked->update($updates);

            $this->snapshotPackageIntoQuotation($locked, $pkg, $locked->lead, $mode);
            $this->quotationService->recalculateBuilder($locked, true);

            $this->auditService->log('quotation.insert_package', 'quotation', $locked->id, null, [
                'package_id' => $pkg->id,
                'package_code' => $pkg->package_code,
                'mode' => $mode,
            ]);

            return $locked;
        });

        return response()->json([
            'data' => $updated->fresh(['items.vendor:id,name', 'items.hotel:id,name,category', 'days', 'lead', 'customer', 'agent', 'package:id,package_code,name']),
        ]);
    }

    private function snapshotPackageIntoQuotation(Quotation $quotation, Package $pkg, ?Lead $lead, string $mode = 'replace'): void
    {
        $dayOffset = 0;
        if ($mode === 'replace') {
            $quotation->items()->delete();
            $quotation->days()->delete();
            $quotation->update([
                'extra_markup' => (string) ($pkg->markup ?? '0.00'),
                'discount_total' => (string) ($pkg->discount ?? '0.00'),
                'igst_percent' => '0.00',
                'inclusions' => $quotation->inclusions ?: $pkg->inclusions,
                'exclusions' => $quotation->exclusions ?: $pkg->exclusions,
                'terms' => $quotation->terms ?: $pkg->terms_conditions,
            ]);
        } else {
            $dayOffset = (int) ($quotation->days()->max('day_no') ?? 0);
        }

        $startDate = $quotation->travel_start ? Carbon::parse($quotation->travel_start) : null;

        // X-10: Snapshot package services at insert/creation time so later package edits never alter this quote
        foreach ($pkg->services as $svc) {
            $hasRoomBreakdown = $svc->room_category !== null
                || $svc->vendor_rate_id !== null
                || (int) ($svc->extra_persons ?? 0) > 0
                || (int) ($svc->children_no_bed ?? 0) > 0;
            $hasTransportBreakdown = strtolower($svc->service_type) === 'transport'
                && ($svc->vehicle_category !== null || $svc->vendor_rate_id !== null || (int) $svc->nights_days > 1);
            $hasActivityBreakdown = strtolower($svc->service_type) === 'activity'
                && ((int) ($svc->child_count ?? 0) > 0 || $svc->vendor_rate_id !== null);

            $targetDayNo = 1 + $dayOffset;
            if ($hasRoomBreakdown || $hasTransportBreakdown || $hasActivityBreakdown) {
                $primaryCount = max(1, (int) round((float) $svc->quantity));
                $daysOrNights = max(1, (int) $svc->nights_days);
                $perUnitDay = ((float) $svc->quantity * (float) $svc->unit_cost)
                    + ((int) ($svc->extra_persons ?? 0) * (float) ($svc->extra_person_rate ?? 0))
                    + ((int) ($svc->children_no_bed ?? 0) * (float) ($svc->child_without_bed_rate ?? 0))
                    + ((int) ($svc->child_count ?? 0) * (float) ($svc->child_rate ?? 0));
                $perUnitDayStr = number_format($perUnitDay, 2, '.', '');
                $mappedType = match (strtolower($svc->service_type)) {
                    'hotel' => 'Accommodation',
                    'transport' => 'Transportation - Private',
                    'activity' => 'Activity',
                    default => $svc->service_type,
                };
                QuotationItem::create([
                    'quotation_id' => $quotation->id,
                    'day_no' => $targetDayNo,
                    'hotel_option' => strtolower($svc->service_type) === 'hotel' ? 1 : 0,
                    'vendor_id' => $svc->vendor_id,
                    'hotel_id' => $svc->hotel_id,
                    'vendor_rate_id' => $svc->vendor_rate_id,
                    'service_type' => $mappedType,
                    'description' => $svc->description,
                    'room_type' => $svc->room_category,
                    'meal_plan' => $svc->meal_plan,
                    'vehicle_category' => $svc->vehicle_category,
                    'season_name' => $svc->season_name,
                    'qty' => $daysOrNights,
                    'rooms' => $hasActivityBreakdown ? 1 : $primaryCount,
                    'nights' => $daysOrNights,
                    'unit_rate' => $perUnitDayStr,
                    'net_cost' => $perUnitDayStr,
                    'room_rate' => number_format((float) $svc->unit_cost, 2, '.', ''),
                    'extra_persons' => (int) ($svc->extra_persons ?? 0),
                    'adult_count' => $hasActivityBreakdown ? $primaryCount : 0,
                    'extra_person_rate' => number_format((float) ($svc->extra_person_rate ?? 0), 2, '.', ''),
                    'children_no_bed' => (int) ($svc->children_no_bed ?? 0),
                    'child_count' => (int) ($svc->child_count ?? 0),
                    'child_without_bed_rate' => number_format((float) ($svc->child_without_bed_rate ?? 0), 2, '.', ''),
                    'child_rate' => number_format((float) ($svc->child_rate ?? 0), 2, '.', ''),
                    'discount' => '0.00',
                    'tax_amount' => '0.00',
                    'cost_snapshot' => $svc->total_cost,
                ]);
            } else {
                $rate = bcmul((string) $svc->unit_cost, (string) max(1, $svc->nights_days), 2);
                QuotationItem::create([
                    'quotation_id' => $quotation->id,
                    'day_no' => $targetDayNo,
                    'vendor_id' => $svc->vendor_id,
                    'hotel_id' => $svc->hotel_id,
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
        }

        foreach ($pkg->days as $d) {
            $dayNo = (int) $d->day_no + $dayOffset;
            $metaParts = array_filter([
                $d->sightseeing ? "Sightseeing: {$d->sightseeing}" : null,
                $d->meals ? "Meals: {$d->meals}" : null,
                $d->transport ? "Transport: {$d->transport}" : null,
                $d->description ?: null,
            ]);
            QuotationDay::create([
                'quotation_id' => $quotation->id,
                'day_no' => $dayNo,
                'day_date' => $startDate ? $startDate->copy()->addDays($dayNo - 1)->toDateString() : null,
                'destination_name' => $d->destination?->name ?? $lead?->destination_name,
                'title' => $d->title,
                'description' => $metaParts ? implode("\n", $metaParts) : null,
            ]);
        }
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
            'items.vendor:id,name',
            'items.hotel:id,name,category',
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
        $revisions = Quotation::where('company_id', $quotation->company_id)
            ->where('quotation_no', $quotation->quotation_no)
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
            if ($quotation->status !== 'accepted') {
                $quotation->update(['status' => 'sent']);
            }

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

        if ($quotation->status === 'pending_approval' || ($this->quotationService->requiresApproval($quotation->preparer, $quotation) && !in_array($quotation->status, ['approved', 'sent', 'viewed'], true))) {
            throw ValidationException::withMessages([
                'status' => ['Discount exceeds approval limit; manager approval is required before acceptance.'],
            ]);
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

        $data = $request->validate($this->itemValidationRules(false));

        $item = DB::transaction(function () use ($quotation, $data) {
            $resolved = $this->resolveItemBreakdownAttributes($data);

            $item = QuotationItem::create([
                'quotation_id' => $quotation->id,
                'day_no' => $data['day_no'] ?? 1,
                'event_date' => $data['event_date'] ?? null,
                'hotel_option' => $data['hotel_option'] ?? (str_contains(strtolower($data['service_type']), 'accom') ? 1 : 0),
                'vendor_id' => $data['vendor_id'] ?? null,
                'hotel_id' => $data['hotel_id'] ?? null,
                'vendor_rate_id' => $data['vendor_rate_id'] ?? null,
                'service_type' => $data['service_type'],
                'description' => $data['description'],
                ...$resolved,
                'meal_plan' => $data['meal_plan'] ?? null,
                'room_type' => $data['room_type'] ?? null,
                'vehicle_category' => $data['vehicle_category'] ?? null,
                'season_name' => $data['season_name'] ?? null,
                'star_rating' => $data['star_rating'] ?? null,
                'check_in' => $data['check_in'] ?? null,
                'check_out' => $data['check_out'] ?? null,
                'start_time' => $data['start_time'] ?? null,
                'end_time' => $data['end_time'] ?? null,
                'notes' => $data['notes'] ?? null,
                'discount' => $data['discount'] ?? '0.00',
            ]);

            $this->quotationService->recalculateBuilder($quotation->fresh());
            return $item->fresh(['vendor:id,name', 'hotel:id,name,category']);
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

        $data = $request->validate($this->itemValidationRules(true));

        DB::transaction(function () use ($item, $quotation, $data) {
            $resolved = $this->resolveItemBreakdownAttributes($data, $item);
            $item->update([
                ...$data,
                ...$resolved,
            ]);
            $this->quotationService->recalculateBuilder($quotation->fresh());
        });

        return response()->json([
            'data' => $item->fresh(['vendor:id,name', 'hotel:id,name,category']),
            'meta' => ['pricing_summary' => $this->quotationService->recalculateBuilder($quotation->fresh(['items']), false)],
        ]);
    }

    private function itemValidationRules(bool $isUpdate): array
    {
        $reqOrSometimes = $isUpdate ? 'sometimes' : 'required';
        return [
            'day_no' => [$isUpdate ? 'sometimes' : 'nullable', 'integer', 'min:1', 'max:60'],
            'event_date' => ['nullable', 'date'],
            'hotel_option' => ['sometimes', 'integer', 'min:0', 'max:3'],
            'vendor_id' => ['nullable', 'uuid', 'exists:vendors,id'],
            'hotel_id' => ['nullable', 'uuid', 'exists:hotels,id'],
            'vendor_rate_id' => ['nullable', 'uuid', 'exists:vendor_rates,id'],
            'service_type' => [$reqOrSometimes, 'string', 'max:60'],
            'description' => [$reqOrSometimes, 'string', 'max:255'],
            'qty' => ['sometimes', 'numeric', 'min:0.01'],
            'rooms' => ['sometimes', 'integer', 'min:1', 'max:100'],
            'nights' => ['sometimes', 'integer', 'min:1', 'max:90'],
            'net_cost' => ['sometimes', 'numeric', 'min:0'],
            'room_rate' => ['sometimes', 'numeric', 'min:0'],
            'extra_persons' => ['sometimes', 'integer', 'min:0', 'max:100'],
            'adult_count' => ['sometimes', 'integer', 'min:0', 'max:500'],
            'extra_person_rate' => ['sometimes', 'numeric', 'min:0'],
            'children_no_bed' => ['sometimes', 'integer', 'min:0', 'max:100'],
            'child_count' => ['sometimes', 'integer', 'min:0', 'max:500'],
            'child_without_bed_rate' => ['sometimes', 'numeric', 'min:0'],
            'child_rate' => ['sometimes', 'numeric', 'min:0'],
            'markup_percent' => ['sometimes', 'numeric', 'min:0', 'max:500'],
            'unit_rate' => ['sometimes', 'numeric', 'min:0'],
            'discount' => ['sometimes', 'numeric', 'min:0'],
            'meal_plan' => ['nullable', 'string', 'max:40'],
            'room_type' => ['nullable', 'string', 'max:100'],
            'vehicle_category' => ['nullable', 'string', 'max:100'],
            'season_name' => ['nullable', 'string', 'max:60'],
            'star_rating' => ['nullable', 'integer', 'min:1', 'max:5'],
            'check_in' => ['nullable', 'date'],
            'check_out' => ['nullable', 'date'],
            'start_time' => ['nullable', 'string', 'max:20'],
            'end_time' => ['nullable', 'string', 'max:20'],
            'notes' => ['nullable', 'string'],
        ];
    }

    private function resolveItemBreakdownAttributes(array $data, ?QuotationItem $item = null): array
    {
        $serviceType = strtolower((string) ($data['service_type'] ?? $item?->service_type ?? ''));
        $isAccom = str_contains($serviceType, 'accom') || $serviceType === 'hotel';
        $isTransport = str_contains($serviceType, 'trans');
        $isActivity = str_contains($serviceType, 'act');

        $rooms = max(1, (int) ($data['rooms'] ?? $item?->rooms ?? 1));
        $nights = max(1, (int) ($data['nights'] ?? $item?->nights ?? 1));
        $roomRate = (float) ($data['room_rate'] ?? $item?->room_rate ?? 0);
        $extraPersons = max(0, (int) ($data['extra_persons'] ?? $item?->extra_persons ?? 0));
        $extraPersonRate = (float) ($data['extra_person_rate'] ?? $item?->extra_person_rate ?? 0);
        $childrenNoBed = max(0, (int) ($data['children_no_bed'] ?? $item?->children_no_bed ?? 0));
        $childWithoutBedRate = (float) ($data['child_without_bed_rate'] ?? $item?->child_without_bed_rate ?? 0);
        $adultCount = max(0, (int) ($data['adult_count'] ?? $item?->adult_count ?? 0));
        $childCount = max(0, (int) ($data['child_count'] ?? $item?->child_count ?? 0));
        $childRate = (float) ($data['child_rate'] ?? $item?->child_rate ?? 0);
        $vendorRateId = $data['vendor_rate_id'] ?? $item?->vendor_rate_id ?? null;

        $touchedStructured = !$item
            || array_key_exists('room_rate', $data)
            || array_key_exists('rooms', $data)
            || array_key_exists('nights', $data)
            || array_key_exists('extra_persons', $data)
            || array_key_exists('extra_person_rate', $data)
            || array_key_exists('children_no_bed', $data)
            || array_key_exists('child_without_bed_rate', $data)
            || array_key_exists('adult_count', $data)
            || array_key_exists('child_count', $data)
            || array_key_exists('child_rate', $data)
            || array_key_exists('vendor_rate_id', $data);

        $useAccomBreakdown = $touchedStructured && $isAccom && ($roomRate > 0 || $extraPersons > 0 || $childrenNoBed > 0 || !empty($vendorRateId));
        $useTransportBreakdown = $touchedStructured && $isTransport && ($roomRate > 0 || !empty($data['vehicle_category']) || !empty($vendorRateId));
        $useActivityBreakdown = $touchedStructured && $isActivity && ($adultCount > 0 || $childCount > 0 || $childRate > 0 || ($roomRate > 0 && !empty($vendorRateId)));

        $mk = (float) ($data['markup_percent'] ?? $item?->markup_percent ?? 0);

        if ($useAccomBreakdown) {
            $qty = $nights;
            $net = round(($rooms * $roomRate) + ($extraPersons * $extraPersonRate) + ($childrenNoBed * $childWithoutBedRate), 2);
            $unitRate = isset($data['unit_rate']) ? (float) $data['unit_rate'] : round($net * (1 + $mk / 100), 2);
        } elseif ($useTransportBreakdown) {
            $qty = $nights;
            $net = round($rooms * $roomRate, 2);
            $unitRate = isset($data['unit_rate']) ? (float) $data['unit_rate'] : round($net * (1 + $mk / 100), 2);
        } elseif ($useActivityBreakdown) {
            $qty = $nights;
            $net = round(($adultCount * $roomRate) + ($childCount * $childRate), 2);
            $unitRate = isset($data['unit_rate']) ? (float) $data['unit_rate'] : round($net * (1 + $mk / 100), 2);
        } else {
            $qty = (float) ($data['qty'] ?? $item?->qty ?? 1);
            $net = (float) ($data['net_cost'] ?? $item?->net_cost ?? $data['unit_rate'] ?? $item?->unit_rate ?? 0);
            $unitRate = (isset($data['net_cost']) || isset($data['markup_percent'])) && !isset($data['unit_rate'])
                ? round($net * (1 + $mk / 100), 2)
                : (float) ($data['unit_rate'] ?? $item?->unit_rate ?? 0);
        }

        return [
            'qty' => $qty,
            'rooms' => $rooms,
            'nights' => $nights,
            'net_cost' => number_format($net, 2, '.', ''),
            'unit_rate' => number_format($unitRate, 2, '.', ''),
            'room_rate' => number_format($roomRate, 2, '.', ''),
            'extra_persons' => $extraPersons,
            'adult_count' => $adultCount,
            'extra_person_rate' => number_format($extraPersonRate, 2, '.', ''),
            'children_no_bed' => $childrenNoBed,
            'child_count' => $childCount,
            'child_without_bed_rate' => number_format($childWithoutBedRate, 2, '.', ''),
            'child_rate' => number_format($childRate, 2, '.', ''),
            'markup_percent' => number_format($mk, 2, '.', ''),
        ];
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
        $user = $request->user();
        $companyId = $this->tenantCompanyId($user);
        $section = $request->string('section_type')->trim()->toString();
        $search = $request->string('search')->trim()->toString();

        $libQuery = ItineraryLibraryItem::where('is_active', true)
            ->when($companyId, fn ($q) => $q->where(fn ($sub) => $sub->where('company_id', $companyId)->orWhereNull('company_id')));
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
            $hq = $this->scopeCompany(Hotel::with('destination:id,name')->where('is_active', true), $user);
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
            $vq = $this->scopeCompany(Vehicle::query(), $user);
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

    public function destroy(Request $request, Quotation $quotation): JsonResponse
    {
        $this->ensureSameTenant($quotation, $request->user());
        if (\App\Models\Booking::where('quotation_id', $quotation->id)->where('operations_status', '!=', 'cancelled')->exists()) {
            throw ValidationException::withMessages([
                'quotation' => ['Cannot delete a quotation linked to an active booking. Cancel or delete the booking first.'],
            ]);
        }
        $before = $quotation->toArray();
        $quotation->delete();
        $this->auditService->log('quotation.delete', 'quotation', $quotation->id, $before, null);

        return response()->json(['data' => ['deleted' => true]]);
    }
}
