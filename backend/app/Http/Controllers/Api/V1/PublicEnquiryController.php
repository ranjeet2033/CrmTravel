<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Company;
use App\Models\Lead;
use App\Models\LeadActivity;
use App\Models\LeadSource;
use App\Services\AuditService;
use App\Services\AuthService;
use App\Services\NumberingService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Symfony\Component\HttpKernel\Exception\HttpException;

class PublicEnquiryController extends Controller
{
    public function __construct(
        private readonly AuditService $auditService,
        private readonly AuthService $authService,
        private readonly NumberingService $numberingService
    ) {}

    public function store(Request $request): JsonResponse
    {
        // Honeypot anti-bot check
        if ($request->filled('website_url')) {
            throw new HttpException(422, 'Invalid submission.');
        }

        $data = $request->validate([
            'contact_name' => ['required', 'string', 'max:180'],
            'mobile' => ['required', 'string', 'regex:/^(\+91)?[6-9]\d{9}$/', 'max:20'],
            'email' => ['nullable', 'email', 'max:191'],
            'travel_start' => ['nullable', 'date'],
            'travel_end' => ['nullable', 'date', 'after_or_equal:travel_start'],
            'adults' => ['required', 'integer', 'min:1', 'max:50'],
            'children' => ['sometimes', 'integer', 'min:0', 'max:50'],
            'special_requirements' => ['nullable', 'string', 'max:1500'],
            'campaign' => ['nullable', 'string', 'max:120'],
        ]);

        $company = Company::active();
        $websiteSource = LeadSource::where('company_id', $company->id)
            ->where('name', 'Website')
            ->first();

        $leadNo = $this->numberingService->nextNumber($company->id, 'lead');

        $lead = Lead::create([
            'company_id' => $company->id,
            'lead_no' => $leadNo,
            'lead_type' => 'B2C',
            'source_id' => $websiteSource?->id,
            'campaign' => $data['campaign'] ?? null,
            'contact_name' => $data['contact_name'],
            'mobile' => $this->authService->normalizeMobile($data['mobile']),
            'email' => !empty($data['email']) ? $this->authService->normalizeEmail($data['email']) : null,
            'travel_start' => $data['travel_start'] ?? null,
            'travel_end' => $data['travel_end'] ?? null,
            'adults' => $data['adults'],
            'children' => $data['children'] ?? 0,
            'special_requirements' => $data['special_requirements'] ?? null,
            'priority' => 'medium',
            'status' => 'new',
            'version' => 1,
        ]);

        LeadActivity::create([
            'lead_id' => $lead->id,
            'type' => 'lead.public_enquiry',
            'description' => "Public website enquiry {$leadNo} received",
            'occurred_at' => now(),
        ]);

        $this->auditService->log('lead.public_enquiry', 'lead', $lead->id, null, [
            'lead_no' => $leadNo,
            'contact_name' => $lead->contact_name,
        ]);

        return response()->json([
            'data' => [
                'lead_no' => $lead->lead_no,
                'message' => 'Thank you! Our travel specialist will contact you shortly.',
            ],
        ], 201);
    }
}
