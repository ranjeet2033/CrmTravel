<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\ApprovalLimitRequest;
use App\Models\ApprovalLimit;
use App\Models\Company;
use App\Services\AuditService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ApprovalLimitController extends Controller
{
    public function __construct(
        private readonly AuditService $auditService
    ) {}

    public function index(Request $request): JsonResponse
    {
        $limits = $this->scopeCompany(ApprovalLimit::with(['role', 'employee.user']), $request->user())
            ->orderBy('module')
            ->get();

        return response()->json(['data' => $limits]);
    }

    public function store(ApprovalLimitRequest $request): JsonResponse
    {
        $company = Company::active();
        $limit = ApprovalLimit::create([
            'company_id' => $company->id,
            ...$request->validated(),
        ]);

        $this->auditService->log('approval_limit.create', 'approval_limit', $limit->id, null, $limit->toArray());

        return response()->json(['data' => $limit->load(['role', 'employee.user'])], 201);
    }

    public function update(ApprovalLimitRequest $request, ApprovalLimit $approvalLimit): JsonResponse
    {
        $this->ensureSameTenant($approvalLimit, $request->user());
        $before = $approvalLimit->toArray();
        $approvalLimit->update($request->validated());
        $after = $approvalLimit->fresh()->toArray();

        $this->auditService->log('approval_limit.update', 'approval_limit', $approvalLimit->id, $before, $after);

        return response()->json(['data' => $approvalLimit->fresh(['role', 'employee.user'])]);
    }

    public function destroy(Request $request, ApprovalLimit $approvalLimit): JsonResponse
    {
        $this->ensureSameTenant($approvalLimit, $request->user());
        $before = $approvalLimit->toArray();
        $approvalLimit->delete();
        $this->auditService->log('approval_limit.delete', 'approval_limit', $approvalLimit->id, $before, null);

        return response()->json(['data' => ['message' => 'Approval limit removed.']]);
    }
}
