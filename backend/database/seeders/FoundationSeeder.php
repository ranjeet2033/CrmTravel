<?php

namespace Database\Seeders;

use App\Models\Company;
use App\Models\Employee;
use App\Models\NumberSequence;
use App\Models\Permission;
use App\Models\Role;
use App\Models\SystemSetting;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class FoundationSeeder extends Seeder
{
    public const MODULES = [
        'dashboard',
        'users',
        'roles',
        'permissions',
        'company',
        'numbering',
        'approval_limits',
        'audit_logs',
        'system_health',
        'files',
        'leads',
        'quotations',
        'bookings',
        'invoices',
        'payments',
        'vouchers',
        'suppliers',
        'reports',
        'b2b_portal',
        'b2c_portal',
        'agents',
        'customers',
        'travellers',
        'drivers',
        'packages',
    ];

    public const ACTIONS = [
        'view',
        'create',
        'edit',
        'assign',
        'approve',
        'post',
        'cancel',
        'export',
        'administer',
        'reveal',
    ];

    public const SCOPES = ['own', 'team', 'all'];

    public function run(): void
    {
        // 1. Single active company (INR only)
        $company = Company::firstOrCreate(
            ['active_slot' => 1],
            [
                'legal_name' => 'JUST Tours & Travels Private Limited',
                'trade_name' => 'JUST Tours',
                'pan' => 'AABCJ1234K',
                'gstin' => '27AABCJ1234K1Z5',
                'address' => '401, Corporate Hub, Andheri East, Mumbai, Maharashtra 400069',
                'state_code' => '27',
                'currency_code' => 'INR',
                'bank_details' => [
                    'bank_name' => 'HDFC Bank',
                    'account_name' => 'JUST Tours & Travels Pvt Ltd',
                    'account_number' => '50200012345678',
                    'ifsc' => 'HDFC0000145',
                    'branch' => 'Andheri East, Mumbai',
                ],
                'is_active' => true,
                'active_slot' => 1,
            ]
        );

        // 2. Seed Permissions matrix (module x action x scope)
        $allPermissions = [];
        foreach (self::MODULES as $module) {
            foreach (self::ACTIONS as $action) {
                foreach (self::SCOPES as $scope) {
                    $perm = Permission::firstOrCreate(
                        [
                            'module' => $module,
                            'action' => $action,
                            'scope' => $scope,
                        ],
                        [
                            'description' => ucfirst($action) . " {$module} ({$scope})",
                        ]
                    );
                    $allPermissions["{$module}:{$action}:{$scope}"] = $perm->id;
                }
            }
        }

        // 3. Seed 13 Roles
        $roleDefinitions = [
            ['name' => 'Super Admin', 'slug' => 'super_admin', 'description' => 'Full system administration (cannot erase audit logs)', 'is_system' => true],
            ['name' => 'Managing Director', 'slug' => 'managing_director', 'description' => 'Executive oversight, approvals, and BI reporting', 'is_system' => true],
            ['name' => 'CRM Manager', 'slug' => 'crm_manager', 'description' => 'Leads, quotations, team performance, and CRM operations', 'is_system' => true],
            ['name' => 'Sales Manager', 'slug' => 'sales_manager', 'description' => 'Team pipeline management and discount approvals', 'is_system' => true],
            ['name' => 'Sales Executive', 'slug' => 'sales_executive', 'description' => 'Own leads, quotations, and bookings', 'is_system' => true],
            ['name' => 'B2B Manager', 'slug' => 'b2b_manager', 'description' => 'B2B agent network and partner bookings', 'is_system' => true],
            ['name' => 'Reservation Executive', 'slug' => 'reservation_executive', 'description' => 'Booking confirmations, suppliers, and vouchers', 'is_system' => true],
            ['name' => 'Operations Manager', 'slug' => 'operations_manager', 'description' => 'Operations oversight, supplier coordination, and vouchers', 'is_system' => true],
            ['name' => 'Fleet Manager', 'slug' => 'fleet_manager', 'description' => 'Vehicles, drivers, trips, fuel, maintenance and fleet reports', 'is_system' => true],
            ['name' => 'Driver', 'slug' => 'driver', 'description' => 'Own trips, meter readings, fuel/expense submissions and statements', 'is_system' => true],
            ['name' => 'Accounts Manager', 'slug' => 'accounts_manager', 'description' => 'Invoices, payments, posting, cancellations, and limits', 'is_system' => true],
            ['name' => 'Accountant', 'slug' => 'accountant', 'description' => 'Invoices, receipts, and financial posting', 'is_system' => true],
            ['name' => 'HR/Admin', 'slug' => 'hr_admin', 'description' => 'User onboarding, employee records, and office administration', 'is_system' => true],
            ['name' => 'B2B Agent', 'slug' => 'b2b_agent', 'description' => 'External B2B partner portal access (own scope)', 'is_system' => true],
            ['name' => 'B2C Customer', 'slug' => 'b2c_customer', 'description' => 'External customer portal access (own scope)', 'is_system' => true],
        ];

        $rolesBySlug = [];
        foreach ($roleDefinitions as $def) {
            $rolesBySlug[$def['slug']] = Role::firstOrCreate(
                ['company_id' => $company->id, 'slug' => $def['slug']],
                [
                    'name' => $def['name'],
                    'description' => $def['description'],
                    'is_system' => $def['is_system'],
                ]
            );
        }

        // Helper to resolve permission IDs for a role
        $grant = function (string $slug, array $rules) use ($rolesBySlug, $allPermissions) {
            $role = $rolesBySlug[$slug];
            $ids = [];
            foreach ($rules as $rule) {
                [$module, $actions, $scope] = $rule;
                foreach ((array) $actions as $action) {
                    $key = "{$module}:{$action}:{$scope}";
                    if (isset($allPermissions[$key])) {
                        $ids[] = $allPermissions[$key];
                    }
                }
            }
            $role->permissions()->syncWithoutDetaching($ids);
        };

        // Super Admin: all permissions at 'all' scope
        $superAdminIds = [];
        foreach ($allPermissions as $key => $id) {
            if (str_ends_with($key, ':all')) {
                $superAdminIds[] = $id;
            }
        }
        $rolesBySlug['super_admin']->permissions()->syncWithoutDetaching($superAdminIds);

        // Managing Director
        $grant('managing_director', [
            ['dashboard', ['view', 'export'], 'all'],
            ['users', ['view'], 'all'],
            ['roles', ['view'], 'all'],
            ['permissions', ['view'], 'all'],
            ['company', ['view', 'edit'], 'all'],
            ['numbering', ['view'], 'all'],
            ['approval_limits', ['view', 'edit', 'approve'], 'all'],
            ['audit_logs', ['view', 'export'], 'all'],
            ['system_health', ['view'], 'all'],
            ['files', ['view', 'create', 'export'], 'all'],
            ['leads', ['view', 'assign', 'approve', 'export'], 'all'],
            ['quotations', ['view', 'approve', 'export'], 'all'],
            ['bookings', ['view', 'approve', 'cancel', 'export'], 'all'],
            ['invoices', ['view', 'approve', 'export'], 'all'],
            ['payments', ['view', 'approve', 'export'], 'all'],
            ['vouchers', ['view', 'approve', 'export'], 'all'],
            ['suppliers', ['view', 'export'], 'all'],
            ['reports', ['view', 'export'], 'all'],
            ['agents', ['view', 'approve', 'export'], 'all'],
            ['customers', ['view', 'export'], 'all'],
            ['travellers', ['view', 'reveal'], 'all'],
            ['packages', ['view', 'create', 'edit', 'approve', 'reveal', 'export'], 'all'],
        ]);

        // CRM Manager
        $grant('crm_manager', [
            ['dashboard', ['view'], 'all'],
            ['users', ['view'], 'team'],
            ['files', ['view', 'create'], 'all'],
            ['leads', ['view', 'create', 'edit', 'assign', 'export'], 'all'],
            ['quotations', ['view', 'create', 'edit', 'approve', 'export'], 'all'],
            ['bookings', ['view', 'create', 'edit', 'export'], 'all'],
            ['reports', ['view', 'export'], 'all'],
            ['agents', ['view'], 'all'],
            ['customers', ['view', 'create', 'edit', 'export'], 'all'],
            ['travellers', ['view', 'create', 'edit'], 'all'],
            ['packages', ['view', 'create', 'edit', 'reveal', 'export'], 'all'],
        ]);

        // Sales Manager
        $grant('sales_manager', [
            ['dashboard', ['view'], 'team'],
            ['files', ['view', 'create'], 'team'],
            ['leads', ['view', 'create', 'edit', 'assign', 'export'], 'team'],
            ['quotations', ['view', 'create', 'edit', 'approve', 'export'], 'team'],
            ['bookings', ['view', 'create', 'edit'], 'team'],
            ['reports', ['view', 'export'], 'team'],
            ['customers', ['view', 'create', 'edit'], 'team'],
            ['travellers', ['view', 'create', 'edit'], 'team'],
            ['packages', ['view', 'create', 'edit', 'reveal'], 'all'],
        ]);

        // Sales Executive (NO packages.reveal -> cost/margin hidden!)
        $grant('sales_executive', [
            ['dashboard', ['view'], 'own'],
            ['files', ['view', 'create'], 'own'],
            ['leads', ['view', 'create', 'edit'], 'own'],
            ['quotations', ['view', 'create', 'edit'], 'own'],
            ['bookings', ['view', 'create'], 'own'],
            ['customers', ['view', 'create', 'edit'], 'own'],
            ['travellers', ['view', 'create', 'edit'], 'own'],
            ['packages', ['view'], 'all'],
        ]);

        // B2B Manager
        $grant('b2b_manager', [
            ['dashboard', ['view'], 'team'],
            ['files', ['view', 'create'], 'team'],
            ['leads', ['view', 'create', 'edit', 'assign'], 'team'],
            ['quotations', ['view', 'create', 'edit', 'approve'], 'team'],
            ['bookings', ['view', 'create', 'edit'], 'team'],
            ['b2b_portal', ['view', 'approve', 'administer'], 'all'],
            ['reports', ['view', 'export'], 'team'],
            ['agents', ['view', 'create', 'edit', 'approve', 'administer', 'export'], 'all'],
            ['customers', ['view'], 'all'],
            ['travellers', ['view'], 'all'],
        ]);

        // Reservation Executive
        $grant('reservation_executive', [
            ['dashboard', ['view'], 'team'],
            ['files', ['view', 'create'], 'team'],
            ['bookings', ['view', 'edit'], 'all'],
            ['suppliers', ['view', 'create', 'edit'], 'all'],
            ['drivers', ['view', 'create', 'edit', 'reveal'], 'all'],
            ['vouchers', ['view', 'create', 'edit'], 'all'],
            ['customers', ['view', 'edit'], 'all'],
            ['travellers', ['view', 'create', 'edit', 'reveal'], 'all'],
            ['packages', ['view', 'edit', 'reveal'], 'all'],
        ]);

        // Operations Manager
        $grant('operations_manager', [
            ['dashboard', ['view'], 'all'],
            ['files', ['view', 'create'], 'all'],
            ['bookings', ['view', 'edit', 'approve', 'cancel', 'export'], 'all'],
            ['suppliers', ['view', 'create', 'edit', 'approve', 'export'], 'all'],
            ['drivers', ['view', 'create', 'edit', 'reveal'], 'all'],
            ['vouchers', ['view', 'create', 'edit', 'approve', 'cancel', 'export'], 'all'],
            ['reports', ['view', 'export'], 'team'],
            ['agents', ['view'], 'all'],
            ['customers', ['view'], 'all'],
            ['travellers', ['view', 'reveal'], 'all'],
            ['packages', ['view', 'create', 'edit', 'reveal'], 'all'],
        ]);

        // Fleet Manager
        $grant('fleet_manager', [
            ['dashboard', ['view'], 'all'],
            ['files', ['view', 'create'], 'all'],
            ['bookings', ['view', 'edit'], 'all'],
            ['suppliers', ['view', 'create', 'edit', 'approve', 'export'], 'all'],
            ['drivers', ['view', 'create', 'edit', 'reveal'], 'all'],
            ['reports', ['view', 'export'], 'all'],
            ['customers', ['view'], 'all'],
        ]);

        // Driver (own scope mobile panel)
        $grant('driver', [
            ['dashboard', ['view'], 'own'],
            ['files', ['view', 'create'], 'own'],
        ]);

        // Accounts Manager
        $grant('accounts_manager', [
            ['dashboard', ['view'], 'all'],
            ['files', ['view', 'create', 'export'], 'all'],
            ['approval_limits', ['view'], 'all'],
            ['invoices', ['view', 'create', 'edit', 'approve', 'post', 'cancel', 'export'], 'all'],
            ['bookings', ['view'], 'all'],
            ['drivers', ['view', 'edit'], 'all'],
            ['payments', ['view', 'create', 'edit', 'approve', 'post', 'cancel', 'export'], 'all'],
            ['vouchers', ['view', 'create', 'edit', 'approve', 'post', 'cancel', 'export'], 'all'],
            ['reports', ['view', 'export'], 'all'],
            ['agents', ['view', 'approve', 'export'], 'all'],
            ['customers', ['view', 'export'], 'all'],
            ['suppliers', ['view', 'approve', 'reveal', 'export'], 'all'],
        ]);

        // Accountant
        $grant('accountant', [
            ['dashboard', ['view'], 'all'],
            ['files', ['view', 'create'], 'all'],
            ['invoices', ['view', 'create', 'edit', 'post', 'export'], 'all'],
            ['bookings', ['view'], 'all'],
            ['drivers', ['view', 'edit'], 'all'],
            ['payments', ['view', 'create', 'edit', 'post', 'export'], 'all'],
            ['vouchers', ['view', 'create', 'edit', 'post', 'export'], 'all'],
            ['suppliers', ['view', 'export'], 'all'],
            ['drivers', ['view', 'edit'], 'all'],
            ['reports', ['view', 'export'], 'all'],
        ]);

        // HR/Admin
        $grant('hr_admin', [
            ['dashboard', ['view'], 'all'],
            ['users', ['view', 'create', 'edit'], 'all'],
            ['roles', ['view'], 'all'],
            ['company', ['view'], 'all'],
            ['numbering', ['view'], 'all'],
            ['files', ['view', 'create'], 'all'],
            ['system_health', ['view'], 'all'],
        ]);

        // B2B Agent (own scope only)
        $grant('b2b_agent', [
            ['b2b_portal', ['view', 'create', 'export'], 'own'],
            ['quotations', ['view'], 'own'],
            ['bookings', ['view', 'create'], 'own'],
            ['invoices', ['view'], 'own'],
            ['files', ['view', 'create'], 'own'],
            ['agents', ['view'], 'own'],
            ['customers', ['view', 'create'], 'own'],
            ['travellers', ['view', 'create'], 'own'],
        ]);

        // B2C Customer (own scope only)
        $grant('b2c_customer', [
            ['b2c_portal', ['view'], 'own'],
            ['quotations', ['view'], 'own'],
            ['bookings', ['view'], 'own'],
            ['invoices', ['view'], 'own'],
            ['files', ['view'], 'own'],
            ['customers', ['view'], 'own'],
            ['travellers', ['view', 'create'], 'own'],
        ]);

        // 4. Seed Super Admin User + Employee
        $admin = User::firstOrCreate(
            ['email' => 'admin@justtours.in'],
            [
                'company_id' => $company->id,
                'name' => 'Super Administrator',
                'mobile' => '+919876543210',
                'password_hash' => Hash::make('Admin@2026!'),
                'status' => 'active',
                'is_platform_admin' => true,
                'mfa_enabled' => false,
            ]
        );

        $admin->roles()->syncWithoutDetaching([
            $rolesBySlug['super_admin']->id => ['is_primary' => true],
        ]);

        Employee::firstOrCreate(
            ['user_id' => $admin->id],
            [
                'company_id' => $company->id,
                'employee_code' => 'JT-0001',
                'department' => 'Administration',
                'designation' => 'System Administrator',
                'status' => 'active',
            ]
        );

        // 5. Seed Number Sequences for current Indian FY
        $fy = $this->currentFinancialYear();
        $fyShort = substr($fy, 2, 2) . '-' . substr($fy, 5, 2);
        $sequences = [
            ['type' => 'lead', 'prefix' => "JT/LD/{$fyShort}/", 'padding' => 4],
            ['type' => 'quotation', 'prefix' => "JT/QT/{$fyShort}/", 'padding' => 4],
            ['type' => 'booking', 'prefix' => "JT/BK/{$fyShort}/", 'padding' => 4],
            ['type' => 'invoice', 'prefix' => "JT/INV/{$fyShort}/", 'padding' => 4],
            ['type' => 'receipt', 'prefix' => "JT/RCP/{$fyShort}/", 'padding' => 4],
            ['type' => 'voucher', 'prefix' => "JT/VCH/{$fyShort}/", 'padding' => 4],
        ];

        foreach ($sequences as $seq) {
            NumberSequence::firstOrCreate(
                [
                    'company_id' => $company->id,
                    'type' => $seq['type'],
                    'financial_year' => $fy,
                ],
                [
                    'prefix' => $seq['prefix'],
                    'next_value' => 1,
                    'padding' => $seq['padding'],
                ]
            );
        }

        // 6. Seed default system settings
        SystemSetting::firstOrCreate(
            ['company_id' => $company->id, 'key' => 'mfa_privileged_roles'],
            [
                'value' => ['roles' => ['super_admin', 'managing_director', 'accounts_manager'], 'required' => false],
                'updated_by' => $admin->id,
            ]
        );

        // 7. Seed default Lead Sources (Step 4 + Online Lead Platforms)
        foreach ([
            'Website',
            'Phone',
            'WhatsApp',
            'Walk-in',
            'Agent',
            'Campaign',
            'Google Ads',
            'Facebook',
            'Instagram',
            'Justdial',
            'TravelTriangle',
            'IndiaMART',
            'Webhook',
        ] as $sourceName) {
            \App\Models\LeadSource::firstOrCreate([
                'company_id' => $company->id,
                'name' => $sourceName,
            ]);
        }

        // 8. Seed default SaaS Subscription Plans (Basic, Standard, Premium)
        $plans = [
            [
                'slug' => 'basic',
                'name' => 'Basic',
                'description' => 'Essential CRM for small travel agencies: Leads, Customers, Quotations & Bookings.',
                'price_monthly' => 999,
                'price_yearly' => 9990,
                'trial_days' => 7,
                'max_users' => 3,
                'max_leads_per_month' => 300,
                'modules' => ['leads', 'customers', 'packages', 'quotations', 'bookings'],
                'sort_order' => 1,
            ],
            [
                'slug' => 'standard',
                'name' => 'Standard',
                'description' => 'Growing agencies: includes Accounting, GST Invoicing & Online Lead Capture.',
                'price_monthly' => 2499,
                'price_yearly' => 24990,
                'trial_days' => 14,
                'max_users' => 10,
                'max_leads_per_month' => 2000,
                'modules' => ['leads', 'customers', 'packages', 'quotations', 'bookings', 'accounting', 'online_leads', 'reports'],
                'sort_order' => 2,
            ],
            [
                'slug' => 'premium',
                'name' => 'Premium',
                'description' => 'Full Enterprise Suite: Marketing, Website CMS, B2B/B2C Portals & Unlimited Users.',
                'price_monthly' => 4999,
                'price_yearly' => 49990,
                'trial_days' => 14,
                'max_users' => 0,
                'max_leads_per_month' => 0,
                'modules' => ['leads', 'customers', 'packages', 'quotations', 'bookings', 'accounting', 'online_leads', 'marketing', 'website', 'b2b_portal', 'b2c_portal', 'reports'],
                'sort_order' => 3,
            ],
        ];

        $premiumPlan = null;
        foreach ($plans as $p) {
            $createdPlan = \App\Models\SubscriptionPlan::firstOrCreate(
                ['slug' => $p['slug']],
                array_merge($p, ['is_active' => true])
            );
            if ($p['slug'] === 'premium') {
                $premiumPlan = $createdPlan;
            }
        }

        if ($premiumPlan && !\App\Models\CompanySubscription::where('company_id', $company->id)->exists()) {
            \App\Models\CompanySubscription::create([
                'company_id' => $company->id,
                'plan_id' => $premiumPlan->id,
                'billing_cycle' => 'yearly',
                'status' => 'active',
                'starts_at' => now(),
                'ends_at' => now()->addYear(),
                'auto_renew' => true,
            ]);
        }
    }

    private function currentFinancialYear(): string
    {
        $now = now('Asia/Kolkata');
        $year = (int) $now->format('Y');
        $month = (int) $now->format('n');
        $start = $month >= 4 ? $year : $year - 1;
        $end = ($start + 1) % 100;
        return sprintf('%d-%02d', $start, $end);
    }
}
