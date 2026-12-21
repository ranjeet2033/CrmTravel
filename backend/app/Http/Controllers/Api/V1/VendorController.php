<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Approval;
use App\Models\Company;
use App\Models\CreditDebitNote;
use App\Models\Hotel;
use App\Models\Payment;
use App\Models\PurchaseInvoice;
use App\Models\Vendor;
use App\Models\VendorBankChange;
use App\Models\VendorPerformance;
use App\Models\VendorRate;
use App\Services\AuditService;
use App\Services\AuthService;
use App\Services\SettlementService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpKernel\Exception\HttpException;

class VendorController extends Controller
{
    public function __construct(
        private readonly AuditService $auditService,
        private readonly AuthService $authService,
        private readonly SettlementService $settlementService
    ) {}

    public function index(Request $request): JsonResponse
    {
        $perPage = min(max((int) $request->integer('page_size', 20), 1), 100);
        $query = $this->scopeCompany(Vendor::query(), $request->user());

        if ($search = $request->string('search')->trim()->toString()) {
            $query->where(function ($q) use ($search) {
                $q->where('vendor_code', 'like', "%{$search}%")
                    ->orWhere('name', 'like', "%{$search}%")
                    ->orWhere('gstin', 'like', "%{$search}%");
            });
        }

        if ($category = $request->string('category')->trim()->toString()) {
            $query->where('category', $category);
        }

        if ($status = $request->string('status')->trim()->toString()) {
            $query->where('status', $status);
        }

        $sortBy = in_array($request->input('sort_by'), ['vendor_code', 'name', 'category', 'kyc_status', 'status', 'created_at'], true)
            ? $request->input('sort_by')
            : 'created_at';
        $sortDir = $request->input('sort_dir') === 'asc' ? 'asc' : 'desc';

        $paginated = $query->orderBy($sortBy, $sortDir)->paginate($perPage);

        return response()->json([
            'data' => $paginated->getCollection()->map(fn (Vendor $v) => $this->formatVendor($v)),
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
            'vendor_code' => ['required', 'string', 'max:40'],
            'name' => ['required', 'string', 'max:200'],
            'category' => ['required', 'in:hotel,transport,airline,dmc,activity,guide'],
            'contact' => ['required', 'string', 'max:150'],
            'mobile' => ['required', 'string', 'regex:/^(\+91)?[6-9]\d{9}$/', 'max:20'],
            'email' => ['nullable', 'email', 'max:191'],
            'address' => ['nullable', 'string', 'max:1000'],
            'gstin' => ['nullable', 'string', 'regex:/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/'],
            'pan' => ['nullable', 'string', 'regex:/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/'],
            'bank_ref' => ['nullable', 'string', 'max:60'],
            'ifsc' => ['nullable', 'string', 'regex:/^[A-Z]{4}0[A-Z0-9]{6}$/'],
            'payment_terms' => ['nullable', 'string', 'max:120'],
        ]);

        $company = Company::active();
        if (Vendor::withTrashed()->where('company_id', $company->id)->where('vendor_code', $data['vendor_code'])->exists()) {
            throw ValidationException::withMessages(['vendor_code' => ['Vendor code already exists.']]);
        }
        if (!empty($data['gstin']) && Vendor::withTrashed()->where('gstin', $data['gstin'])->exists()) {
            throw ValidationException::withMessages(['gstin' => ['GSTIN already registered to another vendor.']]);
        }

        $vendor = Vendor::create([
            'company_id' => $company->id,
            ...$data,
            'mobile' => $this->authService->normalizeMobile($data['mobile']),
            'email' => !empty($data['email']) ? $this->authService->normalizeEmail($data['email']) : null,
            'kyc_status' => 'pending',
            'status' => 'active',
        ]);

        $this->auditService->log('vendor.create', 'vendor', $vendor->id, null, $this->formatVendor($vendor));

        return response()->json(['data' => $this->formatVendor($vendor)], 201);
    }

    public function show(Request $request, Vendor $vendor): JsonResponse
    {
        $this->ensureSameTenant($vendor, $request->user());
        $vendor->load([
            'rates' => fn ($q) => $q->with('hotel:id,name,category')->orderBy('room_category')->orderBy('meal_plan')->orderBy('effective_from'),
            'hotels:id,vendor_id,name,category',
            'bankChanges',
            'performances',
        ]);
        return response()->json([
            'data' => [
                ...$this->formatVendor($vendor),
                'rates' => $vendor->rates,
                'hotels' => $vendor->hotels,
                'bank_changes' => $vendor->bankChanges()->orderByDesc('created_at')->get(),
                'performances' => $vendor->performances()->orderByDesc('created_at')->get(),
            ],
        ]);
    }

    public function update(Request $request, Vendor $vendor): JsonResponse
    {
        $this->ensureSameTenant($vendor, $request->user());
        $data = $request->validate([
            'name' => ['sometimes', 'string', 'max:200'],
            'category' => ['sometimes', 'in:hotel,transport,airline,dmc,activity,guide'],
            'contact' => ['sometimes', 'string', 'max:150'],
            'mobile' => ['sometimes', 'string', 'regex:/^(\+91)?[6-9]\d{9}$/', 'max:20'],
            'email' => ['nullable', 'email', 'max:191'],
            'address' => ['nullable', 'string', 'max:1000'],
            'gstin' => ['nullable', 'string', 'regex:/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/'],
            'pan' => ['nullable', 'string', 'regex:/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/'],
            'payment_terms' => ['nullable', 'string', 'max:120'],
            'status' => ['sometimes', 'in:active,inactive,blocked'],
        ]);

        if (!empty($data['gstin']) && $data['gstin'] !== $vendor->gstin) {
            if (Vendor::withTrashed()->where('gstin', $data['gstin'])->where('id', '!=', $vendor->id)->exists()) {
                throw ValidationException::withMessages(['gstin' => ['GSTIN already registered to another vendor.']]);
            }
        }

        $before = $this->formatVendor($vendor);
        if (isset($data['mobile'])) {
            $data['mobile'] = $this->authService->normalizeMobile($data['mobile']);
        }
        if (array_key_exists('email', $data)) {
            $data['email'] = !empty($data['email']) ? $this->authService->normalizeEmail($data['email']) : null;
        }
        $vendor->update($data);
        $after = $this->formatVendor($vendor->fresh());
        $this->auditService->log('vendor.update', 'vendor', $vendor->id, $before, $after);

        return response()->json(['data' => $after]);
    }

    public function destroy(Request $request, Vendor $vendor): JsonResponse
    {
        $this->ensureSameTenant($vendor, $request->user());
        $before = $this->formatVendor($vendor);
        $vendor->delete();
        $this->auditService->log('vendor.delete', 'vendor', $vendor->id, $before, null);
        return response()->json(['data' => ['message' => 'Vendor archived.']]);
    }

    public function verify(Request $request, Vendor $vendor): JsonResponse
    {
        $this->ensureSameTenant($vendor, $request->user());
        $vendor->update(['kyc_status' => 'verified']);
        $this->auditService->log('vendor.verify', 'vendor', $vendor->id, null, ['kyc_status' => 'verified']);
        return response()->json(['data' => $this->formatVendor($vendor->fresh())]);
    }

    public function approve(Request $request, Vendor $vendor): JsonResponse
    {
        $this->ensureSameTenant($vendor, $request->user());
        $vendor->update(['kyc_status' => 'approved', 'status' => 'active']);
        $this->auditService->log('vendor.approve', 'vendor', $vendor->id, null, ['kyc_status' => 'approved']);
        return response()->json(['data' => $this->formatVendor($vendor->fresh())]);
    }

    public function addRate(Request $request, Vendor $vendor): JsonResponse
    {
        $this->ensureSameTenant($vendor, $request->user());
        $data = $request->validate($this->rateValidationRules(false));
        $attrs = $this->prepareVendorRateAttributes($data, $vendor, $request->user());

        $this->assertNoRateOverlap($vendor->id, $attrs);

        $rate = VendorRate::create([
            'company_id' => $vendor->company_id,
            'vendor_id' => $vendor->id,
            ...$attrs,
        ]);

        $this->auditService->log('vendor.rate_create', 'vendor_rate', $rate->id, null, $rate->toArray());

        return response()->json(['data' => $rate->load('hotel:id,name,category')], 201);
    }

    public function addRateBatch(Request $request, Vendor $vendor): JsonResponse
    {
        $this->ensureSameTenant($vendor, $request->user());
        $validated = $request->validate([
            'rates' => ['required', 'array', 'min:1', 'max:20'],
            ...$this->rateValidationRules(true),
        ]);

        $created = DB::transaction(function () use ($validated, $vendor, $request) {
            $rows = [];
            foreach ($validated['rates'] as $entry) {
                $attrs = $this->prepareVendorRateAttributes($entry, $vendor, $request->user());
                $this->assertNoRateOverlap($vendor->id, $attrs);
                $rate = VendorRate::create([
                    'company_id' => $vendor->company_id,
                    'vendor_id' => $vendor->id,
                    ...$attrs,
                ]);
                $this->auditService->log('vendor.rate_create', 'vendor_rate', $rate->id, null, $rate->toArray());
                $rows[] = $rate->load('hotel:id,name,category');
            }
            return $rows;
        });

        return response()->json(['data' => $created], 201);
    }

    public function updateRate(Request $request, Vendor $vendor, VendorRate $rate): JsonResponse
    {
        $this->ensureSameTenant($vendor, $request->user());
        if ((string) $rate->vendor_id !== (string) $vendor->id) {
            throw new HttpException(404, 'Rate does not belong to this vendor.');
        }

        $rules = $this->rateValidationRules(false);
        $rules['effective_from'] = ['sometimes', 'date'];
        $rules['effective_to'] = ['nullable', 'date'];
        $rules['rate'] = ['sometimes', 'numeric', 'min:0', 'max:999999999.99'];
        $rules['service'] = ['sometimes', 'nullable', 'string', 'max:120'];
        $data = $request->validate($rules);

        $attrs = $this->prepareVendorRateAttributes($data, $vendor, $request->user(), $rate);
        $this->assertNoRateOverlap($vendor->id, $attrs, $rate->id);

        $before = $rate->toArray();
        $rate->update($attrs);
        $this->auditService->log('vendor.rate_update', 'vendor_rate', $rate->id, $before, $rate->fresh()->toArray());

        return response()->json(['data' => $rate->fresh()->load('hotel:id,name,category')]);
    }

    public function destroyRate(Request $request, Vendor $vendor, VendorRate $rate): JsonResponse
    {
        $this->ensureSameTenant($vendor, $request->user());
        if ((string) $rate->vendor_id !== (string) $vendor->id) {
            throw new HttpException(404, 'Rate does not belong to this vendor.');
        }

        $before = $rate->toArray();
        $rate->delete();
        $this->auditService->log('vendor.rate_delete', 'vendor_rate', $rate->id, $before, null);

        return response()->json(['data' => ['deleted' => true]]);
    }

    public function hotelRates(Request $request): JsonResponse
    {
        return $this->queryTypedRates($request, 'hotel');
    }

    public function transportRates(Request $request): JsonResponse
    {
        return $this->queryTypedRates($request, 'transport');
    }

    public function activityRates(Request $request): JsonResponse
    {
        return $this->queryTypedRates($request, 'activity');
    }

    private function queryTypedRates(Request $request, string $type): JsonResponse
    {
        $query = $this->scopeCompany(
            VendorRate::query()->with(['vendor:id,name,vendor_code,category', 'hotel:id,vendor_id,name,category,destination_id']),
            $request->user()
        );

        if ($type === 'hotel') {
            $query->where(function ($q) {
                $q->where('rate_type', 'hotel')
                    ->orWhereNotNull('room_category')
                    ->orWhere(function ($vq) {
                        $vq->where('rate_type', '!=', 'activity')
                            ->whereNull('activity_name')
                            ->whereHas('vendor', fn ($hvq) => $hvq->where('category', 'hotel'));
                    });
            });
        } elseif ($type === 'transport') {
            $query->where(function ($q) {
                $q->where('rate_type', 'transport')
                    ->orWhereNotNull('vehicle_category')
                    ->orWhereHas('vendor', fn ($vq) => $vq->where('category', 'transport'));
            });
        } elseif ($type === 'activity') {
            $query->where(function ($q) {
                $q->where('rate_type', 'activity')
                    ->orWhereNotNull('activity_name')
                    ->orWhereHas('vendor', fn ($vq) => $vq->whereIn('category', ['activity', 'guide']));
            });
        }

        if ($vendorId = $request->string('vendor_id')->trim()->toString()) {
            $query->where('vendor_id', $vendorId);
        }
        if ($hotelId = $request->string('hotel_id')->trim()->toString()) {
            $query->where('hotel_id', $hotelId);
        }
        if ($mealPlan = $request->string('meal_plan')->trim()->toString()) {
            $query->where('meal_plan', strtoupper($mealPlan));
        }
        if ($season = $request->string('season_name')->trim()->toString()) {
            $query->where('season_name', $season);
        }
        if ($date = $request->string('date')->trim()->toString()) {
            $query->where('effective_from', '<=', $date)
                ->where(function ($q) use ($date) {
                    $q->whereNull('effective_to')->orWhere('effective_to', '>=', $date);
                });
        }

        $rows = $query->orderBy('room_category')
            ->orderBy('meal_plan')
            ->orderBy('vehicle_category')
            ->orderBy('activity_name')
            ->orderBy('season_name')
            ->orderBy('effective_from')
            ->get();

        return response()->json(['data' => $rows]);
    }

    private function rateValidationRules(bool $forBatch): array
    {
        $prefix = $forBatch ? 'rates.*.' : '';
        return [
            "{$prefix}rate_type" => ['sometimes', 'nullable', 'in:hotel,transport,activity,general'],
            "{$prefix}hotel_id" => ['nullable', 'uuid', 'exists:hotels,id'],
            "{$prefix}room_category" => ['nullable', 'string', 'max:100'],
            "{$prefix}meal_plan" => ['nullable', 'in:EP,CP,MAP,AP'],
            "{$prefix}vehicle_category" => ['nullable', 'string', 'max:100'],
            "{$prefix}activity_name" => ['nullable', 'string', 'max:120'],
            "{$prefix}season_name" => ['nullable', 'string', 'max:60'],
            "{$prefix}pricing_unit" => ['nullable', 'in:per_night,per_day,per_trip,per_person,per_unit,per_couple,per_event,per_ticket'],
            "{$prefix}service" => [
                $forBatch
                    ? 'required_without_all:rates.*.room_category,rates.*.vehicle_category,rates.*.activity_name'
                    : 'required_without_all:room_category,vehicle_category,activity_name',
                'nullable',
                'string',
                'max:120',
            ],
            "{$prefix}rate" => ['required', 'numeric', 'min:0', 'max:999999999.99'],
            "{$prefix}child_rate" => ['sometimes', 'nullable', 'numeric', 'min:0', 'max:999999999.99'],
            "{$prefix}extra_person_rate" => ['sometimes', 'nullable', 'numeric', 'min:0', 'max:999999999.99'],
            "{$prefix}child_with_bed_rate" => ['sometimes', 'nullable', 'numeric', 'min:0', 'max:999999999.99'],
            "{$prefix}child_without_bed_rate" => ['sometimes', 'nullable', 'numeric', 'min:0', 'max:999999999.99'],
            "{$prefix}effective_from" => ['required', 'date'],
            "{$prefix}effective_to" => ['nullable', 'date'],
        ];
    }

    private function prepareVendorRateAttributes(array $data, Vendor $vendor, $user, ?VendorRate $existing = null): array
    {
        $hotelId = array_key_exists('hotel_id', $data) ? $data['hotel_id'] : $existing?->hotel_id;
        $hotel = null;
        if (!empty($hotelId)) {
            $hotel = Hotel::find($hotelId);
            $this->ensureSameTenant($hotel, $user);
            if ($hotel && (string) $hotel->vendor_id !== (string) $vendor->id) {
                throw ValidationException::withMessages([
                    'hotel_id' => ['Selected hotel does not belong to this vendor.'],
                ]);
            }
        }

        $roomCategory = array_key_exists('room_category', $data)
            ? (!empty($data['room_category']) ? trim((string) $data['room_category']) : null)
            : $existing?->room_category;
        $mealPlan = array_key_exists('meal_plan', $data)
            ? (!empty($data['meal_plan']) ? strtoupper(trim((string) $data['meal_plan'])) : null)
            : $existing?->meal_plan;
        $vehicleCategory = array_key_exists('vehicle_category', $data)
            ? (!empty($data['vehicle_category']) ? trim((string) $data['vehicle_category']) : null)
            : $existing?->vehicle_category;
        $activityName = array_key_exists('activity_name', $data)
            ? (!empty($data['activity_name']) ? trim((string) $data['activity_name']) : null)
            : $existing?->activity_name;
        $seasonName = array_key_exists('season_name', $data)
            ? (!empty($data['season_name']) ? trim((string) $data['season_name']) : null)
            : $existing?->season_name;

        $rateType = $data['rate_type'] ?? $existing?->rate_type;
        if (!$rateType || $rateType === 'general') {
            if ($roomCategory || $hotelId) {
                $rateType = 'hotel';
            } elseif ($vehicleCategory) {
                $rateType = 'transport';
            } elseif ($activityName) {
                $rateType = 'activity';
            } elseif (in_array($vendor->category, ['hotel', 'transport', 'activity'], true)) {
                $rateType = $vendor->category;
            } elseif ($vendor->category === 'guide') {
                $rateType = 'activity';
            } else {
                $rateType = 'general';
            }
        }

        $pricingUnit = $data['pricing_unit'] ?? $existing?->pricing_unit ?? match ($rateType) {
            'hotel' => 'per_night',
            'transport' => 'per_day',
            'activity' => 'per_person',
            default => 'per_unit',
        };

        $effFrom = $data['effective_from'] ?? $existing?->effective_from?->format('Y-m-d');
        $effTo = array_key_exists('effective_to', $data)
            ? $data['effective_to']
            : $existing?->effective_to?->format('Y-m-d');
        if ($effTo && $effFrom && $effTo < $effFrom) {
            throw ValidationException::withMessages([
                'effective_to' => ['Effective to date must be on or after effective from date.'],
            ]);
        }

        $serviceLabel = array_key_exists('service', $data)
            ? trim((string) ($data['service'] ?? ''))
            : (string) ($existing?->service ?? '');

        if ($serviceLabel === '') {
            if ($roomCategory) {
                $serviceLabel = trim(($hotel ? "{$hotel->name} · " : '') . $roomCategory . ($mealPlan ? " - {$mealPlan}" : '') . ($seasonName ? " ({$seasonName})" : ''));
            } elseif ($vehicleCategory) {
                $serviceLabel = trim($vehicleCategory . ($seasonName ? " ({$seasonName})" : ''));
            } elseif ($activityName) {
                $serviceLabel = trim(($hotel ? "{$hotel->name} · " : '') . $activityName . ($seasonName ? " ({$seasonName})" : ''));
            }
            $serviceLabel = Str::limit($serviceLabel, 120, '');
        }

        return [
            'rate_type' => $rateType,
            'hotel_id' => $hotelId,
            'room_category' => $roomCategory,
            'meal_plan' => $mealPlan,
            'vehicle_category' => $vehicleCategory,
            'activity_name' => $activityName,
            'season_name' => $seasonName,
            'pricing_unit' => $pricingUnit,
            'service' => $serviceLabel,
            'rate' => $data['rate'] ?? $existing?->rate,
            'child_rate' => array_key_exists('child_rate', $data) ? ($data['child_rate'] ?? '0.00') : ($existing?->child_rate ?? '0.00'),
            'extra_person_rate' => array_key_exists('extra_person_rate', $data) ? ($data['extra_person_rate'] ?? '0.00') : ($existing?->extra_person_rate ?? '0.00'),
            'child_with_bed_rate' => array_key_exists('child_with_bed_rate', $data) ? ($data['child_with_bed_rate'] ?? '0.00') : ($existing?->child_with_bed_rate ?? '0.00'),
            'child_without_bed_rate' => array_key_exists('child_without_bed_rate', $data) ? ($data['child_without_bed_rate'] ?? '0.00') : ($existing?->child_without_bed_rate ?? '0.00'),
            'effective_from' => $effFrom,
            'effective_to' => $effTo,
        ];
    }

    private function assertNoRateOverlap(string $vendorId, array $attrs, ?string $ignoreRateId = null): void
    {
        $newFrom = $attrs['effective_from'];
        $effectiveToMax = $attrs['effective_to'] ?? '9999-12-31';

        $query = VendorRate::where('vendor_id', $vendorId)
            ->where('effective_from', '<=', $effectiveToMax)
            ->where(function ($q) use ($newFrom) {
                $q->whereNull('effective_to')->orWhere('effective_to', '>=', $newFrom);
            });

        if ($ignoreRateId) {
            $query->where('id', '!=', $ignoreRateId);
        }

        if (!empty($attrs['room_category'])) {
            $query->where('room_category', $attrs['room_category']);
            !empty($attrs['meal_plan']) ? $query->where('meal_plan', $attrs['meal_plan']) : $query->whereNull('meal_plan');
            !empty($attrs['hotel_id']) ? $query->where('hotel_id', $attrs['hotel_id']) : $query->whereNull('hotel_id');
            if (!empty($attrs['season_name'])) {
                $query->where('season_name', $attrs['season_name']);
            }
        } elseif (!empty($attrs['vehicle_category'])) {
            $query->where('vehicle_category', $attrs['vehicle_category']);
            !empty($attrs['season_name']) ? $query->where('season_name', $attrs['season_name']) : $query->whereNull('season_name');
        } elseif (!empty($attrs['activity_name'])) {
            $query->where('activity_name', $attrs['activity_name']);
            !empty($attrs['hotel_id']) ? $query->where('hotel_id', $attrs['hotel_id']) : $query->whereNull('hotel_id');
            !empty($attrs['season_name']) ? $query->where('season_name', $attrs['season_name']) : $query->whereNull('season_name');
        } else {
            $query->where('service', $attrs['service']);
        }

        if ($query->exists()) {
            throw ValidationException::withMessages([
                'effective_from' => ['Rate dates overlap with an existing rate for this vendor and service tier.'],
            ]);
        }
    }

    public function requestBankChange(Request $request, Vendor $vendor): JsonResponse
    {
        $this->ensureSameTenant($vendor, $request->user());
        $data = $request->validate([
            'new_bank_ref' => ['required', 'string', 'min:6', 'max:60'],
            'new_ifsc' => ['required', 'string', 'regex:/^[A-Z]{4}0[A-Z0-9]{6}$/'],
        ]);

        $newMasked = strlen($data['new_bank_ref']) > 4
            ? str_repeat('•', strlen($data['new_bank_ref']) - 4) . substr($data['new_bank_ref'], -4)
            : '••••';

        $change = DB::transaction(function () use ($request, $vendor, $data, $newMasked) {
            $approval = Approval::create([
                'company_id' => $vendor->company_id,
                'entity_type' => 'vendor_bank_change',
                'entity_id' => $vendor->id,
                'requested_by' => $request->user()->id,
                'status' => 'pending',
                'remarks' => 'Vendor bank details change pending second-person verification',
            ]);

            $change = VendorBankChange::create([
                'company_id' => $vendor->company_id,
                'vendor_id' => $vendor->id,
                'old_bank_masked' => $vendor->maskedBankRef(),
                'new_bank_masked' => $newMasked,
                'new_bank_ref_encrypted' => $data['new_bank_ref'],
                'old_ifsc' => $vendor->ifsc,
                'new_ifsc' => $data['new_ifsc'],
                'requested_by' => $request->user()->id,
                'approval_id' => $approval->id,
                'status' => 'pending',
            ]);

            $this->auditService->log('vendor.bank_change_requested', 'vendor_bank_change', $change->id, [
                'old_bank_masked' => $change->old_bank_masked,
                'old_ifsc' => $change->old_ifsc,
            ], [
                'new_bank_masked' => $change->new_bank_masked,
                'new_ifsc' => $change->new_ifsc,
                'approval_id' => $approval->id,
            ]);

            return $change;
        });

        return response()->json(['data' => $change], 201);
    }

    public function verifyBankChange(Request $request, Vendor $vendor, VendorBankChange $bankChange): JsonResponse
    {
        $this->ensureSameTenant($vendor, $request->user());
        if ($bankChange->vendor_id !== $vendor->id || $bankChange->status !== 'pending') {
            throw new HttpException(400, 'Invalid or already processed bank change request.');
        }

        // Second-person verification rule
        if ($bankChange->requested_by === $request->user()->id) {
            throw new HttpException(403, 'Second-person verification required: requester cannot verify own bank change.');
        }

        DB::transaction(function () use ($request, $vendor, $bankChange) {
            $vendor->update([
                'bank_ref' => $bankChange->new_bank_ref_encrypted,
                'ifsc' => $bankChange->new_ifsc,
            ]);

            $bankChange->update([
                'verified_by' => $request->user()->id,
                'status' => 'approved',
            ]);

            if ($bankChange->approval_id) {
                Approval::where('id', $bankChange->approval_id)->update([
                    'approver_id' => $request->user()->id,
                    'status' => 'approved',
                    'decided_at' => now(),
                ]);
            }

            $this->auditService->log('vendor.bank_change_verified', 'vendor_bank_change', $bankChange->id, null, [
                'vendor_id' => $vendor->id,
                'verified_by' => $request->user()->id,
                'new_bank_masked' => $bankChange->new_bank_masked,
            ]);
        });

        return response()->json(['data' => $bankChange->fresh()]);
    }

    public function revealBank(Request $request, Vendor $vendor): JsonResponse
    {
        $this->ensureSameTenant($vendor, $request->user());
        $this->auditService->log('vendor.bank_reveal', 'vendor', $vendor->id, null, [
            'revealed_by' => $request->user()->id,
        ]);

        return response()->json([
            'data' => [
                'vendor_id' => $vendor->id,
                'bank_ref' => $vendor->bank_ref,
                'ifsc' => $vendor->ifsc,
            ],
        ]);
    }

    public function addPerformance(Request $request, Vendor $vendor): JsonResponse
    {
        $this->ensureSameTenant($vendor, $request->user());
        $data = $request->validate([
            'service_confirmations' => ['required', 'integer', 'min:0'],
            'incidents' => ['required', 'integer', 'min:0'],
            'rating' => ['required', 'numeric', 'min:1', 'max:5'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ]);

        $perf = VendorPerformance::create([
            'company_id' => $vendor->company_id,
            'vendor_id' => $vendor->id,
            ...$data,
        ]);

        $this->auditService->log('vendor.performance_add', 'vendor_performance', $perf->id, null, $perf->toArray());

        return response()->json(['data' => $perf], 201);
    }

    public function ledger(Request $request, Vendor $vendor): JsonResponse
    {
        $this->ensureSameTenant($vendor, $request->user());
        $bills = PurchaseInvoice::where('vendor_id', $vendor->id)->where('status', '!=', 'draft')->orderBy('invoice_date')->get();
        $payments = Payment::where('vendor_id', $vendor->id)->orderBy('payment_date')->get();
        $notes = CreditDebitNote::where('party_type', 'vendor')->where('party_id', $vendor->id)->orderBy('note_date')->get();

        $credits = number_format((float) $bills->sum('grand_total'), 2, '.', '');
        $debits = bcadd(
            number_format((float) $payments->sum('amount'), 2, '.', ''),
            number_format((float) $notes->where('note_type', 'debit_note')->sum('total'), 2, '.', ''),
            2
        );

        return response()->json([
            'data' => [
                'vendor_id' => $vendor->id,
                'vendor_code' => $vendor->vendor_code,
                'currency_code' => 'INR',
                'opening_balance' => '0.00',
                'bills' => $bills,
                'payments' => $payments,
                'credit_debit_notes' => $notes,
                'closing_balance' => bcsub($credits, $debits, 2),
            ],
        ]);
    }

    public function statement(Request $request, Vendor $vendor): JsonResponse
    {
        $this->ensureSameTenant($vendor, $request->user());
        $bills = PurchaseInvoice::where('vendor_id', $vendor->id)->where('status', '!=', 'draft')->orderBy('invoice_date')->get();
        $payments = Payment::where('vendor_id', $vendor->id)->orderBy('payment_date')->get();
        $lines = [];

        foreach ($bills as $b) {
            $lines[] = ['date' => $b->invoice_date->toDateString(), 'type' => 'Purchase Invoice', 'ref' => $b->supplier_invoice_no, 'debit' => '0.00', 'credit' => $b->grand_total];
        }
        foreach ($payments as $p) {
            $lines[] = ['date' => $p->payment_date->toDateString(), 'type' => 'Payment', 'ref' => $p->payment_no, 'debit' => $p->amount, 'credit' => '0.00'];
        }
        usort($lines, fn ($a, $b) => strcmp($a['date'], $b['date']));

        $outstanding = bcsub(
            number_format((float) $bills->sum('grand_total'), 2, '.', ''),
            number_format((float) $payments->sum('amount'), 2, '.', ''),
            2
        );

        return response()->json([
            'data' => [
                'vendor_id' => $vendor->id,
                'vendor_name' => $vendor->name,
                'currency_code' => 'INR',
                'lines' => $lines,
                'outstanding' => $outstanding,
            ],
        ]);
    }

    public function recordPayment(Request $request, Vendor $vendor): JsonResponse
    {
        $this->ensureSameTenant($vendor, $request->user());
        $data = $request->validate([
            'payment_date' => ['required', 'date'],
            'booking_id' => ['nullable', 'uuid', 'exists:bookings,id'],
            'amount' => ['required', 'numeric', 'min:0.01'],
            'mode' => ['required', 'in:cash,bank_transfer,upi,cheque,card'],
            'bank_account_id' => ['nullable', 'uuid', 'exists:bank_accounts,id'],
            'reference' => ['nullable', 'string', 'max:100'],
            'is_approved_advance' => ['sometimes', 'boolean'],
            'allocations' => ['sometimes', 'array'],
            'allocations.*.purchase_invoice_id' => ['required_with:allocations', 'uuid', 'exists:purchase_invoices,id'],
            'allocations.*.amount' => ['required_with:allocations', 'numeric', 'min:0.01'],
        ]);
        $data['vendor_id'] = $vendor->id;

        $payment = $this->settlementService->createPayment($data, $request->user());
        return response()->json(['data' => $payment], 201);
    }

    private function formatVendor(Vendor $v): array
    {
        return [
            'id' => $v->id,
            'vendor_code' => $v->vendor_code,
            'name' => $v->name,
            'category' => $v->category,
            'contact' => $v->contact,
            'mobile' => $v->mobile,
            'email' => $v->email,
            'address' => $v->address,
            'gstin' => $v->gstin,
            'pan' => $v->pan,
            'bank_ref_masked' => $v->maskedBankRef(),
            'ifsc_masked' => $v->maskedIfsc(),
            'payment_terms' => $v->payment_terms,
            'kyc_status' => $v->kyc_status,
            'status' => $v->status,
            'created_at' => $v->created_at?->toIso8601String(),
        ];
    }
}
