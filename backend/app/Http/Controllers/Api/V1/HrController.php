<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Attendance;
use App\Models\AttributionRule;
use App\Models\Booking;
use App\Models\Company;
use App\Models\Employee;
use App\Models\Lead;
use App\Models\LeaveRequest;
use App\Models\LeaveType;
use App\Models\PerformanceSnapshot;
use App\Models\Role;
use App\Models\SalesTarget;
use App\Models\User;
use App\Services\AuditService;
use App\Services\AuthService;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpKernel\Exception\HttpException;

class HrController extends Controller
{
    public function __construct(
        private readonly AuditService $auditService,
        private readonly AuthService $authService
    ) {}

    public function employees(Request $request): JsonResponse
    {
        $user = $request->user();
        $canSeeRestricted = $user->hasRole('hr_admin') || $user->hasRole('super_admin');

        $rows = $this->scopeCompany(Employee::query(), $user)
            ->with(['user.roles:id,name,slug', 'manager:id,employee_code,name'])
            ->orderBy('employee_code')
            ->get()
            ->map(function (Employee $e) use ($canSeeRestricted) {
                $arr = $e->toArray();
                $arr['name'] = $e->name ?? $e->user?->name;
                $arr['email'] = $e->email ?? $e->user?->email;
                $arr['mobile'] = $e->mobile ?? $e->user?->mobile;
                if ($canSeeRestricted) {
                    $arr['restricted_personal_notes'] = $e->restricted_personal_notes;
                }
                return $arr;
            });

        return response()->json(['data' => $rows]);
    }

    public function storeEmployee(Request $request): JsonResponse
    {
        $data = $request->validate([
            'employee_code' => ['required', 'string', 'max:40'],
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:160', 'unique:users,email'],
            'mobile' => ['required', 'string', 'regex:/^[0-9+\-\s()]{10,20}$/'],
            'password' => ['sometimes', 'string', 'min:8'],
            'department' => ['nullable', 'string', 'max:100'],
            'designation' => ['nullable', 'string', 'max:100'],
            'manager_id' => ['nullable', 'uuid', 'exists:employees,id'],
            'team' => ['nullable', 'string', 'max:80'],
            'joining_date' => ['nullable', 'date'],
            'crm_role' => ['required', 'string', 'exists:roles,slug'],
            'restricted_personal_notes' => ['nullable', 'string', 'max:1000'],
        ]);

        $company = Company::active();
        $mobile = $this->authService->normalizeMobile($data['mobile']);
        if (User::where('mobile', $mobile)->exists()) {
            throw ValidationException::withMessages(['mobile' => ['The mobile has already been taken.']]);
        }
        if (Employee::where('company_id', $company->id)->where('employee_code', $data['employee_code'])->exists()) {
            throw ValidationException::withMessages(['employee_code' => ['The employee code has already been taken.']]);
        }

        $role = Role::where('company_id', $company->id)->where('slug', $data['crm_role'])->first()
            ?? Role::where('slug', $data['crm_role'])->firstOrFail();

        $data['mobile'] = $mobile;

        $emp = DB::transaction(function () use ($data, $company, $role) {
            $user = User::create([
                'company_id' => $company->id,
                'name' => $data['name'],
                'email' => strtolower($data['email']),
                'mobile' => $data['mobile'],
                'password_hash' => Hash::make($data['password'] ?? 'Welcome@2026!'),
                'status' => 'active',
            ]);
            $user->roles()->attach($role->id);

            $emp = Employee::create([
                'company_id' => $company->id,
                'user_id' => $user->id,
                'employee_code' => $data['employee_code'],
                'name' => $data['name'],
                'mobile' => $data['mobile'],
                'email' => strtolower($data['email']),
                'department' => $data['department'] ?? null,
                'designation' => $data['designation'] ?? null,
                'manager_id' => $data['manager_id'] ?? null,
                'team' => $data['team'] ?? null,
                'joining_date' => $data['joining_date'] ?? now('Asia/Kolkata')->toDateString(),
                'crm_role' => $role->slug,
                'restricted_personal_notes' => $data['restricted_personal_notes'] ?? null,
                'status' => 'active',
            ]);

            $this->auditService->log('employee.create', 'employee', $emp->id, null, [
                'employee_code' => $emp->employee_code,
                'crm_role' => $role->slug,
            ]);

            return $emp;
        });

        return response()->json(['data' => $emp->load('user.roles')], 201);
    }

    public function showEmployee(Request $request, Employee $employee): JsonResponse
    {
        $canSeeRestricted = $request->user()->hasRole('hr_admin') || $request->user()->hasRole('super_admin');
        $arr = $employee->load('user.roles')->toArray();
        if ($canSeeRestricted) {
            $arr['restricted_personal_notes'] = $employee->restricted_personal_notes;
        }
        return response()->json(['data' => $arr]);
    }

    public function updateEmployee(Request $request, Employee $employee): JsonResponse
    {
        $data = $request->validate([
            'name' => ['sometimes', 'string', 'max:120'],
            'department' => ['nullable', 'string', 'max:100'],
            'designation' => ['nullable', 'string', 'max:100'],
            'team' => ['nullable', 'string', 'max:80'],
            'manager_id' => ['nullable', 'uuid', 'exists:employees,id'],
            'restricted_personal_notes' => ['nullable', 'string', 'max:1000'],
        ]);

        $employee->update($data);
        if (isset($data['name']) && $employee->user) {
            $employee->user->update(['name' => $data['name']]);
        }
        $this->auditService->log('employee.update', 'employee', $employee->id, null, array_keys($data));

        return response()->json(['data' => $employee->fresh()]);
    }

    public function assignRole(Request $request, Employee $employee): JsonResponse
    {
        $data = $request->validate([
            'crm_role' => ['required', 'string', 'exists:roles,slug'],
        ]);
        $role = Role::where('slug', $data['crm_role'])->firstOrFail();

        DB::transaction(function () use ($employee, $role) {
            if ($employee->user) {
                $employee->user->roles()->sync([$role->id]);
            }
            $employee->update(['crm_role' => $role->slug]);
            $this->auditService->log('employee.assign_role', 'employee', $employee->id, null, ['crm_role' => $role->slug]);
        });

        return response()->json(['data' => $employee->fresh('user.roles')]);
    }

    public function deactivate(Employee $employee): JsonResponse
    {
        DB::transaction(function () use ($employee) {
            $employee->update(['status' => 'inactive']);
            if ($employee->user) {
                $employee->user->update(['status' => 'inactive']);
                $this->authService->revokeAllForUser($employee->user->id);
            }
            $this->auditService->log('employee.deactivate', 'employee', $employee->id, null, ['status' => 'inactive']);
        });

        return response()->json(['data' => $employee->fresh()]);
    }

    // Attendance
    public function attendance(Request $request): JsonResponse
    {
        $q = $this->scopeCompany(Attendance::with('employee:id,employee_code,name'), $request->user())->orderByDesc('attendance_date');
        if ($request->filled('employee_id')) {
            $q->where('employee_id', $request->input('employee_id'));
        }
        return response()->json(['data' => $q->limit(200)->get()]);
    }

    public function markAttendance(Request $request): JsonResponse
    {
        $data = $request->validate([
            'employee_id' => ['required', 'uuid', 'exists:employees,id'],
            'attendance_date' => ['required', 'date'],
            'status' => ['required', 'in:present,absent,half_day,leave,holiday'],
            'remarks' => ['nullable', 'string', 'max:255'],
        ]);

        $att = Attendance::updateOrCreate(
            ['employee_id' => $data['employee_id'], 'attendance_date' => $data['attendance_date']],
            [
                'company_id' => Company::active()->id,
                'status' => $data['status'],
                'remarks' => $data['remarks'] ?? null,
                'marked_by' => $request->user()->id,
            ]
        );

        return response()->json(['data' => $att->load('employee:id,employee_code,name')], 201);
    }

    // Leaves
    public function leaveTypes(Request $request): JsonResponse
    {
        return response()->json(['data' => $this->scopeCompany(LeaveType::where('is_active', true), $request->user())->orderBy('name')->get()]);
    }

    public function leaveRequests(Request $request): JsonResponse
    {
        return response()->json([
            'data' => $this->scopeCompany(
                LeaveRequest::with(['employee:id,employee_code,name', 'leaveType:id,code,name']),
                $request->user()
            )->orderByDesc('created_at')->get(),
        ]);
    }

    public function storeLeaveRequest(Request $request): JsonResponse
    {
        $data = $request->validate([
            'employee_id' => ['required', 'uuid', 'exists:employees,id'],
            'leave_type_id' => ['required', 'uuid', 'exists:leave_types,id'],
            'from_date' => ['required', 'date'],
            'to_date' => ['required', 'date', 'after_or_equal:from_date'],
            'reason' => ['required', 'string', 'min:3', 'max:500'],
        ]);

        $days = Carbon::parse($data['from_date'])->diffInDays(Carbon::parse($data['to_date'])) + 1;
        $lr = LeaveRequest::create([
            'company_id' => Company::active()->id,
            'employee_id' => $data['employee_id'],
            'leave_type_id' => $data['leave_type_id'],
            'from_date' => $data['from_date'],
            'to_date' => $data['to_date'],
            'days_count' => $days,
            'reason' => $data['reason'],
            'status' => 'pending',
        ]);

        return response()->json(['data' => $lr->load(['employee:id,employee_code,name', 'leaveType:id,code,name'])], 201);
    }

    public function approveLeave(Request $request, LeaveRequest $leaveRequest): JsonResponse
    {
        $this->ensureSameTenant($leaveRequest, $request->user());
        if ($leaveRequest->status !== 'pending') {
            throw new HttpException(400, 'Leave request already processed.');
        }
        $leaveRequest->update([
            'status' => 'approved',
            'approved_by' => $request->user()->id,
            'remarks' => $request->input('remarks'),
        ]);
        $this->auditService->log('leave.approve', 'leave_request', $leaveRequest->id);
        return response()->json(['data' => $leaveRequest->fresh()]);
    }

    public function rejectLeave(Request $request, LeaveRequest $leaveRequest): JsonResponse
    {
        $this->ensureSameTenant($leaveRequest, $request->user());
        if ($leaveRequest->status !== 'pending') {
            throw new HttpException(400, 'Leave request already processed.');
        }
        $leaveRequest->update([
            'status' => 'rejected',
            'approved_by' => $request->user()->id,
            'remarks' => $request->input('remarks'),
        ]);
        $this->auditService->log('leave.reject', 'leave_request', $leaveRequest->id);
        return response()->json(['data' => $leaveRequest->fresh()]);
    }

    // Sales Targets & Performance Attribution (X-29)
    public function salesTargets(Request $request): JsonResponse
    {
        $q = $this->scopeCompany(SalesTarget::with('employee:id,employee_code,name'), $request->user())->orderByDesc('period');
        if ($request->filled('employee_id')) {
            $q->where('employee_id', $request->input('employee_id'));
        }
        return response()->json(['data' => $q->get()]);
    }

    public function storeSalesTarget(Request $request): JsonResponse
    {
        $data = $request->validate([
            'employee_id' => ['required', 'uuid', 'exists:employees,id'],
            'period' => ['required', 'string', 'max:30'],
            'target_type' => ['required', 'in:revenue,bookings_count,leads_converted'],
            'target_value' => ['required', 'numeric', 'min:0.01'],
        ]);

        $target = SalesTarget::updateOrCreate(
            ['employee_id' => $data['employee_id'], 'period' => $data['period'], 'target_type' => $data['target_type']],
            [
                'company_id' => Company::active()->id,
                'target_value' => number_format((float) $data['target_value'], 2, '.', ''),
            ]
        );

        return response()->json(['data' => $target->load('employee:id,employee_code,name')], 201);
    }

    public function performance(Request $request, Employee $employee): JsonResponse
    {
        $this->ensureSameTenant($employee, $request->user());
        $period = $request->input('period', now('Asia/Kolkata')->format('Y-m'));
        $rule = $this->scopeCompany(AttributionRule::where('is_active', true), $request->user())->first();
        $userId = $employee->user_id;

        $leadsAssigned = Lead::where('owner_user_id', $userId)->count();
        $leadsConverted = Lead::where('owner_user_id', $userId)->where('status', 'converted')->count();

        // Attribution rule: lead_owner_at_conversion (excluding cancelled bookings)
        $bookings = Booking::whereHas('lead', fn ($q) => $q->where('owner_user_id', $userId))
            ->where('operations_status', '!=', 'cancelled')
            ->get(['id', 'selling_value']);

        $bookingsCount = $bookings->count();
        $attributedRevenue = number_format((float) $bookings->sum('selling_value'), 2, '.', '');

        $snap = PerformanceSnapshot::create([
            'company_id' => Company::active()->id,
            'employee_id' => $employee->id,
            'period' => $period,
            'leads_assigned' => $leadsAssigned,
            'leads_converted' => $leadsConverted,
            'bookings_count' => $bookingsCount,
            'attributed_revenue' => $attributedRevenue,
            'computed_at' => now(),
        ]);

        $targets = SalesTarget::where('employee_id', $employee->id)->get();
        foreach ($targets as $t) {
            $achieved = match ($t->target_type) {
                'revenue' => $attributedRevenue,
                'bookings_count' => number_format((float) $bookingsCount, 2, '.', ''),
                'leads_converted' => number_format((float) $leadsConverted, 2, '.', ''),
                default => '0.00',
            };
            $t->update(['achieved_value' => $achieved]);
        }

        return response()->json([
            'data' => [
                'employee' => $employee->only(['id', 'employee_code', 'name', 'department', 'designation', 'crm_role']),
                'attribution_rule' => $rule?->rule_key ?? 'lead_owner_at_conversion',
                'snapshot' => $snap,
                'targets' => $targets->fresh(),
            ],
        ]);
    }
}
