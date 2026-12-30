<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Company;
use App\Models\Destination;
use App\Models\Driver;
use App\Models\Hotel;
use App\Models\LeadSource;
use App\Models\Vehicle;
use App\Services\AuditService;
use App\Services\AuthService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class SupplyMasterController extends Controller
{
    public function __construct(
        private readonly AuditService $auditService,
        private readonly AuthService $authService
    ) {}

    // Destinations
    public function destinations(Request $request): JsonResponse
    {
        $rows = $this->scopeCompany(Destination::query(), $request->user())->orderBy('name')->get();
        return response()->json(['data' => $rows]);
    }

    public function storeDestination(Request $request): JsonResponse
    {
        $data = $request->validate([
            'parent_destination_id' => ['nullable', 'uuid', 'exists:destinations,id'],
            'name' => ['required', 'string', 'max:120'],
            'state_country_label' => ['required', 'string', 'max:120'],
        ]);

        $companyId = Company::active()->id;
        $exists = Destination::where('company_id', $companyId)
            ->where('parent_destination_id', $data['parent_destination_id'] ?? null)
            ->where('name', $data['name'])
            ->exists();

        if ($exists) {
            throw ValidationException::withMessages(['name' => ['Destination already exists in this parent scope.']]);
        }

        $dest = Destination::create(['company_id' => $companyId, ...$data]);
        $this->auditService->log('destination.create', 'destination', $dest->id, null, $dest->toArray());
        return response()->json(['data' => $dest], 201);
    }

    public function destroyDestination(Request $request, Destination $destination): JsonResponse
    {
        $this->ensureSameTenant($destination, $request->user());
        $destination->delete();
        $this->auditService->log('destination.delete', 'destination', $destination->id);
        return response()->json(['data' => ['message' => 'Destination deleted.']]);
    }

    // Hotels
    public function hotels(Request $request): JsonResponse
    {
        return response()->json([
            'data' => $this->scopeCompany(
                Hotel::with([
                    'vendor:id,name,vendor_code',
                    'destination:id,name',
                    'rates' => fn ($q) => $q->orderBy('room_category')->orderBy('meal_plan')->orderBy('effective_from'),
                ]),
                $request->user()
            )->orderBy('name')->get(),
        ]);
    }

    public function storeHotel(Request $request): JsonResponse
    {
        $data = $request->validate([
            'vendor_id' => ['required', 'uuid', 'exists:vendors,id'],
            'destination_id' => ['nullable', 'uuid', 'exists:destinations,id'],
            'name' => ['required', 'string', 'max:180'],
            'category' => ['required', 'in:standard,deluxe,super_deluxe,premium,luxury,resort,boutique,2_star,3_star,4_star,5_star'],
            'address' => ['nullable', 'string', 'max:500'],
            'contact' => ['nullable', 'string', 'max:150'],
        ]);

        $companyId = $this->tenantCompanyId($request->user()) ?? Company::active()->id;
        $hotel = Hotel::create(['company_id' => $companyId, ...$data]);
        $this->auditService->log('hotel.create', 'hotel', $hotel->id, null, $hotel->toArray());
        return response()->json(['data' => $hotel->load(['vendor:id,name', 'destination:id,name'])], 201);
    }

    public function updateHotel(Request $request, Hotel $hotel): JsonResponse
    {
        $this->ensureSameTenant($hotel, $request->user());
        $data = $request->validate([
            'destination_id' => ['nullable', 'uuid', 'exists:destinations,id'],
            'name' => ['sometimes', 'string', 'max:180'],
            'category' => ['sometimes', 'in:standard,deluxe,super_deluxe,premium,luxury,resort,boutique,2_star,3_star,4_star,5_star'],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        $before = $hotel->toArray();
        $hotel->update($data);
        $this->auditService->log('hotel.update', 'hotel', $hotel->id, $before, $hotel->fresh()->toArray());
        return response()->json(['data' => $hotel->fresh(['vendor:id,name,vendor_code', 'destination:id,name'])]);
    }

    // Vehicles
    public function vehicles(Request $request): JsonResponse
    {
        return response()->json(['data' => $this->scopeCompany(Vehicle::with('vendor:id,name'), $request->user())->orderBy('registration_no')->get()]);
    }

    public function storeVehicle(Request $request): JsonResponse
    {
        $data = $request->validate([
            'vendor_id' => ['required', 'uuid', 'exists:vendors,id'],
            'category' => ['required', 'in:sedan,suv,tempo_traveller,coach'],
            'registration_no' => ['required', 'string', 'max:30'],
            'capacity' => ['required', 'integer', 'min:1', 'max:80'],
            'status' => ['sometimes', 'in:active,maintenance,inactive'],
        ]);

        $company = Company::active();
        $regNo = strtoupper(preg_replace('/\s+/', '', $data['registration_no']));
        if (Vehicle::withTrashed()->where('company_id', $company->id)->where('registration_no', $regNo)->exists()) {
            throw ValidationException::withMessages(['registration_no' => ['Vehicle registration number already exists.']]);
        }

        $vehicle = Vehicle::create([
            'company_id' => $company->id,
            ...$data,
            'registration_no' => $regNo,
        ]);
        $this->auditService->log('vehicle.create', 'vehicle', $vehicle->id, null, $vehicle->toArray());
        return response()->json(['data' => $vehicle->load('vendor:id,name')], 201);
    }

    // Drivers (restricted data)
    public function drivers(Request $request): JsonResponse
    {
        $drivers = $this->scopeCompany(Driver::with('vendor:id,name'), $request->user())->orderBy('name')->get()->map(fn (Driver $d) => [
            'id' => $d->id,
            'vendor_id' => $d->vendor_id,
            'vendor' => $d->vendor,
            'name' => $d->name,
            'mobile' => $d->mobile,
            'licence_ref_masked' => $d->maskedLicenceRef(),
            'licence_expiry' => $d->licence_expiry->format('Y-m-d'),
            'status' => $d->status,
        ]);
        return response()->json(['data' => $drivers]);
    }

    public function storeDriver(Request $request): JsonResponse
    {
        $data = $request->validate([
            'vendor_id' => ['required', 'uuid', 'exists:vendors,id'],
            'name' => ['required', 'string', 'max:150'],
            'mobile' => ['required', 'string', 'regex:/^\+?[\d\s\-()]{8,20}$/', 'max:20'],
            'licence_ref' => ['required', 'string', 'max:60'],
            'licence_expiry' => ['required', 'date'],
            'status' => ['sometimes', 'in:active,inactive,suspended'],
        ]);

        $driver = Driver::create([
            'company_id' => Company::active()->id,
            ...$data,
            'mobile' => $this->authService->normalizeMobile($data['mobile']),
        ]);

        $this->auditService->log('driver.create', 'driver', $driver->id, null, [
            'name' => $driver->name,
            'licence_ref_masked' => $driver->maskedLicenceRef(),
        ]);

        return response()->json([
            'data' => [
                'id' => $driver->id,
                'vendor_id' => $driver->vendor_id,
                'name' => $driver->name,
                'mobile' => $driver->mobile,
                'licence_ref_masked' => $driver->maskedLicenceRef(),
                'licence_expiry' => $driver->licence_expiry->format('Y-m-d'),
                'status' => $driver->status,
            ],
        ], 201);
    }

    public function revealDriverLicence(Request $request, Driver $driver): JsonResponse
    {
        $this->ensureSameTenant($driver, $request->user());
        $this->auditService->log('driver.licence_reveal', 'driver', $driver->id, null, [
            'revealed_by' => $request->user()->id,
        ]);

        return response()->json([
            'data' => [
                'driver_id' => $driver->id,
                'licence_ref' => $driver->licence_ref,
            ],
        ]);
    }

    // Lead Sources
    public function leadSources(Request $request): JsonResponse
    {
        return response()->json(['data' => $this->scopeCompany(LeadSource::query(), $request->user())->orderBy('name')->get()]);
    }

    public function storeLeadSource(Request $request): JsonResponse
    {
        $data = $request->validate(['name' => ['required', 'string', 'max:80']]);
        $companyId = Company::active()->id;
        if (LeadSource::where('company_id', $companyId)->where('name', $data['name'])->exists()) {
            throw ValidationException::withMessages(['name' => ['Lead source already exists.']]);
        }
        $src = LeadSource::create(['company_id' => $companyId, 'name' => $data['name']]);
        $this->auditService->log('lead_source.create', 'lead_source', $src->id, null, $src->toArray());
        return response()->json(['data' => $src], 201);
    }
}
