<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\NumberingRequest;
use App\Models\Company;
use App\Models\NumberSequence;
use App\Services\AuditService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Symfony\Component\HttpKernel\Exception\HttpException;

class NumberingController extends Controller
{
    public function __construct(
        private readonly AuditService $auditService
    ) {}

    public function index(Request $request): JsonResponse
    {
        $sequences = $this->scopeCompany(NumberSequence::query(), $request->user())
            ->orderBy('financial_year', 'desc')
            ->orderBy('type')
            ->get();

        return response()->json(['data' => $sequences]);
    }

    public function store(NumberingRequest $request): JsonResponse
    {
        $company = Company::active();
        $data = $request->validated();

        $exists = NumberSequence::where('company_id', $company->id)
            ->where('type', $data['type'])
            ->where('financial_year', $data['financial_year'])
            ->exists();

        if ($exists) {
            throw new HttpException(409, 'Sequence already exists for this type and financial year.');
        }

        $seq = NumberSequence::create([
            'company_id' => $company->id,
            ...$data,
        ]);

        $this->auditService->log('numbering.create', 'number_sequence', $seq->id, null, $seq->toArray());

        return response()->json(['data' => $seq], 201);
    }

    public function update(NumberingRequest $request, NumberSequence $sequence): JsonResponse
    {
        $this->ensureSameTenant($sequence, $request->user());
        $before = $sequence->toArray();
        $sequence->update($request->validated());
        $after = $sequence->fresh()->toArray();

        $this->auditService->log('numbering.update', 'number_sequence', $sequence->id, $before, $after);

        return response()->json(['data' => $after]);
    }
}
