<?php

namespace Database\Seeders;

use App\Models\Account;
use App\Models\AccountingPeriod;
use App\Models\AttributionRule;
use App\Models\Company;
use App\Models\FinancialYear;
use App\Models\LeaveType;
use App\Models\MessageTemplate;
use App\Models\PlaceOfSupplyRule;
use App\Models\ReportDefinition;
use App\Models\SystemSetting;
use App\Models\TaxCode;
use Carbon\Carbon;
use Illuminate\Database\Seeder;

class AccountingSeeder extends Seeder
{
    public function run(): void
    {
        $company = Company::active();
        if (!$company) return;

        $nowIst = Carbon::now('Asia/Kolkata');
        $startYear = $nowIst->month >= 4 ? $nowIst->year : $nowIst->year - 1;
        $endShort = ($startYear + 1) % 100;
        $fyCode = sprintf('%d-%02d', $startYear, $endShort);
        $fyStart = Carbon::create($startYear, 4, 1)->toDateString();
        $fyEnd = Carbon::create($startYear + 1, 3, 31)->toDateString();

        $fy = FinancialYear::firstOrCreate(
            ['company_id' => $company->id, 'code' => $fyCode],
            ['start_date' => $fyStart, 'end_date' => $fyEnd, 'status' => 'open']
        );

        // 12 monthly accounting periods
        $cursor = Carbon::parse($fyStart);
        for ($i = 0; $i < 12; $i++) {
            $pStart = $cursor->copy()->startOfMonth()->toDateString();
            $pEnd = $cursor->copy()->endOfMonth()->toDateString();
            AccountingPeriod::firstOrCreate(
                ['financial_year_id' => $fy->id, 'period_start' => $pStart],
                [
                    'company_id' => $company->id,
                    'name' => $cursor->format('M Y'),
                    'period_end' => $pEnd,
                    'is_locked' => false,
                ]
            );
            $cursor->addMonth();
        }

        // Provisional Chart of Accounts ("awaiting CA approval")
        $coa = [
            ['1000', 'Assets', null, 'asset', 'debit', false],
            ['1100', 'Cash on Hand', '1000', 'asset', 'debit', false],
            ['1200', 'HDFC Bank Current Account', '1000', 'asset', 'debit', false],
            ['1300', 'Accounts Receivable (Control)', '1000', 'asset', 'debit', true],
            ['1400', 'Input CGST Receivable', '1000', 'asset', 'debit', false],
            ['1410', 'Input SGST Receivable', '1000', 'asset', 'debit', false],
            ['1420', 'Input IGST Receivable', '1000', 'asset', 'debit', false],

            ['2000', 'Liabilities', null, 'liability', 'credit', false],
            ['2100', 'Accounts Payable (Control)', '2000', 'liability', 'credit', true],
            ['2200', 'Customer & Agent Advances', '2000', 'liability', 'credit', true],
            ['2300', 'Output CGST Payable', '2000', 'liability', 'credit', false],
            ['2310', 'Output SGST Payable', '2000', 'liability', 'credit', false],
            ['2320', 'Output IGST Payable', '2000', 'liability', 'credit', false],

            ['3000', 'Equity', null, 'equity', 'credit', false],
            ['3100', 'Share Capital', '3000', 'equity', 'credit', false],
            ['3200', 'Retained Earnings', '3000', 'equity', 'credit', false],

            ['4000', 'Income', null, 'income', 'credit', false],
            ['4100', 'Tour Package Sales', '4000', 'income', 'credit', false],
            ['4200', 'Service & Handling Fee Income', '4000', 'income', 'credit', false],

            ['5000', 'Expenses', null, 'expense', 'debit', false],
            ['5100', 'Hotel & Accommodation Cost', '5000', 'expense', 'debit', false],
            ['5200', 'Transport & Fleet Cost', '5000', 'expense', 'debit', false],
            ['5300', 'Approved Overhead Expenses', '5000', 'expense', 'debit', false],
        ];

        $byCode = [];
        foreach ($coa as [$code, $name, $parentCode, $type, $normal, $isControl]) {
            $acc = Account::firstOrCreate(
                ['account_code' => $code],
                [
                    'company_id' => $company->id,
                    'name' => $name,
                    'parent_id' => $parentCode ? ($byCode[$parentCode] ?? null) : null,
                    'account_type' => $type,
                    'normal_balance' => $normal,
                    'is_control' => $isControl,
                    'is_provisional' => true,
                    'approval_status' => 'awaiting CA approval',
                    'is_active' => true,
                ]
            );
            $byCode[$code] = $acc->id;
        }

        // Provisional Tax Codes (effective-dated, ca_approved = false until CA review)
        TaxCode::firstOrCreate(
            ['code' => 'GST-TOUR-5'],
            [
                'company_id' => $company->id,
                'sac' => '998552',
                'rate' => '5.00',
                'component_rule' => 'intra_cgst_sgst_inter_igst',
                'supply_category' => 'tour_operator',
                'effective_from' => '2024-04-01',
                'ca_approved' => false,
                'is_active' => true,
            ]
        );
        TaxCode::firstOrCreate(
            ['code' => 'GST-SVC-18'],
            [
                'company_id' => $company->id,
                'sac' => '998559',
                'rate' => '18.00',
                'component_rule' => 'intra_cgst_sgst_inter_igst',
                'supply_category' => 'travel_services',
                'effective_from' => '2024-04-01',
                'ca_approved' => false,
                'is_active' => true,
            ]
        );

        PlaceOfSupplyRule::firstOrCreate(
            ['company_id' => $company->id, 'supply_category' => 'tour_operator'],
            [
                'rule_type' => 'recipient_state',
                'effective_from' => '2024-04-01',
            ]
        );

        SystemSetting::firstOrCreate(
            ['company_id' => $company->id, 'key' => 'revenue_recognition_basis'],
            ['value' => 'invoiced_posted']
        );
        SystemSetting::firstOrCreate(
            ['company_id' => $company->id, 'key' => 'retention_policy_statutory_years'],
            ['value' => '8']
        );
        SystemSetting::firstOrCreate(
            ['company_id' => $company->id, 'key' => 'retention_policy_audit_immutable'],
            ['value' => 'true']
        );

        $defs = [
            ['lead-funnel', 'Lead Funnel & Conversion', 'crm', 'Counts leads by status stage within date window; scoped by owner/team.'],
            ['source-conversion', 'Lead Source Conversion', 'crm', 'Groups leads by lead_source and computes conversion % to converted status.'],
            ['quotation-pipeline', 'Quotation Pipeline', 'sales', 'Latest quotation revisions grouped by status; quotation totals are never revenue.'],
            ['bookings-summary', 'Bookings by Status & Destination', 'operations', 'Confirmed/active bookings excluding cancelled from confirmed counts.'],
            ['agent-performance', 'B2B Agent Performance', 'b2b', 'B2B bookings, invoiced value, receipts, and outstanding credit exposure per agent.'],
            ['customer-history', 'Customer Booking History', 'crm', 'Customer bookings and settled receipts summary.'],
            ['employee-performance', 'Employee Performance', 'crm', 'Leads owned and converted bookings per employee.'],
            ['collections', 'Collections Report', 'finance', 'Posted receipts grouped by mode and date.'],
            ['receivables', 'Receivables Summary', 'finance', 'Open posted sales invoices net of allocations and credit notes.'],
            ['payables', 'Payables Summary', 'finance', 'Open posted purchase invoices net of vendor payments and debit notes.'],
            ['booking-profitability', 'Booking Profitability', 'finance', 'Net selling value minus direct booking costs (overheads not auto-allocated); requires cost-visibility permission.'],
        ];

        foreach ($defs as [$key, $name, $cat, $desc]) {
            ReportDefinition::firstOrCreate(
                ['key' => $key],
                [
                    'name' => $name,
                    'category' => $cat,
                    'filters_json' => ['from', 'to', 'status', 'owner_id', 'booking_type'],
                    'calculation_definition' => $desc,
                ]
            );
        }

        $templates = [
            ['whatsapp', 'quotation_send_whatsapp', null, 'Hello {{name}}, your quotation {{quotation_no}} for INR {{amount}} is ready.', 'WA_QUOTE_01'],
            ['email', 'quotation_send_email', 'Your JUST Tours Quotation {{quotation_no}}', 'Dear {{name}}, please find quotation {{quotation_no}} for INR {{amount}}.', null],
            ['whatsapp', 'booking_confirmation_whatsapp', null, 'Booking {{booking_no}} confirmed! Travel starts {{travel_start}}.', 'WA_BOOKING_01'],
            ['email', 'invoice_send_email', 'Tax Invoice {{invoice_no}}', 'Dear {{name}}, attached is Tax Invoice {{invoice_no}} for INR {{amount}}.', null],
            ['whatsapp', 'voucher_send_whatsapp', null, 'Your travel voucher {{voucher_no}} for {{booking_no}} is issued.', 'WA_VOUCHER_01'],
        ];

        foreach ($templates as [$ch, $tName, $subj, $body, $provId]) {
            MessageTemplate::firstOrCreate(
                ['template_name' => $tName],
                [
                    'company_id' => $company->id,
                    'channel' => $ch,
                    'subject' => $subj,
                    'body' => $body,
                    'provider_template_id' => $provId,
                    'status' => 'active',
                ]
            );
        }

        foreach ([['CL', 'Casual Leave', 12], ['SL', 'Sick Leave', 10], ['EL', 'Earned Leave', 15]] as [$code, $name, $quota]) {
            LeaveType::firstOrCreate(
                ['code' => $code],
                ['company_id' => $company->id, 'name' => $name, 'annual_quota' => $quota, 'is_active' => true]
            );
        }

        AttributionRule::firstOrCreate(
            ['rule_key' => 'lead_owner_at_conversion'],
            [
                'company_id' => $company->id,
                'name' => 'Lead Owner at Conversion',
                'is_active' => true,
                'config_json' => ['field' => 'lead.owner_user_id', 'exclude_cancelled' => true],
            ]
        );
    }
}
