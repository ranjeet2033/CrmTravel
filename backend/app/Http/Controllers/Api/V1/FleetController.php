<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Account;
use App\Models\AccountingPeriod;
use App\Models\AuditLog;
use App\Models\Company;
use App\Models\Driver;
use App\Models\FleetDriverSettlement;
use App\Models\FleetDriverTransaction;
use App\Models\FleetExpense;
use App\Models\FleetFuelLog;
use App\Models\FleetMaintenanceLog;
use App\Models\FleetMeterLog;
use App\Models\FleetTrip;
use App\Models\User;
use App\Models\Vehicle;
use App\Models\Vendor;
use App\Services\AccountingService;
use App\Services\AuditService;
use App\Services\AuthService;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpKernel\Exception\HttpException;

class FleetController extends Controller
{
    public function __construct(
        private readonly AuditService $auditService,
        private readonly AuthService $authService,
        private readonly AccountingService $accountingService
    ) {}

    private function resolveFleetVendor(string $companyId, ?string $vendorId): string
    {
        if ($vendorId) {
            return $vendorId;
        }
        $own = Vendor::firstOrCreate(
            ['company_id' => $companyId, 'vendor_code' => 'OWN-FLEET'],
            [
                'name' => 'Own Fleet (Internal)',
                'category' => 'transport',
                'contact' => 'Fleet Manager',
                'mobile' => '9999999999',
                'status' => 'active',
            ]
        );
        return $own->id;
    }

    private function nextCode(string $companyId, string $table, string $column, string $prefix): string
    {
        $count = DB::table($table)->where('company_id', $companyId)->count() + 1;
        $candidate = sprintf('%s-%04d', $prefix, $count);
        while (DB::table($table)->where('company_id', $companyId)->where($column, $candidate)->exists()) {
            $count++;
            $candidate = sprintf('%s-%04d', $prefix, $count);
        }
        return $candidate;
    }

    /**
     * Post a balanced double-entry journal for fleet transactions when COA + open period are configured.
     */
    private function tryPostFleetJournal(
        string $companyId,
        string $voucherType,
        string $voucherDate,
        string $narration,
        string $sourceType,
        string $sourceId,
        string $debitCode,
        string $creditCode,
        string $amount,
        User $actor
    ): ?string {
        if (bccomp($amount, '0.00', 2) <= 0) {
            return null;
        }
        $period = AccountingPeriod::where('company_id', $companyId)
            ->where('period_start', '<=', $voucherDate)
            ->where('period_end', '>=', $voucherDate)
            ->where('is_locked', false)
            ->first();
        if (!$period) {
            return null;
        }
        $drAcc = Account::where('company_id', $companyId)->where('account_code', $debitCode)->first();
        $crAcc = Account::where('company_id', $companyId)->where('account_code', $creditCode)->first();
        if (!$drAcc || !$crAcc) {
            return null;
        }

        $draft = $this->accountingService->createDraft([
            'voucher_type' => $voucherType,
            'voucher_date' => $voucherDate,
            'narration' => $narration,
            'source_type' => $sourceType,
            'source_id' => $sourceId,
            'lines' => [
                ['account_id' => $drAcc->id, 'debit' => $amount, 'credit' => '0.00'],
                ['account_id' => $crAcc->id, 'debit' => '0.00', 'credit' => $amount],
            ],
        ], $actor);

        $posted = $this->accountingService->post($draft, $actor, true);
        return $posted->id;
    }

    private function paymentCreditAccountCode(string $mode): string
    {
        return match (strtolower($mode)) {
            'cash', 'driver_paid' => '1100',
            default => '1200',
        };
    }

    // 2. Main Fleet Dashboard
    public function dashboard(Request $request): JsonResponse
    {
        $user = $request->user();
        $from = $request->input('from', now('Asia/Kolkata')->startOfMonth()->toDateString());
        $to = $request->input('to', now('Asia/Kolkata')->toDateString());
        $today = now('Asia/Kolkata')->toDateString();

        $vehicles = $this->scopeCompany(Vehicle::query(), $user)->get();
        $drivers = $this->scopeCompany(Driver::query(), $user)->get();

        $activeTripVehicleIds = $this->scopeCompany(FleetTrip::whereIn('status', ['assigned', 'accepted', 'started']), $user)
            ->whereNotNull('vehicle_id')
            ->pluck('vehicle_id')
            ->unique();
        $onDutyDriverIds = $this->scopeCompany(FleetTrip::whereIn('status', ['assigned', 'accepted', 'started']), $user)
            ->whereNotNull('driver_id')
            ->pluck('driver_id')
            ->unique();

        $todayTrips = $this->scopeCompany(FleetTrip::whereDate('scheduled_start', $today), $user)->get();
        $periodTrips = $this->scopeCompany(
            FleetTrip::whereDate('scheduled_start', '>=', $from)->whereDate('scheduled_start', '<=', $to),
            $user
        )->get();

        $monthlyRevenue = number_format((float) $periodTrips->where('status', '!=', 'cancelled')->sum('agreed_amount'), 2, '.', '');
        $customerBalance = number_format((float) $periodTrips->where('status', '!=', 'cancelled')->sum('balance_amount'), 2, '.', '');

        $fuelCost = number_format((float) $this->scopeCompany(
            FleetFuelLog::whereDate('fuel_date', '>=', $from)->whereDate('fuel_date', '<=', $to),
            $user
        )->sum('total_amount'), 2, '.', '');

        $otherExpenses = number_format((float) $this->scopeCompany(
            FleetExpense::where('status', '!=', 'rejected')
                ->where('category', '!=', 'fuel')
                ->whereDate('expense_date', '>=', $from)
                ->whereDate('expense_date', '<=', $to),
            $user
        )->sum('amount'), 2, '.', '');

        $maintenanceCost = number_format((float) $this->scopeCompany(
            FleetMaintenanceLog::whereDate('service_date', '>=', $from)->whereDate('service_date', '<=', $to),
            $user
        )->sum('total_cost'), 2, '.', '');

        $driverSalaryPaid = number_format((float) $this->scopeCompany(
            FleetDriverSettlement::where('status', 'paid')
                ->whereDate('settlement_date', '>=', $from)
                ->whereDate('settlement_date', '<=', $to),
            $user
        )->sum('net_payable'), 2, '.', '');

        $pendingDriverSettlements = number_format((float) $this->scopeCompany(
            FleetDriverSettlement::where('status', 'draft'),
            $user
        )->sum('net_payable'), 2, '.', '');

        $totalOperatingCost = bcadd(bcadd($fuelCost, $otherExpenses, 2), bcadd($maintenanceCost, $driverSalaryPaid, 2), 2);
        $operatingProfit = bcsub($monthlyRevenue, $totalOperatingCost, 2);

        $alertCutoff = Carbon::now('Asia/Kolkata')->addDays(30)->toDateString();
        $expiringItems = [];
        foreach ($vehicles as $v) {
            foreach ([
                'insurance_expiry' => 'Insurance',
                'fitness_expiry' => 'Fitness',
                'permit_expiry' => 'Permit',
                'puc_expiry' => 'PUC',
                'token_tax_expiry' => 'Token / Tax',
            ] as $field => $label) {
                if ($v->$field && $v->$field->toDateString() <= $alertCutoff) {
                    $expiringItems[] = [
                        'entity_type' => 'vehicle',
                        'entity_name' => $v->registration_no,
                        'document' => $label,
                        'expiry_date' => $v->$field->toDateString(),
                        'is_overdue' => $v->$field->toDateString() < $today,
                    ];
                }
            }
        }
        foreach ($drivers as $d) {
            if ($d->licence_expiry && $d->licence_expiry->toDateString() <= $alertCutoff) {
                $expiringItems[] = [
                    'entity_type' => 'driver',
                    'entity_name' => $d->name,
                    'document' => 'Driving Licence',
                    'expiry_date' => $d->licence_expiry->toDateString(),
                    'is_overdue' => $d->licence_expiry->toDateString() < $today,
                ];
            }
        }

        $maintenanceDue = $this->scopeCompany(FleetMaintenanceLog::with('vehicle:id,registration_no'), $user)
            ->whereNotNull('next_service_date')
            ->whereDate('next_service_date', '<=', $alertCutoff)
            ->orderBy('next_service_date')
            ->get()
            ->map(fn ($m) => [
                'entity_type' => 'maintenance',
                'entity_name' => $m->vehicle?->registration_no ?? 'Vehicle',
                'document' => "Next {$m->service_type}",
                'expiry_date' => $m->next_service_date->toDateString(),
                'is_overdue' => $m->next_service_date->toDateString() < $today,
            ])->all();

        return response()->json([
            'data' => [
                'from' => $from,
                'to' => $to,
                'vehicles' => [
                    'total' => $vehicles->count(),
                    'active' => $vehicles->where('status', 'active')->count(),
                    'available' => $vehicles->where('status', 'active')->filter(fn ($v) => !$activeTripVehicleIds->contains($v->id))->count(),
                    'on_trip' => $activeTripVehicleIds->count(),
                    'maintenance' => $vehicles->where('status', 'maintenance')->count(),
                ],
                'drivers' => [
                    'total' => $drivers->count(),
                    'active' => $drivers->where('status', 'active')->count(),
                    'available' => $drivers->where('status', 'active')->where('employment_status', '!=', 'on_leave')->filter(fn ($d) => !$onDutyDriverIds->contains($d->id))->count(),
                    'on_duty' => $onDutyDriverIds->count(),
                    'on_leave' => $drivers->where('employment_status', 'on_leave')->count(),
                ],
                'today_trips' => [
                    'total' => $todayTrips->count(),
                    'pending' => $todayTrips->where('status', 'pending')->count(),
                    'assigned' => $todayTrips->whereIn('status', ['assigned', 'accepted'])->count(),
                    'started' => $todayTrips->where('status', 'started')->count(),
                    'completed' => $todayTrips->where('status', 'completed')->count(),
                ],
                'financials' => [
                    'monthly_revenue' => $monthlyRevenue,
                    'fuel_expenses' => $fuelCost,
                    'other_expenses' => $otherExpenses,
                    'maintenance_cost' => $maintenanceCost,
                    'driver_salary_paid' => $driverSalaryPaid,
                    'operating_profit' => $operatingProfit,
                    'pending_driver_payments' => $pendingDriverSettlements,
                    'customer_balances' => $customerBalance,
                ],
                'alerts' => array_merge($expiringItems, $maintenanceDue),
            ],
        ]);
    }

    // 3. Vehicle Management
    public function vehicles(Request $request): JsonResponse
    {
        $rows = $this->scopeCompany(
            Vehicle::with(['vendor:id,name', 'assignedDriver:id,name,mobile']),
            $request->user()
        )->orderBy('registration_no')->get();

        return response()->json(['data' => $rows]);
    }

    public function storeVehicle(Request $request): JsonResponse
    {
        $data = $request->validate([
            'vendor_id' => ['nullable', 'uuid', Rule::exists('vendors', 'id')->where('company_id', $this->tenantCompanyId($request->user()))],
            'category' => ['required', 'in:sedan,suv,tempo_traveller,coach,hatchback,luxury'],
            'make_model' => ['nullable', 'string', 'max:120'],
            'registration_no' => ['required', 'string', 'max:30'],
            'capacity' => ['required', 'integer', 'min:1', 'max:80'],
            'fuel_type' => ['sometimes', 'in:petrol,diesel,cng,electric,hybrid'],
            'ownership_type' => ['sometimes', 'in:company_owned,leased,attached'],
            'purchase_date' => ['nullable', 'date'],
            'purchase_value' => ['nullable', 'numeric', 'min:0'],
            'assigned_driver_id' => ['nullable', 'uuid', Rule::exists('drivers', 'id')->where('company_id', $this->tenantCompanyId($request->user()))],
            'insurance_expiry' => ['nullable', 'date'],
            'fitness_expiry' => ['nullable', 'date'],
            'permit_expiry' => ['nullable', 'date'],
            'puc_expiry' => ['nullable', 'date'],
            'token_tax_expiry' => ['nullable', 'date'],
            'current_odometer' => ['sometimes', 'integer', 'min:0'],
            'loan_lender' => ['nullable', 'string', 'max:120'],
            'loan_emi_amount' => ['sometimes', 'numeric', 'min:0'],
            'monthly_fixed_cost' => ['sometimes', 'numeric', 'min:0'],
            'monthly_depreciation' => ['sometimes', 'numeric', 'min:0'],
            'notes' => ['nullable', 'string', 'max:1000'],
            'photo_file_id' => ['nullable', 'uuid'],
            'documents_json' => ['nullable', 'array'],
            'status' => ['sometimes', 'in:active,maintenance,inactive'],
        ]);

        $companyId = $this->tenantCompanyId($request->user()) ?? Company::active()->id;
        $regNo = strtoupper(preg_replace('/\s+/', '', $data['registration_no']));
        if (Vehicle::withTrashed()->where('company_id', $companyId)->where('registration_no', $regNo)->exists()) {
            throw ValidationException::withMessages(['registration_no' => ['Vehicle registration number already exists.']]);
        }

        $vendorId = $this->resolveFleetVendor($companyId, $data['vendor_id'] ?? null);

        $vehicle = Vehicle::create([
            'company_id' => $companyId,
            ...$data,
            'vendor_id' => $vendorId,
            'vehicle_code' => $this->nextCode($companyId, 'vehicles', 'vehicle_code', 'VEH'),
            'registration_no' => $regNo,
        ]);

        $this->auditService->log('fleet.vehicle.create', 'vehicle', $vehicle->id, null, $vehicle->toArray());
        return response()->json(['data' => $vehicle->load(['vendor:id,name', 'assignedDriver:id,name,mobile'])], 201);
    }

    public function updateVehicle(Request $request, Vehicle $vehicle): JsonResponse
    {
        $this->ensureSameTenant($vehicle, $request->user());
        $data = $request->validate([
            'category' => ['sometimes', 'in:sedan,suv,tempo_traveller,coach,hatchback,luxury'],
            'make_model' => ['nullable', 'string', 'max:120'],
            'capacity' => ['sometimes', 'integer', 'min:1', 'max:80'],
            'fuel_type' => ['sometimes', 'in:petrol,diesel,cng,electric,hybrid'],
            'ownership_type' => ['sometimes', 'in:company_owned,leased,attached'],
            'purchase_date' => ['nullable', 'date'],
            'purchase_value' => ['nullable', 'numeric', 'min:0'],
            'assigned_driver_id' => ['nullable', 'uuid', Rule::exists('drivers', 'id')->where('company_id', $this->tenantCompanyId($request->user()))],
            'insurance_expiry' => ['nullable', 'date'],
            'fitness_expiry' => ['nullable', 'date'],
            'permit_expiry' => ['nullable', 'date'],
            'puc_expiry' => ['nullable', 'date'],
            'token_tax_expiry' => ['nullable', 'date'],
            'current_odometer' => ['sometimes', 'integer', 'min:0'],
            'loan_lender' => ['nullable', 'string', 'max:120'],
            'loan_emi_amount' => ['sometimes', 'numeric', 'min:0'],
            'monthly_fixed_cost' => ['sometimes', 'numeric', 'min:0'],
            'monthly_depreciation' => ['sometimes', 'numeric', 'min:0'],
            'status' => ['sometimes', 'in:active,maintenance,inactive'],
            'notes' => ['nullable', 'string', 'max:1000'],
            'photo_file_id' => ['nullable', 'uuid'],
            'documents_json' => ['nullable', 'array'],
        ]);

        $before = $vehicle->toArray();
        $vehicle->update($data);
        $this->auditService->log('fleet.vehicle.update', 'vehicle', $vehicle->id, $before, $vehicle->fresh()->toArray());
        return response()->json(['data' => $vehicle->fresh(['vendor:id,name', 'assignedDriver:id,name,mobile'])]);
    }

    public function vehicleLedger(Request $request, Vehicle $vehicle): JsonResponse
    {
        $this->ensureSameTenant($vehicle, $request->user());
        $from = $request->input('from');
        $to = $request->input('to');

        $entries = [];
        $tq = FleetTrip::where('vehicle_id', $vehicle->id)->where('status', '!=', 'cancelled');
        if ($from) $tq->whereDate('scheduled_start', '>=', $from);
        if ($to) $tq->whereDate('scheduled_start', '<=', $to);
        foreach ($tq->get() as $t) {
            $entries[] = [
                'date' => $t->scheduled_start->toDateString(),
                'type' => 'Trip Income',
                'ref' => $t->trip_no,
                'description' => "{$t->customer_name} ({$t->pickup_location} → {$t->drop_location})",
                'credit' => (string) $t->agreed_amount,
                'debit' => '0.00',
            ];
        }

        $fq = FleetFuelLog::where('vehicle_id', $vehicle->id);
        if ($from) $fq->whereDate('fuel_date', '>=', $from);
        if ($to) $fq->whereDate('fuel_date', '<=', $to);
        foreach ($fq->get() as $f) {
            $entries[] = [
                'date' => $f->fuel_date->toDateString(),
                'type' => 'Fuel',
                'ref' => $f->fuel_station ?: strtoupper($f->fuel_type),
                'description' => "{$f->quantity_litres} L @ ₹{$f->rate_per_unit} (Odo {$f->odometer_reading})",
                'credit' => '0.00',
                'debit' => (string) $f->total_amount,
            ];
        }

        $eq = FleetExpense::where('vehicle_id', $vehicle->id)->where('status', '!=', 'rejected');
        if ($from) $eq->whereDate('expense_date', '>=', $from);
        if ($to) $eq->whereDate('expense_date', '<=', $to);
        foreach ($eq->get() as $e) {
            $entries[] = [
                'date' => $e->expense_date->toDateString(),
                'type' => 'Expense: ' . ucfirst(str_replace('_', ' ', $e->category)),
                'ref' => $e->status,
                'description' => $e->description,
                'credit' => '0.00',
                'debit' => (string) $e->amount,
            ];
        }

        $mq = FleetMaintenanceLog::where('vehicle_id', $vehicle->id);
        if ($from) $mq->whereDate('service_date', '>=', $from);
        if ($to) $mq->whereDate('service_date', '<=', $to);
        foreach ($mq->get() as $m) {
            $entries[] = [
                'date' => $m->service_date->toDateString(),
                'type' => 'Maintenance',
                'ref' => $m->workshop_name ?: $m->service_type,
                'description' => $m->job_details,
                'credit' => '0.00',
                'debit' => (string) $m->total_cost,
            ];
        }

        usort($entries, fn ($a, $b) => strcmp($b['date'], $a['date']));
        $totalCredit = number_format((float) collect($entries)->sum('credit'), 2, '.', '');
        $totalDebit = number_format((float) collect($entries)->sum('debit'), 2, '.', '');

        return response()->json([
            'data' => [
                'vehicle' => $vehicle->load(['vendor:id,name', 'assignedDriver:id,name,mobile']),
                'entries' => $entries,
                'total_credit' => $totalCredit,
                'total_debit' => $totalDebit,
                'net_balance' => bcsub($totalCredit, $totalDebit, 2),
            ],
        ]);
    }

    // 4. Driver Management
    public function drivers(Request $request): JsonResponse
    {
        $drivers = $this->scopeCompany(Driver::with('vendor:id,name'), $request->user())
            ->orderBy('name')
            ->get();

        $tripStats = FleetTrip::whereIn('driver_id', $drivers->pluck('id'))
            ->where('status', '!=', 'cancelled')
            ->get()
            ->groupBy('driver_id');

        $txStats = FleetDriverTransaction::whereIn('driver_id', $drivers->pluck('id'))
            ->get()
            ->groupBy('driver_id');

        $mapped = $drivers->map(function (Driver $d) use ($tripStats, $txStats) {
            $dTrips = $tripStats->get($d->id, collect());
            $dTxs = $txStats->get($d->id, collect());
            $advances = (float) $dTxs->where('txn_type', 'advance_given')->sum('amount');
            $cashColl = (float) $dTxs->where('txn_type', 'cash_collected')->sum('amount');
            $reimb = (float) $dTxs->where('txn_type', 'reimbursement')->sum('amount');

            return [
                'id' => $d->id,
                'driver_code' => $d->driver_code,
                'vendor_id' => $d->vendor_id,
                'vendor' => $d->vendor,
                'user_id' => $d->user_id,
                'name' => $d->name,
                'mobile' => $d->mobile,
                'address' => $d->address,
                'emergency_contact' => $d->emergency_contact,
                'identity_ref_masked' => $d->maskedIdentityRef(),
                'photo_file_id' => $d->photo_file_id,
                'licence_ref_masked' => $d->maskedLicenceRef(),
                'licence_class' => $d->licence_class,
                'licence_expiry' => $d->licence_expiry->format('Y-m-d'),
                'joining_date' => $d->joining_date?->format('Y-m-d'),
                'status' => $d->status,
                'employment_status' => $d->employment_status ?? 'active',
                'salary_type' => $d->salary_type ?? 'monthly',
                'salary_rate' => $d->salary_rate ?? '0.00',
                'bank_name' => $d->bank_name,
                'bank_ifsc' => $d->bank_ifsc,
                'bank_account_masked' => $d->maskedBankAccount(),
                'trips_completed' => $dTrips->where('status', 'completed')->count(),
                'total_km' => (int) $dTrips->sum('total_km'),
                'revenue_generated' => number_format((float) $dTrips->sum('agreed_amount'), 2, '.', ''),
                'outstanding_advance' => number_format(max(0, $advances + $cashColl - $reimb), 2, '.', ''),
            ];
        });

        return response()->json(['data' => $mapped]);
    }

    public function storeDriver(Request $request): JsonResponse
    {
        $data = $request->validate([
            'vendor_id' => ['nullable', 'uuid', Rule::exists('vendors', 'id')->where('company_id', $this->tenantCompanyId($request->user()))],
            'user_id' => ['nullable', 'uuid', Rule::exists('users', 'id')->where('company_id', $this->tenantCompanyId($request->user()))],
            'name' => ['required', 'string', 'max:150'],
            'mobile' => ['required', 'string', 'regex:/^\+?[\d\s\-()]{8,20}$/', 'max:20'],
            'address' => ['nullable', 'string', 'max:500'],
            'emergency_contact' => ['nullable', 'string', 'max:60'],
            'identity_ref' => ['nullable', 'string', 'max:80'],
            'photo_file_id' => ['nullable', 'uuid'],
            'licence_ref' => ['required', 'string', 'max:60'],
            'licence_class' => ['nullable', 'string', 'max:40'],
            'licence_expiry' => ['required', 'date'],
            'joining_date' => ['nullable', 'date'],
            'status' => ['sometimes', 'in:active,inactive,suspended'],
            'employment_status' => ['sometimes', 'in:active,on_leave,inactive,terminated'],
            'salary_type' => ['sometimes', 'in:monthly,daily,per_trip,commission'],
            'salary_rate' => ['sometimes', 'numeric', 'min:0'],
            'bank_name' => ['nullable', 'string', 'max:100'],
            'bank_ifsc' => ['nullable', 'string', 'max:20'],
            'bank_account_no' => ['nullable', 'string', 'max:40'],
        ]);

        $companyId = $this->tenantCompanyId($request->user()) ?? Company::active()->id;
        $vendorId = $this->resolveFleetVendor($companyId, $data['vendor_id'] ?? null);

        $driver = Driver::create([
            'company_id' => $companyId,
            ...$data,
            'vendor_id' => $vendorId,
            'driver_code' => $this->nextCode($companyId, 'drivers', 'driver_code', 'DRV'),
            'mobile' => $this->authService->normalizeMobile($data['mobile']),
        ]);

        $this->auditService->log('fleet.driver.create', 'driver', $driver->id, null, ['name' => $driver->name]);

        return response()->json([
            'data' => [
                'id' => $driver->id,
                'driver_code' => $driver->driver_code,
                'name' => $driver->name,
                'mobile' => $driver->mobile,
                'licence_ref_masked' => $driver->maskedLicenceRef(),
                'licence_expiry' => $driver->licence_expiry->format('Y-m-d'),
                'status' => $driver->status,
                'employment_status' => $driver->employment_status,
                'salary_type' => $driver->salary_type,
                'salary_rate' => $driver->salary_rate,
            ],
        ], 201);
    }

    public function updateDriver(Request $request, Driver $driver): JsonResponse
    {
        $this->ensureSameTenant($driver, $request->user());
        $data = $request->validate([
            'user_id' => ['nullable', 'uuid', Rule::exists('users', 'id')->where('company_id', $this->tenantCompanyId($request->user()))],
            'address' => ['nullable', 'string', 'max:500'],
            'emergency_contact' => ['nullable', 'string', 'max:60'],
            'identity_ref' => ['nullable', 'string', 'max:80'],
            'photo_file_id' => ['nullable', 'uuid'],
            'licence_class' => ['nullable', 'string', 'max:40'],
            'licence_expiry' => ['sometimes', 'date'],
            'joining_date' => ['nullable', 'date'],
            'status' => ['sometimes', 'in:active,inactive,suspended'],
            'employment_status' => ['sometimes', 'in:active,on_leave,inactive,terminated'],
            'salary_type' => ['sometimes', 'in:monthly,daily,per_trip,commission'],
            'salary_rate' => ['sometimes', 'numeric', 'min:0'],
            'bank_name' => ['nullable', 'string', 'max:100'],
            'bank_ifsc' => ['nullable', 'string', 'max:20'],
            'bank_account_no' => ['nullable', 'string', 'max:40'],
        ]);

        $driver->update($data);
        $this->auditService->log('fleet.driver.update', 'driver', $driver->id, null, ['employment_status' => $driver->employment_status]);
        return response()->json(['data' => $driver->fresh()]);
    }

    public function driverLedger(Request $request, Driver $driver): JsonResponse
    {
        $this->ensureSameTenant($driver, $request->user());
        $txns = FleetDriverTransaction::where('driver_id', $driver->id)->orderByDesc('txn_date')->get();
        $settlements = FleetDriverSettlement::where('driver_id', $driver->id)->orderByDesc('settlement_date')->get();

        return response()->json([
            'data' => [
                'driver' => [
                    'id' => $driver->id,
                    'driver_code' => $driver->driver_code,
                    'name' => $driver->name,
                    'mobile' => $driver->mobile,
                    'salary_type' => $driver->salary_type,
                    'salary_rate' => $driver->salary_rate,
                ],
                'transactions' => $txns,
                'settlements' => $settlements,
            ],
        ]);
    }

    public function storeDriverTransaction(Request $request): JsonResponse
    {
        $data = $request->validate([
            'driver_id' => ['required', 'uuid', Rule::exists('drivers', 'id')->where('company_id', $this->tenantCompanyId($request->user()))],
            'trip_id' => ['nullable', 'uuid', Rule::exists('fleet_trips', 'id')->where('company_id', $this->tenantCompanyId($request->user()))],
            'txn_date' => ['required', 'date'],
            'txn_type' => ['required', 'in:advance_given,cash_collected,reimbursement,deduction'],
            'amount' => ['required', 'numeric', 'min:0.01'],
            'payment_mode' => ['sometimes', 'in:cash,upi,bank_transfer'],
            'notes' => ['nullable', 'string', 'max:500'],
        ]);

        $driver = Driver::findOrFail($data['driver_id']);
        $this->ensureSameTenant($driver, $request->user());

        $txn = FleetDriverTransaction::create([
            'company_id' => $driver->company_id,
            ...$data,
            'amount' => number_format((float) $data['amount'], 2, '.', ''),
            'created_by' => $request->user()->id,
        ]);

        $this->auditService->log('fleet.driver_txn.create', 'fleet_driver_transaction', $txn->id, null, $txn->toArray());
        return response()->json(['data' => $txn->load('driver:id,name,driver_code')], 201);
    }

    // 5. Trip & Vehicle Assignment Management
    public function availability(Request $request): JsonResponse
    {
        $user = $request->user();
        $companyId = $this->tenantCompanyId($user) ?? Company::active()->id;
        $request->validate([
            'scheduled_start' => ['sometimes', 'date'],
            'scheduled_end' => ['nullable', 'date'],
        ]);
        $start = Carbon::parse($request->input('scheduled_start', now('Asia/Kolkata')->toDateTimeString()));
        $end = $request->filled('scheduled_end')
            ? Carbon::parse($request->input('scheduled_end'))
            : $start->copy()->addHours(4);

        if ($end->lt($start)) {
            throw ValidationException::withMessages(['scheduled_end' => ['End must be on or after the start.']]);
        }

        $overlapping = FleetTrip::where('company_id', $companyId)
            ->whereIn('status', ['assigned', 'accepted', 'started'])
            ->overlapping($start, $end)
            ->get(['vehicle_id', 'driver_id', 'trip_no']);

        $busyVehicleIds = $overlapping->pluck('vehicle_id')->filter()->unique()->values()->all();
        $busyDriverIds = $overlapping->pluck('driver_id')->filter()->unique()->values()->all();

        return response()->json([
            'data' => [
                'busy_vehicle_ids' => $busyVehicleIds,
                'busy_driver_ids' => $busyDriverIds,
                'overlaps' => $overlapping,
            ],
        ]);
    }

    public function trips(Request $request): JsonResponse
    {
        $q = $this->scopeCompany(
            FleetTrip::with(['vehicle:id,registration_no,make_model,category', 'driver:id,name,mobile', 'booking:id,booking_no']),
            $request->user()
        );
        if ($status = $request->input('status')) {
            $q->where('status', $status);
        }
        if ($vehicleId = $request->input('vehicle_id')) {
            $q->where('vehicle_id', $vehicleId);
        }
        if ($driverId = $request->input('driver_id')) {
            $q->where('driver_id', $driverId);
        }

        $trips = $q->orderByDesc('scheduled_start')->get();
        $tripIds = $trips->pluck('id')->all();
        $fuelByTrip = FleetFuelLog::whereIn('trip_id', $tripIds)->get()->groupBy('trip_id');
        $expByTrip = FleetExpense::whereIn('trip_id', $tripIds)->where('status', '!=', 'rejected')->get()->groupBy('trip_id');

        $mapped = $trips->map(function (FleetTrip $t) use ($fuelByTrip, $expByTrip) {
            $arr = $t->toArray();
            $fuel = number_format((float) $fuelByTrip->get($t->id, collect())->sum('total_amount'), 2, '.', '');
            $exp = number_format((float) $expByTrip->get($t->id, collect())->sum('amount'), 2, '.', '');
            $cost = bcadd($fuel, $exp, 2);
            $arr['trip_fuel_cost'] = $fuel;
            $arr['trip_expense_cost'] = $exp;
            $arr['trip_profit'] = bcsub((string) $t->agreed_amount, $cost, 2);
            $arr['revenue_per_km'] = $t->total_km > 0 ? number_format((float) $t->agreed_amount / $t->total_km, 2, '.', '') : '0.00';
            $arr['fuel_cost_per_km'] = $t->total_km > 0 ? number_format((float) $fuel / $t->total_km, 2, '.', '') : '0.00';
            return $arr;
        });

        return response()->json(['data' => $mapped]);
    }

    private function assertNoTripConflict(string $companyId, ?string $vehicleId, ?string $driverId, Carbon $start, Carbon $end, ?string $ignoreTripId = null): void
    {
        $activeStatuses = ['assigned', 'accepted', 'started'];
        if ($vehicleId) {
            $conflict = FleetTrip::where('company_id', $companyId)
                ->where('vehicle_id', $vehicleId)
                ->whereIn('status', $activeStatuses)
                ->when($ignoreTripId, fn ($q) => $q->where('id', '!=', $ignoreTripId))
                ->overlapping($start, $end)
                ->first();
            if ($conflict) {
                throw ValidationException::withMessages([
                    'vehicle_id' => ["Vehicle is already assigned to overlapping trip {$conflict->trip_no}."],
                ]);
            }
        }
        if ($driverId) {
            $conflict = FleetTrip::where('company_id', $companyId)
                ->where('driver_id', $driverId)
                ->whereIn('status', $activeStatuses)
                ->when($ignoreTripId, fn ($q) => $q->where('id', '!=', $ignoreTripId))
                ->overlapping($start, $end)
                ->first();
            if ($conflict) {
                throw ValidationException::withMessages([
                    'driver_id' => ["Driver is already assigned to overlapping trip {$conflict->trip_no}."],
                ]);
            }
        }
    }

    public function storeTrip(Request $request): JsonResponse
    {
        $data = $request->validate([
            'booking_id' => ['nullable', 'uuid', Rule::exists('bookings', 'id')->where('company_id', $this->tenantCompanyId($request->user()))],
            'customer_id' => ['nullable', 'uuid', Rule::exists('customers', 'id')->where('company_id', $this->tenantCompanyId($request->user()))],
            'customer_name' => ['required', 'string', 'max:150'],
            'customer_mobile' => ['nullable', 'string', 'max:30'],
            'trip_type' => ['required', 'in:local,airport,outstation,package'],
            'pickup_location' => ['required', 'string', 'max:255'],
            'drop_location' => ['required', 'string', 'max:255'],
            'scheduled_start' => ['required', 'date'],
            'scheduled_end' => ['nullable', 'date', 'after_or_equal:scheduled_start'],
            'vehicle_id' => ['nullable', 'uuid', Rule::exists('vehicles', 'id')->where('company_id', $this->tenantCompanyId($request->user()))],
            'driver_id' => ['nullable', 'uuid', Rule::exists('drivers', 'id')->where('company_id', $this->tenantCompanyId($request->user()))],
            'agreed_amount' => ['required', 'numeric', 'min:0'],
            'advance_received' => ['sometimes', 'numeric', 'min:0'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ]);

        $companyId = $this->tenantCompanyId($request->user()) ?? Company::active()->id;
        $start = Carbon::parse($data['scheduled_start']);
        $end = !empty($data['scheduled_end']) ? Carbon::parse($data['scheduled_end']) : $start->copy()->addHours(4);

        return DB::transaction(function () use ($request, $companyId, $data, $start, $end) {
            Company::lockForUpdate()->findOrFail($companyId);
            $this->assertNoTripConflict($companyId, $data['vehicle_id'] ?? null, $data['driver_id'] ?? null, $start, $end);

            $agreed = number_format((float) $data['agreed_amount'], 2, '.', '');
            $adv = number_format((float) ($data['advance_received'] ?? 0), 2, '.', '');
            $bal = bcsub($agreed, $adv, 2);
            if (bccomp($bal, '0.00', 2) < 0) {
                throw ValidationException::withMessages(['advance_received' => ['Advance cannot exceed the agreed fare.']]);
            }

            $status = (!empty($data['vehicle_id']) && !empty($data['driver_id'])) ? 'assigned' : 'pending';

            $trip = FleetTrip::create([
                'company_id' => $companyId,
                'trip_no' => $this->nextCode($companyId, 'fleet_trips', 'trip_no', 'TRP'),
                ...$data,
                'scheduled_end' => $end,
                'agreed_amount' => $agreed,
                'advance_received' => $adv,
                'balance_amount' => $bal,
                'status' => $status,
                'created_by' => $request->user()->id,
            ]);

            $this->auditService->log('fleet.trip.create', 'fleet_trip', $trip->id, null, $trip->toArray());
            return response()->json(['data' => $trip->load(['vehicle:id,registration_no,make_model', 'driver:id,name,mobile'])], 201);
        });
    }

    public function updateTrip(Request $request, FleetTrip $trip): JsonResponse
    {
        $this->ensureSameTenant($trip, $request->user());
        $data = $request->validate([
            'vehicle_id' => ['nullable', 'uuid', Rule::exists('vehicles', 'id')->where('company_id', $this->tenantCompanyId($request->user()))],
            'driver_id' => ['nullable', 'uuid', Rule::exists('drivers', 'id')->where('company_id', $this->tenantCompanyId($request->user()))],
            'status' => ['sometimes', 'in:pending,assigned,accepted,started,completed,cancelled,issue_reported'],
            'advance_received' => ['sometimes', 'numeric', 'min:0'],
            'start_odometer' => ['nullable', 'integer', 'min:0'],
            'end_odometer' => ['nullable', 'integer', 'min:0'],
            'start_taxi_meter' => ['nullable', 'numeric', 'min:0'],
            'end_taxi_meter' => ['nullable', 'numeric', 'min:0'],
            'notes' => ['nullable', 'string', 'max:1000'],
            'issue_note' => ['nullable', 'string', 'max:1000'],
        ]);

        return DB::transaction(function () use ($request, $trip, $data) {
            Company::lockForUpdate()->findOrFail($trip->company_id);
            $trip = FleetTrip::lockForUpdate()->findOrFail($trip->id);
            $nextVehicle = array_key_exists('vehicle_id', $data) ? $data['vehicle_id'] : $trip->vehicle_id;
            $nextDriver = array_key_exists('driver_id', $data) ? $data['driver_id'] : $trip->driver_id;
            $nextStatus = $data['status'] ?? $trip->status;

            if (in_array($nextStatus, ['assigned', 'accepted', 'started'], true)) {
                $start = Carbon::parse($trip->scheduled_start);
                $end = $trip->scheduled_end ? Carbon::parse($trip->scheduled_end) : $start->copy()->addHours(4);
                $this->assertNoTripConflict($trip->company_id, $nextVehicle, $nextDriver, $start, $end, $trip->id);
            }

            $startOdo = $data['start_odometer'] ?? $trip->start_odometer;
            $endOdo = $data['end_odometer'] ?? $trip->end_odometer;
            if ($startOdo !== null && $endOdo !== null && $endOdo < $startOdo) {
                throw ValidationException::withMessages(['end_odometer' => ['Ending odometer cannot be less than starting odometer.']]);
            }

            $totalKm = ($startOdo !== null && $endOdo !== null) ? ($endOdo - $startOdo) : $trip->total_km;
            $adv = array_key_exists('advance_received', $data)
                ? number_format((float) $data['advance_received'], 2, '.', '')
                : (string) $trip->advance_received;
            $bal = bcsub((string) $trip->agreed_amount, $adv, 2);
            if (bccomp($bal, '0.00', 2) < 0) {
                if (array_key_exists('advance_received', $data)) {
                    throw ValidationException::withMessages(['advance_received' => ['Advance cannot exceed the agreed fare.']]);
                }
                $bal = '0.00';
            }

            $trip->update([
                ...$data,
                'total_km' => $totalKm,
                'advance_received' => $adv,
                'balance_amount' => $bal,
            ]);

            if ($endOdo !== null && $trip->vehicle_id) {
                $vehicle = Vehicle::find($trip->vehicle_id);
                if ($vehicle && $endOdo > (int) $vehicle->current_odometer) {
                    $vehicle->update(['current_odometer' => $endOdo]);
                }
            }

            if ($nextStatus === 'completed' && $startOdo !== null && $endOdo !== null && $trip->vehicle_id) {
                FleetMeterLog::firstOrCreate(
                    ['company_id' => $trip->company_id, 'trip_id' => $trip->id],
                    [
                        'vehicle_id' => $trip->vehicle_id,
                        'driver_id' => $trip->driver_id,
                        'log_date' => now('Asia/Kolkata')->toDateString(),
                        'start_odometer' => $startOdo,
                        'end_odometer' => $endOdo,
                        'distance_km' => $totalKm,
                        'start_taxi_meter' => $data['start_taxi_meter'] ?? $trip->start_taxi_meter,
                        'end_taxi_meter' => $data['end_taxi_meter'] ?? $trip->end_taxi_meter,
                        'submitted_by' => $request->user()->id,
                    ]
                );
            }

            $this->auditService->log('fleet.trip.update', 'fleet_trip', $trip->id, null, $trip->fresh()->toArray());
            return response()->json(['data' => $trip->fresh(['vehicle:id,registration_no,make_model', 'driver:id,name,mobile'])]);
        });
    }

    public function collectTripPayment(Request $request, FleetTrip $trip): JsonResponse
    {
        $this->ensureSameTenant($trip, $request->user());
        $data = $request->validate([
            'amount' => ['required', 'numeric', 'min:0.01'],
            'payment_mode' => ['sometimes', 'in:cash,upi,bank_transfer,card,driver_cash'],
            'collection_date' => ['nullable', 'date'],
        ]);

        return DB::transaction(function () use ($request, $trip, $data) {
            $trip = FleetTrip::lockForUpdate()->findOrFail($trip->id);
            $amt = number_format((float) $data['amount'], 2, '.', '');
            $newAdv = bcadd((string) $trip->advance_received, $amt, 2);
            $newBal = bcsub((string) $trip->agreed_amount, $newAdv, 2);
            if (bccomp($newBal, '0.00', 2) < 0) {
                throw ValidationException::withMessages(['amount' => ['Collection exceeds the outstanding fare.']]);
            }
            if (($data['payment_mode'] ?? '') === 'driver_cash' && !$trip->driver_id) {
                throw ValidationException::withMessages(['payment_mode' => ['Assign a driver before recording driver cash.']]);
            }

            $trip->update([
                'advance_received' => $newAdv,
                'balance_amount' => $newBal,
            ]);

            $mode = $data['payment_mode'] ?? 'cash';
            $collDate = $data['collection_date'] ?? now('Asia/Kolkata')->toDateString();

            if ($mode === 'driver_cash' && $trip->driver_id) {
                FleetDriverTransaction::create([
                    'company_id' => $trip->company_id,
                    'driver_id' => $trip->driver_id,
                    'trip_id' => $trip->id,
                    'txn_date' => $collDate,
                    'txn_type' => 'cash_collected',
                    'amount' => $amt,
                    'payment_mode' => 'cash',
                    'notes' => "Customer cash collected on {$trip->trip_no}",
                    'created_by' => $request->user()->id,
                ]);
            }

            $debitCode = in_array($mode, ['cash', 'driver_cash'], true) ? '1100' : '1200';
            $jeId = $this->tryPostFleetJournal(
                $trip->company_id,
                'receipt',
                $collDate,
                "Fleet Trip Collection {$trip->trip_no} ({$trip->customer_name})",
                'fleet_trip',
                $trip->id,
                $debitCode,
                '4200',
                $amt,
                $request->user()
            );

            $this->auditService->log('fleet.trip.collect', 'fleet_trip', $trip->id, null, [
                'amount' => $amt,
                'payment_mode' => $mode,
                'journal_entry_id' => $jeId,
            ]);

            return response()->json(['data' => $trip->fresh(['vehicle:id,registration_no,make_model', 'driver:id,name,mobile'])]);
        });
    }

    // 6. Vehicle Meter Reading & Kilometre Management
    public function meterLogs(Request $request): JsonResponse
    {
        $q = $this->scopeCompany(
            FleetMeterLog::with(['vehicle:id,registration_no,make_model', 'driver:id,name', 'trip:id,trip_no']),
            $request->user()
        );
        if ($vId = $request->input('vehicle_id')) $q->where('vehicle_id', $vId);
        return response()->json(['data' => $q->orderByDesc('log_date')->orderByDesc('created_at')->get()]);
    }

    public function storeMeterLog(Request $request): JsonResponse
    {
        $data = $request->validate([
            'vehicle_id' => ['required', 'uuid', Rule::exists('vehicles', 'id')->where('company_id', $this->tenantCompanyId($request->user()))],
            'driver_id' => ['nullable', 'uuid', Rule::exists('drivers', 'id')->where('company_id', $this->tenantCompanyId($request->user()))],
            'trip_id' => ['nullable', 'uuid', Rule::exists('fleet_trips', 'id')->where('company_id', $this->tenantCompanyId($request->user()))],
            'log_date' => ['required', 'date'],
            'start_odometer' => ['required', 'integer', 'min:0'],
            'end_odometer' => ['required', 'integer', 'gte:start_odometer'],
            'start_taxi_meter' => ['nullable', 'numeric', 'min:0'],
            'end_taxi_meter' => ['nullable', 'numeric', 'min:0'],
            'photo_ref' => ['nullable', 'string', 'max:255'],
        ]);

        $vehicle = Vehicle::findOrFail($data['vehicle_id']);
        $this->ensureSameTenant($vehicle, $request->user());
        $companyId = $vehicle->company_id;

        $lastLog = FleetMeterLog::where('vehicle_id', $vehicle->id)->orderByDesc('end_odometer')->first();
        $prevOdo = $lastLog ? (int) $lastLog->end_odometer : (int) $vehicle->current_odometer;

        $anomalyFlag = false;
        $anomalyNote = null;
        if ($prevOdo > 0 && $data['start_odometer'] < $prevOdo) {
            $anomalyFlag = true;
            $anomalyNote = "Start odometer ({$data['start_odometer']}) is lower than previous reading ({$prevOdo}).";
        } elseif (($data['end_odometer'] - $data['start_odometer']) > 1200) {
            $anomalyFlag = true;
            $anomalyNote = 'Unusually high single-log distance (> 1,200 KM).';
        }

        $distanceKm = $data['end_odometer'] - $data['start_odometer'];

        $log = FleetMeterLog::create([
            'company_id' => $companyId,
            ...$data,
            'distance_km' => $distanceKm,
            'anomaly_flag' => $anomalyFlag,
            'anomaly_note' => $anomalyNote,
            'submitted_by' => $request->user()->id,
        ]);

        if ($data['end_odometer'] > (int) $vehicle->current_odometer) {
            $vehicle->update(['current_odometer' => $data['end_odometer']]);
        }

        $this->auditService->log('fleet.meter.create', 'fleet_meter_log', $log->id, null, $log->toArray());
        return response()->json(['data' => $log->load(['vehicle:id,registration_no', 'driver:id,name'])], 201);
    }

    public function updateMeterLog(Request $request, FleetMeterLog $meterLog): JsonResponse
    {
        $this->ensureSameTenant($meterLog, $request->user());
        $data = $request->validate([
            'start_odometer' => ['required', 'integer', 'min:0'],
            'end_odometer' => ['required', 'integer', 'gte:start_odometer'],
            'correction_reason' => ['required', 'string', 'min:5', 'max:500'],
        ]);

        $before = $meterLog->toArray();
        $dist = $data['end_odometer'] - $data['start_odometer'];
        $meterLog->update([
            'start_odometer' => $data['start_odometer'],
            'end_odometer' => $data['end_odometer'],
            'distance_km' => $dist,
            'anomaly_flag' => false,
            'anomaly_note' => "Corrected: {$data['correction_reason']}",
        ]);

        $this->auditService->log('fleet.meter.correct', 'fleet_meter_log', $meterLog->id, $before, $meterLog->fresh()->toArray());
        return response()->json(['data' => $meterLog->fresh(['vehicle:id,registration_no', 'driver:id,name'])]);
    }

    // 7. Fuel Management
    public function fuelLogs(Request $request): JsonResponse
    {
        $q = $this->scopeCompany(
            FleetFuelLog::with(['vehicle:id,registration_no,make_model', 'driver:id,name', 'trip:id,trip_no']),
            $request->user()
        );
        if ($vId = $request->input('vehicle_id')) $q->where('vehicle_id', $vId);
        $logs = $q->orderByDesc('fuel_date')->get();

        $totalLitres = number_format((float) $logs->sum('quantity_litres'), 2, '.', '');
        $totalAmount = number_format((float) $logs->sum('total_amount'), 2, '.', '');
        $mileageRows = $logs->filter(fn ($l) => $l->mileage_kmpl !== null && (float) $l->mileage_kmpl > 0);
        $avgMileage = $mileageRows->isNotEmpty()
            ? number_format((float) $mileageRows->avg('mileage_kmpl'), 2, '.', '')
            : '0.00';

        $driverSummary = $logs->groupBy(fn ($l) => $l->driver?->name ?? 'Unassigned')
            ->map(fn ($g, $name) => [
                'driver_name' => $name,
                'refuels_count' => $g->count(),
                'total_litres' => number_format((float) $g->sum('quantity_litres'), 2, '.', ''),
                'total_amount' => number_format((float) $g->sum('total_amount'), 2, '.', ''),
            ])->values()->all();

        return response()->json([
            'data' => $logs,
            'summary' => [
                'total_litres' => $totalLitres,
                'total_amount' => $totalAmount,
                'avg_mileage_kmpl' => $avgMileage,
                'driver_comparison' => $driverSummary,
            ],
        ]);
    }

    public function storeFuelLog(Request $request): JsonResponse
    {
        $data = $request->validate([
            'vehicle_id' => ['required', 'uuid', Rule::exists('vehicles', 'id')->where('company_id', $this->tenantCompanyId($request->user()))],
            'driver_id' => ['nullable', 'uuid', Rule::exists('drivers', 'id')->where('company_id', $this->tenantCompanyId($request->user()))],
            'trip_id' => ['nullable', 'uuid', Rule::exists('fleet_trips', 'id')->where('company_id', $this->tenantCompanyId($request->user()))],
            'fuel_date' => ['required', 'date'],
            'fuel_station' => ['nullable', 'string', 'max:150'],
            'fuel_type' => ['required', 'in:petrol,diesel,cng,electric'],
            'quantity_litres' => ['required', 'numeric', 'min:0.1'],
            'rate_per_unit' => ['required', 'numeric', 'min:0.1'],
            'odometer_reading' => ['required', 'integer', 'min:0'],
            'is_full_tank' => ['sometimes', 'boolean'],
            'payment_mode' => ['sometimes', 'in:cash,upi,fuel_card,bank_transfer,credit'],
            'receipt_ref' => ['nullable', 'string', 'max:255'],
        ]);

        $vehicle = Vehicle::findOrFail($data['vehicle_id']);
        $this->ensureSameTenant($vehicle, $request->user());
        $companyId = $vehicle->company_id;

        $totalAmt = number_format((float) $data['quantity_litres'] * (float) $data['rate_per_unit'], 2, '.', '');
        $isFull = (bool) ($data['is_full_tank'] ?? true);

        $prevFuel = FleetFuelLog::where('vehicle_id', $vehicle->id)
            ->orderByDesc('odometer_reading')
            ->first();

        $fuelDateStr = Carbon::parse($data['fuel_date'])->toDateString();
        $dupBill = FleetFuelLog::where('vehicle_id', $vehicle->id)
            ->whereDate('fuel_date', $fuelDateStr)
            ->where(function ($q) use ($totalAmt, $data) {
                $q->where('total_amount', $totalAmt)
                    ->orWhere('odometer_reading', $data['odometer_reading']);
                if (!empty($data['receipt_ref'])) {
                    $q->orWhere('receipt_ref', $data['receipt_ref']);
                }
            })
            ->exists();

        $mileageKmpl = null;
        $anomalyFlag = false;
        $anomalyNote = null;

        if ($dupBill) {
            $anomalyFlag = true;
            $anomalyNote = 'Possible duplicate fuel bill (same vehicle/date/amount or odometer).';
        } elseif ($prevFuel && $data['odometer_reading'] < (int) $prevFuel->odometer_reading) {
            $anomalyFlag = true;
            $anomalyNote = "Odometer ({$data['odometer_reading']}) is lower than previous fuel entry ({$prevFuel->odometer_reading}).";
        } elseif ($prevFuel && $isFull && $data['odometer_reading'] > (int) $prevFuel->odometer_reading && (float) $data['quantity_litres'] > 0) {
            $dist = $data['odometer_reading'] - (int) $prevFuel->odometer_reading;
            $mileage = round($dist / (float) $data['quantity_litres'], 2);
            $mileageKmpl = number_format($mileage, 2, '.', '');
            if ($mileage < 4 || $mileage > 45) {
                $anomalyFlag = true;
                $anomalyNote = "Unusual mileage calculated ({$mileage} KM/L).";
            }
        }

        $log = FleetFuelLog::create([
            'company_id' => $companyId,
            ...$data,
            'total_amount' => $totalAmt,
            'is_full_tank' => $isFull,
            'mileage_kmpl' => $mileageKmpl,
            'anomaly_flag' => $anomalyFlag,
            'duplicate_flag' => $dupBill,
            'anomaly_note' => $anomalyNote,
            'created_by' => $request->user()->id,
        ]);

        if ($data['odometer_reading'] > (int) $vehicle->current_odometer) {
            $vehicle->update(['current_odometer' => $data['odometer_reading']]);
        }

        $jeId = $this->tryPostFleetJournal(
            $companyId,
            'payment',
            $fuelDateStr,
            "Fleet Fuel {$vehicle->registration_no} ({$data['quantity_litres']} L)",
            'fleet_fuel_log',
            $log->id,
            '5200',
            $this->paymentCreditAccountCode($data['payment_mode'] ?? 'cash'),
            $totalAmt,
            $request->user()
        );
        if ($jeId) {
            $log->update(['journal_entry_id' => $jeId]);
        }

        $this->auditService->log('fleet.fuel.create', 'fleet_fuel_log', $log->id, null, $log->fresh()->toArray());
        return response()->json(['data' => $log->fresh(['vehicle:id,registration_no', 'driver:id,name'])], 201);
    }

    // 8. Vehicle Expenses Management
    public function expenses(Request $request): JsonResponse
    {
        $q = $this->scopeCompany(
            FleetExpense::with(['vehicle:id,registration_no', 'driver:id,name', 'trip:id,trip_no']),
            $request->user()
        );
        if ($vId = $request->input('vehicle_id')) $q->where('vehicle_id', $vId);
        return response()->json(['data' => $q->orderByDesc('expense_date')->get()]);
    }

    public function storeExpense(Request $request): JsonResponse
    {
        $data = $request->validate([
            'vehicle_id' => ['required', 'uuid', Rule::exists('vehicles', 'id')->where('company_id', $this->tenantCompanyId($request->user()))],
            'driver_id' => ['required_if:payment_mode,driver_paid', 'nullable', 'uuid', Rule::exists('drivers', 'id')->where('company_id', $this->tenantCompanyId($request->user()))],
            'trip_id' => ['nullable', 'uuid', Rule::exists('fleet_trips', 'id')->where('company_id', $this->tenantCompanyId($request->user()))],
            'expense_date' => ['required', 'date'],
            'category' => ['required', 'in:fuel,engine_oil,tyres,punctures,servicing,spare_parts,repairs,battery,cleaning,parking,toll_tax,challan,insurance,fitness,permit,puc,driver_allowance,misc'],
            'amount' => ['required', 'numeric', 'min:0.01'],
            'description' => ['required', 'string', 'max:255'],
            'payment_mode' => ['sometimes', 'in:cash,upi,bank_transfer,card,driver_paid'],
            'payee_name' => ['nullable', 'string', 'max:150'],
            'receipt_ref' => ['nullable', 'string', 'max:255'],
        ]);

        $vehicle = Vehicle::findOrFail($data['vehicle_id']);
        $this->ensureSameTenant($vehicle, $request->user());

        $expense = FleetExpense::create([
            'company_id' => $vehicle->company_id,
            ...$data,
            'amount' => number_format((float) $data['amount'], 2, '.', ''),
            'status' => 'pending',
            'created_by' => $request->user()->id,
        ]);

        $this->auditService->log('fleet.expense.create', 'fleet_expense', $expense->id, null, $expense->toArray());
        return response()->json(['data' => $expense->load(['vehicle:id,registration_no', 'driver:id,name'])], 201);
    }

    public function approveExpense(Request $request, FleetExpense $expense): JsonResponse
    {
        $this->ensureSameTenant($expense, $request->user());
        $data = $request->validate(['status' => ['required', 'in:approved,rejected']]);

        return DB::transaction(function () use ($request, $expense, $data) {
            $expense = FleetExpense::lockForUpdate()->findOrFail($expense->id);
            if ($expense->status !== 'pending') {
                if ($expense->status !== $data['status']) {
                    throw ValidationException::withMessages(['status' => ['This expense has already been reviewed.']]);
                }
                return response()->json(['data' => $expense->load(['vehicle:id,registration_no', 'driver:id,name'])]);
            }
            $jeId = $expense->journal_entry_id;
            if ($data['status'] === 'approved' && !$jeId) {
                $jeId = $this->tryPostFleetJournal(
                    $expense->company_id,
                    'payment',
                    $expense->expense_date->toDateString(),
                    "Fleet Expense ({$expense->category}): {$expense->description}",
                    'fleet_expense',
                    $expense->id,
                    '5200',
                    $this->paymentCreditAccountCode($expense->payment_mode ?? 'cash'),
                    (string) $expense->amount,
                    $request->user()
                );

                if ($expense->payment_mode === 'driver_paid' && $expense->driver_id) {
                    FleetDriverTransaction::create([
                        'company_id' => $expense->company_id,
                        'driver_id' => $expense->driver_id,
                        'trip_id' => $expense->trip_id,
                        'txn_date' => $expense->expense_date->toDateString(),
                        'txn_type' => 'reimbursement',
                        'amount' => (string) $expense->amount,
                        'payment_mode' => 'cash',
                        'notes' => "Approved expense reimbursement: {$expense->description}",
                        'created_by' => $request->user()->id,
                    ]);
                }
            }

            $expense->update([
                'status' => $data['status'],
                'approved_by' => $request->user()->id,
                'journal_entry_id' => $jeId,
            ]);

            $this->auditService->log('fleet.expense.review', 'fleet_expense', $expense->id, null, $data);
            return response()->json(['data' => $expense->fresh(['vehicle:id,registration_no', 'driver:id,name'])]);
        });
    }

    // 9. Vehicle Maintenance & Service Management
    public function maintenanceLogs(Request $request): JsonResponse
    {
        $q = $this->scopeCompany(FleetMaintenanceLog::with('vehicle:id,registration_no,make_model'), $request->user());
        if ($vId = $request->input('vehicle_id')) $q->where('vehicle_id', $vId);
        return response()->json(['data' => $q->orderByDesc('service_date')->get()]);
    }

    public function storeMaintenanceLog(Request $request): JsonResponse
    {
        $data = $request->validate([
            'vehicle_id' => ['required', 'uuid', Rule::exists('vehicles', 'id')->where('company_id', $this->tenantCompanyId($request->user()))],
            'service_date' => ['required', 'date'],
            'odometer_reading' => ['sometimes', 'integer', 'min:0'],
            'service_type' => ['required', 'in:regular_service,oil_change,tyre_replacement,battery,brakes,inspection,repair,compliance_renewal'],
            'workshop_name' => ['nullable', 'string', 'max:150'],
            'job_details' => ['required', 'string', 'max:2000'],
            'parts_cost' => ['sometimes', 'numeric', 'min:0'],
            'labour_cost' => ['sometimes', 'numeric', 'min:0'],
            'downtime_days' => ['sometimes', 'integer', 'min:0'],
            'next_service_date' => ['nullable', 'date'],
            'next_service_km' => ['nullable', 'integer', 'min:0'],
            'status' => ['sometimes', 'in:scheduled,in_progress,completed'],
        ]);

        $vehicle = Vehicle::findOrFail($data['vehicle_id']);
        $this->ensureSameTenant($vehicle, $request->user());

        $parts = number_format((float) ($data['parts_cost'] ?? 0), 2, '.', '');
        $labour = number_format((float) ($data['labour_cost'] ?? 0), 2, '.', '');
        $total = bcadd($parts, $labour, 2);

        $log = FleetMaintenanceLog::create([
            'company_id' => $vehicle->company_id,
            ...$data,
            'parts_cost' => $parts,
            'labour_cost' => $labour,
            'total_cost' => $total,
            'created_by' => $request->user()->id,
        ]);

        $this->auditService->log('fleet.maintenance.create', 'fleet_maintenance_log', $log->id, null, $log->toArray());
        return response()->json(['data' => $log->load('vehicle:id,registration_no')], 201);
    }

    public function updateMaintenanceLog(Request $request, FleetMaintenanceLog $maintenanceLog): JsonResponse
    {
        $this->ensureSameTenant($maintenanceLog, $request->user());
        $data = $request->validate([
            'status' => ['sometimes', 'in:scheduled,in_progress,completed'],
            'downtime_days' => ['sometimes', 'integer', 'min:0'],
            'next_service_date' => ['nullable', 'date'],
            'next_service_km' => ['nullable', 'integer', 'min:0'],
        ]);
        $maintenanceLog->update($data);
        $this->auditService->log('fleet.maintenance.update', 'fleet_maintenance_log', $maintenanceLog->id, null, $data);
        return response()->json(['data' => $maintenanceLog->fresh('vehicle:id,registration_no')]);
    }

    // 10. Driver Salary & Settlement
    public function driverSettlements(Request $request): JsonResponse
    {
        $rows = $this->scopeCompany(FleetDriverSettlement::with('driver:id,name,driver_code,salary_type,salary_rate'), $request->user())
            ->orderByDesc('settlement_date')
            ->get();
        return response()->json(['data' => $rows]);
    }

    public function storeDriverSettlement(Request $request): JsonResponse
    {
        $data = $request->validate([
            'driver_id' => ['required', 'uuid', Rule::exists('drivers', 'id')->where('company_id', $this->tenantCompanyId($request->user()))],
            'period' => ['required', 'string', 'max:20'],
            'settlement_date' => ['required', 'date'],
            'base_salary' => ['sometimes', 'numeric', 'min:0'],
            'trip_commission' => ['sometimes', 'numeric', 'min:0'],
            'allowances' => ['sometimes', 'numeric', 'min:0'],
            'expense_reimbursement' => ['sometimes', 'numeric', 'min:0'],
            'advances_deducted' => ['sometimes', 'numeric', 'min:0'],
            'cash_collected_deducted' => ['sometimes', 'numeric', 'min:0'],
            'other_deductions' => ['sometimes', 'numeric', 'min:0'],
            'payment_mode' => ['sometimes', 'in:bank_transfer,cash,upi'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ]);

        $driver = Driver::findOrFail($data['driver_id']);
        $this->ensureSameTenant($driver, $request->user());

        $base = number_format((float) ($data['base_salary'] ?? $driver->salary_rate ?? 0), 2, '.', '');
        $comm = number_format((float) ($data['trip_commission'] ?? 0), 2, '.', '');
        $allow = number_format((float) ($data['allowances'] ?? 0), 2, '.', '');
        $reimb = number_format((float) ($data['expense_reimbursement'] ?? 0), 2, '.', '');
        $adv = number_format((float) ($data['advances_deducted'] ?? 0), 2, '.', '');
        $cash = number_format((float) ($data['cash_collected_deducted'] ?? 0), 2, '.', '');
        $otherDed = number_format((float) ($data['other_deductions'] ?? 0), 2, '.', '');

        $gross = bcadd(bcadd($base, $comm, 2), bcadd($allow, $reimb, 2), 2);
        $ded = bcadd($adv, bcadd($cash, $otherDed, 2), 2);
        $net = bcsub($gross, $ded, 2);

        $settlement = FleetDriverSettlement::create([
            'company_id' => $driver->company_id,
            'driver_id' => $driver->id,
            'settlement_no' => $this->nextCode($driver->company_id, 'fleet_driver_settlements', 'settlement_no', 'STL'),
            'period' => $data['period'],
            'settlement_date' => $data['settlement_date'],
            'base_salary' => $base,
            'trip_commission' => $comm,
            'allowances' => $allow,
            'expense_reimbursement' => $reimb,
            'advances_deducted' => $adv,
            'cash_collected_deducted' => $cash,
            'other_deductions' => $otherDed,
            'net_payable' => $net,
            'payment_mode' => $data['payment_mode'] ?? 'bank_transfer',
            'status' => 'draft',
            'notes' => $data['notes'] ?? null,
            'created_by' => $request->user()->id,
        ]);

        $this->auditService->log('fleet.settlement.create', 'fleet_driver_settlement', $settlement->id, null, $settlement->toArray());
        return response()->json(['data' => $settlement->load('driver:id,name,driver_code')], 201);
    }

    public function payDriverSettlement(Request $request, FleetDriverSettlement $settlement): JsonResponse
    {
        $this->ensureSameTenant($settlement, $request->user());
        return DB::transaction(function () use ($request, $settlement) {
            $settlement = FleetDriverSettlement::lockForUpdate()->findOrFail($settlement->id);
            if ($settlement->status !== 'paid') {
                $jeId = $this->tryPostFleetJournal(
                    $settlement->company_id,
                    'payment',
                    $settlement->settlement_date->toDateString(),
                    "Driver Salary Settlement {$settlement->settlement_no}",
                    'fleet_driver_settlement',
                    $settlement->id,
                    '5200',
                    $this->paymentCreditAccountCode($settlement->payment_mode ?? 'bank_transfer'),
                    (string) $settlement->net_payable,
                    $request->user()
                );

                $settlement->update(['status' => 'paid', 'journal_entry_id' => $jeId]);

                FleetDriverTransaction::create([
                    'company_id' => $settlement->company_id,
                    'driver_id' => $settlement->driver_id,
                    'txn_date' => $settlement->settlement_date->toDateString(),
                    'txn_type' => 'salary_paid',
                    'amount' => (string) $settlement->net_payable,
                    'payment_mode' => $settlement->payment_mode ?? 'bank_transfer',
                    'notes' => "Settlement {$settlement->settlement_no} ({$settlement->period})",
                    'created_by' => $request->user()->id,
                ]);
            }
            $this->auditService->log('fleet.settlement.pay', 'fleet_driver_settlement', $settlement->id);
            return response()->json(['data' => $settlement->fresh('driver:id,name,driver_code')]);
        });
    }

    // 11. Vehicle Income & Profitability
    public function profitability(Request $request): JsonResponse
    {
        $user = $request->user();
        $from = $request->input('from');
        $to = $request->input('to');

        $vehicles = $this->scopeCompany(Vehicle::with('assignedDriver:id,name'), $user)->orderBy('registration_no')->get();
        $rows = [];
        $totals = [
            'trip_income' => '0.00',
            'fuel_cost' => '0.00',
            'maintenance_cost' => '0.00',
            'tolls_parking' => '0.00',
            'other_expenses' => '0.00',
            'driver_salary' => '0.00',
            'operating_profit' => '0.00',
            'fixed_ownership_cost' => '0.00',
        ];

        foreach ($vehicles as $v) {
            $tq = FleetTrip::where('vehicle_id', $v->id)->where('status', '!=', 'cancelled');
            if ($from) $tq->whereDate('scheduled_start', '>=', $from);
            if ($to) $tq->whereDate('scheduled_start', '<=', $to);
            $tripIncome = number_format((float) (clone $tq)->sum('agreed_amount'), 2, '.', '');
            $totalKm = (int) (clone $tq)->sum('total_km');

            $fq = FleetFuelLog::where('vehicle_id', $v->id);
            if ($from) $fq->whereDate('fuel_date', '>=', $from);
            if ($to) $fq->whereDate('fuel_date', '<=', $to);
            $fuelCost = number_format((float) $fq->sum('total_amount'), 2, '.', '');

            $mq = FleetMaintenanceLog::where('vehicle_id', $v->id);
            if ($from) $mq->whereDate('service_date', '>=', $from);
            if ($to) $mq->whereDate('service_date', '<=', $to);
            $maintCost = number_format((float) $mq->sum('total_cost'), 2, '.', '');

            $eq = FleetExpense::where('vehicle_id', $v->id)->where('status', '!=', 'rejected');
            if ($from) $eq->whereDate('expense_date', '>=', $from);
            if ($to) $eq->whereDate('expense_date', '<=', $to);
            $tolls = number_format((float) (clone $eq)->whereIn('category', ['parking', 'toll_tax'])->sum('amount'), 2, '.', '');
            $otherExp = number_format((float) (clone $eq)->whereNotIn('category', ['parking', 'toll_tax', 'fuel'])->sum('amount'), 2, '.', '');

            $driverSal = '0.00';
            if ($v->assigned_driver_id) {
                $sq = FleetDriverSettlement::where('driver_id', $v->assigned_driver_id)->where('status', 'paid');
                if ($from) $sq->whereDate('settlement_date', '>=', $from);
                if ($to) $sq->whereDate('settlement_date', '<=', $to);
                $driverSal = number_format((float) $sq->sum('net_payable'), 2, '.', '');
            }

            $opCost = bcadd(bcadd($fuelCost, $maintCost, 2), bcadd(bcadd($tolls, $otherExp, 2), $driverSal, 2), 2);
            $opProfit = bcsub($tripIncome, $opCost, 2);
            $fixedOwnership = bcadd(
                bcadd(
                    number_format((float) ($v->monthly_fixed_cost ?? 0), 2, '.', ''),
                    number_format((float) ($v->monthly_depreciation ?? 0), 2, '.', ''),
                    2
                ),
                number_format((float) ($v->loan_emi_amount ?? 0), 2, '.', ''),
                2
            );

            foreach ([
                'trip_income' => $tripIncome,
                'fuel_cost' => $fuelCost,
                'maintenance_cost' => $maintCost,
                'tolls_parking' => $tolls,
                'other_expenses' => $otherExp,
                'driver_salary' => $driverSal,
                'operating_profit' => $opProfit,
                'fixed_ownership_cost' => $fixedOwnership,
            ] as $k => $val) {
                $totals[$k] = bcadd($totals[$k], $val, 2);
            }

            $rows[] = [
                'id' => $v->id,
                'vehicle_id' => $v->id,
                'vehicle_code' => $v->vehicle_code ?? '—',
                'registration_no' => $v->registration_no,
                'make_model' => $v->make_model ?? $v->category,
                'ownership_type' => $v->ownership_type ?? 'company_owned',
                'total_km' => $totalKm,
                'trip_income' => $tripIncome,
                'fuel_cost' => $fuelCost,
                'driver_salary' => $driverSal,
                'maintenance_cost' => $maintCost,
                'tolls_parking' => $tolls,
                'other_expenses' => $otherExp,
                'operating_profit' => $opProfit,
                'fixed_ownership_cost' => $fixedOwnership,
                'net_after_ownership' => bcsub($opProfit, $fixedOwnership, 2),
            ];
        }

        return response()->json(['data' => ['rows' => $rows, 'totals' => $totals]]);
    }

    // 12. Driver Mobile Panel + Self-Service Driver Actions
    private function resolvePanelDriver(Request $request): ?Driver
    {
        $user = $request->user();
        $driver = $this->scopeCompany(Driver::where('user_id', $user->id), $user)->first();
        if (!$driver && $request->filled('driver_id') && ($user->hasPermission('drivers', 'view') || $user->hasPermission('bookings', 'edit'))) {
            $driver = $this->scopeCompany(Driver::where('id', $request->input('driver_id')), $user)->first();
        }
        return $driver;
    }

    public function driverPanel(Request $request): JsonResponse
    {
        $driver = $this->resolvePanelDriver($request);
        if (!$driver) {
            return response()->json([
                'data' => [
                    'driver' => null,
                    'trips' => [],
                    'settlements' => [],
                    'recent_fuel' => [],
                    'recent_expenses' => [],
                    'transactions' => [],
                ],
            ]);
        }

        return response()->json([
            'data' => [
                'driver' => [
                    'id' => $driver->id,
                    'driver_code' => $driver->driver_code,
                    'name' => $driver->name,
                    'mobile' => $driver->mobile,
                    'employment_status' => $driver->employment_status,
                    'salary_type' => $driver->salary_type,
                    'salary_rate' => $driver->salary_rate,
                ],
                'trips' => FleetTrip::with('vehicle:id,registration_no,make_model')
                    ->where('driver_id', $driver->id)
                    ->orderByDesc('scheduled_start')
                    ->limit(30)
                    ->get(),
                'settlements' => FleetDriverSettlement::where('driver_id', $driver->id)
                    ->orderByDesc('settlement_date')
                    ->limit(12)
                    ->get(),
                'recent_fuel' => FleetFuelLog::with('vehicle:id,registration_no')
                    ->where('driver_id', $driver->id)
                    ->orderByDesc('fuel_date')
                    ->limit(15)
                    ->get(),
                'recent_expenses' => FleetExpense::with('vehicle:id,registration_no')
                    ->where('driver_id', $driver->id)
                    ->orderByDesc('expense_date')
                    ->limit(15)
                    ->get(),
                'transactions' => FleetDriverTransaction::where('driver_id', $driver->id)
                    ->orderByDesc('txn_date')
                    ->limit(20)
                    ->get(),
            ],
        ]);
    }

    public function driverPanelTripAction(Request $request, FleetTrip $trip): JsonResponse
    {
        $this->ensureSameTenant($trip, $request->user());
        $driver = $this->resolvePanelDriver($request);
        if (!$driver || $trip->driver_id !== $driver->id) {
            throw new HttpException(403, 'Trip is not assigned to this driver.');
        }
        if ($driver->user_id !== $request->user()->id && !$request->user()->hasPermission('bookings', 'edit')) {
            abort(403);
        }
        $action = $request->validate(['status' => ['required', 'in:accepted,started,completed,issue_reported']]);
        $request->replace($action + $request->only(['start_odometer', 'end_odometer', 'start_taxi_meter', 'end_taxi_meter', 'issue_note']));
        return $this->updateTrip($request, $trip);
    }

    // 13. Comprehensive Fleet Reports (11 SRS Reports)
    public function reports(Request $request, string $reportKey): JsonResponse
    {
        $user = $request->user();
        $from = $request->input('from');
        $to = $request->input('to');
        $vehicleId = $request->input('vehicle_id');
        $driverId = $request->input('driver_id');
        $tripType = $request->input('trip_type');

        if ($reportKey === 'vehicle-income-expense' || $reportKey === 'vehicle-profitability') {
            $prof = $this->profitability($request)->getData(true)['data'];
            $rows = collect($prof['rows'])
                ->when($vehicleId, fn ($c) => $c->where('vehicle_id', $vehicleId))
                ->values()
                ->all();
            return response()->json(['data' => ['report_key' => $reportKey, 'rows' => $rows, 'summary' => $prof['totals']]]);
        }

        if ($reportKey === 'driver-performance') {
            $drivers = $this->scopeCompany(Driver::query(), $user)
                ->when($driverId, fn ($q) => $q->where('id', $driverId))
                ->get();
            $rows = $drivers->map(function ($d) use ($from, $to, $tripType) {
                $tq = FleetTrip::where('driver_id', $d->id)->where('status', '!=', 'cancelled');
                if ($from) $tq->whereDate('scheduled_start', '>=', $from);
                if ($to) $tq->whereDate('scheduled_start', '<=', $to);
                if ($tripType) $tq->where('trip_type', $tripType);
                $settled = FleetDriverSettlement::where('driver_id', $d->id)->where('status', 'paid')->sum('net_payable');
                return [
                    'driver_code' => $d->driver_code ?? '—',
                    'driver_name' => $d->name,
                    'salary_type' => $d->salary_type,
                    'trips_count' => (clone $tq)->count(),
                    'total_km' => (int) (clone $tq)->sum('total_km'),
                    'revenue_inr' => number_format((float) (clone $tq)->sum('agreed_amount'), 2, '.', ''),
                    'settled_paid_inr' => number_format((float) $settled, 2, '.', ''),
                ];
            })->all();
            return response()->json(['data' => ['report_key' => $reportKey, 'rows' => $rows, 'summary' => ['drivers_count' => count($rows)]]]);
        }

        if ($reportKey === 'km-summary') {
            $mq = $this->scopeCompany(FleetMeterLog::with(['vehicle:id,registration_no', 'driver:id,name']), $user);
            if ($from) $mq->whereDate('log_date', '>=', $from);
            if ($to) $mq->whereDate('log_date', '<=', $to);
            if ($vehicleId) $mq->where('vehicle_id', $vehicleId);
            if ($driverId) $mq->where('driver_id', $driverId);
            $logs = $mq->orderByDesc('log_date')->get();
            $rows = $logs->map(fn ($m) => [
                'log_date' => $m->log_date->toDateString(),
                'vehicle' => $m->vehicle?->registration_no ?? '—',
                'driver' => $m->driver?->name ?? '—',
                'start_odometer' => $m->start_odometer,
                'end_odometer' => $m->end_odometer,
                'distance_km' => $m->distance_km,
                'anomaly' => $m->anomaly_flag ? 'Flagged' : 'Valid',
            ])->all();
            return response()->json(['data' => ['report_key' => $reportKey, 'rows' => $rows, 'summary' => ['total_km' => $logs->sum('distance_km')]]]);
        }

        if ($reportKey === 'fuel-efficiency') {
            $fq = $this->scopeCompany(FleetFuelLog::with(['vehicle:id,registration_no', 'driver:id,name']), $user);
            if ($from) $fq->whereDate('fuel_date', '>=', $from);
            if ($to) $fq->whereDate('fuel_date', '<=', $to);
            if ($vehicleId) $fq->where('vehicle_id', $vehicleId);
            if ($driverId) $fq->where('driver_id', $driverId);
            $logs = $fq->orderByDesc('fuel_date')->get();
            $rows = $logs->map(fn ($f) => [
                'fuel_date' => $f->fuel_date->toDateString(),
                'vehicle' => $f->vehicle?->registration_no ?? '—',
                'driver' => $f->driver?->name ?? '—',
                'fuel_type' => strtoupper($f->fuel_type),
                'quantity_litres' => $f->quantity_litres,
                'total_amount' => $f->total_amount,
                'mileage_kmpl' => $f->mileage_kmpl ?? '—',
                'alert' => $f->anomaly_flag ? ($f->duplicate_flag ? 'Duplicate' : 'Anomaly') : 'OK',
            ])->all();
            return response()->json([
                'data' => [
                    'report_key' => $reportKey,
                    'rows' => $rows,
                    'summary' => [
                        'total_litres' => number_format((float) $logs->sum('quantity_litres'), 2, '.', ''),
                        'total_cost_inr' => number_format((float) $logs->sum('total_amount'), 2, '.', ''),
                    ],
                ],
            ]);
        }

        if ($reportKey === 'maintenance-history') {
            $mq = $this->scopeCompany(FleetMaintenanceLog::with('vehicle:id,registration_no'), $user);
            if ($from) $mq->whereDate('service_date', '>=', $from);
            if ($to) $mq->whereDate('service_date', '<=', $to);
            if ($vehicleId) $mq->where('vehicle_id', $vehicleId);
            $logs = $mq->orderByDesc('service_date')->get();
            $rows = $logs->map(fn ($m) => [
                'service_date' => $m->service_date->toDateString(),
                'vehicle' => $m->vehicle?->registration_no ?? '—',
                'service_type' => $m->service_type,
                'workshop' => $m->workshop_name ?? '—',
                'parts_cost' => $m->parts_cost,
                'labour_cost' => $m->labour_cost,
                'total_cost' => $m->total_cost,
                'next_service_date' => $m->next_service_date?->toDateString() ?? '—',
            ])->all();
            return response()->json([
                'data' => [
                    'report_key' => $reportKey,
                    'rows' => $rows,
                    'summary' => ['total_maintenance_inr' => number_format((float) $logs->sum('total_cost'), 2, '.', '')],
                ],
            ]);
        }

        if ($reportKey === 'trip-register' || $reportKey === 'customer-collections') {
            $tq = $this->scopeCompany(FleetTrip::with(['vehicle:id,registration_no', 'driver:id,name']), $user);
            if ($from) $tq->whereDate('scheduled_start', '>=', $from);
            if ($to) $tq->whereDate('scheduled_start', '<=', $to);
            if ($vehicleId) $tq->where('vehicle_id', $vehicleId);
            if ($driverId) $tq->where('driver_id', $driverId);
            if ($tripType) $tq->where('trip_type', $tripType);
            $trips = $tq->orderByDesc('scheduled_start')->get();
            $rows = $trips->map(fn ($t) => [
                'trip_no' => $t->trip_no,
                'date' => $t->scheduled_start->toDateString(),
                'trip_type' => strtoupper($t->trip_type),
                'customer' => $t->customer_name,
                'route' => "{$t->pickup_location} → {$t->drop_location}",
                'vehicle' => $t->vehicle?->registration_no ?? '—',
                'driver' => $t->driver?->name ?? '—',
                'agreed_amount' => $t->agreed_amount,
                'advance_received' => $t->advance_received,
                'balance_amount' => $t->balance_amount,
                'status' => $t->status,
            ])->all();
            return response()->json([
                'data' => [
                    'report_key' => $reportKey,
                    'rows' => $rows,
                    'summary' => [
                        'total_agreed_inr' => number_format((float) $trips->sum('agreed_amount'), 2, '.', ''),
                        'total_collected_inr' => number_format((float) $trips->sum('advance_received'), 2, '.', ''),
                        'total_outstanding_inr' => number_format((float) $trips->sum('balance_amount'), 2, '.', ''),
                    ],
                ],
            ]);
        }

        if ($reportKey === 'expiry-alerts') {
            $dash = $this->dashboard($request)->getData(true)['data'];
            return response()->json(['data' => ['report_key' => $reportKey, 'rows' => $dash['alerts'], 'summary' => ['alerts_count' => count($dash['alerts'])]]]);
        }

        if ($reportKey === 'vehicle-ledger') {
            if ($vehicleId) {
                $ledger = $this->vehicleLedger($request, Vehicle::findOrFail($vehicleId))->getData(true)['data'];
                return response()->json(['data' => ['report_key' => $reportKey, 'rows' => $ledger['entries'], 'summary' => ['total_credit' => $ledger['total_credit'], 'total_debit' => $ledger['total_debit'], 'net_balance' => $ledger['net_balance']]]]);
            }
            $prof = $this->profitability($request)->getData(true)['data'];
            return response()->json(['data' => ['report_key' => $reportKey, 'rows' => $prof['rows'], 'summary' => $prof['totals']]]);
        }

        if ($reportKey === 'driver-ledger') {
            $txq = $this->scopeCompany(FleetDriverTransaction::with('driver:id,name,driver_code'), $user);
            if ($driverId) $txq->where('driver_id', $driverId);
            if ($from) $txq->whereDate('txn_date', '>=', $from);
            if ($to) $txq->whereDate('txn_date', '<=', $to);
            $txns = $txq->orderByDesc('txn_date')->get();
            $rows = $txns->map(fn ($x) => [
                'date' => $x->txn_date->toDateString(),
                'driver' => $x->driver?->name ?? '—',
                'type' => str_replace('_', ' ', ucfirst($x->txn_type)),
                'mode' => strtoupper($x->payment_mode),
                'amount' => $x->amount,
                'notes' => $x->notes ?? '—',
            ])->all();
            return response()->json(['data' => ['report_key' => $reportKey, 'rows' => $rows, 'summary' => ['entries_count' => count($rows)]]]);
        }

        throw new HttpException(404, "Unknown fleet report key: {$reportKey}");
    }

    // 14. Fleet Audit Logs
    public function auditLogs(Request $request): JsonResponse
    {
        $companyId = $this->tenantCompanyId($request->user()) ?? Company::active()->id;
        $logs = AuditLog::with('actor:id,name,email')
            ->where('company_id', $companyId)
            ->where('action', 'like', 'fleet.%')
            ->orderByDesc('occurred_at')
            ->limit(100)
            ->get();

        return response()->json(['data' => $logs]);
    }
}
