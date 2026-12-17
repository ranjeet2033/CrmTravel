<?php

namespace Database\Seeders;

use App\Models\Account;
use App\Models\Agent;
use App\Models\ApprovalLimit;
use App\Models\Attendance;
use App\Models\BankAccount;
use App\Models\Booking;
use App\Models\BookingExpense;
use App\Models\BookingService;
use App\Models\BookingTraveller;
use App\Models\Company;
use App\Models\CreditDebitNote;
use App\Models\Customer;
use App\Models\Destination;
use App\Models\Driver;
use App\Models\Employee;
use App\Models\FinancialYear;
use App\Models\Followup;
use App\Models\Hotel;
use App\Models\Invoice;
use App\Models\ItineraryLibraryItem;
use App\Models\JournalEntry;
use App\Models\JournalLine;
use App\Models\Lead;
use App\Models\LeadActivity;
use App\Models\LeadNote;
use App\Models\LeadSource;
use App\Models\LeaveRequest;
use App\Models\LeaveType;
use App\Models\Message;
use App\Models\OperationTask;
use App\Models\Package;
use App\Models\PackageDay;
use App\Models\PackageService;
use App\Models\Payment;
use App\Models\PurchaseInvoice;
use App\Models\Quotation;
use App\Models\QuotationDay;
use App\Models\QuotationItem;
use App\Models\Receipt;
use App\Models\Reservation;
use App\Models\Role;
use App\Models\SalesTarget;
use App\Models\TransportAssignment;
use App\Models\User;
use App\Models\Vehicle;
use App\Models\Vendor;
use App\Models\Voucher;
use App\Services\PackagePricingService;
use App\Services\QuotationService;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class QueryDemoSeeder extends Seeder
{
    public function run(): void
    {
        $company = Company::active();
        if (!$company) {
            return;
        }

        $admin = User::where('email', 'admin@justtours.in')->first() ?? User::first();
        $sales = User::where('email', 'sales@justtours.in')->first() ?? $admin;
        $accounts = User::where('email', 'accounts@justtours.in')->first() ?? $admin;

        $sources = LeadSource::pluck('id', 'name');
        $agentSourceId = $sources['Agent'] ?? $sources->first();
        $websiteSourceId = $sources['Website'] ?? $sources->first();
        $whatsappSourceId = $sources['WhatsApp'] ?? $sources->first();
        $phoneSourceId = $sources['Phone'] ?? $sources->first();
        $walkinSourceId = $sources['Walk-in'] ?? $sources->first();
        $campaignSourceId = $sources['Campaign'] ?? $sources->first();

        // 1. Seed Destinations master
        $destNames = [
            ['Jammu and Kashmir', 'Jammu & Kashmir, India'],
            ['Kerala', 'Kerala, India'],
            ['Goa', 'Goa, India'],
            ['Himachal Pradesh', 'Himachal Pradesh, India'],
            ['Rajasthan', 'Rajasthan, India'],
            ['Dubai', 'UAE'],
            ['Bali', 'Indonesia'],
            ['Thailand', 'Thailand'],
        ];
        $destMap = [];
        foreach ($destNames as [$name, $label]) {
            $destMap[$name] = Destination::firstOrCreate(
                ['company_id' => $company->id, 'parent_destination_id' => null, 'name' => $name],
                ['state_country_label' => $label, 'is_active' => true]
            );
        }

        // 2. Seed additional B2B Agents & Vendors
        $agent1 = Agent::where('agent_code', 'AGT-DEMO-01')->first();
        $agent2 = Agent::firstOrCreate(
            ['agent_code' => 'AGT-DEMO-02'],
            [
                'company_id' => $company->id,
                'legal_name' => '53 Take Off Pvt Ltd',
                'trading_name' => '53 Take Off Pvt Ltd',
                'contact_name' => 'Mahesh Kumar Raghava',
                'mobile' => '9888664564',
                'email' => 'ops@53takeoff.in',
                'gstin' => '08AABCU9603R1ZM',
                'credit_limit' => '400000.00',
                'credit_days' => 15,
                'kyc_status' => 'verified',
                'status' => 'active',
            ]
        );
        $agent3 = Agent::firstOrCreate(
            ['agent_code' => 'AGT-DEMO-03'],
            [
                'company_id' => $company->id,
                'legal_name' => 'Travel Junky Holidays LLP',
                'trading_name' => 'Travel Junky',
                'contact_name' => 'Sana Mir',
                'mobile' => '9811442233',
                'email' => 'bookings@traveljunky.in',
                'credit_limit' => '300000.00',
                'credit_days' => 10,
                'kyc_status' => 'verified',
                'status' => 'active',
            ]
        );

        $vendorHotel = Vendor::firstOrCreate(
            ['vendor_code' => 'VND-KSH-01'],
            [
                'company_id' => $company->id,
                'name' => 'Pahalgam Retreat & Houseboats',
                'category' => 'hotel',
                'contact' => 'Tariq Lone',
                'mobile' => '9419011223',
                'email' => 'reservations@pahalgamretreat.in',
                'kyc_status' => 'approved',
                'status' => 'active',
            ]
        );
        $vendorCab = Vendor::firstOrCreate(
            ['vendor_code' => 'VND-CAB-01'],
            [
                'company_id' => $company->id,
                'name' => 'Kashmir Valley Fleet Solutions',
                'category' => 'transport',
                'contact' => 'Bilal Ahmad',
                'mobile' => '9419099887',
                'email' => 'dispatch@kashmirfleet.in',
                'kyc_status' => 'approved',
                'status' => 'active',
            ]
        );

        // 2b. Seed Real Supply Masters (Hotels, Vehicles) & Itinerary Library Items
        $hotelPahalgam = Hotel::firstOrCreate(
            ['company_id' => $company->id, 'name' => 'Pahalgam Retreat'],
            [
                'vendor_id' => $vendorHotel->id,
                'destination_id' => $destMap['Jammu and Kashmir']->id,
                'category' => '3 Star',
                'address' => 'Liddar River Bank, Pahalgam, J&K',
                'contact' => '01936-243100',
                'is_active' => true,
            ]
        );
        $hotelElaf = Hotel::firstOrCreate(
            ['company_id' => $company->id, 'name' => 'Elaf Residency'],
            [
                'vendor_id' => $vendorHotel->id,
                'destination_id' => $destMap['Jammu and Kashmir']->id,
                'category' => '3 Star',
                'address' => 'Boulevard Road, Dal Lake, Srinagar, J&K',
                'contact' => '0194-2451120',
                'is_active' => true,
            ]
        );
        Hotel::firstOrCreate(
            ['company_id' => $company->id, 'name' => 'Pineview Heritage Resort'],
            [
                'vendor_id' => $vendorHotel->id,
                'destination_id' => $destMap['Jammu and Kashmir']->id,
                'category' => '4 Star',
                'address' => 'Chandanwari Road, Pahalgam, J&K',
                'contact' => '01936-243555',
                'is_active' => true,
            ]
        );
        Hotel::firstOrCreate(
            ['company_id' => $company->id, 'name' => 'Dal Lake Deluxe Houseboat'],
            [
                'vendor_id' => $vendorHotel->id,
                'destination_id' => $destMap['Jammu and Kashmir']->id,
                'category' => '4 Star',
                'address' => 'Nehru Park Jetty, Dal Lake, Srinagar',
                'contact' => '9419077889',
                'is_active' => true,
            ]
        );

        Vehicle::firstOrCreate(
            ['company_id' => $company->id, 'registration_no' => 'JK01-AB-4410'],
            [
                'vendor_id' => $vendorCab->id,
                'category' => 'Sedan (Dzire / Etios)',
                'capacity' => 4,
                'status' => 'active',
            ]
        );
        Vehicle::firstOrCreate(
            ['company_id' => $company->id, 'registration_no' => 'JK01-CD-8821'],
            [
                'vendor_id' => $vendorCab->id,
                'category' => 'Innova Crysta',
                'capacity' => 6,
                'status' => 'active',
            ]
        );
        Vehicle::firstOrCreate(
            ['company_id' => $company->id, 'registration_no' => 'JK01-EF-9012'],
            [
                'vendor_id' => $vendorCab->id,
                'category' => 'Tempo Traveller 12-Seater',
                'capacity' => 12,
                'status' => 'active',
            ]
        );

        $librarySeed = [
            [
                'section_type' => 'DayItinerary',
                'destination_name' => 'Pahalgam',
                'title' => 'Srinagar - Pahalgam Transfer',
                'description' => 'Arrive at Srinagar Airport, transfer to Pahalgam (Valley of Shepherds). On the way visit Saffron fields, Cricket Bat Factory & Apple Garden. Overnight at hotel in Pahalgam.',
                'default_net_cost' => '0.00',
                'default_markup_percent' => '0.00',
            ],
            [
                'section_type' => 'DayItinerary',
                'destination_name' => 'Srinagar',
                'title' => 'Pahalgam - Srinagar Transfer',
                'description' => 'After breakfast leave Pahalgam and drive to Srinagar. Check-in, visit Shankaracharya Temple, Mughal Gardens & Dal Lake Boulevard. Overnight stay in Srinagar.',
                'default_net_cost' => '0.00',
                'default_markup_percent' => '0.00',
            ],
            [
                'section_type' => 'DayItinerary',
                'destination_name' => 'Gulmarg',
                'title' => 'Gulmarg Day Excursion & Gondola',
                'description' => 'Drive through pine forests to Gulmarg (Meadow of Flowers). Enjoy Gondola Phase 1 cable car ride to Kungdoor & optional Phase 2 Apharwat peak before evening return to Srinagar.',
                'default_net_cost' => '0.00',
                'default_markup_percent' => '0.00',
            ],
            [
                'section_type' => 'DayItinerary',
                'destination_name' => 'Sonmarg',
                'title' => 'Gulmarg Transfer to Sonmarg',
                'description' => 'After breakfast, check out and drive to Sonmarg (Meadow of Gold) along Sindh River. Optional pony ride up to Thajiwas Glacier. Evening return to Srinagar.',
                'default_net_cost' => '0.00',
                'default_markup_percent' => '0.00',
            ],
            [
                'section_type' => 'DayItinerary',
                'destination_name' => 'Srinagar',
                'title' => 'Srinagar Airport Departure Drop',
                'description' => 'After morning breakfast check out from hotel/houseboat and drop at Srinagar Airport with unforgettable memories of Paradise on Earth.',
                'default_net_cost' => '0.00',
                'default_markup_percent' => '0.00',
            ],
            [
                'section_type' => 'Activity',
                'destination_name' => 'Pahalgam',
                'title' => 'ABC Pahalgam Sightseeing',
                'description' => 'Aru Valley, Betaab Valley & Chandanwari sightseeing by Local Union Cab. Vehicle waits 1 Hr at each point covering 3 valleys in ~3.5 Hrs.',
                'default_net_cost' => '2350.00',
                'default_markup_percent' => '0.00',
            ],
            [
                'section_type' => 'Activity',
                'destination_name' => 'Srinagar',
                'title' => '1 Hr. Shikara Ride (1 Boat)',
                'description' => 'Evening serene 1 Hour Shikara boat cruise on Dal Lake passing floating gardens, Char Chinar and Meena Bazaar.',
                'default_net_cost' => '500.00',
                'default_markup_percent' => '0.00',
            ],
            [
                'section_type' => 'Activity',
                'destination_name' => 'Gulmarg',
                'title' => 'Gulmarg Gondola Phase 1 Tickets (2 Pax)',
                'description' => 'Confirmed pre-booked Gulmarg Gondola Phase 1 Cable Car boarding tickets (Kongdori Station).',
                'default_net_cost' => '1620.00',
                'default_markup_percent' => '10.00',
            ],
            [
                'section_type' => 'Accommodation',
                'destination_name' => 'Pahalgam',
                'title' => 'Pahalgam Retreat',
                'description' => 'Riverside Deluxe Room accommodation with breakfast and dinner (MAP).',
                'default_net_cost' => '3200.00',
                'default_markup_percent' => '0.00',
                'meal_plan' => 'MAP',
                'room_type' => 'Deluxe',
                'star_rating' => 3,
            ],
            [
                'section_type' => 'Accommodation',
                'destination_name' => 'Srinagar',
                'title' => 'Elaf Residency',
                'description' => 'Boutique city & Dal Lake access stay in Deluxe Double Room on MAP basis.',
                'default_net_cost' => '2800.00',
                'default_markup_percent' => '0.00',
                'meal_plan' => 'MAP',
                'room_type' => 'Deluxe',
                'star_rating' => 3,
            ],
            [
                'section_type' => 'Transportation',
                'destination_name' => 'Jammu and Kashmir',
                'title' => 'Sedan',
                'description' => 'Private AC Dzire / Etios cab for full-day transfers and sightseeing (Heater on request).',
                'default_net_cost' => '1500.00',
                'default_markup_percent' => '0.00',
            ],
            [
                'section_type' => 'Meal',
                'destination_name' => 'Srinagar',
                'title' => 'Traditional Kashmiri Wazwan Dinner',
                'description' => 'Curated multi-course authentic Kashmiri Wazwan dinner platter for 2 guests.',
                'default_net_cost' => '1400.00',
                'default_markup_percent' => '15.00',
                'meal_plan' => 'Dinner',
            ],
            [
                'section_type' => 'Insurance',
                'destination_name' => 'Domestic',
                'title' => 'Comprehensive Travel Shield (Per Trip)',
                'description' => 'Medical emergency, baggage delay & trip cancellation cover across India.',
                'default_net_cost' => '350.00',
                'default_markup_percent' => '10.00',
            ],
            [
                'section_type' => 'Flight',
                'destination_name' => 'Srinagar',
                'title' => 'DEL - SXR Return Economy Airfare',
                'description' => 'Non-stop IndiGo / Vistara return sector flights with 15kg check-in baggage.',
                'default_net_cost' => '11500.00',
                'default_markup_percent' => '5.00',
            ],
        ];
        foreach ($librarySeed as $lib) {
            ItineraryLibraryItem::firstOrCreate(
                ['company_id' => $company->id, 'section_type' => $lib['section_type'], 'title' => $lib['title']],
                $lib + ['is_active' => true]
            );
        }

        // 3. Seed Sample Package templates
        $pkgKashmir = Package::firstOrCreate(
            ['package_code' => 'PKG-KSH-4N5D'],
            [
                'company_id' => $company->id,
                'name' => 'Kashmir Deluxe 4 Night / 5 Days Package',
                'category' => 'domestic',
                'duration_days' => 5,
                'duration_nights' => 4,
                'hotel_category' => '4_star',
                'meal_plan' => 'MAP',
                'status' => 'active',
                'markup' => '12.00',
                'discount' => '0.00',
                'commission' => '5.00',
                'selling_price' => '28325.00',
                'approval_status' => 'approved',
            ]
        );
        $pkgKerala = Package::firstOrCreate(
            ['package_code' => 'PKG-KER-5N6D'],
            [
                'company_id' => $company->id,
                'name' => 'Kerala Munnar & Alleppey Houseboat 5N/6D',
                'category' => 'domestic',
                'duration_days' => 6,
                'duration_nights' => 5,
                'hotel_category' => '4_star',
                'meal_plan' => 'MAP',
                'status' => 'active',
                'markup' => '10.00',
                'discount' => '0.00',
                'commission' => '5.00',
                'selling_price' => '42500.00',
                'approval_status' => 'approved',
            ]
        );

        if ($pkgKashmir->days()->count() === 0) {
            $kshDays = [
                [1, 'Srinagar - Pahalgam Transfer', 'Arrive Srinagar Airport and transfer to Pahalgam via saffron fields and apple orchards. Overnight in Pahalgam.'],
                [2, 'Pahalgam Sightseeing & Srinagar Transfer', 'Explore Aru, Betaab & Chandanwari valleys, then drive to Srinagar for overnight stay.'],
                [3, 'Gulmarg Day Excursion & Shikara Ride', 'Full-day trip to Gulmarg Gondola followed by serene Dal Lake evening Shikara ride.'],
                [4, 'Sonmarg Glacier Excursion', 'Scenic drive along Sindh River to Sonmarg Meadow of Gold and Thajiwas glacier.'],
                [5, 'Srinagar Airport Departure', 'Breakfast at hotel and transfer to Srinagar Airport for return flight.'],
            ];
            foreach ($kshDays as [$dNo, $dTitle, $dDesc]) {
                PackageDay::create([
                    'package_id' => $pkgKashmir->id,
                    'day_no' => $dNo,
                    'destination_id' => $destMap['Jammu and Kashmir']->id,
                    'hotel_id' => $dNo === 1 ? $hotelPahalgam->id : $hotelElaf->id,
                    'title' => $dTitle,
                    'meals' => $dNo === 1 ? 'Dinner' : ($dNo === 5 ? 'Breakfast' : 'Breakfast & Dinner'),
                    'transport' => 'Private Sedan Cab',
                    'sightseeing' => $dNo === 2 ? 'Aru Valley, Betaab Valley, Chandanwari' : ($dNo === 3 ? 'Gulmarg Gondola, Dal Lake Shikara' : 'Mughal Gardens / Boulevard'),
                    'description' => $dDesc,
                ]);
            }
        }

        $pkgPricing = app(PackagePricingService::class);
        if ($pkgKashmir->services()->count() === 0) {
            $pkgKashmir->update([
                'markup' => '7875.00',
                'discount' => '0.00',
                'commission' => '1500.00',
            ]);
            foreach ([
                ['hotel', $vendorHotel->id, 'Pahalgam Retreat Deluxe Room (1 Night MAP)', '1', 'room', 1, '3200.00'],
                ['hotel', $vendorHotel->id, 'Elaf Residency Srinagar Deluxe Room (3 Nights MAP)', '1', 'room', 3, '2800.00'],
                ['transport', $vendorCab->id, 'Private AC Sedan (5 Days Transfers & Sightseeing)', '1', 'vehicle', 5, '1500.00'],
                ['activity', $vendorCab->id, 'ABC Pahalgam Union Cab Sightseeing + 1 Hr Shikara Ride', '1', 'pax', 1, '2850.00'],
            ] as [$type, $vId, $desc, $qty, $unit, $nights, $unitCost]) {
                PackageService::create([
                    'package_id' => $pkgKashmir->id,
                    'service_type' => $type,
                    'vendor_id' => $vId,
                    'description' => $desc,
                    'quantity' => $qty,
                    'unit' => $unit,
                    'nights_days' => $nights,
                    'unit_cost' => $unitCost,
                    'taxable_treatment' => 'standard',
                    'total_cost' => $pkgPricing->computeLineTotal($qty, $nights, $unitCost),
                ]);
            }
            $pkgPricing->calculateTotals($pkgKashmir->fresh());
        }

        if ($pkgKerala->days()->count() === 0) {
            $kerDays = [
                [1, 'Cochin Airport to Munnar', 'Pickup from Cochin Airport and scenic drive to Munnar via Cheeyappara and Valara waterfalls.'],
                [2, 'Munnar Sightseeing Tour', 'Visit Eravikulam National Park, Mattupetty Dam, Echo Point and Tea Museum.'],
                [3, 'Munnar to Thekkady Periyar', 'Check out and drive to Thekkady for Periyar Wildlife Sanctuary boat cruise and spice garden walk.'],
                [4, 'Alleppey Private Houseboat', 'Drive to Alleppey and board traditional AC deluxe houseboat with Kerala lunch and dinner.'],
                [5, 'Kovalam Beach Resort Leisure', 'Transfer to coastal Kovalam for free beach evening at Lighthouse Beach.'],
                [6, 'Trivandrum / Cochin Drop', 'Breakfast and drop to airport for return flight.'],
            ];
            foreach ($kerDays as [$dNo, $dTitle, $dDesc]) {
                PackageDay::create([
                    'package_id' => $pkgKerala->id,
                    'day_no' => $dNo,
                    'destination_id' => $destMap['Kerala']->id,
                    'title' => $dTitle,
                    'meals' => $dNo === 4 ? 'Breakfast, Lunch & Dinner' : ($dNo === 6 ? 'Breakfast' : 'Breakfast & Dinner'),
                    'transport' => 'Private Innova Crysta',
                    'sightseeing' => $dTitle,
                    'description' => $dDesc,
                ]);
            }
        }
        if ($pkgKerala->services()->count() === 0) {
            $pkgKerala->update([
                'markup' => '9500.00',
                'discount' => '0.00',
                'commission' => '2000.00',
            ]);
            foreach ([
                ['hotel', $vendorHotel->id, 'Munnar & Thekkady Tea Estate Resorts (3 Nights MAP)', '1', 'room', 3, '4500.00'],
                ['hotel', $vendorHotel->id, 'Alleppey Private Houseboat + Kovalam Resort (2 Nights)', '1', 'room', 2, '6250.00'],
                ['transport', $vendorCab->id, 'Innova Crysta Dedicated Disposal (6 Days)', '1', 'vehicle', 6, '1500.00'],
            ] as [$type, $vId, $desc, $qty, $unit, $nights, $unitCost]) {
                PackageService::create([
                    'package_id' => $pkgKerala->id,
                    'service_type' => $type,
                    'vendor_id' => $vId,
                    'description' => $desc,
                    'quantity' => $qty,
                    'unit' => $unit,
                    'nights_days' => $nights,
                    'unit_cost' => $unitCost,
                    'taxable_treatment' => 'standard',
                    'total_cost' => $pkgPricing->computeLineTotal($qty, $nights, $unitCost),
                ]);
            }
            $pkgPricing->calculateTotals($pkgKerala->fresh());
        }

        // Additional ready-to-use B2B & B2C Domestic / International Packages
        $extraPackages = [
            [
                'code' => 'PKG-DXB-4N5D',
                'name' => 'Dubai Super Saver + Burj Khalifa & Safari 4N/5D',
                'cat' => 'international',
                'days' => 5,
                'nights' => 4,
                'hotel_cat' => '4_star',
                'meal' => 'CP',
                'markup' => '14500.00',
                'discount' => '2000.00',
                'commission' => '3500.00',
                'dest' => $destMap['Dubai']->id,
                'day_rows' => [
                    [1, 'DXB Arrival & Marina Dhow Cruise', 'Airport pickup in private van and evening Marina Dhow Cruise with buffet dinner.'],
                    [2, 'Half-Day Dubai City Tour & Burj Khalifa', 'Jumeirah Mosque, Burj Al Arab photo stop & 124th Floor At The Top tickets.'],
                    [3, 'Premium Desert Safari with BBQ Dinner', 'Red dunes 4x4 dune bashing, camel ride, Tanoura show & BBQ dinner.'],
                    [4, 'Abu Dhabi Grand Mosque & Ferrari World Photo Stop', 'Full day excursion to Sheikh Zayed Mosque and Yas Island.'],
                    [5, 'DXB Departure Transfer', 'Morning leisure for Gold Souk shopping followed by airport drop.'],
                ],
                'services' => [
                    ['hotel', $vendorHotel->id, 'Bur Dubai 4-Star Hotel (4 Nights with Breakfast)', '1', 'room', 4, '7500.00'],
                    ['activity', $vendorCab->id, 'Desert Safari + Dhow Cruise + Burj Khalifa 124F + Visa', '2', 'pax', 1, '8250.00'],
                    ['transport', $vendorCab->id, 'Return DXB Private Transfers & City Tour Coach', '1', 'vehicle', 1, '4500.00'],
                ],
            ],
            [
                'code' => 'PKG-GOA-3N4D',
                'name' => 'Goa North & South Beach Resort Getaway 3N/4D',
                'cat' => 'domestic',
                'days' => 4,
                'nights' => 3,
                'hotel_cat' => '4_star',
                'meal' => 'CP',
                'markup' => '4200.00',
                'discount' => '500.00',
                'commission' => '1200.00',
                'dest' => $destMap['Goa']->id,
                'day_rows' => [
                    [1, 'GOI Arrival & Calangute Beach Leisure', 'Airport pickup and check-in to Calangute resort. Evening shack stroll.'],
                    [2, 'North Goa Forts & Beaches Tour', 'Fort Aguada, Sinquerim, Baga & Anjuna coastal circuit.'],
                    [3, 'South Goa Heritage & Mandovi River Cruise', 'Old Goa Churches, Miramar Beach & evening sunset river cruise.'],
                    [4, 'Goa Departure Drop', 'Check out after breakfast and transfer to Dabolim/Mopa airport.'],
                ],
                'services' => [
                    ['hotel', $vendorHotel->id, 'Calangute Resort 4-Star (3 Nights CP)', '1', 'room', 3, '3500.00'],
                    ['transport', $vendorCab->id, 'Private AC Sedan Goa Sightseeing & Airport Transfers', '1', 'vehicle', 4, '1250.00'],
                ],
            ],
            [
                'code' => 'PKG-BAL-6N7D',
                'name' => 'Bali Kuta + Ubud Pool Villa Luxury Escape 6N/7D',
                'cat' => 'international',
                'days' => 7,
                'nights' => 6,
                'hotel_cat' => '5_star',
                'meal' => 'MAP',
                'markup' => '18000.00',
                'discount' => '2500.00',
                'commission' => '4500.00',
                'dest' => $destMap['Bali']->id,
                'day_rows' => [
                    [1, 'DPS Arrival & Seminyak Sunset', 'Meet & greet at Denpasar airport, flower garland welcome & check in.'],
                    [2, 'Nusa Penida West Island Boat Trip', 'Fast boat to Nusa Penida covering Kelingking Cliff, Broken Beach & Crystal Bay.'],
                    [3, 'Uluwatu Temple & Kecak Fire Dance', 'Cliffside temple tour followed by sunset Kecak performance & Jimbaran dinner.'],
                    [4, 'Transfer to Ubud Private Pool Villa', 'Scenic drive via Tegenungan Waterfall & Tegalalang Rice Terraces.'],
                    [5, 'Kintamani Volcano & Bali Swing', 'Mount Batur viewpoint lunch and iconic Bali Swing experience.'],
                    [6, 'Tanah Lot Sunset Temple Tour', 'Morning spa relaxation and afternoon visit to Tanah Lot sea temple.'],
                    [7, 'Denpasar Airport Departure', 'Breakfast at villa and private drop to Ngurah Rai International Airport.'],
                ],
                'services' => [
                    ['hotel', $vendorHotel->id, 'Kuta 4N Resort + Ubud 2N Private Pool Villa', '1', 'room', 6, '8500.00'],
                    ['activity', $vendorCab->id, 'Nusa Penida Fast Boat + Bali Swing + Uluwatu Pass (2 Pax)', '2', 'pax', 1, '4750.00'],
                    ['transport', $vendorCab->id, 'Private Bali Toyota Avanza Full Disposal (7 Days)', '1', 'vehicle', 7, '1800.00'],
                ],
            ],
        ];

        foreach ($extraPackages as $ep) {
            $pkgModel = Package::firstOrCreate(
                ['package_code' => $ep['code']],
                [
                    'company_id' => $company->id,
                    'name' => $ep['name'],
                    'category' => $ep['cat'],
                    'duration_days' => $ep['days'],
                    'duration_nights' => $ep['nights'],
                    'hotel_category' => $ep['hotel_cat'],
                    'meal_plan' => $ep['meal'],
                    'status' => 'active',
                    'markup' => $ep['markup'],
                    'discount' => $ep['discount'],
                    'commission' => $ep['commission'],
                    'approval_status' => 'approved',
                ]
            );
            if ($pkgModel->days()->count() === 0) {
                foreach ($ep['day_rows'] as [$dNo, $dTitle, $dDesc]) {
                    PackageDay::create([
                        'package_id' => $pkgModel->id,
                        'day_no' => $dNo,
                        'destination_id' => $ep['dest'],
                        'title' => $dTitle,
                        'meals' => $ep['meal'],
                        'transport' => 'Private AC Vehicle',
                        'description' => $dDesc,
                    ]);
                }
            }
            if ($pkgModel->services()->count() === 0) {
                foreach ($ep['services'] as [$type, $vId, $desc, $qty, $unit, $nights, $unitCost]) {
                    PackageService::create([
                        'package_id' => $pkgModel->id,
                        'service_type' => $type,
                        'vendor_id' => $vId,
                        'description' => $desc,
                        'quantity' => $qty,
                        'unit' => $unit,
                        'nights_days' => $nights,
                        'unit_cost' => $unitCost,
                        'taxable_treatment' => 'standard',
                        'total_cost' => $pkgPricing->computeLineTotal($qty, $nights, $unitCost),
                    ]);
                }
                $pkgPricing->calculateTotals($pkgModel->fresh());
            }
        }

        // 4. Backfill existing 3 demo leads with full query fields
        Lead::where('lead_no', 'JT/LD/B2B/0001')->update([
            'lead_type' => 'B2B',
            'source_id' => $agentSourceId,
            'salutation' => 'Mr.',
            'destination_name' => 'Kerala',
            'travel_month' => 'January',
            'service_type' => 'Full Package',
            'priority' => 'high',
            'owner_user_id' => $sales?->id,
        ]);
        Lead::where('lead_no', 'JT/LD/B2B/0002')->update([
            'lead_type' => 'B2B',
            'source_id' => $agentSourceId,
            'salutation' => 'Mr.',
            'destination_name' => 'Himachal Pradesh',
            'travel_month' => 'January',
            'service_type' => 'Full Package',
            'priority' => 'urgent',
            'owner_user_id' => $admin?->id,
        ]);
        Lead::where('lead_no', 'JT/LD/DEMO/0001')->update([
            'lead_type' => 'B2C',
            'source_id' => $websiteSourceId,
            'salutation' => 'Ms.',
            'destination_name' => 'Goa',
            'travel_month' => 'January',
            'service_type' => 'Full Package',
            'priority' => 'medium',
            'owner_user_id' => $sales?->id,
        ]);

        // 5. Seed rich B2B + B2C queries across all pipeline statuses
        $customerRiya = Customer::where('customer_code', 'CUST-DEMO-01')->first();

        $sampleQueries = [
            [
                'lead_no' => 'JT/LD/QRY/105394',
                'lead_type' => 'B2B',
                'agent_id' => $agent2->id,
                'source_id' => $agentSourceId,
                'salutation' => 'Mr.',
                'contact_name' => 'Mahesh Kumar Raghava',
                'mobile' => '+919888664564',
                'email' => 'mahesh@53takeoff.in',
                'destination_name' => 'Jammu and Kashmir',
                'travel_month' => 'December',
                'travel_start' => now('Asia/Kolkata')->addDays(10)->toDateString(),
                'travel_end' => now('Asia/Kolkata')->addDays(14)->toDateString(),
                'adults' => 2,
                'children' => 0,
                'infants' => 0,
                'service_type' => 'Full Package',
                'budget' => '30000.00',
                'priority' => 'high',
                'status' => 'converted',
                'owner_user_id' => $sales?->id,
                'special_requirements' => 'Srinagar + Pahalgam + Gulmarg deluxe hotels with Sedan cab & Shikara ride.',
                'note' => 'Agent confirmed Option 1 (28,325 INR). Advance NEFT received.',
                'quote' => ['no' => 'JT/QT/QRY/105394', 'pkg' => $pkgKashmir->id, 'status' => 'accepted', 'sub' => '26976.19', 'tax' => '1348.81', 'grand' => '28325.00'],
                'confirmed_booking' => true,
            ],
            [
                'lead_no' => 'JT/LD/QRY/105393',
                'lead_type' => 'B2B',
                'agent_id' => $agent3->id,
                'source_id' => $agentSourceId,
                'salutation' => 'Ms.',
                'contact_name' => 'Aarti Kulkarni',
                'mobile' => '+919811442233',
                'email' => 'aarti@traveljunky.in',
                'destination_name' => 'Jammu and Kashmir',
                'travel_month' => 'December',
                'travel_start' => now('Asia/Kolkata')->addDays(15)->toDateString(),
                'travel_end' => now('Asia/Kolkata')->addDays(20)->toDateString(),
                'adults' => 6,
                'children' => 0,
                'infants' => 0,
                'service_type' => 'Full Package',
                'budget' => '48000.00',
                'priority' => 'medium',
                'status' => 'follow_up',
                'owner_user_id' => $sales?->id,
                'special_requirements' => '3 Double rooms + Tempo Traveller, Gulmarg Gondola tickets Phase 1.',
                'note' => 'Client checking leave dates; follow up tomorrow 11 AM.',
                'quote' => ['no' => 'JT/QT/QRY/105393', 'pkg' => $pkgKashmir->id, 'status' => 'sent', 'sub' => '43523.81', 'tax' => '2176.19', 'grand' => '45700.00'],
            ],
            [
                'lead_no' => 'JT/LD/QRY/105392',
                'lead_type' => 'B2C',
                'source_id' => $whatsappSourceId,
                'salutation' => 'Mrs.',
                'contact_name' => 'Shadema Emraan',
                'mobile' => '+919183148511',
                'email' => 'shadema.e@example.com',
                'destination_name' => 'Jammu and Kashmir',
                'travel_month' => 'January',
                'travel_start' => now('Asia/Kolkata')->addDays(22)->toDateString(),
                'travel_end' => now('Asia/Kolkata')->addDays(27)->toDateString(),
                'adults' => 2,
                'children' => 1,
                'infants' => 0,
                'service_type' => 'Full Package',
                'budget' => '35000.00',
                'priority' => 'high',
                'status' => 'quoted',
                'owner_user_id' => $sales?->id,
                'special_requirements' => 'Honeymoon decor + 1 night houseboat in Dal Lake.',
                'note' => 'I will let u know, let me discuss with my husband.',
                'quote' => ['no' => 'JT/QT/QRY/105392', 'pkg' => $pkgKashmir->id, 'status' => 'sent', 'sub' => '31142.86', 'tax' => '1557.14', 'grand' => '32700.00'],
            ],
            [
                'lead_no' => 'JT/LD/QRY/105391',
                'lead_type' => 'B2C',
                'source_id' => $websiteSourceId,
                'salutation' => 'Mr.',
                'contact_name' => 'Shekhat Singh',
                'mobile' => '+919361243317',
                'email' => 'shekhat@example.com',
                'destination_name' => 'Kerala',
                'travel_month' => 'February',
                'travel_start' => now('Asia/Kolkata')->addDays(35)->toDateString(),
                'travel_end' => now('Asia/Kolkata')->addDays(40)->toDateString(),
                'adults' => 2,
                'children' => 0,
                'infants' => 0,
                'service_type' => 'Full Package',
                'budget' => '45000.00',
                'priority' => 'medium',
                'status' => 'pipelined',
                'owner_user_id' => $admin?->id,
                'special_requirements' => 'Munnar tea estate resort + Alleppey private houseboat.',
                'note' => 'Sent package; awaiting flight confirmation.',
                'quote' => ['no' => 'JT/QT/QRY/105391', 'pkg' => $pkgKerala->id, 'status' => 'approved', 'sub' => '40476.19', 'tax' => '2023.81', 'grand' => '42500.00'],
            ],
            [
                'lead_no' => 'JT/LD/QRY/105390',
                'lead_type' => 'B2C',
                'source_id' => $phoneSourceId,
                'salutation' => 'Mr.',
                'contact_name' => 'Afzal Qureshi',
                'mobile' => '+917702520403',
                'email' => 'afzal.q@example.com',
                'destination_name' => 'Dubai',
                'travel_month' => 'February',
                'travel_start' => now('Asia/Kolkata')->addDays(45)->toDateString(),
                'travel_end' => now('Asia/Kolkata')->addDays(50)->toDateString(),
                'adults' => 4,
                'children' => 1,
                'infants' => 0,
                'service_type' => 'Full Package',
                'budget' => '180000.00',
                'priority' => 'urgent',
                'status' => 'assigned',
                'owner_user_id' => $sales?->id,
                'special_requirements' => 'Burj Khalifa 124th floor + Desert Safari + UAE Visa included.',
                'note' => 'Call back at 6 PM regarding UAE visa documents.',
            ],
            [
                'lead_no' => 'JT/LD/QRY/105389',
                'lead_type' => 'B2C',
                'source_id' => $campaignSourceId,
                'salutation' => 'Mr.',
                'contact_name' => 'Suchet Garg',
                'mobile' => '+919891916780',
                'email' => 'suchet.garg@example.com',
                'destination_name' => 'Himachal Pradesh',
                'travel_month' => 'January',
                'travel_start' => now('Asia/Kolkata')->addDays(16)->toDateString(),
                'travel_end' => now('Asia/Kolkata')->addDays(19)->toDateString(),
                'adults' => 2,
                'children' => 0,
                'infants' => 0,
                'service_type' => 'Cab / Transport',
                'budget' => '12000.00',
                'priority' => 'low',
                'status' => 'new',
                'owner_user_id' => $sales?->id,
                'special_requirements' => 'Need Sedan cab for 3 days Shimla-Manali sightseeing.',
                'note' => 'Need cab for 3 days.',
            ],
            [
                'lead_no' => 'JT/LD/QRY/105388',
                'lead_type' => 'B2B',
                'agent_id' => $agent1?->id,
                'source_id' => $agentSourceId,
                'salutation' => 'Mr.',
                'contact_name' => 'Vivekanand Singh',
                'mobile' => '+919797896743',
                'email' => 'vivek.b2b@horizontravels.in',
                'destination_name' => 'Bali',
                'travel_month' => 'March',
                'travel_start' => now('Asia/Kolkata')->addDays(60)->toDateString(),
                'travel_end' => now('Asia/Kolkata')->addDays(66)->toDateString(),
                'adults' => 4,
                'children' => 0,
                'infants' => 0,
                'service_type' => 'Full Package',
                'budget' => '160000.00',
                'priority' => 'medium',
                'status' => 'no_response',
                'owner_user_id' => $admin?->id,
                'special_requirements' => 'Ubud pool villa 2N + Kuta 4N + Nusa Penida day trip.',
                'note' => 'Tried calling twice, no response.',
            ],
            [
                'lead_no' => 'JT/LD/QRY/105387',
                'lead_type' => 'B2C',
                'source_id' => $walkinSourceId,
                'salutation' => 'Dr.',
                'contact_name' => 'Rajeshwari Nair',
                'mobile' => '+919845012345',
                'email' => 'dr.nair@example.com',
                'destination_name' => 'Rajasthan',
                'travel_month' => 'March',
                'travel_start' => now('Asia/Kolkata')->addDays(55)->toDateString(),
                'travel_end' => now('Asia/Kolkata')->addDays(60)->toDateString(),
                'adults' => 6,
                'children' => 2,
                'infants' => 1,
                'service_type' => 'Hotel Only',
                'budget' => '95000.00',
                'priority' => 'medium',
                'status' => 'postponed',
                'owner_user_id' => $sales?->id,
                'special_requirements' => 'Jaipur + Udaipur heritage hotels.',
                'note' => 'Postponed due to school exams, reconnect in February.',
            ],
            [
                'lead_no' => 'JT/LD/QRY/105386',
                'lead_type' => 'B2C',
                'source_id' => $websiteSourceId,
                'salutation' => 'Mr.',
                'contact_name' => 'Karan Malhotra',
                'mobile' => '+919810098100',
                'email' => 'karan.m@example.com',
                'destination_name' => 'Thailand',
                'travel_month' => 'January',
                'travel_start' => now('Asia/Kolkata')->addDays(25)->toDateString(),
                'travel_end' => now('Asia/Kolkata')->addDays(30)->toDateString(),
                'adults' => 2,
                'children' => 0,
                'infants' => 0,
                'service_type' => 'Full Package',
                'budget' => '65000.00',
                'priority' => 'low',
                'status' => 'lost',
                'lost_reason' => 'Booked directly with airline offer.',
                'owner_user_id' => $sales?->id,
                'special_requirements' => 'Phuket + Krabi island hopping.',
                'note' => 'Lost - booked own tickets.',
            ],
            [
                'lead_no' => 'JT/LD/QRY/105385',
                'lead_type' => 'B2C',
                'source_id' => $campaignSourceId,
                'salutation' => 'Mr.',
                'contact_name' => 'Test Invalid Lead',
                'mobile' => '+919999900000',
                'email' => null,
                'destination_name' => 'Goa',
                'travel_month' => 'December',
                'travel_start' => now('Asia/Kolkata')->addDays(12)->toDateString(),
                'travel_end' => now('Asia/Kolkata')->addDays(14)->toDateString(),
                'adults' => 1,
                'children' => 0,
                'infants' => 0,
                'service_type' => 'Flight Booking',
                'budget' => '5000.00',
                'priority' => 'low',
                'status' => 'invalid',
                'lost_reason' => 'Wrong number entered on ad form.',
                'owner_user_id' => $admin?->id,
                'special_requirements' => 'Spam / unreachable number.',
                'note' => 'Wrong number.',
            ],
        ];

        foreach ($sampleQueries as $row) {
            $lead = Lead::firstOrCreate(
                ['lead_no' => $row['lead_no']],
                [
                    'company_id' => $company->id,
                    'lead_type' => $row['lead_type'],
                    'agent_id' => $row['agent_id'] ?? null,
                    'customer_id' => $row['lead_no'] === 'JT/LD/QRY/105392' ? $customerRiya?->id : null,
                    'source_id' => $row['source_id'],
                    'salutation' => $row['salutation'],
                    'contact_name' => $row['contact_name'],
                    'mobile' => $row['mobile'],
                    'email' => $row['email'],
                    'destination_name' => $row['destination_name'],
                    'travel_month' => $row['travel_month'],
                    'travel_start' => $row['travel_start'],
                    'travel_end' => $row['travel_end'],
                    'adults' => $row['adults'],
                    'children' => $row['children'],
                    'infants' => $row['infants'],
                    'service_type' => $row['service_type'],
                    'budget' => $row['budget'],
                    'priority' => $row['priority'],
                    'status' => $row['status'],
                    'lost_reason' => $row['lost_reason'] ?? null,
                    'owner_user_id' => $row['owner_user_id'],
                    'special_requirements' => $row['special_requirements'],
                    'version' => 1,
                ]
            );

            if (isset($destMap[$row['destination_name']]) && $lead->destinations()->count() === 0) {
                $lead->destinations()->sync([$destMap[$row['destination_name']]->id]);
            }

            if ($lead->notes()->count() === 0 && !empty($row['note'])) {
                LeadNote::create([
                    'lead_id' => $lead->id,
                    'author_id' => $row['owner_user_id'] ?? $admin?->id,
                    'body' => $row['note'],
                ]);
            }

            if ($lead->activities()->count() === 0) {
                LeadActivity::create([
                    'lead_id' => $lead->id,
                    'actor_id' => $row['owner_user_id'] ?? $admin?->id,
                    'type' => 'lead.created',
                    'description' => "Query {$lead->lead_no} created ({$lead->lead_type} · {$lead->destination_name})",
                    'occurred_at' => now()->subHours(rand(2, 48)),
                ]);
            }

            if ($lead->followups()->count() === 0 && in_array($row['status'], ['assigned', 'follow_up', 'quoted', 'pipelined'], true)) {
                Followup::create([
                    'company_id' => $company->id,
                    'lead_id' => $lead->id,
                    'owner_id' => $row['owner_user_id'] ?? $admin?->id,
                    'due_at' => now()->addDays(1),
                    'channel' => $row['lead_type'] === 'B2B' ? 'phone' : 'whatsapp',
                    'notes' => 'Follow up on itinerary & advance payment',
                ]);
            }

            if (!empty($row['quote'])) {
                $qData = $row['quote'];
                $isKashmirQuote = str_contains($qData['no'], '105394') || str_contains($qData['no'], '105393') || str_contains($qData['no'], '105392');
                $qTitle = $isKashmirQuote ? 'Kashmir Deluxe 4 Night / 5 Days Package' : "{$row['destination_name']} Curated Package";
                $qRoute = $isKashmirQuote ? 'Srinagar, Pahalgam, Gulmarg, Sonmarg, Srinagar' : $row['destination_name'];

                $quote = Quotation::firstOrCreate(
                    ['quotation_no' => $qData['no'], 'revision_no' => 1],
                    [
                        'company_id' => $company->id,
                        'lead_id' => $lead->id,
                        'agent_id' => $row['agent_id'] ?? null,
                        'customer_id' => $row['lead_type'] === 'B2C' ? $customerRiya?->id : null,
                        'package_id' => $qData['pkg'],
                        'title' => $qTitle,
                        'destinations_route' => $qRoute,
                        'issue_date' => now('Asia/Kolkata')->toDateString(),
                        'valid_until' => now('Asia/Kolkata')->addDays(10)->toDateString(),
                        'travel_start' => $row['travel_start'],
                        'travel_end' => $row['travel_end'],
                        'pax_snapshot' => "{$row['adults']}A/{$row['children']}C/{$row['infants']}I",
                        'status' => $qData['status'],
                        'pricing_mode' => 'total',
                        'gst_mode' => 'on_total',
                        'base_markup_percent' => '0.00',
                        'extra_markup' => $qData['no'] === 'JT/QT/QRY/105394' ? '5026.19' : '3500.00',
                        'cgst_percent' => '0.00',
                        'sgst_percent' => '0.00',
                        'igst_percent' => '5.00',
                        'tcs_percent' => '0.00',
                        'currency' => 'INR',
                        'selected_option' => 1,
                        'early_bird_offer' => $row['lead_type'] === 'B2B' ? 'Complimentary Shikara Ride for B2B Partner Bookings' : 'Free Upgrade to Houseboat on Early Confirmation',
                        'subtotal' => $qData['sub'],
                        'discount_total' => '0.00',
                        'taxable_total' => $qData['sub'],
                        'tax_total' => $qData['tax'],
                        'grand_total' => $qData['grand'],
                        'terms' => '50% advance on confirmation; balance 7 days prior to departure. Check-in 14:00 / Check-out 11:00.',
                        'inclusions' => "4 Nights Deluxe Accommodation (MAP: Breakfast & Dinner)\nPrivate Sedan AC Transfers & Sightseeing\n1 Hour Shikara Ride on Dal Lake\nAll Toll, Parking & Driver Allowance",
                        'exclusions' => "Airfare / Train Tickets unless added\nGulmarg Gondola Phase 1 & 2 Tickets\nUnion Cab for Aru-Betaab-Chandanwari (unless added)\nPersonal expenses, heater charges & tips",
                        'cancellation_policy' => "30+ days prior: 15% retention\n15-29 days prior: 40% retention\nWithin 14 days / No-show: 100% non-refundable",
                        'prepared_by' => $row['owner_user_id'] ?? $admin?->id,
                        'accepted_at' => $qData['status'] === 'accepted' ? now() : null,
                        'accepted_revision' => $qData['status'] === 'accepted' ? 1 : null,
                    ]
                );

                // Ensure existing seeded quotations get builder metadata too
                if (!$quote->title || !$quote->destinations_route) {
                    $quote->update([
                        'customer_id' => $quote->customer_id ?? ($row['lead_type'] === 'B2C' ? $customerRiya?->id : null),
                        'title' => $qTitle,
                        'destinations_route' => $qRoute,
                        'pricing_mode' => $quote->pricing_mode ?: 'total',
                        'gst_mode' => $quote->gst_mode ?: 'on_total',
                        'base_markup_percent' => $quote->base_markup_percent ?: '0.00',
                        'extra_markup' => $qData['no'] === 'JT/QT/QRY/105394' ? '5026.19' : '3500.00',
                        'igst_percent' => '5.00',
                        'currency' => 'INR',
                        'selected_option' => $quote->selected_option ?: 1,
                        'early_bird_offer' => $row['lead_type'] === 'B2B' ? 'Complimentary Shikara Ride for B2B Partner Bookings' : 'Free Upgrade to Houseboat on Early Confirmation',
                        'inclusions' => "4 Nights Deluxe Accommodation (MAP: Breakfast & Dinner)\nPrivate Sedan AC Transfers & Sightseeing\n1 Hour Shikara Ride on Dal Lake\nAll Toll, Parking & Driver Allowance",
                        'exclusions' => "Airfare / Train Tickets unless added\nGulmarg Gondola Phase 1 & 2 Tickets\nUnion Cab for Aru-Betaab-Chandanwari (unless added)\nPersonal expenses, heater charges & tips",
                        'cancellation_policy' => "30+ days prior: 15% retention\n15-29 days prior: 40% retention\nWithin 14 days / No-show: 100% non-refundable",
                    ]);
                }

                // Seed Day-by-Day QuotationDays if missing
                if ($quote->days()->count() === 0) {
                    $startD = $quote->travel_start ? $quote->travel_start->copy() : now('Asia/Kolkata');
                    $dayConfigs = $isKashmirQuote
                        ? [
                            [1, 'Pahalgam', 'Srinagar - Pahalgam Transfer', 'Arrive Srinagar Airport and transfer to Pahalgam visiting saffron fields & apple orchards. Overnight in Pahalgam.'],
                            [2, 'Srinagar', 'Pahalgam Sightseeing & Srinagar Drive', 'Morning Aru/Betaab Valley sightseeing followed by drive to Srinagar. Check in to hotel.'],
                            [3, 'Gulmarg', 'Gulmarg Meadow Excursion & Shikara Ride', 'Full-day Gulmarg Gondola valley tour and evening Dal Lake Shikara cruise.'],
                            [4, 'Sonmarg', 'Sonmarg Meadow of Gold Day Tour', 'Excursion to Sonmarg glacier valley along Sindh River; return to Srinagar for overnight stay.'],
                            [5, 'Srinagar', 'Departure Drop at Srinagar Airport', 'After breakfast check out and drop to Srinagar Airport.'],
                        ]
                        : [
                            [1, 'Munnar', 'Cochin Arrival to Munnar', 'Pickup from Cochin Airport and scenic drive to Munnar via Cheeyappara waterfalls.'],
                            [2, 'Munnar', 'Munnar Tea Gardens & Eravikulam', 'Explore Mattupetty Dam, Echo Point, Tea Museum and Eravikulam National Park.'],
                            [3, 'Thekkady', 'Munnar to Thekkady Periyar Wildlife', 'Drive to Thekkady, Periyar boat ride and spice plantation walk.'],
                            [4, 'Alleppey', 'Private Kerala Houseboat Stay', 'Board luxury backwater houseboat at Alleppey with all Kerala meals onboard.'],
                            [5, 'Kovalam', 'Coastal Kovalam Leisure', 'Drive to Kovalam beach resort for relaxation by the Arabian Sea.'],
                            [6, 'Trivandrum', 'Departure Drop', 'Check out after breakfast and drop at Cochin / Trivandrum Airport.'],
                        ];
                    foreach ($dayConfigs as [$dNo, $dDest, $dTitle, $dDesc]) {
                        QuotationDay::create([
                            'quotation_id' => $quote->id,
                            'day_no' => $dNo,
                            'day_date' => $startD->copy()->addDays($dNo - 1)->toDateString(),
                            'destination_name' => $dDest,
                            'title' => $dTitle,
                            'description' => $dDesc,
                        ]);
                    }
                }

                // Replace old single-line summary placeholder with rich day-by-day itinerary items
                if ($quote->items()->count() <= 1 && $isKashmirQuote) {
                    $quote->items()->delete();
                    $sDate = $quote->travel_start ? $quote->travel_start->copy() : now('Asia/Kolkata');
                    $builderItems = [
                        ['day_no' => 1, 'hotel_option' => 0, 'service_type' => 'DayItinerary', 'description' => 'Srinagar - Pahalgam Transfer', 'qty' => 1, 'net_cost' => 0, 'markup_percent' => 0, 'notes' => 'Arrive at Srinagar Airport, transfer to Pahalgam via Saffron fields, Cricket Bat Factory & Apple Garden.'],
                        ['day_no' => 1, 'hotel_option' => 0, 'service_type' => 'Transportation - Private', 'description' => 'Sedan', 'qty' => 1, 'net_cost' => 1500, 'markup_percent' => 0, 'start_time' => '13:00', 'end_time' => '14:00'],
                        ['day_no' => 1, 'hotel_option' => 1, 'service_type' => 'Accommodation', 'description' => 'Pahalgam Retreat', 'qty' => 1, 'net_cost' => 3200, 'markup_percent' => 0, 'meal_plan' => 'MAP', 'room_type' => 'DELUXE (1 Double)', 'star_rating' => 3, 'check_in' => $sDate->toDateString(), 'check_out' => $sDate->copy()->addDays(1)->toDateString()],
                        ['day_no' => 1, 'hotel_option' => 2, 'service_type' => 'Accommodation', 'description' => 'Pineview Heritage Resort', 'qty' => 1, 'net_cost' => 5400, 'markup_percent' => 0, 'meal_plan' => 'MAP', 'room_type' => 'SUPER DELUXE (1 Double)', 'star_rating' => 4, 'check_in' => $sDate->toDateString(), 'check_out' => $sDate->copy()->addDays(1)->toDateString()],
                        ['day_no' => 2, 'hotel_option' => 0, 'service_type' => 'Activity', 'description' => 'ABC Pahalgam Sightseeing', 'qty' => 1, 'net_cost' => 2350, 'markup_percent' => 0, 'notes' => 'Aru, Betaab Valley & Chandanwari Sightseeing by Local Private Union Cab.'],
                        ['day_no' => 2, 'hotel_option' => 0, 'service_type' => 'Transportation - Private', 'description' => 'Sedan', 'qty' => 1, 'net_cost' => 1500, 'markup_percent' => 0, 'start_time' => '13:00', 'end_time' => '14:00'],
                        ['day_no' => 2, 'hotel_option' => 1, 'service_type' => 'Accommodation', 'description' => 'Elaf Residency', 'qty' => 1, 'net_cost' => 8400, 'markup_percent' => 0, 'meal_plan' => 'MAP', 'room_type' => 'DELUXE (1 Double)', 'star_rating' => 3, 'check_in' => $sDate->copy()->addDays(1)->toDateString(), 'check_out' => $sDate->copy()->addDays(4)->toDateString()],
                        ['day_no' => 2, 'hotel_option' => 2, 'service_type' => 'Accommodation', 'description' => 'Dal Lake Deluxe Houseboat + Hotel', 'qty' => 1, 'net_cost' => 12600, 'markup_percent' => 0, 'meal_plan' => 'MAP', 'room_type' => 'PREMIUM SUITE (1 Double)', 'star_rating' => 4, 'check_in' => $sDate->copy()->addDays(1)->toDateString(), 'check_out' => $sDate->copy()->addDays(4)->toDateString()],
                        ['day_no' => 3, 'hotel_option' => 0, 'service_type' => 'Activity', 'description' => '1 Hr. Shikara Ride (1 Boat)', 'qty' => 1, 'net_cost' => 500, 'markup_percent' => 0, 'notes' => 'Dal Lake Evening Sunset Shikara Ride.'],
                        ['day_no' => 3, 'hotel_option' => 0, 'service_type' => 'Transportation - Private', 'description' => 'Sedan', 'qty' => 1, 'net_cost' => 1500, 'markup_percent' => 0, 'start_time' => '13:00', 'end_time' => '14:00'],
                        ['day_no' => 4, 'hotel_option' => 0, 'service_type' => 'Transportation - Private', 'description' => 'Sedan', 'qty' => 1, 'net_cost' => 1500, 'markup_percent' => 0, 'start_time' => '13:00', 'end_time' => '14:00'],
                        ['day_no' => 5, 'hotel_option' => 0, 'service_type' => 'Transportation - Private', 'description' => 'Sedan', 'qty' => 1, 'net_cost' => 1500, 'markup_percent' => 0, 'start_time' => '13:00', 'end_time' => '14:00'],
                    ];
                    foreach ($builderItems as $bItem) {
                        $rate = round($bItem['net_cost'] * (1 + ($bItem['markup_percent'] / 100)), 2);
                        QuotationItem::create([
                            'quotation_id' => $quote->id,
                            'day_no' => $bItem['day_no'],
                            'event_date' => $sDate->copy()->addDays($bItem['day_no'] - 1)->toDateString(),
                            'hotel_option' => $bItem['hotel_option'],
                            'service_type' => $bItem['service_type'],
                            'description' => $bItem['description'],
                            'qty' => $bItem['qty'],
                            'net_cost' => number_format($bItem['net_cost'], 2, '.', ''),
                            'markup_percent' => number_format($bItem['markup_percent'], 2, '.', ''),
                            'unit_rate' => number_format($rate, 2, '.', ''),
                            'discount' => '0.00',
                            'taxable_value' => number_format($rate * $bItem['qty'], 2, '.', ''),
                            'tax_amount' => '0.00',
                            'total' => number_format($rate * $bItem['qty'], 2, '.', ''),
                            'cost_snapshot' => number_format($bItem['net_cost'] * $bItem['qty'], 2, '.', ''),
                            'meal_plan' => $bItem['meal_plan'] ?? null,
                            'room_type' => $bItem['room_type'] ?? null,
                            'star_rating' => $bItem['star_rating'] ?? null,
                            'check_in' => $bItem['check_in'] ?? null,
                            'check_out' => $bItem['check_out'] ?? null,
                            'start_time' => $bItem['start_time'] ?? '13:00',
                            'end_time' => $bItem['end_time'] ?? '14:00',
                            'notes' => $bItem['notes'] ?? null,
                        ]);
                    }
                    app(QuotationService::class)->recalculateBuilder($quote->fresh(), true);
                } elseif ($quote->items()->count() === 0) {
                    QuotationItem::create([
                        'quotation_id' => $quote->id,
                        'day_no' => 1,
                        'hotel_option' => 1,
                        'service_type' => 'Accommodation',
                        'description' => "{$row['destination_name']} Deluxe Package ({$row['adults']}A/{$row['children']}C)",
                        'qty' => '1',
                        'net_cost' => number_format((float) $qData['sub'] * 0.82, 2, '.', ''),
                        'markup_percent' => '10.00',
                        'unit_rate' => $qData['sub'],
                        'discount' => '0.00',
                        'taxable_value' => $qData['sub'],
                        'tax_amount' => $qData['tax'],
                        'total' => $qData['grand'],
                        'cost_snapshot' => number_format((float) $qData['sub'] * 0.82, 2, '.', ''),
                    ]);
                }

                // Seed confirmed booking, invoice, receipt, traveller & voucher for Query 105394
                if (!empty($row['confirmed_booking'])) {
                    $booking = Booking::firstOrCreate(
                        ['booking_no' => 'JT/BK/QRY/105394'],
                        [
                            'company_id' => $company->id,
                            'booking_type' => 'B2B',
                            'lead_id' => $lead->id,
                            'quotation_id' => $quote->id,
                            'accepted_revision' => 1,
                            'agent_id' => $row['agent_id'],
                            'booking_date' => now('Asia/Kolkata')->subDays(2)->toDateString(),
                            'travel_start' => $row['travel_start'],
                            'travel_end' => $row['travel_end'],
                            'selling_value' => $qData['sub'],
                            'discount' => '0.00',
                            'tax' => $qData['tax'],
                            'total' => $qData['grand'],
                            'advance_required' => '15000.00',
                            'advance_received' => '15000.00',
                            'balance' => '13325.00',
                            'financial_status' => 'partially_paid',
                            'operations_status' => 'confirmed',
                            'version' => 1,
                        ]
                    );

                    if ($booking->services()->count() === 0) {
                        BookingService::create([
                            'booking_id' => $booking->id,
                            'service_type' => 'hotel',
                            'description' => 'Pahalgam Retreat + Elaf Residency Srinagar (4 Nights)',
                            'cost' => '17500.00',
                            'selling_value' => '21500.00',
                        ]);
                        BookingService::create([
                            'booking_id' => $booking->id,
                            'service_type' => 'transport',
                            'description' => 'Sedan Private Cab (5 Days)',
                            'cost' => '4500.00',
                            'selling_value' => '6825.00',
                        ]);
                    }

                    if ($booking->travellers()->count() === 0) {
                        BookingTraveller::create([
                            'booking_id' => $booking->id,
                            'full_name' => 'Mr. Mahesh Kumar Raghava',
                            'nationality' => 'Indian',
                            'document_ref_masked' => 'XXXX-XXXX-4564',
                        ]);
                        BookingTraveller::create([
                            'booking_id' => $booking->id,
                            'full_name' => 'Mrs. Sunita Raghava',
                            'nationality' => 'Indian',
                            'document_ref_masked' => 'XXXX-XXXX-7890',
                        ]);
                    }

                    Invoice::firstOrCreate(
                        ['invoice_no' => 'JT/INV/QRY/105394'],
                        [
                            'company_id' => $company->id,
                            'invoice_type' => 'tax_invoice',
                            'invoice_date' => now('Asia/Kolkata')->subDay()->toDateString(),
                            'due_date' => now('Asia/Kolkata')->addDays(14)->toDateString(),
                            'agent_id' => $row['agent_id'],
                            'booking_id' => $booking->id,
                            'place_of_supply' => '08',
                            'taxable_total' => $qData['sub'],
                            'tax_total' => $qData['tax'],
                            'grand_total' => $qData['grand'],
                            'status' => 'partially_paid',
                            'posted_at' => now()->subDay(),
                        ]
                    );

                    Receipt::firstOrCreate(
                        ['receipt_no' => 'JT/RCP/QRY/105394'],
                        [
                            'company_id' => $company->id,
                            'receipt_date' => now('Asia/Kolkata')->subDay()->toDateString(),
                            'party_type' => 'agent',
                            'party_id' => $row['agent_id'],
                            'booking_id' => $booking->id,
                            'amount' => '15000.00',
                            'unallocated_amount' => '0.00',
                            'mode' => 'neft',
                            'is_advance' => true,
                            'status' => 'posted',
                            'created_by' => $accounts?->id ?? $admin?->id,
                        ]
                    );

                    Voucher::firstOrCreate(
                        ['voucher_no' => 'JT/VCH/QRY/105394'],
                        [
                            'company_id' => $company->id,
                            'booking_id' => $booking->id,
                            'voucher_type' => 'package',
                            'status' => 'issued',
                            'issued_at' => now(),
                        ]
                    );

                    if (Message::where('related_type', 'lead')->where('related_id', $lead->id)->count() === 0) {
                        Message::create([
                            'company_id' => $company->id,
                            'message_id' => 'MSG-' . Str::upper(Str::random(10)),
                            'recipient' => $lead->email,
                            'channel' => 'email',
                            'body' => "Subject: Kashmir Deluxe 4N/5D Quotation (JT/QT/QRY/105394)\n\nDear Mahesh Ji, please find attached Option 1 package quote for 28,325 INR.",
                            'related_type' => 'lead',
                            'related_id' => $lead->id,
                            'status' => 'sent',
                            'created_by' => $sales?->id,
                        ]);
                        Message::create([
                            'company_id' => $company->id,
                            'message_id' => 'MSG-' . Str::upper(Str::random(10)),
                            'recipient' => $lead->mobile,
                            'channel' => 'whatsapp',
                            'body' => 'Hi Mahesh Ji, your Kashmir Deluxe 4N/5D itinerary & voucher JT/VCH/QRY/105394 are confirmed!',
                            'related_type' => 'lead',
                            'related_id' => $lead->id,
                            'status' => 'sent',
                            'created_by' => $sales?->id,
                        ]);
                    }
                }
            }
        }

        // 6. Seed Supply Drivers, Operations, Finance & HR Records so zero CRM modules are empty
        $cabVendor = Vendor::where('vendor_code', 'VND-CAB-01')->first();
        $hotelVendor = Vendor::where('vendor_code', 'VND-KSH-01')->first();
        $booking94 = Booking::where('booking_no', 'JT/BK/QRY/105394')->first();
        $sedanVeh = Vehicle::where('registration_no', 'JK01-AB-4410')->first();
        $hotelRetreat = Hotel::where('name', 'Pahalgam Retreat')->first();
        $hotelElaf = Hotel::where('name', 'Elaf Residency')->first();

        $driver1 = $cabVendor ? Driver::firstOrCreate(
            ['company_id' => $company->id, 'mobile' => '+919419011111'],
            [
                'vendor_id' => $cabVendor->id,
                'name' => 'Bilal Ahmad Sheikh',
                'licence_ref' => 'JK01-2021-0098441',
                'licence_expiry' => now('Asia/Kolkata')->addYears(4)->toDateString(),
                'status' => 'active',
            ]
        ) : null;

        if ($cabVendor) {
            Driver::firstOrCreate(
                ['company_id' => $company->id, 'mobile' => '+919419022222'],
                [
                    'vendor_id' => $cabVendor->id,
                    'name' => 'Rameshwar Singh',
                    'licence_ref' => 'JK02-2019-0045123',
                    'licence_expiry' => now('Asia/Kolkata')->addYears(3)->toDateString(),
                    'status' => 'active',
                ]
            );
        }

        if ($booking94 && $hotelVendor && Reservation::where('booking_id', $booking94->id)->count() === 0) {
            Reservation::create([
                'company_id' => $company->id,
                'booking_id' => $booking94->id,
                'supplier_id' => $hotelVendor->id,
                'hotel_id' => $hotelRetreat?->id,
                'room_type' => 'Deluxe Double',
                'check_in' => $booking94->travel_start,
                'check_out' => $booking94->travel_start?->copy()->addDay(),
                'rooms' => 1,
                'meal_plan' => 'MAP',
                'rate' => '3200.00',
                'confirmation_no' => 'PR-CNF-9901',
                'status' => 'confirmed',
                'confirmed_at' => now()->subDay(),
            ]);
            Reservation::create([
                'company_id' => $company->id,
                'booking_id' => $booking94->id,
                'supplier_id' => $hotelVendor->id,
                'hotel_id' => $hotelElaf?->id,
                'room_type' => 'Deluxe Double',
                'check_in' => $booking94->travel_start?->copy()->addDay(),
                'check_out' => $booking94->travel_end,
                'rooms' => 1,
                'meal_plan' => 'MAP',
                'rate' => '8400.00',
                'status' => 'requested',
            ]);
        }

        if ($booking94 && $driver1 && $sedanVeh && TransportAssignment::where('booking_id', $booking94->id)->count() === 0) {
            TransportAssignment::create([
                'company_id' => $company->id,
                'booking_id' => $booking94->id,
                'vehicle_category' => 'Sedan',
                'vehicle_id' => $sedanVeh->id,
                'driver_id' => $driver1->id,
                'supplier_id' => $cabVendor?->id,
                'pickup' => 'Srinagar Airport (SXR)',
                'drop' => 'Pahalgam Retreat',
                'start_at' => $booking94->travel_start?->copy()->setTime(11, 30) ?? now()->addDays(10),
                'end_at' => $booking94->travel_start?->copy()->setTime(15, 30) ?? now()->addDays(10)->addHours(4),
                'agreed_cost' => '7500.00',
            ]);
        }

        if ($booking94 && OperationTask::where('booking_id', $booking94->id)->count() === 0) {
            foreach ([
                ['Issue Dal Lake Shikara & ABC Sightseeing slip', 'pending', 'high'],
                ['Confirm Srinagar Airport pickup board & driver contact', 'in_progress', 'high'],
                ['Verify Pahalgam Retreat MAP confirmation #PR-CNF-9901', 'completed', 'medium'],
            ] as [$taskTxt, $tStatus, $tPri]) {
                OperationTask::create([
                    'company_id' => $company->id,
                    'booking_id' => $booking94->id,
                    'assigned_to' => $sales?->id ?? $admin?->id,
                    'task' => $taskTxt,
                    'due_at' => now()->addDays(2),
                    'priority' => $tPri,
                    'status' => $tStatus,
                ]);
            }
        }

        if ($booking94 && $cabVendor && BookingExpense::where('booking_id', $booking94->id)->count() === 0) {
            BookingExpense::create([
                'company_id' => $company->id,
                'booking_id' => $booking94->id,
                'vendor_id' => $cabVendor->id,
                'expense_type' => 'fuel_toll',
                'amount' => '1850.00',
                'itc_review_status' => 'approved',
            ]);
        }

        // Finance: Bank Account, Balanced Journal Entry, Purchase Invoice, Payment, Credit Note
        $bankGl = Account::where('company_id', $company->id)->where('account_code', '1200')->first();
        $arGl = Account::where('company_id', $company->id)->where('account_code', '1300')->first();
        $fy = FinancialYear::where('company_id', $company->id)->first();

        $bankAcct = $bankGl ? BankAccount::firstOrCreate(
            ['company_id' => $company->id, 'bank_name' => 'HDFC Bank Ltd'],
            [
                'account_id' => $bankGl->id,
                'account_name' => 'JUST Tours Current A/C',
                'account_number' => '50200011223344',
                'account_number_last4' => '3344',
                'ifsc' => 'HDFC0001024',
                'branch' => 'Connaught Place, New Delhi',
                'opening_balance' => '250000.00',
                'status' => 'active',
            ]
        ) : null;

        if ($bankGl && $arGl && $fy && JournalEntry::where('company_id', $company->id)->count() === 0) {
            $je = JournalEntry::create([
                'company_id' => $company->id,
                'voucher_no' => 'JT/JE/105394',
                'voucher_type' => 'receipt',
                'voucher_date' => now('Asia/Kolkata')->subDay()->toDateString(),
                'financial_year_id' => $fy->id,
                'narration' => 'Advance NEFT received from 53 Take Off Pvt Ltd against JT/BK/QRY/105394',
                'source_type' => 'booking',
                'source_id' => $booking94?->id,
                'status' => 'posted',
                'created_by' => $accounts?->id ?? $admin?->id,
                'posted_by' => $accounts?->id ?? $admin?->id,
                'posted_at' => now()->subDay(),
            ]);
            JournalLine::create([
                'journal_entry_id' => $je->id,
                'account_id' => $bankGl->id,
                'debit' => '15000.00',
                'credit' => '0.00',
                'booking_id' => $booking94?->id,
            ]);
            JournalLine::create([
                'journal_entry_id' => $je->id,
                'account_id' => $arGl->id,
                'debit' => '0.00',
                'credit' => '15000.00',
                'party_type' => 'agent',
                'party_id' => $agent2->id,
                'booking_id' => $booking94?->id,
            ]);
        }

        if ($hotelVendor) {
            PurchaseInvoice::firstOrCreate(
                ['company_id' => $company->id, 'supplier_invoice_no' => 'PINV-KSH-001'],
                [
                    'vendor_id' => $hotelVendor->id,
                    'invoice_date' => now('Asia/Kolkata')->subDay()->toDateString(),
                    'taxable_total' => '11600.00',
                    'tax_total' => '1392.00',
                    'grand_total' => '12992.00',
                    'itc_status' => 'eligible',
                    'status' => 'posted',
                ]
            );
            Payment::firstOrCreate(
                ['company_id' => $company->id, 'payment_no' => 'JT/PAY/105394'],
                [
                    'payment_date' => now('Asia/Kolkata')->subDay()->toDateString(),
                    'vendor_id' => $hotelVendor->id,
                    'booking_id' => $booking94?->id,
                    'amount' => '8000.00',
                    'unallocated_amount' => '0.00',
                    'mode' => 'neft',
                    'bank_account_id' => $bankAcct?->id,
                    'reference' => 'NEFT-KSH-88219',
                    'is_approved_advance' => true,
                    'approved_by' => $admin?->id,
                    'status' => 'posted',
                    'created_by' => $accounts?->id ?? $admin?->id,
                ]
            );
        }

        if ($invoice94 = Invoice::where('invoice_no', 'JT/INV/QRY/105394')->first()) {
            CreditDebitNote::firstOrCreate(
                ['company_id' => $company->id, 'note_no' => 'JT/CN/QRY/001'],
                [
                    'note_type' => 'credit',
                    'note_date' => now('Asia/Kolkata')->toDateString(),
                    'party_type' => 'agent',
                    'party_id' => $agent2->id,
                    'original_invoice_id' => $invoice94->id,
                    'reason' => 'Complimentary Shikara promotion adjustment',
                    'taxable_value' => '476.19',
                    'tax_amount' => '23.81',
                    'igst' => '23.81',
                    'total' => '500.00',
                    'status' => 'posted',
                    'created_by' => $accounts?->id ?? $admin?->id,
                ]
            );
        }

        // Governance Approval Limits & HR Records
        if ($salesMgrRole = Role::where('slug', 'sales_manager')->first()) {
            ApprovalLimit::firstOrCreate(
                ['company_id' => $company->id, 'role_id' => $salesMgrRole->id, 'module' => 'quotations'],
                ['max_discount_percent' => '10.00', 'max_discount_amount' => '5000.00', 'credit_override_limit' => '25000.00']
            );
        }

        $empSales = $sales ? Employee::where('user_id', $sales->id)->first() : null;
        $empAccounts = $accounts ? Employee::where('user_id', $accounts->id)->first() : null;
        $todayStr = now('Asia/Kolkata')->toDateString();

        if ($empSales) {
            if (!Attendance::where('employee_id', $empSales->id)->whereDate('attendance_date', $todayStr)->exists()) {
                Attendance::create([
                    'company_id' => $company->id,
                    'employee_id' => $empSales->id,
                    'attendance_date' => $todayStr,
                    'status' => 'present',
                    'remarks' => 'Checked in on time',
                    'marked_by' => $admin?->id,
                ]);
            }
            SalesTarget::firstOrCreate(
                ['company_id' => $company->id, 'employee_id' => $empSales->id, 'period' => now('Asia/Kolkata')->format('Y-m'), 'target_type' => 'revenue'],
                ['target_value' => '500000.00', 'achieved_value' => '215000.00']
            );
            if ($leaveType = LeaveType::where('company_id', $company->id)->first()) {
                if (!LeaveRequest::where('employee_id', $empSales->id)->exists()) {
                    LeaveRequest::create([
                        'company_id' => $company->id,
                        'employee_id' => $empSales->id,
                        'leave_type_id' => $leaveType->id,
                        'from_date' => now('Asia/Kolkata')->addDays(15)->toDateString(),
                        'to_date' => now('Asia/Kolkata')->addDays(16)->toDateString(),
                        'days_count' => 2,
                        'reason' => 'Family wedding function',
                        'status' => 'pending',
                    ]);
                }
            }
        }
        if ($empAccounts && !Attendance::where('employee_id', $empAccounts->id)->whereDate('attendance_date', $todayStr)->exists()) {
            Attendance::create([
                'company_id' => $company->id,
                'employee_id' => $empAccounts->id,
                'attendance_date' => $todayStr,
                'status' => 'present',
                'remarks' => 'GST & Settlement desk',
                'marked_by' => $admin?->id,
            ]);
        }
    }
}
