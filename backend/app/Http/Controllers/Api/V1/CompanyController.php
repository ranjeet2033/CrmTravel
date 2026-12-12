<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\CompanyUpdateRequest;
use App\Models\Company;
use App\Services\AuditService;
use Illuminate\Http\JsonResponse;

class CompanyController extends Controller
{
    public function __construct(
        private readonly AuditService $auditService
    ) {}

    public function show(): JsonResponse
    {
        $company = Company::active();
        return response()->json(['data' => $company]);
    }

    public function update(CompanyUpdateRequest $request): JsonResponse
    {
        $company = Company::active();
        $before = $company->toArray();

        $data = $request->validated();
        $data['currency_code'] = 'INR'; // Fixed INR per architecture rules

        $company->update($data);
        $after = $company->fresh()->toArray();

        $this->auditService->log('company.update', 'company', $company->id, $before, $after);

        return response()->json(['data' => $after]);
    }
}
