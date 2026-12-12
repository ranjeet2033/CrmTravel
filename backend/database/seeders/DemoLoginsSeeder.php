<?php

namespace Database\Seeders;

use App\Models\Agent;
use App\Models\AgentRate;
use App\Models\AgentUserLink;
use App\Models\Booking;
use App\Models\BookingService;
use App\Models\Company;
use App\Models\Customer;
use App\Models\CustomerUserLink;
use App\Models\Employee;
use App\Models\Invoice;
use App\Models\Lead;
use App\Models\Quotation;
use App\Models\QuotationItem;
use App\Models\Receipt;
use App\Models\Role;
use App\Models\SupportTicket;
use App\Models\SupportTicketMessage;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DemoLoginsSeeder extends Seeder
{
    public function run(): void
    {
        $company = Company::active();
        if (!$company) {
            return;
        }

        $staffAccounts = [
            ['sales@justtours.in', '9876543211', 'Arjun Mehta (Sales)', 'Sales@2026!', 'sales_executive', 'JT-0002', 'Sales', 'Sales Executive'],
            ['accounts@justtours.in', '9876543212', 'Sneha Iyer (Accounts)', 'Accounts@2026!', 'accounts_manager', 'JT-0003', 'Finance', 'Accounts Manager'],
            ['hr@justtours.in', '9876543213', 'Kavita Rao (HR)', 'HrAdmin@2026!', 'hr_admin', 'JT-0004', 'HR', 'HR Manager'],
        ];

        foreach ($staffAccounts as [$email, $mobile, $name, $pass, $roleSlug, $empCode, $dept, $desig]) {
            $user = User::firstOrCreate(
                ['email' => $email],
                [
                    'company_id' => $company->id,
                    'name' => $name,
                    'mobile' => $mobile,
                    'password_hash' => Hash::make($pass),
                    'status' => 'active',
                    'mfa_enabled' => false,
                ]
            );
            $role = Role::where('slug', $roleSlug)->first();
            if ($role) {
                $user->roles()->syncWithoutDetaching([$role->id => ['is_primary' => true]]);
            }
            Employee::firstOrCreate(
                ['user_id' => $user->id],
                [
                    'company_id' => $company->id,
                    'employee_code' => $empCode,
                    'name' => $name,
                    'email' => $email,
                    'mobile' => $mobile,
                    'department' => $dept,
                    'designation' => $desig,
                    'crm_role' => $roleSlug,
                    'status' => 'active',
                ]
            );
        }

        // B2B Agent Portal Login
        $agent = Agent::firstOrCreate(
            ['agent_code' => 'AGT-DEMO-01'],
            [
                'company_id' => $company->id,
                'legal_name' => 'Horizon Travels Pvt Ltd',
                'trading_name' => 'Horizon Travels',
                'contact_name' => 'Vikram Joshi',
                'mobile' => '9876543214',
                'email' => 'agent@justtours.in',
                'credit_limit' => '250000.00',
                'credit_days' => 15,
                'kyc_status' => 'verified',
                'status' => 'active',
            ]
        );
        $agentUser = User::firstOrCreate(
            ['email' => 'agent@justtours.in'],
            [
                'company_id' => $company->id,
                'name' => 'Horizon Travels (B2B)',
                'mobile' => '9876543214',
                'password_hash' => Hash::make('Agent@2026!'),
                'status' => 'active',
                'mfa_enabled' => false,
            ]
        );
        if ($b2bRole = Role::where('slug', 'b2b_agent')->first()) {
            $agentUser->roles()->syncWithoutDetaching([$b2bRole->id => ['is_primary' => true]]);
        }
        AgentUserLink::firstOrCreate(
            ['user_id' => $agentUser->id],
            ['company_id' => $company->id, 'agent_id' => $agent->id, 'portal_role' => 'admin']
        );

        // Seed sample B2B rate card, leads, quotation, booking, invoice, receipt & support ticket
        if (AgentRate::where('agent_id', $agent->id)->count() === 0) {
            AgentRate::create([
                'company_id' => $company->id,
                'agent_id' => $agent->id,
                'rule' => 'Domestic FIT & Group Packages — 8% B2B Net Margin / 15-Day Credit',
                'effective_from' => now('Asia/Kolkata')->subMonths(1)->toDateString(),
                'effective_to' => now('Asia/Kolkata')->addYear()->toDateString(),
            ]);
        }

        $b2bLead1 = Lead::firstOrCreate(
            ['lead_no' => 'JT/LD/B2B/0001'],
            [
                'company_id' => $company->id,
                'lead_type' => 'b2b',
                'agent_id' => $agent->id,
                'contact_name' => 'Mehta Family (Kerala 5N/6D)',
                'mobile' => '9822011223',
                'email' => 'ops@horizontravels.in',
                'travel_start' => now('Asia/Kolkata')->addDays(18)->toDateString(),
                'travel_end' => now('Asia/Kolkata')->addDays(23)->toDateString(),
                'adults' => 4,
                'children' => 1,
                'budget' => '90000.00',
                'special_requirements' => 'Munnar + Alleppey houseboat, 2 Deluxe rooms + Innova Crysta',
                'status' => 'quoted',
                'version' => 1,
            ]
        );

        Lead::firstOrCreate(
            ['lead_no' => 'JT/LD/B2B/0002'],
            [
                'company_id' => $company->id,
                'lead_type' => 'b2b',
                'agent_id' => $agent->id,
                'contact_name' => 'Desai Corporate Offsite (20 Pax)',
                'mobile' => '9822099887',
                'email' => 'ops@horizontravels.in',
                'travel_start' => now('Asia/Kolkata')->addDays(35)->toDateString(),
                'travel_end' => now('Asia/Kolkata')->addDays(38)->toDateString(),
                'adults' => 20,
                'budget' => '450000.00',
                'special_requirements' => 'Jim Corbett 3N/4D conference + safari',
                'status' => 'new',
                'version' => 1,
            ]
        );

        $b2bQuote = Quotation::firstOrCreate(
            ['quotation_no' => 'JT/QT/B2B/0001', 'revision_no' => 1],
            [
                'company_id' => $company->id,
                'lead_id' => $b2bLead1->id,
                'agent_id' => $agent->id,
                'issue_date' => now('Asia/Kolkata')->toDateString(),
                'valid_until' => now('Asia/Kolkata')->addDays(10)->toDateString(),
                'travel_start' => now('Asia/Kolkata')->addDays(18)->toDateString(),
                'travel_end' => now('Asia/Kolkata')->addDays(23)->toDateString(),
                'status' => 'sent',
                'subtotal' => '80000.00',
                'discount_total' => '0.00',
                'taxable_total' => '80000.00',
                'tax_total' => '4000.00',
                'grand_total' => '84000.00',
                'terms' => '50% advance on confirmation; balance 7 days before departure.',
                'prepared_by' => $agentUser->id,
            ]
        );
        if ($b2bQuote->items()->count() === 0) {
            QuotationItem::create([
                'quotation_id' => $b2bQuote->id,
                'service_type' => 'hotel',
                'description' => 'Munnar & Thekkady 4-Star Resorts + Houseboat (5 Nights)',
                'qty' => '1',
                'unit_rate' => '62000.00',
                'discount' => '0.00',
                'taxable_value' => '62000.00',
                'tax_amount' => '3100.00',
                'total' => '65100.00',
                'cost_snapshot' => '52000.00',
            ]);
            QuotationItem::create([
                'quotation_id' => $b2bQuote->id,
                'service_type' => 'transport',
                'description' => 'AC Innova Crysta Disposal (6 Days)',
                'qty' => '1',
                'unit_rate' => '18000.00',
                'discount' => '0.00',
                'taxable_value' => '18000.00',
                'tax_amount' => '900.00',
                'total' => '18900.00',
                'cost_snapshot' => '14500.00',
            ]);
        }

        $b2bBooking = Booking::firstOrCreate(
            ['booking_no' => 'JT/BK/B2B/0001'],
            [
                'company_id' => $company->id,
                'booking_type' => 'b2b',
                'agent_id' => $agent->id,
                'booking_date' => now('Asia/Kolkata')->subDays(3)->toDateString(),
                'travel_start' => now('Asia/Kolkata')->addDays(12)->toDateString(),
                'travel_end' => now('Asia/Kolkata')->addDays(17)->toDateString(),
                'selling_value' => '120000.00',
                'discount' => '0.00',
                'tax' => '6000.00',
                'total' => '126000.00',
                'advance_required' => '40000.00',
                'advance_received' => '40000.00',
                'balance' => '86000.00',
                'financial_status' => 'partially_paid',
                'operations_status' => 'confirmed',
                'version' => 1,
            ]
        );
        if ($b2bBooking->services()->count() === 0) {
            BookingService::create([
                'booking_id' => $b2bBooking->id,
                'service_type' => 'package',
                'description' => 'Kashmir Srinagar-Gulmarg-Pahalgam 5N/6D (6 Pax)',
                'cost' => '98000.00',
                'selling_value' => '126000.00',
            ]);
        }

        Invoice::firstOrCreate(
            ['invoice_no' => 'JT/INV/B2B/0001'],
            [
                'company_id' => $company->id,
                'invoice_type' => 'tax_invoice',
                'invoice_date' => now('Asia/Kolkata')->subDays(2)->toDateString(),
                'due_date' => now('Asia/Kolkata')->addDays(13)->toDateString(),
                'agent_id' => $agent->id,
                'booking_id' => $b2bBooking->id,
                'place_of_supply' => '27-Maharashtra',
                'taxable_total' => '120000.00',
                'tax_total' => '6000.00',
                'grand_total' => '126000.00',
                'status' => 'partially_paid',
                'posted_at' => now()->subDays(2),
            ]
        );

        Receipt::firstOrCreate(
            ['receipt_no' => 'JT/RCP/B2B/0001'],
            [
                'company_id' => $company->id,
                'receipt_date' => now('Asia/Kolkata')->subDays(2)->toDateString(),
                'party_type' => 'agent',
                'party_id' => $agent->id,
                'booking_id' => $b2bBooking->id,
                'amount' => '40000.00',
                'unallocated_amount' => '0.00',
                'mode' => 'neft',
                'is_advance' => true,
                'status' => 'posted',
                'created_by' => $agentUser->id,
            ]
        );

        $b2bTicket = SupportTicket::firstOrCreate(
            ['ticket_no' => 'TKT-B2BDEMO1'],
            [
                'company_id' => $company->id,
                'requester_type' => 'agent',
                'requester_id' => $agent->id,
                'subject' => 'Early check-in request for JT/BK/B2B/0001',
                'category' => 'booking',
                'status' => 'open',
            ]
        );
        if ($b2bTicket->messages()->count() === 0) {
            SupportTicketMessage::create([
                'ticket_id' => $b2bTicket->id,
                'sender_type' => 'agent',
                'sender_id' => $agent->id,
                'body' => 'Please confirm 11:00 AM early check-in at Srinagar hotel for Mehta group.',
            ]);
        }

        // B2C Customer Portal Login
        $custUser = User::firstOrCreate(
            ['email' => 'customer@justtours.in'],
            [
                'company_id' => $company->id,
                'name' => 'Riya Sharma (Guest)',
                'mobile' => '9876543215',
                'password_hash' => Hash::make('Customer@2026!'),
                'status' => 'active',
                'mfa_enabled' => false,
            ]
        );
        if ($b2cRole = Role::where('slug', 'b2c_customer')->first()) {
            $custUser->roles()->syncWithoutDetaching([$b2cRole->id => ['is_primary' => true]]);
        }
        $customer = Customer::firstOrCreate(
            ['customer_code' => 'CUST-DEMO-01'],
            [
                'company_id' => $company->id,
                'name' => 'Riya Sharma',
                'mobile' => '9876543215',
                'email' => 'customer@justtours.in',
                'user_id' => $custUser->id,
                'status' => 'active',
            ]
        );
        CustomerUserLink::firstOrCreate(
            ['user_id' => $custUser->id],
            ['company_id' => $company->id, 'customer_id' => $customer->id]
        );

        // Seed sample B2C quotation, booking & receipt so all Customer Portal modules show real data
        $demoLead = Lead::firstOrCreate(
            ['lead_no' => 'JT/LD/DEMO/0001'],
            [
                'company_id' => $company->id,
                'lead_type' => 'b2c',
                'customer_id' => $customer->id,
                'contact_name' => $customer->name,
                'mobile' => $customer->mobile,
                'email' => $customer->email,
                'adults' => 2,
                'special_requirements' => 'Goa Beach Resort 4N/5D',
                'status' => 'quoted',
                'version' => 1,
            ]
        );

        $demoQuote = Quotation::firstOrCreate(
            ['quotation_no' => 'JT/QT/DEMO/0001', 'revision_no' => 1],
            [
                'company_id' => $company->id,
                'lead_id' => $demoLead->id,
                'customer_id' => $customer->id,
                'issue_date' => now('Asia/Kolkata')->toDateString(),
                'valid_until' => now('Asia/Kolkata')->addDays(14)->toDateString(),
                'status' => 'sent',
                'subtotal' => '25000.00',
                'discount_total' => '0.00',
                'taxable_total' => '25000.00',
                'tax_total' => '1250.00',
                'grand_total' => '26250.00',
                'prepared_by' => $custUser->id,
            ]
        );
        if ($demoQuote->items()->count() === 0) {
            QuotationItem::create([
                'quotation_id' => $demoQuote->id,
                'service_type' => 'hotel',
                'description' => 'Goa 4-Star Beach Resort (4 Nights)',
                'qty' => '1',
                'unit_rate' => '25000.00',
                'discount' => '0.00',
                'taxable_value' => '25000.00',
                'tax_amount' => '1250.00',
                'total' => '26250.00',
                'cost_snapshot' => '20000.00',
            ]);
        }

        $demoBooking = Booking::firstOrCreate(
            ['booking_no' => 'JT/BK/DEMO/0001'],
            [
                'company_id' => $company->id,
                'booking_type' => 'b2c',
                'customer_id' => $customer->id,
                'booking_date' => now('Asia/Kolkata')->toDateString(),
                'travel_start' => now('Asia/Kolkata')->addDays(20)->toDateString(),
                'travel_end' => now('Asia/Kolkata')->addDays(24)->toDateString(),
                'selling_value' => '30000.00',
                'discount' => '0.00',
                'tax' => '1500.00',
                'total' => '31500.00',
                'advance_required' => '10000.00',
                'advance_received' => '10000.00',
                'balance' => '21500.00',
                'financial_status' => 'partially_paid',
                'operations_status' => 'confirmed',
                'version' => 1,
            ]
        );

        Receipt::firstOrCreate(
            ['receipt_no' => 'JT/RCP/DEMO/0001'],
            [
                'company_id' => $company->id,
                'receipt_date' => now('Asia/Kolkata')->toDateString(),
                'party_type' => 'customer',
                'party_id' => $customer->id,
                'booking_id' => $demoBooking->id,
                'amount' => '10000.00',
                'unallocated_amount' => '10000.00',
                'mode' => 'upi',
                'is_advance' => true,
                'status' => 'posted',
                'created_by' => $custUser->id,
            ]
        );
    }
}
