<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Jobs\ProcessAiDocumentJob;
use App\Models\AiBusinessCardScan;
use App\Models\AiDocumentJob;
use App\Models\User;
use App\Services\Ai\AiProviderManager;
use App\Services\Ai\BusinessCardScannerService;
use App\Services\Ai\DocumentItineraryService;
use App\Services\Ai\Exceptions\AiProviderException;
use App\Services\FileService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Symfony\Component\HttpKernel\Exception\HttpException;

class AiToolsController extends Controller
{
    public function __construct(
        private readonly DocumentItineraryService $docService,
        private readonly BusinessCardScannerService $cardService,
        private readonly FileService $fileService,
        private readonly AiProviderManager $aiManager,
    ) {}

    public function listDocuments(Request $request): JsonResponse
    {
        $user = $request->user();
        $this->ensureInternalStaff($user);
        $query = $this->scopedDocumentsQuery($user)
            ->with([
                'file:id,file_name,mime_type,size',
                'creator:id,name',
                'committedQuotation:id,quotation_no,status',
                'committedPackage:id,package_code,name,status',
            ])
            ->orderByDesc('created_at');

        if ($request->filled('status')) {
            $query->where('status', $request->input('status'));
        }
        if ($request->filled('doc_type')) {
            $query->where('doc_type', $request->input('doc_type'));
        }

        $perPage = min(max((int) $request->integer('page_size', 20), 1), 100);
        $paginated = $query->paginate($perPage);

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

    public function uploadDocument(Request $request): JsonResponse
    {
        $this->ensureInternalStaff($request->user());
        $data = $request->validate([
            'file' => ['required', 'file', 'max:10240'],
            'doc_type' => ['nullable', Rule::in(DocumentItineraryService::ALLOWED_DOC_TYPES)],
        ]);

        $job = $this->docService->uploadDocument(
            $request->file('file'),
            $request->user(),
            $data['doc_type'] ?? null
        );

        return response()->json(['data' => $this->presentJob($job, $request->user())], 201);
    }

    public function uploadAndAnalyzeDocument(Request $request): JsonResponse
    {
        $this->ensureInternalStaff($request->user());
        $data = $request->validate([
            'file' => ['required', 'file', 'max:10240'],
            'doc_type' => ['nullable', Rule::in(DocumentItineraryService::ALLOWED_DOC_TYPES)],
            'provider' => ['nullable', 'in:gemini,openai,anthropic'],
        ]);

        $job = $this->docService->uploadDocument(
            $request->file('file'),
            $request->user(),
            $data['doc_type'] ?? null
        );

        $providerOverride = $data['provider'] ?? null;
        if ($this->shouldQueueDocumentAnalysis((string) $job->company_id)) {
            $job->update(['status' => 'queued', 'error_message' => null]);
            ProcessAiDocumentJob::dispatch($job->id, $request->user()->id, $providerOverride);

            return response()->json([
                'data' => $this->presentJob($job->fresh('file'), $request->user()),
                'meta' => ['queued' => true, 'poll_after_ms' => 3000],
            ], 202);
        }

        try {
            $job = $this->docService->analyzeJob($job, $request->user(), $providerOverride);
            return response()->json(['data' => $this->presentJob($job, $request->user())], 201);
        } catch (AiProviderException $e) {
            return $this->aiErrorResponse($request, $e, $job->fresh('file'));
        }
    }

    public function analyzeDocument(Request $request, AiDocumentJob $job): JsonResponse
    {
        $this->authorizeDocumentAccess($request->user(), $job);

        $data = $request->validate([
            'provider' => ['nullable', 'in:gemini,openai,anthropic'],
        ]);

        $providerOverride = $data['provider'] ?? null;
        if ($job->status !== 'committed' && $this->shouldQueueDocumentAnalysis((string) $job->company_id)) {
            $job->update(['status' => 'queued', 'error_message' => null]);
            ProcessAiDocumentJob::dispatch($job->id, $request->user()->id, $providerOverride);

            return response()->json([
                'data' => $this->presentJob($job->fresh('file'), $request->user()),
                'meta' => ['queued' => true, 'poll_after_ms' => 3000],
            ], 202);
        }

        try {
            $job = $this->docService->analyzeJob($job, $request->user(), $providerOverride);
            return response()->json(['data' => $this->presentJob($job, $request->user())]);
        } catch (AiProviderException $e) {
            return $this->aiErrorResponse($request, $e, $job->fresh('file'));
        }
    }

    public function showDocument(Request $request, AiDocumentJob $job): JsonResponse
    {
        $this->authorizeDocumentAccess($request->user(), $job);
        $job->load([
            'file:id,file_name,mime_type,size,storage_key,company_id',
            'creator:id,name',
            'committedQuotation:id,quotation_no,status,grand_total',
            'committedPackage:id,package_code,name,status',
        ]);

        return response()->json(['data' => $this->presentJob($job, $request->user())]);
    }

    public function updateDocument(Request $request, AiDocumentJob $job): JsonResponse
    {
        $this->authorizeDocumentAccess($request->user(), $job);

        $data = $request->validate([
            'doc_type' => ['sometimes', Rule::in(DocumentItineraryService::ALLOWED_DOC_TYPES)],
            'package_name' => ['nullable', 'string', 'max:200'],
            'customer' => ['sometimes', 'array'],
            'travel_start' => ['nullable', 'date'],
            'travel_end' => ['nullable', 'date'],
            'duration_days' => ['nullable', 'integer', 'min:1', 'max:90'],
            'duration_nights' => ['nullable', 'integer', 'min:0', 'max:90'],
            'travellers' => ['sometimes', 'array'],
            'destinations' => ['sometimes', 'array'],
            'days' => ['sometimes', 'array'],
            'hotels' => ['sometimes', 'array'],
            'transportation' => ['sometimes', 'array'],
            'activities' => ['sometimes', 'array'],
            'inclusions' => ['sometimes', 'array'],
            'exclusions' => ['sometimes', 'array'],
            'pricing' => ['sometimes', 'array'],
            'terms_and_conditions' => ['nullable', 'string', 'max:4000'],
            'provenance' => ['sometimes', 'array'],
        ]);

        $updated = $this->docService->updateExtractedData($job, $data, $request->user());
        return response()->json(['data' => $this->presentJob($updated, $request->user())]);
    }

    public function itineraryPreview(Request $request, AiDocumentJob $job): JsonResponse
    {
        $this->authorizeDocumentAccess($request->user(), $job);

        return response()->json([
            'data' => $this->docService->buildItineraryPreview($job),
        ]);
    }

    public function commitQuotation(Request $request, AiDocumentJob $job): JsonResponse
    {
        $this->authorizeDocumentAccess($request->user(), $job);
        $companyId = $this->tenantCompanyId($request->user());

        $data = $request->validate([
            'mode' => ['sometimes', 'in:new_draft,append_draft'],
            'quotation_id' => ['nullable', 'uuid', 'required_if:mode,append_draft'],
            'lead_id' => ['nullable', 'uuid', Rule::exists('leads', 'id')->where('company_id', $companyId)->withoutTrashed()],
            'customer_id' => ['nullable', 'uuid', Rule::exists('customers', 'id')->where('company_id', $companyId)->withoutTrashed()],
            'agent_id' => ['nullable', 'uuid', Rule::exists('agents', 'id')->where('company_id', $companyId)->withoutTrashed()],
            'title' => ['nullable', 'string', 'max:200'],
            'valid_until' => ['nullable', 'date'],
        ]);

        if (($data['mode'] ?? 'new_draft') === 'append_draft' && !$request->user()->hasPermission('quotations', 'edit')) {
            throw new HttpException(403, 'Forbidden: missing quotations.edit permission.');
        }

        $quotation = $this->docService->commitToQuotation($job, $data, $request->user());
        return response()->json(['data' => $quotation], ($data['mode'] ?? 'new_draft') === 'append_draft' ? 200 : 201);
    }

    public function commitPackage(Request $request, AiDocumentJob $job): JsonResponse
    {
        $this->authorizeDocumentAccess($request->user(), $job);

        $data = $request->validate([
            'package_code' => ['nullable', 'string', 'max:40'],
            'name' => ['nullable', 'string', 'max:200'],
            'category' => ['sometimes', 'in:domestic,international'],
            'duration_days' => ['nullable', 'integer', 'min:1', 'max:90'],
            'duration_nights' => ['nullable', 'integer', 'min:0', 'max:90'],
            'meal_plan' => ['nullable', 'in:EP,CP,MAP,AP'],
        ]);

        $package = $this->docService->commitToPackage($job, $data, $request->user());
        return response()->json(['data' => $package], 201);
    }

    // Phase 6: AI Business Card Scanner & Lead Capture

    public function listCards(Request $request): JsonResponse
    {
        $this->ensureInternalStaff($request->user());
        $query = $this->scopedCardsQuery($request->user())
            ->with([
                'file:id,file_name,mime_type,size',
                'creator:id,name',
                'committedLead:id,lead_no,contact_name,status',
                'committedCustomer:id,customer_code,name',
                'committedAgent:id,agent_code,trading_name',
            ])
            ->orderByDesc('created_at');

        if ($request->filled('status')) {
            $query->where('status', $request->input('status'));
        }

        $perPage = min(max((int) $request->integer('page_size', 20), 1), 100);
        $paginated = $query->paginate($perPage);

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

    public function uploadCard(Request $request): JsonResponse
    {
        $this->ensureInternalStaff($request->user());
        $request->validate([
            'file' => ['required', 'file', 'max:10240'],
        ]);

        $scan = $this->cardService->uploadCard($request->file('file'), $request->user());
        return response()->json(['data' => $this->presentCardScan($scan, $request->user())], 201);
    }

    public function uploadAndScanCard(Request $request): JsonResponse
    {
        $this->ensureInternalStaff($request->user());
        $data = $request->validate([
            'file' => ['required', 'file', 'max:10240'],
            'provider' => ['nullable', 'in:gemini,openai,anthropic'],
        ]);

        $scan = $this->cardService->uploadCard($request->file('file'), $request->user());
        try {
            $scan = $this->cardService->scanCard($scan, $request->user(), $data['provider'] ?? null);
            return response()->json(['data' => $this->presentCardScan($scan, $request->user())], 201);
        } catch (AiProviderException $e) {
            return response()->json([
                'code' => $e->errorCode,
                'message' => $e->getMessage(),
                'field_errors' => (object) [],
                'scan_id' => $scan->id,
                'scan_status' => $scan->fresh()?->status,
                'request_id' => $request->header('X-Request-Id'),
            ], $e->httpStatus);
        }
    }

    public function scanCard(Request $request, AiBusinessCardScan $scan): JsonResponse
    {
        $this->authorizeCardAccess($request->user(), $scan);
        $data = $request->validate([
            'provider' => ['nullable', 'in:gemini,openai,anthropic'],
        ]);

        try {
            $scan = $this->cardService->scanCard($scan, $request->user(), $data['provider'] ?? null);
            return response()->json(['data' => $this->presentCardScan($scan, $request->user())]);
        } catch (AiProviderException $e) {
            return response()->json([
                'code' => $e->errorCode,
                'message' => $e->getMessage(),
                'field_errors' => (object) [],
                'scan_id' => $scan->id,
                'scan_status' => $scan->fresh()?->status,
                'request_id' => $request->header('X-Request-Id'),
            ], $e->httpStatus);
        }
    }

    public function showCard(Request $request, AiBusinessCardScan $scan): JsonResponse
    {
        $this->authorizeCardAccess($request->user(), $scan);
        $scan->load([
            'file:id,file_name,mime_type,size,storage_key,company_id',
            'creator:id,name',
            'committedLead:id,lead_no,contact_name,status',
            'committedCustomer:id,customer_code,name',
            'committedAgent:id,agent_code,trading_name',
        ]);

        return response()->json(['data' => $this->presentCardScan($scan, $request->user())]);
    }

    public function updateCard(Request $request, AiBusinessCardScan $scan): JsonResponse
    {
        $this->authorizeCardAccess($request->user(), $scan);
        $data = $request->validate([
            'company_name' => ['nullable', 'string', 'max:200'],
            'contact_person' => ['nullable', 'string', 'max:180'],
            'designation' => ['nullable', 'string', 'max:120'],
            'mobile' => ['nullable', 'string', 'max:40'],
            'alt_mobile' => ['nullable', 'string', 'max:40'],
            'email' => ['nullable', 'string', 'max:191'],
            'website' => ['nullable', 'string', 'max:200'],
            'address' => ['nullable', 'string', 'max:500'],
            'city' => ['nullable', 'string', 'max:100'],
            'state' => ['nullable', 'string', 'max:100'],
            'pincode' => ['nullable', 'string', 'max:20'],
            'country' => ['nullable', 'string', 'max:100'],
            'gstin' => ['nullable', 'string', 'max:20'],
            'services' => ['sometimes', 'array'],
            'social_handles' => ['sometimes', 'array'],
            'suggested_lead_type' => ['sometimes', 'in:B2B,B2C'],
        ]);

        $updated = $this->cardService->updateExtractedCard($scan, $data, $request->user());
        return response()->json(['data' => $this->presentCardScan($updated, $request->user())]);
    }

    public function checkCardDuplicates(Request $request, AiBusinessCardScan $scan): JsonResponse
    {
        $this->authorizeCardAccess($request->user(), $scan);
        $card = is_array($scan->extracted_json) ? $scan->extracted_json : [];
        if ($request->filled('mobile') || $request->filled('email') || $request->filled('company_name') || $request->filled('contact_person') || $request->filled('gstin')) {
            $card = array_merge($card, $request->only(['mobile', 'alt_mobile', 'email', 'company_name', 'contact_person', 'gstin']));
            $card['mobile_normalized'] = !empty($card['mobile'])
                ? app(\App\Services\AuthService::class)->normalizeMobile(preg_replace('/[\s\-()]+/', '', (string) $card['mobile']) ?? '')
                : null;
            $card['alt_mobile_normalized'] = !empty($card['alt_mobile'])
                ? app(\App\Services\AuthService::class)->normalizeMobile(preg_replace('/[\s\-()]+/', '', (string) $card['alt_mobile']) ?? '')
                : null;
            $card['email_normalized'] = !empty($card['email'])
                ? app(\App\Services\AuthService::class)->normalizeEmail((string) $card['email'])
                : null;
        }

        $matches = $this->cardService->findDuplicates((string) $scan->company_id, $card);
        $scan->update(['duplicate_matches_json' => $matches]);

        return response()->json(['data' => $matches]);
    }

    public function commitCardLead(Request $request, AiBusinessCardScan $scan): JsonResponse
    {
        $this->authorizeCardAccess($request->user(), $scan);
        $data = $request->validate([
            'lead_type' => ['sometimes', 'string', 'max:30'],
            'agent_id' => ['nullable', 'uuid'],
            'customer_id' => ['nullable', 'uuid'],
            'contact_name' => ['nullable', 'string', 'max:180'],
            'mobile' => ['nullable', 'string', 'max:40'],
            'email' => ['nullable', 'string', 'max:191'],
            'destination_name' => ['nullable', 'string', 'max:180'],
            'adults' => ['sometimes', 'integer', 'min:1', 'max:100'],
            'children' => ['sometimes', 'integer', 'min:0', 'max:100'],
            'infants' => ['sometimes', 'integer', 'min:0', 'max:50'],
            'priority' => ['sometimes', 'in:low,medium,high,urgent'],
            'special_requirements' => ['nullable', 'string', 'max:2000'],
            'confirm_duplicate' => ['sometimes', 'boolean'],
        ]);

        $lead = $this->cardService->commitAsLead($scan, $data, $request->user());
        return response()->json(['data' => $lead], 201);
    }

    public function linkCardCustomer(Request $request, AiBusinessCardScan $scan): JsonResponse
    {
        $this->authorizeCardAccess($request->user(), $scan);
        $data = $request->validate([
            'customer_id' => ['required', 'uuid'],
            'confirm_update' => ['sometimes', 'boolean'],
            'update_fields' => ['sometimes', 'array'],
            'create_lead' => ['sometimes', 'boolean'],
            'mobile' => ['nullable', 'string', 'max:40'],
            'destination_name' => ['nullable', 'string', 'max:180'],
            'priority' => ['sometimes', 'in:low,medium,high,urgent'],
        ]);

        if (!empty($data['confirm_update']) && !$request->user()->hasPermission('customers', 'edit')) {
            throw new HttpException(403, 'Forbidden: missing customers.edit permission.');
        }
        if (!empty($data['create_lead']) && !$request->user()->hasPermission('leads', 'create')) {
            throw new HttpException(403, 'Forbidden: missing leads.create permission.');
        }

        return response()->json(['data' => $this->cardService->linkCustomer($scan, $data, $request->user())]);
    }

    public function linkCardAgent(Request $request, AiBusinessCardScan $scan): JsonResponse
    {
        $this->authorizeCardAccess($request->user(), $scan);
        $data = $request->validate([
            'agent_id' => ['required', 'uuid'],
            'confirm_update' => ['sometimes', 'boolean'],
            'update_fields' => ['sometimes', 'array'],
            'create_lead' => ['sometimes', 'boolean'],
            'mobile' => ['nullable', 'string', 'max:40'],
            'destination_name' => ['nullable', 'string', 'max:180'],
            'priority' => ['sometimes', 'in:low,medium,high,urgent'],
        ]);

        if (!empty($data['confirm_update']) && !$request->user()->hasPermission('agents', 'edit')) {
            throw new HttpException(403, 'Forbidden: missing agents.edit permission.');
        }
        if (!empty($data['create_lead']) && !$request->user()->hasPermission('leads', 'create')) {
            throw new HttpException(403, 'Forbidden: missing leads.create permission.');
        }

        return response()->json(['data' => $this->cardService->linkAgent($scan, $data, $request->user())]);
    }

    public function discardCard(Request $request, AiBusinessCardScan $scan): JsonResponse
    {
        $this->authorizeCardAccess($request->user(), $scan);
        return response()->json(['data' => $this->presentCardScan($this->cardService->discardScan($scan, $request->user()), $request->user())]);
    }

    private function scopedDocumentsQuery(User $user)
    {
        $query = $this->scopeCompany(AiDocumentJob::query(), $user);
        $scope = $user->permissionScope('quotations', 'view');
        if ($scope === 'own') {
            $query->where('created_by', $user->id);
        } elseif ($scope === 'team') {
            $dept = $user->employee?->department;
            $query->where(function ($q) use ($user, $dept) {
                $q->where('created_by', $user->id);
                if ($dept) {
                    $q->orWhereHas('creator.employee', fn ($eq) => $eq->where('department', $dept));
                }
            });
        }
        return $query;
    }

    private function shouldQueueDocumentAnalysis(string $companyId): bool
    {
        if (config('queue.default') === 'sync') {
            return false;
        }

        $settings = $this->aiManager->getPublicSettings($companyId);
        if (($settings['execution_mode'] ?? 'sync') === 'queue') {
            return true;
        }

        $maxExec = (int) ini_get('max_execution_time');
        $worstCaseSeconds = ((int) ($settings['timeout_seconds'] ?? 30)) * (((int) ($settings['max_retries'] ?? 1)) + 1);

        return $maxExec > 0 && $worstCaseSeconds >= max(5, $maxExec - 5);
    }

    private function ensureInternalStaff(User $user): void
    {
        if ($user->is_platform_admin) {
            return;
        }
        $roleSlugs = $user->roles()->pluck('slug');
        if ($roleSlugs->isNotEmpty() && $roleSlugs->every(fn (string $slug) => in_array($slug, ['b2b_agent', 'b2c_customer'], true))) {
            throw new HttpException(403, 'Forbidden: AI tools are restricted to internal staff.');
        }
    }

    private function authorizeDocumentAccess(User $user, AiDocumentJob $job): void
    {
        $this->ensureInternalStaff($user);
        $this->ensureSameTenant($job, $user);
        $scope = $user->permissionScope('quotations', 'view');
        if ($scope === 'own' && $job->created_by !== $user->id) {
            throw new HttpException(403, 'Forbidden: cannot access another user\'s AI document job.');
        }
        if ($scope === 'team' && $job->created_by !== $user->id) {
            $userDept = $user->employee?->department;
            $creatorDept = $job->creator()->with('employee')->first()?->employee?->department;
            if (!$userDept || $userDept !== $creatorDept) {
                throw new HttpException(403, 'Forbidden: cannot access another team\'s AI document job.');
            }
        }
    }

    private function presentJob(AiDocumentJob $job, User $user): array
    {
        $payload = $job->toArray();
        if ($job->file) {
            $payload['file'] = [
                'id' => $job->file->id,
                'file_name' => $job->file->file_name,
                'mime_type' => $job->file->mime_type,
                'size' => $job->file->size,
                'download_url' => $user->hasPermission('files', 'view')
                    ? $this->fileService->signedDownloadUrl($job->file, 5)
                    : null,
            ];
        }
        return $payload;
    }

    private function aiErrorResponse(Request $request, AiProviderException $e, ?AiDocumentJob $job): JsonResponse
    {
        return response()->json([
            'code' => $e->errorCode,
            'message' => $e->getMessage(),
            'field_errors' => (object) [],
            'job_id' => $job?->id,
            'job_status' => $job?->status,
            'request_id' => $request->header('X-Request-Id'),
        ], $e->httpStatus);
    }

    private function scopedCardsQuery(User $user)
    {
        $query = $this->scopeCompany(AiBusinessCardScan::query(), $user);
        $scope = $user->permissionScope('leads', 'view');
        if ($scope === 'own') {
            $query->where('created_by', $user->id);
        } elseif ($scope === 'team') {
            $dept = $user->employee?->department;
            $query->where(function ($q) use ($user, $dept) {
                $q->where('created_by', $user->id);
                if ($dept) {
                    $q->orWhereHas('creator.employee', fn ($eq) => $eq->where('department', $dept));
                }
            });
        }
        return $query;
    }

    private function authorizeCardAccess(User $user, AiBusinessCardScan $scan): void
    {
        $this->ensureInternalStaff($user);
        $this->ensureSameTenant($scan, $user);
        $scope = $user->permissionScope('leads', 'view');
        if ($scope === 'own' && $scan->created_by !== $user->id) {
            throw new HttpException(403, 'Forbidden: cannot access another user\'s business card scan.');
        }
        if ($scope === 'team' && $scan->created_by !== $user->id) {
            $userDept = $user->employee?->department;
            $creatorDept = $scan->creator()->with('employee')->first()?->employee?->department;
            if (!$userDept || $userDept !== $creatorDept) {
                throw new HttpException(403, 'Forbidden: cannot access another team\'s business card scan.');
            }
        }
    }

    private function presentCardScan(AiBusinessCardScan $scan, User $user): array
    {
        $payload = $scan->toArray();
        if ($scan->file) {
            $payload['file'] = [
                'id' => $scan->file->id,
                'file_name' => $scan->file->file_name,
                'mime_type' => $scan->file->mime_type,
                'size' => $scan->file->size,
                'download_url' => $user->hasPermission('files', 'view')
                    ? $this->fileService->signedDownloadUrl($scan->file, 5)
                    : null,
            ];
        }
        return $payload;
    }
}
