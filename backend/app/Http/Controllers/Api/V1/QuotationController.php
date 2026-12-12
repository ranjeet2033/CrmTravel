<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Company;
use App\Models\LeadActivity;
use App\Models\Package;
use App\Models\Quotation;
use App\Models\QuotationApproval;
use App\Models\QuotationEvent;
use App\Models\QuotationItem;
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
        $query = Quotation::with(['lead:id,lead_no,contact_name', 'customer:id,name', 'agent:id,trading_name', 'preparer:id,name']);

        if ($search = $request->string('search')->trim()->toString()) {
            $query->where('quotation_no', 'like', "%{$search}%");
        }
        if ($status = $request->string('status')->trim()->toString()) {
            $query->where('status', $status);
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

            $quotation = Quotation::create([
                'company_id' => $company->id,
                'quotation_no' => $quotationNo,
                'revision_no' => 1,
                'lead_id' => $data['lead_id'] ?? null,
                'customer_id' => $data['customer_id'] ?? null,
                'agent_id' => $data['agent_id'] ?? null,
                'package_id' => $data['package_id'] ?? null,
                'issue_date' => $data['issue_date'],
                'valid_until' => $data['valid_until'],
                'status' => 'draft',
                'travel_start' => $data['travel_start'] ?? null,
                'travel_end' => $data['travel_end'] ?? null,
                'pax_snapshot' => $data['pax_snapshot'] ?? null,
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
                        'service_type' => $item['service_type'],
                        'description' => $item['description'],
                        'qty' => $item['qty'],
                        'unit_rate' => $item['unit_rate'],
                        'discount' => $item['discount'] ?? '0.00',
                        'tax_amount' => $item['tax_amount'] ?? '0.00',
                        'cost_snapshot' => $item['cost_snapshot'] ?? '0.00',
                    ]);
                }
            } elseif (!empty($data['package_id'])) {
                // X-10: Snapshot package services at creation time so package edits never alter this quote
                $pkg = Package::with('services')->find($data['package_id']);
                if ($pkg) {
                    foreach ($pkg->services as $svc) {
                        $rate = bcmul((string) $svc->unit_cost, (string) max(1, $svc->nights_days), 2);
                        QuotationItem::create([
                            'quotation_id' => $quotation->id,
                            'service_type' => $svc->service_type,
                            'description' => $svc->description,
                            'qty' => $svc->quantity,
                            'unit_rate' => $rate,
                            'discount' => '0.00',
                            'tax_amount' => '0.00',
                            'cost_snapshot' => $svc->total_cost,
                        ]);
                    }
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

    public function show(Quotation $quotation): JsonResponse
    {
        $quotation->load(['items', 'approvals', 'events', 'lead', 'customer', 'agent', 'preparer:id,name', 'approver:id,name']);
        $revisions = Quotation::where('quotation_no', $quotation->quotation_no)
            ->orderByDesc('revision_no')
            ->get(['id', 'quotation_no', 'revision_no', 'status', 'grand_total', 'created_at']);

        return response()->json([
            'data' => $quotation,
            'meta' => [
                'revisions' => $revisions,
                'requires_approval' => $this->quotationService->requiresApproval($quotation->preparer, $quotation),
            ],
        ]);
    }

    public function calculate(Request $request, Quotation $quotation): JsonResponse
    {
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

        $totals = $this->quotationService->recalculate($quotation->fresh());

        return response()->json([
            'data' => [
                ...$totals,
                'requires_approval' => $this->quotationService->requiresApproval($quotation->preparer, $quotation->fresh()),
            ],
        ]);
    }

    public function submitApproval(Request $request, Quotation $quotation): JsonResponse
    {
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

            $recipient = $quotation->customer?->email ?? $quotation->agent?->email ?? $quotation->lead?->email ?? $quotation->lead?->mobile;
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
        $nextRev = (int) Quotation::where('quotation_no', $quotation->quotation_no)->max('revision_no') + 1;

        $revised = DB::transaction(function () use ($request, $quotation, $nextRev) {
            $newQ = $quotation->replicate(['accepted_at', 'accepted_revision', 'approver_id']);
            $newQ->revision_no = $nextRev;
            $newQ->status = 'draft';
            $newQ->prepared_by = $request->user()->id;
            $newQ->save();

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

        return response()->json(['data' => $revised->fresh(['items'])], 201);
    }

    public function withdraw(Request $request, Quotation $quotation): JsonResponse
    {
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

    public function pdf(Quotation $quotation): JsonResponse
    {
        $quotation->load(['items:id,quotation_id,service_type,description,qty,unit_rate,discount,taxable_value,tax_amount,total', 'customer:id,name', 'agent:id,trading_name']);
        return response()->json(['data' => $quotation]);
    }
}
