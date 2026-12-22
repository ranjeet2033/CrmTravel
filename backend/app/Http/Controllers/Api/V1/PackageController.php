<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Company;
use App\Models\Package;
use App\Models\PackageDay;
use App\Models\PackageService;
use App\Models\User;
use App\Services\AuditService;
use App\Services\PackagePricingService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class PackageController extends Controller
{
    public function __construct(
        private readonly AuditService $auditService,
        private readonly PackagePricingService $pricingService
    ) {}

    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        $perPage = min(max((int) $request->integer('page_size', 20), 1), 100);
        $query = $this->scopeCompany(Package::query(), $user)
            ->withCount(['days', 'services'])
            ->with('destinations:id,name');

        if ($search = $request->string('search')->trim()->toString()) {
            $query->where(function ($q) use ($search) {
                $q->where('package_code', 'like', "%{$search}%")
                    ->orWhere('name', 'like', "%{$search}%")
                    ->orWhereHas('destinations', fn ($dq) => $dq->where('name', 'like', "%{$search}%"));
            });
        }
        if ($cat = $request->string('category')->trim()->toString()) {
            $query->where('category', $cat);
        }
        if ($status = $request->string('status')->trim()->toString()) {
            $query->where('status', $status);
        }

        $paginated = $query->orderByDesc('created_at')->paginate($perPage);
        $canSeeCosts = $user->hasPermission('packages', 'reveal');

        return response()->json([
            'data' => $paginated->getCollection()->map(fn (Package $p) => $this->formatPackage($p, $canSeeCosts)),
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
            'package_code' => ['required', 'string', 'max:40'],
            'name' => ['required', 'string', 'max:200'],
            'category' => ['required', 'in:domestic,international'],
            'duration_days' => ['required', 'integer', 'min:1', 'max:90'],
            'duration_nights' => ['required', 'integer', 'min:0', 'max:90'],
            'hotel_category' => ['nullable', 'string', 'max:60'],
            'meal_plan' => ['nullable', 'in:EP,CP,MAP,AP'],
            'markup' => ['sometimes', 'numeric', 'min:0'],
            'discount' => ['sometimes', 'numeric', 'min:0'],
            'commission' => ['sometimes', 'numeric', 'min:0'],
        ]);

        $companyId = $this->tenantCompanyId($request->user()) ?? Company::active()->id;
        if (Package::withTrashed()->where('company_id', $companyId)->where('package_code', $data['package_code'])->exists()) {
            throw ValidationException::withMessages(['package_code' => ['Package code already exists.']]);
        }

        $pkg = Package::create([
            'company_id' => $companyId,
            ...$data,
            'status' => 'draft',
            'approval_status' => 'pending',
        ]);

        $this->auditService->log('package.create', 'package', $pkg->id, null, $pkg->toArray());
        $canSeeCosts = $request->user()->hasPermission('packages', 'reveal');

        return response()->json(['data' => $this->formatPackage($pkg, $canSeeCosts)], 201);
    }

    public function show(Request $request, Package $package): JsonResponse
    {
        $this->ensureSameTenant($package, $request->user());
        $package->load([
            'days.destination:id,name',
            'days.hotel:id,name',
            'services.vendor:id,name',
            'services.hotel:id,name',
            'services.vendorRate:id,service,room_category,meal_plan,rate,extra_person_rate,child_without_bed_rate',
            'destinations:id,name',
        ]);
        $canSeeCosts = $request->user()->hasPermission('packages', 'reveal');

        return response()->json(['data' => $this->formatPackageDetail($package, $canSeeCosts)]);
    }

    public function update(Request $request, Package $package): JsonResponse
    {
        $this->ensureSameTenant($package, $request->user());
        $data = $request->validate([
            'name' => ['sometimes', 'string', 'max:200'],
            'category' => ['sometimes', 'in:domestic,international'],
            'duration_days' => ['sometimes', 'integer', 'min:1', 'max:90'],
            'duration_nights' => ['sometimes', 'integer', 'min:0', 'max:90'],
            'hotel_category' => ['nullable', 'string', 'max:60'],
            'meal_plan' => ['nullable', 'in:EP,CP,MAP,AP'],
            'status' => ['sometimes', 'in:draft,active,inactive'],
            'approval_status' => ['sometimes', 'in:pending,approved,rejected'],
            'markup' => ['sometimes', 'numeric', 'min:0'],
            'discount' => ['sometimes', 'numeric', 'min:0'],
            'commission' => ['sometimes', 'numeric', 'min:0'],
        ]);

        $before = $package->toArray();
        $package->update($data);
        if ($package->services()->exists() || isset($data['markup']) || isset($data['discount']) || isset($data['commission'])) {
            $this->pricingService->calculateTotals($package->fresh());
        }
        $this->auditService->log('package.update', 'package', $package->id, $before, $package->fresh()->toArray());

        $canSeeCosts = $request->user()->hasPermission('packages', 'reveal');
        return response()->json(['data' => $this->formatPackageDetail($package->fresh([
            'days.destination:id,name',
            'days.hotel:id,name',
            'services.vendor:id,name',
            'services.hotel:id,name',
            'services.vendorRate:id,service,room_category,meal_plan,rate,extra_person_rate,child_without_bed_rate',
            'destinations:id,name',
        ]), $canSeeCosts)]);
    }

    public function destroy(Request $request, Package $package): JsonResponse
    {
        $this->ensureSameTenant($package, $request->user());
        $before = $package->toArray();
        $package->delete();
        $this->auditService->log('package.delete', 'package', $package->id, $before, null);

        return response()->json(['data' => ['deleted' => true]]);
    }

    public function addDay(Request $request, Package $package): JsonResponse
    {
        $this->ensureSameTenant($package, $request->user());
        $data = $request->validate([
            'day_no' => ['required', 'integer', 'min:1', 'max:90'],
            'destination_id' => ['nullable', 'uuid', 'exists:destinations,id'],
            'hotel_id' => ['nullable', 'uuid', 'exists:hotels,id'],
            'title' => ['nullable', 'string', 'max:180'],
            'sightseeing' => ['nullable', 'string', 'max:2000'],
            'activities' => ['nullable', 'string', 'max:2000'],
            'meals' => ['nullable', 'string', 'max:120'],
            'transport' => ['nullable', 'string', 'max:120'],
            'description' => ['nullable', 'string', 'max:4000'],
        ]);

        // X-09: duplicate day number rejected
        if (PackageDay::where('package_id', $package->id)->where('day_no', $data['day_no'])->exists()) {
            throw ValidationException::withMessages([
                'day_no' => ["Day {$data['day_no']} already exists in this package."],
            ]);
        }

        $day = PackageDay::create([
            'package_id' => $package->id,
            ...$data,
        ]);

        $this->auditService->log('package.day_add', 'package_day', $day->id, null, $day->toArray());

        return response()->json(['data' => $day->fresh(['destination:id,name', 'hotel:id,name'])], 201);
    }

    public function updateDay(Request $request, PackageDay $day): JsonResponse
    {
        $this->ensureSameTenant($day->package, $request->user());
        $data = $request->validate([
            'destination_id' => ['nullable', 'uuid', 'exists:destinations,id'],
            'hotel_id' => ['nullable', 'uuid', 'exists:hotels,id'],
            'title' => ['nullable', 'string', 'max:180'],
            'sightseeing' => ['nullable', 'string', 'max:2000'],
            'activities' => ['nullable', 'string', 'max:2000'],
            'meals' => ['nullable', 'string', 'max:120'],
            'transport' => ['nullable', 'string', 'max:120'],
            'description' => ['nullable', 'string', 'max:4000'],
        ]);

        $day->update($data);
        $this->auditService->log('package.day_update', 'package_day', $day->id, null, $day->fresh()->toArray());

        return response()->json(['data' => $day->fresh(['destination:id,name', 'hotel:id,name'])]);
    }

    public function destroyDay(Request $request, PackageDay $day): JsonResponse
    {
        $package = $day->package;
        $this->ensureSameTenant($package, $request->user());
        $day->delete();
        // Renumber remaining days sequentially starting from 1
        $remaining = $package->days()->orderBy('day_no')->get();
        foreach ($remaining as $idx => $d) {
            if ((int) $d->day_no !== $idx + 1) {
                $d->update(['day_no' => $idx + 1]);
            }
        }
        $this->auditService->log('package.day_delete', 'package_day', $day->id);

        return response()->json(['data' => ['deleted' => true]]);
    }

    public function reorderDays(Request $request, Package $package): JsonResponse
    {
        $this->ensureSameTenant($package, $request->user());
        $data = $request->validate([
            'day_ids' => ['required', 'array', 'min:1'],
            'day_ids.*' => ['uuid'],
        ]);

        $submittedIds = array_values($data['day_ids']);
        if (count($submittedIds) !== count(array_unique($submittedIds))) {
            throw ValidationException::withMessages([
                'day_ids' => ['Duplicate day IDs are not allowed when reordering itinerary days.'],
            ]);
        }

        DB::transaction(function () use ($package, $submittedIds) {
            $existingIds = PackageDay::where('package_id', $package->id)
                ->lockForUpdate()
                ->pluck('id')
                ->all();

            $extra = array_values(array_diff($submittedIds, $existingIds));
            if (!empty($extra)) {
                throw ValidationException::withMessages([
                    'day_ids' => ['One or more day IDs do not belong to this package or were already deleted (stale itinerary). Please refresh and try again.'],
                ]);
            }

            $missing = array_values(array_diff($existingIds, $submittedIds));
            if (!empty($missing)) {
                throw ValidationException::withMessages([
                    'day_ids' => ['All itinerary days of this package must be included exactly once when reordering. Please refresh and try again.'],
                ]);
            }

            // Offset first to avoid unique (package_id, day_no) collision
            foreach ($submittedIds as $idx => $dayId) {
                PackageDay::where('package_id', $package->id)
                    ->where('id', $dayId)
                    ->update(['day_no' => 10000 + $idx + 1]);
            }
            foreach ($submittedIds as $idx => $dayId) {
                PackageDay::where('package_id', $package->id)
                    ->where('id', $dayId)
                    ->update(['day_no' => $idx + 1]);
            }
        });

        $this->auditService->log('package.days_reorder', 'package', $package->id, null, ['day_ids' => $data['day_ids']]);

        return response()->json(['data' => $package->days()->get()]);
    }

    public function addCost(Request $request, Package $package): JsonResponse
    {
        $this->ensureSameTenant($package, $request->user());
        $data = $request->validate([
            'service_type' => ['required', 'in:hotel,transport,flight,activity,guide,visa,other'],
            'vendor_id' => ['nullable', 'uuid', 'exists:vendors,id'],
            'hotel_id' => ['nullable', 'uuid', 'exists:hotels,id'],
            'vendor_rate_id' => ['nullable', 'uuid', 'exists:vendor_rates,id'],
            'tax_code_id' => ['nullable', 'uuid', 'exists:tax_codes,id'],
            'description' => ['required', 'string', 'max:255'],
            'room_category' => ['nullable', 'string', 'max:100'],
            'meal_plan' => ['nullable', 'in:EP,CP,MAP,AP'],
            'vehicle_category' => ['nullable', 'string', 'max:100'],
            'season_name' => ['nullable', 'string', 'max:60'],
            'quantity' => ['required', 'numeric', 'min:0.01'],
            'unit' => ['required', 'string', 'max:30'],
            'nights_days' => ['required', 'integer', 'min:1', 'max:90'],
            'extra_persons' => ['sometimes', 'integer', 'min:0', 'max:50'],
            'unit_cost' => ['required', 'numeric', 'min:0'],
            'extra_person_rate' => ['sometimes', 'numeric', 'min:0'],
            'children_no_bed' => ['sometimes', 'integer', 'min:0', 'max:50'],
            'child_count' => ['sometimes', 'integer', 'min:0', 'max:500'],
            'child_without_bed_rate' => ['sometimes', 'numeric', 'min:0'],
            'child_rate' => ['sometimes', 'numeric', 'min:0'],
            'taxable_treatment' => ['sometimes', 'in:standard,exempt,zero_rated'],
        ]);

        $totalCost = $this->pricingService->computeLineTotal(
            (string) $data['quantity'],
            (int) $data['nights_days'],
            (string) $data['unit_cost'],
            (int) ($data['extra_persons'] ?? 0),
            (string) ($data['extra_person_rate'] ?? '0.00'),
            (int) ($data['children_no_bed'] ?? 0),
            (string) ($data['child_without_bed_rate'] ?? '0.00'),
            (int) ($data['child_count'] ?? 0),
            (string) ($data['child_rate'] ?? '0.00')
        );

        $svc = PackageService::create([
            'package_id' => $package->id,
            ...$data,
            'extra_persons' => (int) ($data['extra_persons'] ?? 0),
            'extra_person_rate' => $data['extra_person_rate'] ?? '0.00',
            'children_no_bed' => (int) ($data['children_no_bed'] ?? 0),
            'child_count' => (int) ($data['child_count'] ?? 0),
            'child_without_bed_rate' => $data['child_without_bed_rate'] ?? '0.00',
            'child_rate' => $data['child_rate'] ?? '0.00',
            'total_cost' => $totalCost,
        ]);

        $totals = $this->pricingService->calculateTotals($package->fresh());
        $this->auditService->log('package.cost_add', 'package_service', $svc->id, null, $svc->toArray());

        return response()->json([
            'data' => [
                'service' => $svc->fresh(['vendor:id,name', 'hotel:id,name']),
                'totals' => $totals,
            ],
        ], 201);
    }

    public function updateCost(Request $request, PackageService $service): JsonResponse
    {
        $this->ensureSameTenant($service->package, $request->user());
        $data = $request->validate([
            'service_type' => ['sometimes', 'in:hotel,transport,flight,activity,guide,visa,other'],
            'vendor_id' => ['nullable', 'uuid', 'exists:vendors,id'],
            'hotel_id' => ['nullable', 'uuid', 'exists:hotels,id'],
            'vendor_rate_id' => ['nullable', 'uuid', 'exists:vendor_rates,id'],
            'tax_code_id' => ['nullable', 'uuid', 'exists:tax_codes,id'],
            'description' => ['sometimes', 'string', 'max:255'],
            'room_category' => ['nullable', 'string', 'max:100'],
            'meal_plan' => ['nullable', 'in:EP,CP,MAP,AP'],
            'vehicle_category' => ['nullable', 'string', 'max:100'],
            'season_name' => ['nullable', 'string', 'max:60'],
            'quantity' => ['sometimes', 'numeric', 'min:0.01'],
            'unit' => ['sometimes', 'string', 'max:30'],
            'nights_days' => ['sometimes', 'integer', 'min:1', 'max:90'],
            'extra_persons' => ['sometimes', 'integer', 'min:0', 'max:50'],
            'unit_cost' => ['sometimes', 'numeric', 'min:0'],
            'extra_person_rate' => ['sometimes', 'numeric', 'min:0'],
            'children_no_bed' => ['sometimes', 'integer', 'min:0', 'max:50'],
            'child_count' => ['sometimes', 'integer', 'min:0', 'max:500'],
            'child_without_bed_rate' => ['sometimes', 'numeric', 'min:0'],
            'child_rate' => ['sometimes', 'numeric', 'min:0'],
            'taxable_treatment' => ['sometimes', 'in:standard,exempt,zero_rated'],
        ]);

        $svc = $service->fill($data);
        $svc->total_cost = $this->pricingService->computeLineTotal(
            (string) $svc->quantity,
            (int) $svc->nights_days,
            (string) $svc->unit_cost,
            (int) ($svc->extra_persons ?? 0),
            (string) ($svc->extra_person_rate ?? '0.00'),
            (int) ($svc->children_no_bed ?? 0),
            (string) ($svc->child_without_bed_rate ?? '0.00'),
            (int) ($svc->child_count ?? 0),
            (string) ($svc->child_rate ?? '0.00')
        );
        $svc->save();

        $totals = $svc->package ? $this->pricingService->calculateTotals($svc->package->fresh()) : null;
        $this->auditService->log('package.cost_update', 'package_service', $svc->id, null, $svc->toArray());

        return response()->json([
            'data' => [
                'service' => $svc->fresh(['vendor:id,name', 'hotel:id,name']),
                'totals' => $totals,
            ],
        ]);
    }

    public function destroyCost(Request $request, PackageService $service): JsonResponse
    {
        $package = $service->package;
        $this->ensureSameTenant($package, $request->user());
        $service->delete();
        $totals = $package ? $this->pricingService->calculateTotals($package->fresh()) : null;
        $this->auditService->log('package.cost_delete', 'package_service', $service->id);

        return response()->json([
            'data' => [
                'deleted' => true,
                'totals' => $totals,
            ],
        ]);
    }

    public function calculate(Request $request, Package $package): JsonResponse
    {
        $this->ensureSameTenant($package, $request->user());
        $data = $request->validate([
            'markup' => ['sometimes', 'numeric', 'min:0'],
            'discount' => ['sometimes', 'numeric', 'min:0'],
            'commission' => ['sometimes', 'numeric', 'min:0'],
        ]);

        if (!empty($data)) {
            $package->update($data);
        }

        $totals = $this->pricingService->calculateTotals($package->fresh());
        $canSeeCosts = $request->user()->hasPermission('packages', 'reveal');

        if (!$canSeeCosts) {
            return response()->json([
                'data' => [
                    'selling_price' => $totals['selling_price'],
                    'discount' => $totals['discount'],
                ],
            ]);
        }

        return response()->json(['data' => $totals]);
    }

    public function preview(Request $request, Package $package): JsonResponse
    {
        $this->ensureSameTenant($package, $request->user());
        $package->load(['days.destination:id,name', 'days.hotel:id,name']);

        // Client-facing preview NEVER exposes internal costs or margins
        return response()->json([
            'data' => [
                'id' => $package->id,
                'package_code' => $package->package_code,
                'name' => $package->name,
                'category' => $package->category,
                'duration_days' => $package->duration_days,
                'duration_nights' => $package->duration_nights,
                'hotel_category' => $package->hotel_category,
                'meal_plan' => $package->meal_plan,
                'selling_price' => $package->selling_price,
                'days' => $package->days,
            ],
        ]);
    }

    public function clone(Request $request, Package $package): JsonResponse
    {
        $this->ensureSameTenant($package, $request->user());
        $data = $request->validate([
            'package_code' => ['required', 'string', 'max:40'],
            'name' => ['sometimes', 'string', 'max:200'],
        ]);

        if (Package::withTrashed()->where('company_id', $package->company_id)->where('package_code', $data['package_code'])->exists()) {
            throw ValidationException::withMessages(['package_code' => ['Package code already exists.']]);
        }

        $cloned = DB::transaction(function () use ($package, $data) {
            $newPkg = $package->replicate();
            $newPkg->package_code = $data['package_code'];
            $newPkg->name = $data['name'] ?? ($package->name . ' (Copy)');
            $newPkg->status = 'draft';
            $newPkg->approval_status = 'pending';
            $newPkg->save();

            foreach ($package->days as $day) {
                $newDay = $day->replicate();
                $newDay->package_id = $newPkg->id;
                $newDay->save();
            }

            foreach ($package->services as $svc) {
                $newSvc = $svc->replicate();
                $newSvc->package_id = $newPkg->id;
                $newSvc->save();
            }

            return $newPkg;
        });

        $this->auditService->log('package.clone', 'package', $cloned->id, ['source_id' => $package->id], $cloned->toArray());
        $canSeeCosts = $request->user()->hasPermission('packages', 'reveal');

        return response()->json(['data' => $this->formatPackage($cloned, $canSeeCosts)], 201);
    }

    private function formatPackage(Package $p, bool $canSeeCosts): array
    {
        $base = [
            'id' => $p->id,
            'package_code' => $p->package_code,
            'name' => $p->name,
            'category' => $p->category,
            'duration_days' => $p->duration_days,
            'duration_nights' => $p->duration_nights,
            'hotel_category' => $p->hotel_category,
            'meal_plan' => $p->meal_plan,
            'status' => $p->status,
            'discount' => $p->discount,
            'selling_price' => $p->selling_price,
            'approval_status' => $p->approval_status,
            'created_at' => $p->created_at?->toIso8601String(),
        ];

        if (isset($p->days_count)) {
            $base['days_count'] = (int) $p->days_count;
        }
        if (isset($p->services_count)) {
            $base['services_count'] = (int) $p->services_count;
        }
        if ($p->relationLoaded('destinations')) {
            $base['destinations'] = $p->destinations->map(fn ($d) => ['id' => $d->id, 'name' => $d->name])->values()->all();
        }

        if ($canSeeCosts) {
            $base['markup'] = $p->markup;
            $base['commission'] = $p->commission;
        }

        return $base;
    }

    private function formatPackageDetail(Package $p, bool $canSeeCosts): array
    {
        $base = $this->formatPackage($p, $canSeeCosts);
        $base['days'] = $p->days;
        $base['destinations'] = $p->destinations;

        if ($canSeeCosts) {
            $base['services'] = $p->services;
            $totals = $this->pricingService->calculateTotals($p, false);
            $base['totals'] = $totals;
        }

        return $base;
    }
}
