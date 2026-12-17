<?php

namespace Database\Seeders;

use App\Models\Company;
use App\Services\TenantProvisioningService;
use Illuminate\Database\Seeder;

class AccountingSeeder extends Seeder
{
    public function run(): void
    {
        $company = Company::active();
        if (!$company) {
            return;
        }

        app(TenantProvisioningService::class)->provisionDefaults($company);
    }
}
