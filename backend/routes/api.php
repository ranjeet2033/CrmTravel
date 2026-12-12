<?php

use App\Http\Controllers\Api\V1\AccountingController;
use App\Http\Controllers\Api\V1\AgentController;
use App\Http\Controllers\Api\V1\ApprovalLimitController;
use App\Http\Controllers\Api\V1\AuditLogController;
use App\Http\Controllers\Api\V1\AuthController;
use App\Http\Controllers\Api\V1\BookingController;
use App\Http\Controllers\Api\V1\CompanyController;
use App\Http\Controllers\Api\V1\CustomerController;
use App\Http\Controllers\Api\V1\DashboardController;
use App\Http\Controllers\Api\V1\FileController;
use App\Http\Controllers\Api\V1\GstInvoiceController;
use App\Http\Controllers\Api\V1\CommunicationController;
use App\Http\Controllers\Api\V1\B2bPortalController;
use App\Http\Controllers\Api\V1\B2cPortalController;
use App\Http\Controllers\Api\V1\HrController;
use App\Http\Controllers\Api\V1\PushController;
use App\Http\Controllers\Api\V1\SupportTicketController;
use App\Http\Controllers\Api\V1\ReportsController;
use App\Http\Controllers\Api\V1\SettlementController;
use App\Http\Controllers\Api\V1\LeadController;
use App\Http\Controllers\Api\V1\NotificationController;
use App\Http\Controllers\Api\V1\NumberingController;
use App\Http\Controllers\Api\V1\OperationsController;
use App\Http\Controllers\Api\V1\PackageController;
use App\Http\Controllers\Api\V1\PermissionController;
use App\Http\Controllers\Api\V1\PublicEnquiryController;
use App\Http\Controllers\Api\V1\QuotationController;
use App\Http\Controllers\Api\V1\RoleController;
use App\Http\Controllers\Api\V1\SearchController;
use App\Http\Controllers\Api\V1\SupplyMasterController;
use App\Http\Controllers\Api\V1\SystemHealthController;
use App\Http\Controllers\Api\V1\UserController;
use App\Http\Controllers\Api\V1\VendorController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function () {
    // Public auth endpoints
    Route::post('auth/login', [AuthController::class, 'login']);
    Route::post('auth/verify-otp', [AuthController::class, 'verifyOtp']);
    Route::post('auth/refresh', [AuthController::class, 'refresh']);
    Route::post('auth/forgot-password', [AuthController::class, 'forgotPassword']);
    Route::post('auth/reset-password', [AuthController::class, 'resetPassword']);

    // Signed file download (short-lived signature verified in controller)
    Route::get('files/{file}/download', [FileController::class, 'download'])
        ->name('api.v1.files.download');

    // Public website enquiry form (Step 5)
    Route::post('public/enquiry', [PublicEnquiryController::class, 'store'])->middleware('throttle:10,1');

    // Authenticated provider webhooks (Step 14 & Step 17)
    Route::post('webhooks/payment/{provider}', [B2cPortalController::class, 'paymentWebhook']);
    Route::post('webhooks/{provider}', [CommunicationController::class, 'handleWebhook']);
    Route::post('portal/customer/register', [B2cPortalController::class, 'register']);

    // Authenticated routes (deny-by-default via permission middleware)
    Route::middleware('auth.token')->group(function () {
        Route::post('auth/logout', [AuthController::class, 'logout']);
        Route::get('auth/me', [AuthController::class, 'me']);

        // SCR-141 Users
        Route::get('users', [UserController::class, 'index'])->middleware('permission:users,view');
        Route::post('users', [UserController::class, 'store'])->middleware(['permission:users,create', 'idempotent']);
        Route::get('users/{user}', [UserController::class, 'show'])->middleware('permission:users,view');
        Route::match(['put', 'patch'], 'users/{user}', [UserController::class, 'update'])->middleware('permission:users,edit');
        Route::post('users/{user}/deactivate', [UserController::class, 'deactivate'])->middleware('permission:users,edit');
        Route::post('users/{user}/reset-password', [UserController::class, 'resetPassword'])->middleware('permission:users,administer');
        Route::post('users/{user}/revoke-sessions', [UserController::class, 'revokeSessions'])->middleware('permission:users,administer');

        // SCR-142 Roles
        Route::get('roles', [RoleController::class, 'index'])->middleware('permission:roles,view');
        Route::post('roles', [RoleController::class, 'store'])->middleware(['permission:roles,create', 'idempotent']);
        Route::get('roles/{role}', [RoleController::class, 'show'])->middleware('permission:roles,view');
        Route::match(['put', 'patch'], 'roles/{role}', [RoleController::class, 'update'])->middleware('permission:roles,edit');
        Route::delete('roles/{role}', [RoleController::class, 'destroy'])->middleware('permission:roles,administer');
        Route::put('roles/{role}/permissions', [RoleController::class, 'syncPermissions'])->middleware('permission:permissions,administer');

        // SCR-143 Permissions
        Route::get('permissions', [PermissionController::class, 'index'])->middleware('permission:permissions,view');

        // SCR-140 Company Profile
        Route::get('company', [CompanyController::class, 'show'])->middleware('permission:company,view');
        Route::match(['put', 'patch'], 'company', [CompanyController::class, 'update'])->middleware('permission:company,edit');

        // SCR-144 Numbering
        Route::get('numbering', [NumberingController::class, 'index'])->middleware('permission:numbering,view');
        Route::post('numbering', [NumberingController::class, 'store'])->middleware(['permission:numbering,create', 'idempotent']);
        Route::match(['put', 'patch'], 'numbering/{sequence}', [NumberingController::class, 'update'])->middleware('permission:numbering,edit');

        // Approval Limits
        Route::get('approval-limits', [ApprovalLimitController::class, 'index'])->middleware('permission:approval_limits,view');
        Route::post('approval-limits', [ApprovalLimitController::class, 'store'])->middleware(['permission:approval_limits,create', 'idempotent']);
        Route::match(['put', 'patch'], 'approval-limits/{approvalLimit}', [ApprovalLimitController::class, 'update'])->middleware('permission:approval_limits,edit');
        Route::delete('approval-limits/{approvalLimit}', [ApprovalLimitController::class, 'destroy'])->middleware('permission:approval_limits,administer');

        // SCR-148 Audit Logs (read-only)
        Route::get('audit-logs', [AuditLogController::class, 'index'])->middleware('permission:audit_logs,view');
        Route::get('audit-logs/{auditLog}', [AuditLogController::class, 'show'])->middleware('permission:audit_logs,view');

        // SCR-149 System Health
        Route::get('system/health', [SystemHealthController::class, 'index'])->middleware('permission:system_health,view');

        // Files
        Route::post('files', [FileController::class, 'store'])->middleware('permission:files,create');
        Route::get('files/{file}/link', [FileController::class, 'signedLink'])->middleware('permission:files,view');

        // Step 2: Notifications, Global Search, Dashboard Summary
        Route::get('notifications', [NotificationController::class, 'index']);
        Route::patch('notifications/{notification}/read', [NotificationController::class, 'markRead']);
        Route::get('search', [SearchController::class, 'index']);
        Route::get('dashboard/summary', [DashboardController::class, 'summary'])->middleware('permission:dashboard,view');

        // Step 3: B2B Agents (SCR-020..024)
        Route::get('agents', [AgentController::class, 'index'])->middleware('permission:agents,view');
        Route::post('agents', [AgentController::class, 'store'])->middleware(['permission:agents,create', 'idempotent']);
        Route::get('agents/{agent}', [AgentController::class, 'show'])->middleware('permission:agents,view');
        Route::match(['put', 'patch'], 'agents/{agent}', [AgentController::class, 'update'])->middleware('permission:agents,edit');
        Route::delete('agents/{agent}', [AgentController::class, 'destroy'])->middleware('permission:agents,administer');
        Route::post('agents/{agent}/verify', [AgentController::class, 'verify'])->middleware('permission:agents,edit');
        Route::post('agents/{agent}/approve', [AgentController::class, 'approve'])->middleware('permission:agents,approve');
        Route::post('agents/{agent}/reject', [AgentController::class, 'reject'])->middleware('permission:agents,approve');
        Route::post('agents/{agent}/block', [AgentController::class, 'block'])->middleware('permission:agents,administer');
        Route::post('agents/{agent}/create-login', [AgentController::class, 'createLogin'])->middleware('permission:agents,administer');
        Route::post('agents/{agent}/rates', [AgentController::class, 'addRate'])->middleware('permission:agents,edit');
        Route::post('agents/{agent}/documents', [AgentController::class, 'addDocument'])->middleware('permission:agents,edit');
        Route::get('agents/{agent}/ledger', [AgentController::class, 'ledger'])->middleware('permission:agents,view');

        // Step 3: Customers & Travellers (SCR-030..033)
        Route::get('customers', [CustomerController::class, 'index'])->middleware('permission:customers,view');
        Route::post('customers', [CustomerController::class, 'store'])->middleware(['permission:customers,create', 'idempotent']);
        Route::get('customers/{customer}', [CustomerController::class, 'show'])->middleware('permission:customers,view');
        Route::match(['put', 'patch'], 'customers/{customer}', [CustomerController::class, 'update'])->middleware('permission:customers,edit');
        Route::delete('customers/{customer}', [CustomerController::class, 'destroy'])->middleware('permission:customers,administer');
        Route::get('customers/{customer}/travellers', [CustomerController::class, 'travellers'])->middleware('permission:travellers,view');
        Route::post('customers/{customer}/travellers', [CustomerController::class, 'addTraveller'])->middleware('permission:travellers,create');
        Route::get('customers/{customer}/travellers/{traveller}/reveal', [CustomerController::class, 'revealTravellerDocument'])->middleware('permission:travellers,reveal');
        Route::get('customers/{customer}/documents', [CustomerController::class, 'documents'])->middleware('permission:customers,view');
        Route::post('customers/{customer}/documents', [CustomerController::class, 'addDocument'])->middleware('permission:customers,edit');
        Route::get('customers/{customer}/consents', [CustomerController::class, 'consents'])->middleware('permission:customers,view');
        Route::post('customers/{customer}/consents', [CustomerController::class, 'addConsent'])->middleware('permission:customers,edit');
        Route::get('customers/{customer}/history', [CustomerController::class, 'history'])->middleware('permission:customers,view');
        Route::get('customers/{customer}/ledger', [CustomerController::class, 'ledger'])->middleware('permission:customers,view');
        Route::post('customers/{customer}/send-message', [CustomerController::class, 'sendMessage'])->middleware('permission:customers,edit');

        // Step 4: Vendors & Supply Masters (SCR-090..095)
        Route::get('vendors', [VendorController::class, 'index'])->middleware('permission:suppliers,view');
        Route::post('vendors', [VendorController::class, 'store'])->middleware(['permission:suppliers,create', 'idempotent']);
        Route::get('vendors/{vendor}', [VendorController::class, 'show'])->middleware('permission:suppliers,view');
        Route::match(['put', 'patch'], 'vendors/{vendor}', [VendorController::class, 'update'])->middleware('permission:suppliers,edit');
        Route::delete('vendors/{vendor}', [VendorController::class, 'destroy'])->middleware('permission:suppliers,administer');
        Route::post('vendors/{vendor}/verify', [VendorController::class, 'verify'])->middleware('permission:suppliers,edit');
        Route::post('vendors/{vendor}/approve', [VendorController::class, 'approve'])->middleware('permission:suppliers,approve');
        Route::post('vendors/{vendor}/rates', [VendorController::class, 'addRate'])->middleware('permission:suppliers,edit');
        Route::post('vendors/{vendor}/bank-change', [VendorController::class, 'requestBankChange'])->middleware('permission:suppliers,edit');
        Route::post('vendors/{vendor}/bank-change/{bankChange}/verify', [VendorController::class, 'verifyBankChange'])->middleware('permission:suppliers,approve');
        Route::get('vendors/{vendor}/reveal-bank', [VendorController::class, 'revealBank'])->middleware('permission:suppliers,reveal');
        Route::post('vendors/{vendor}/performance', [VendorController::class, 'addPerformance'])->middleware('permission:suppliers,edit');
        Route::get('vendors/{vendor}/ledger', [VendorController::class, 'ledger'])->middleware('permission:suppliers,view');
        Route::get('vendors/{vendor}/statement', [VendorController::class, 'statement'])->middleware('permission:suppliers,view');
        Route::post('vendors/{vendor}/payments', [VendorController::class, 'recordPayment'])->middleware(['permission:suppliers,edit', 'idempotent']);

        Route::get('destinations', [SupplyMasterController::class, 'destinations'])->middleware('permission:suppliers,view');
        Route::post('destinations', [SupplyMasterController::class, 'storeDestination'])->middleware('permission:suppliers,create');
        Route::delete('destinations/{destination}', [SupplyMasterController::class, 'destroyDestination'])->middleware('permission:suppliers,administer');

        Route::get('hotels', [SupplyMasterController::class, 'hotels'])->middleware('permission:suppliers,view');
        Route::post('hotels', [SupplyMasterController::class, 'storeHotel'])->middleware('permission:suppliers,create');

        Route::get('vehicles', [SupplyMasterController::class, 'vehicles'])->middleware('permission:suppliers,view');
        Route::post('vehicles', [SupplyMasterController::class, 'storeVehicle'])->middleware('permission:suppliers,create');

        Route::get('drivers', [SupplyMasterController::class, 'drivers'])->middleware('permission:drivers,view');
        Route::post('drivers', [SupplyMasterController::class, 'storeDriver'])->middleware('permission:drivers,create');
        Route::get('drivers/{driver}/reveal', [SupplyMasterController::class, 'revealDriverLicence'])->middleware('permission:drivers,reveal');

        Route::get('lead-sources', [SupplyMasterController::class, 'leadSources'])->middleware('permission:dashboard,view');
        Route::post('lead-sources', [SupplyMasterController::class, 'storeLeadSource'])->middleware('permission:company,edit');

        // Step 5: Leads & Follow-ups (SCR-010..016)
        Route::get('leads/export', [LeadController::class, 'export'])->middleware('permission:leads,export');
        Route::get('leads/duplicates', [LeadController::class, 'duplicates'])->middleware('permission:leads,view');
        Route::get('leads', [LeadController::class, 'index'])->middleware('permission:leads,view');
        Route::post('leads', [LeadController::class, 'store'])->middleware(['permission:leads,create', 'idempotent']);
        Route::get('leads/{lead}', [LeadController::class, 'show'])->middleware('permission:leads,view');
        Route::patch('leads/{lead}', [LeadController::class, 'update'])->middleware('permission:leads,edit');
        Route::post('leads/{lead}/assign', [LeadController::class, 'assign'])->middleware('permission:leads,assign');
        Route::post('leads/{lead}/followups', [LeadController::class, 'addFollowup'])->middleware('permission:leads,edit');
        Route::patch('followups/{followup}/complete', [LeadController::class, 'completeFollowup'])->middleware('permission:leads,edit');
        Route::post('leads/{lead}/convert', [LeadController::class, 'convert'])->middleware('permission:leads,edit');
        Route::post('leads/{lead}/mark-lost', [LeadController::class, 'markLost'])->middleware('permission:leads,edit');

        // Step 6: Packages & Itinerary Builder (SCR-040..042)
        Route::get('packages', [PackageController::class, 'index'])->middleware('permission:packages,view');
        Route::post('packages', [PackageController::class, 'store'])->middleware(['permission:packages,create', 'idempotent']);
        Route::get('packages/{package}', [PackageController::class, 'show'])->middleware('permission:packages,view');
        Route::patch('packages/{package}', [PackageController::class, 'update'])->middleware('permission:packages,edit');
        Route::post('packages/{package}/days', [PackageController::class, 'addDay'])->middleware('permission:packages,edit');
        Route::patch('package-days/{day}', [PackageController::class, 'updateDay'])->middleware('permission:packages,edit');
        Route::post('packages/{package}/days/reorder', [PackageController::class, 'reorderDays'])->middleware('permission:packages,edit');
        Route::post('packages/{package}/costs', [PackageController::class, 'addCost'])->middleware('permission:packages,reveal');
        Route::post('packages/{package}/calculate', [PackageController::class, 'calculate'])->middleware('permission:packages,view');
        Route::get('packages/{package}/preview', [PackageController::class, 'preview'])->middleware('permission:packages,view');
        Route::post('packages/{package}/clone', [PackageController::class, 'clone'])->middleware('permission:packages,create');

        // Step 7: Quotations (SCR-043..047)
        Route::get('quotations', [QuotationController::class, 'index'])->middleware('permission:quotations,view');
        Route::post('quotations', [QuotationController::class, 'store'])->middleware(['permission:quotations,create', 'idempotent']);
        Route::get('quotations/{quotation}', [QuotationController::class, 'show'])->middleware('permission:quotations,view');
        Route::post('quotations/{quotation}/calculate', [QuotationController::class, 'calculate'])->middleware('permission:quotations,edit');
        Route::post('quotations/{quotation}/submit-approval', [QuotationController::class, 'submitApproval'])->middleware('permission:quotations,edit');
        Route::post('quotations/{quotation}/approve', [QuotationController::class, 'approve'])->middleware('permission:quotations,approve');
        Route::post('quotations/{quotation}/reject-approval', [QuotationController::class, 'rejectApproval'])->middleware('permission:quotations,approve');
        Route::post('quotations/{quotation}/send', [QuotationController::class, 'send'])->middleware(['permission:quotations,edit', 'idempotent']);
        Route::post('quotations/{quotation}/revise', [QuotationController::class, 'revise'])->middleware(['permission:quotations,create', 'idempotent']);
        Route::post('quotations/{quotation}/withdraw', [QuotationController::class, 'withdraw'])->middleware('permission:quotations,edit');
        Route::post('quotations/{quotation}/accept', [QuotationController::class, 'accept'])->middleware(['permission:quotations,edit', 'idempotent']);
        Route::post('quotations/{quotation}/request-revision', [QuotationController::class, 'requestRevision'])->middleware('permission:quotations,edit');
        Route::post('quotations/{quotation}/extend-validity', [QuotationController::class, 'extendValidity'])->middleware('permission:quotations,edit');
        Route::get('quotations/{quotation}/pdf', [QuotationController::class, 'pdf'])->middleware('permission:quotations,view');

        // Step 8: Bookings (SCR-050..057)
        Route::get('bookings', [BookingController::class, 'index'])->middleware('permission:bookings,view');
        Route::post('bookings', [BookingController::class, 'store'])->middleware(['permission:bookings,create', 'idempotent']);
        Route::get('bookings/{booking}', [BookingController::class, 'show'])->middleware('permission:bookings,view');
        Route::post('bookings/{booking}/confirm', [BookingController::class, 'confirm'])->middleware('permission:bookings,edit');
        Route::post('bookings/{booking}/approve-credit', [BookingController::class, 'approveCredit'])->middleware('permission:bookings,approve');
        Route::post('bookings/{booking}/amendments', [BookingController::class, 'addAmendment'])->middleware('permission:bookings,edit');
        Route::post('booking-amendments/{amendment}/approve', [BookingController::class, 'approveAmendment'])->middleware('permission:bookings,approve');
        Route::post('booking-amendments/{amendment}/reject', [BookingController::class, 'rejectAmendment'])->middleware('permission:bookings,approve');
        Route::post('bookings/{booking}/cancel', [BookingController::class, 'cancel'])->middleware('permission:bookings,cancel');
        Route::post('bookings/{booking}/payment-schedule', [BookingController::class, 'paymentSchedule'])->middleware('permission:bookings,edit');
        Route::post('bookings/{booking}/send-confirmation', [BookingController::class, 'sendConfirmation'])->middleware('permission:bookings,edit');
        Route::post('bookings/{booking}/generate-documents', [BookingController::class, 'generateDocuments'])->middleware('permission:bookings,view');
        Route::post('bookings/{booking}/generate-invoice', [BookingController::class, 'generateInvoice'])->middleware('permission:bookings,edit');

        // Step 9: Reservations & Operations (SCR-060..068)
        Route::get('reservations', [OperationsController::class, 'indexReservations'])->middleware('permission:bookings,view');
        Route::post('bookings/{booking}/reservations', [OperationsController::class, 'storeReservation'])->middleware('permission:bookings,edit');
        Route::patch('reservations/{reservation}', [OperationsController::class, 'updateReservation'])->middleware('permission:bookings,edit');
        Route::post('reservations/{reservation}/confirm', [OperationsController::class, 'confirmReservation'])->middleware('permission:bookings,edit');
        Route::post('reservations/{reservation}/reject', [OperationsController::class, 'rejectReservation'])->middleware('permission:bookings,edit');
        Route::post('reservations/{reservation}/cancel', [OperationsController::class, 'cancelReservation'])->middleware('permission:bookings,edit');

        Route::get('transport-assignments', [OperationsController::class, 'indexTransport'])->middleware('permission:bookings,view');
        Route::post('bookings/{booking}/transport', [OperationsController::class, 'assignTransport'])->middleware('permission:bookings,edit');

        Route::get('operation-tasks', [OperationsController::class, 'indexTasks'])->middleware('permission:bookings,view');
        Route::post('operation-tasks', [OperationsController::class, 'storeTask'])->middleware('permission:bookings,edit');
        Route::patch('operation-tasks/{task}', [OperationsController::class, 'updateTask'])->middleware('permission:bookings,edit');

        Route::get('vouchers', [OperationsController::class, 'indexVouchers'])->middleware('permission:vouchers,view');
        Route::post('bookings/{booking}/vouchers', [OperationsController::class, 'generateVoucher'])->middleware('permission:vouchers,create');
        Route::get('vouchers/{voucher}/pdf', [OperationsController::class, 'voucherPdf'])->middleware('permission:vouchers,view');

        Route::get('booking-expenses', [OperationsController::class, 'indexExpenses'])->middleware('permission:bookings,view');
        Route::post('bookings/{booking}/expenses', [OperationsController::class, 'storeExpense'])->middleware('permission:bookings,edit');
        Route::post('booking-expenses', [OperationsController::class, 'storeGeneralExpense'])->middleware('permission:bookings,edit');

        Route::post('bookings/{booking}/complete', [OperationsController::class, 'completeTour'])->middleware('permission:bookings,edit');

        // Step 10: Accounting Core (SCR-145, ACC-001..004)
        Route::get('accounts', [AccountingController::class, 'accounts'])->middleware('permission:invoices,view');
        Route::post('accounts', [AccountingController::class, 'storeAccount'])->middleware('permission:invoices,create');
        Route::get('financial-years', [AccountingController::class, 'financialYears'])->middleware('permission:invoices,view');
        Route::post('financial-years/{financialYear}/close', [AccountingController::class, 'closeFinancialYear'])->middleware('permission:invoices,approve');
        Route::post('accounting-periods/{period}/lock', [AccountingController::class, 'lockPeriod'])->middleware('permission:invoices,approve');
        Route::post('accounting-periods/{period}/unlock', [AccountingController::class, 'unlockPeriod'])->middleware('permission:invoices,approve');

        Route::get('journal-entries', [AccountingController::class, 'journalEntries'])->middleware('permission:invoices,view');
        Route::post('journal-entries', [AccountingController::class, 'storeJournalEntry'])->middleware(['permission:invoices,create', 'idempotent']);
        Route::post('journal-entries/{journalEntry}/post', [AccountingController::class, 'postJournalEntry'])->middleware(['permission:invoices,post', 'idempotent']);
        Route::post('journal-entries/{journalEntry}/reverse', [AccountingController::class, 'reverseJournalEntry'])->middleware(['permission:invoices,post', 'idempotent']);

        Route::get('reports/ledger', [AccountingController::class, 'ledger'])->middleware('permission:reports,view');
        Route::get('reports/day-book', [AccountingController::class, 'dayBook'])->middleware('permission:reports,view');
        Route::get('reports/trial-balance', [AccountingController::class, 'trialBalance'])->middleware('permission:reports,view');
        Route::get('reports/cash-book', [AccountingController::class, 'cashBook'])->middleware('permission:reports,view');
        Route::get('reports/bank-book', [AccountingController::class, 'bankBook'])->middleware('permission:reports,view');

        // Step 11: GST & Invoicing (SCR-146, ACC-010..012)
        Route::get('tax-codes', [GstInvoiceController::class, 'taxCodes'])->middleware('permission:invoices,view');
        Route::post('tax-codes', [GstInvoiceController::class, 'storeTaxCode'])->middleware('permission:company,edit');
        Route::patch('tax-codes/{taxCode}', [GstInvoiceController::class, 'updateTaxCode'])->middleware('permission:company,edit');

        Route::get('invoices', [GstInvoiceController::class, 'invoices'])->middleware('permission:invoices,view');
        Route::post('invoices', [GstInvoiceController::class, 'storeInvoice'])->middleware(['permission:invoices,create', 'idempotent']);
        Route::post('invoices/{invoice}/validate', [GstInvoiceController::class, 'validateInvoice'])->middleware('permission:invoices,view');
        Route::post('invoices/{invoice}/post', [GstInvoiceController::class, 'postInvoice'])->middleware(['permission:invoices,post', 'idempotent']);
        Route::get('invoices/{invoice}/pdf', [GstInvoiceController::class, 'invoicePdf'])->middleware('permission:invoices,view');

        Route::get('purchase-invoices', [GstInvoiceController::class, 'purchaseInvoices'])->middleware('permission:invoices,view');
        Route::post('purchase-invoices', [GstInvoiceController::class, 'storePurchaseInvoice'])->middleware(['permission:invoices,create', 'idempotent']);
        Route::post('purchase-invoices/{purchaseInvoice}/itc-review', [GstInvoiceController::class, 'itcReview'])->middleware('permission:invoices,approve');
        Route::post('purchase-invoices/{purchaseInvoice}/post', [GstInvoiceController::class, 'postPurchaseInvoice'])->middleware(['permission:invoices,post', 'idempotent']);

        Route::get('reports/gst-register', [GstInvoiceController::class, 'gstRegister'])->middleware('permission:reports,view');
        Route::get('reports/gstr1-working', [GstInvoiceController::class, 'gstr1Working'])->middleware('permission:reports,view');
        Route::get('reports/gstr3b-working', [GstInvoiceController::class, 'gstr3bWorking'])->middleware('permission:reports,view');
        Route::get('reports/gst-export', [GstInvoiceController::class, 'gstExport'])->middleware('permission:reports,view');

        // Step 12: Settlement & Reconciliation (ACC-020..024)
        Route::get('receipts', [SettlementController::class, 'receipts'])->middleware('permission:invoices,view');
        Route::post('receipts', [SettlementController::class, 'storeReceipt'])->middleware(['permission:invoices,create', 'idempotent']);
        Route::post('receipts/{receipt}/allocate', [SettlementController::class, 'allocateReceipt'])->middleware('permission:invoices,edit');
        Route::post('receipts/{receipt}/unallocate', [SettlementController::class, 'unallocateReceipt'])->middleware('permission:invoices,edit');

        Route::get('payments', [SettlementController::class, 'payments'])->middleware('permission:invoices,view');
        Route::post('payments', [SettlementController::class, 'storePayment'])->middleware(['permission:invoices,create', 'idempotent']);
        Route::post('payments/{payment}/allocate', [SettlementController::class, 'allocatePayment'])->middleware('permission:invoices,edit');

        Route::get('credit-debit-notes', [SettlementController::class, 'creditDebitNotes'])->middleware('permission:invoices,view');
        Route::post('credit-notes', [SettlementController::class, 'storeCreditNote'])->middleware(['permission:invoices,post', 'idempotent']);
        Route::post('debit-notes', [SettlementController::class, 'storeDebitNote'])->middleware(['permission:invoices,post', 'idempotent']);

        Route::get('refunds', [SettlementController::class, 'refunds'])->middleware('permission:invoices,view');
        Route::post('refunds', [SettlementController::class, 'storeRefund'])->middleware('permission:invoices,create');
        Route::post('refunds/{refund}/approve', [SettlementController::class, 'approveRefund'])->middleware('permission:invoices,approve');
        Route::post('refunds/{refund}/reject', [SettlementController::class, 'rejectRefund'])->middleware('permission:invoices,approve');

        Route::get('bank-accounts', [SettlementController::class, 'bankAccounts'])->middleware('permission:invoices,view');
        Route::post('bank-accounts', [SettlementController::class, 'storeBankAccount'])->middleware('permission:invoices,create');
        Route::get('bank-transactions', [SettlementController::class, 'bankTransactions'])->middleware('permission:invoices,view');
        Route::post('bank-transactions/import', [SettlementController::class, 'importBankTransactions'])->middleware('permission:invoices,create');
        Route::post('bank-matches', [SettlementController::class, 'matchBankTransaction'])->middleware('permission:invoices,edit');

        Route::get('reports/receivables-ageing', [SettlementController::class, 'receivablesAgeing'])->middleware('permission:reports,view');
        Route::get('reports/payables-ageing', [SettlementController::class, 'payablesAgeing'])->middleware('permission:reports,view');

        // Step 13: Reports & Financial Statements (SCR-120..132, ACC-005)
        Route::get('reports/definitions', [ReportsController::class, 'definitions'])->middleware('permission:reports,view');
        Route::get('reports/saved', [ReportsController::class, 'savedReports'])->middleware('permission:reports,view');
        Route::post('reports/saved', [ReportsController::class, 'storeSavedReport'])->middleware('permission:reports,view');
        Route::get('reports/profit-loss', [ReportsController::class, 'profitLoss'])->middleware('permission:reports,view');
        Route::get('reports/balance-sheet', [ReportsController::class, 'balanceSheet'])->middleware('permission:reports,view');
        Route::get('reports/cash-flow', [ReportsController::class, 'cashFlow'])->middleware('permission:reports,view');
        Route::get('reports/{key}', [ReportsController::class, 'show'])->middleware('permission:reports,view');

        // Step 14: Communications (SCR-100..106, SCR-147)
        Route::get('messages', [CommunicationController::class, 'messages'])->middleware('permission:leads,view');
        Route::post('messages', [CommunicationController::class, 'storeMessage'])->middleware('permission:leads,edit');
        Route::post('messages/{message}/retry', [CommunicationController::class, 'retryMessage'])->middleware('permission:leads,edit');

        Route::get('message-templates', [CommunicationController::class, 'templates'])->middleware('permission:leads,view');
        Route::post('message-templates', [CommunicationController::class, 'storeTemplate'])->middleware('permission:company,edit');
        Route::patch('message-templates/{template}', [CommunicationController::class, 'updateTemplate'])->middleware('permission:company,edit');

        Route::get('consents', [CommunicationController::class, 'consents'])->middleware('permission:customers,view');
        Route::post('consents', [CommunicationController::class, 'storeConsent'])->middleware('permission:customers,edit');

        Route::get('integrations/health', [CommunicationController::class, 'integrationHealth'])->middleware('permission:system_health,view');

        // Step 15: HR (SCR-110..115)
        Route::get('employees', [HrController::class, 'employees'])->middleware('permission:users,view');
        Route::post('employees', [HrController::class, 'storeEmployee'])->middleware('permission:users,create');
        Route::get('employees/{employee}', [HrController::class, 'showEmployee'])->middleware('permission:users,view');
        Route::patch('employees/{employee}', [HrController::class, 'updateEmployee'])->middleware('permission:users,edit');
        Route::post('employees/{employee}/assign-role', [HrController::class, 'assignRole'])->middleware('permission:users,edit');
        Route::post('employees/{employee}/deactivate', [HrController::class, 'deactivate'])->middleware('permission:users,edit');

        Route::get('attendance', [HrController::class, 'attendance'])->middleware('permission:users,view');
        Route::post('attendance', [HrController::class, 'markAttendance'])->middleware('permission:users,edit');

        Route::get('leave-types', [HrController::class, 'leaveTypes'])->middleware('permission:users,view');
        Route::get('leave-requests', [HrController::class, 'leaveRequests'])->middleware('permission:users,view');
        Route::post('leave-requests', [HrController::class, 'storeLeaveRequest'])->middleware('permission:users,create');
        Route::post('leave-requests/{leaveRequest}/approve', [HrController::class, 'approveLeave'])->middleware('permission:users,edit');
        Route::post('leave-requests/{leaveRequest}/reject', [HrController::class, 'rejectLeave'])->middleware('permission:users,edit');

        Route::get('sales-targets', [HrController::class, 'salesTargets'])->middleware('permission:users,view');
        Route::post('sales-targets', [HrController::class, 'storeSalesTarget'])->middleware('permission:users,edit');
        Route::get('employees/{employee}/performance', [HrController::class, 'performance'])->middleware('permission:users,view');

        // Step 16: B2B Agent Portal (PORTAL-B2B-001..010) & Staff Support Queue
        Route::prefix('portal/agent')->middleware('permission:b2b_portal,view')->group(function () {
            Route::get('dashboard', [B2bPortalController::class, 'dashboard']);
            Route::get('profile', [B2bPortalController::class, 'profile']);
            Route::get('enquiries', [B2bPortalController::class, 'enquiries']);
            Route::post('enquiries', [B2bPortalController::class, 'storeEnquiry']);
            Route::get('quotations', [B2bPortalController::class, 'quotations']);
            Route::post('quotations/{quotation}/accept', [B2bPortalController::class, 'acceptQuotation']);
            Route::post('quotations/{quotation}/request-revision', [B2bPortalController::class, 'requestQuotationRevision']);
            Route::get('bookings', [B2bPortalController::class, 'bookings']);
            Route::post('bookings', [B2bPortalController::class, 'storeBookingFromQuotation']);
            Route::get('invoices', [B2bPortalController::class, 'invoices']);
            Route::get('payments', [B2bPortalController::class, 'payments']);
            Route::get('ledger', [B2bPortalController::class, 'ledger']);
            Route::get('documents', [B2bPortalController::class, 'documents']);
            Route::get('support-tickets', [B2bPortalController::class, 'supportTickets']);
            Route::post('support-tickets', [B2bPortalController::class, 'storeSupportTicket']);
            Route::post('support-tickets/{ticket}/messages', [B2bPortalController::class, 'replySupportTicket']);
        });

        Route::get('support-tickets', [SupportTicketController::class, 'index'])->middleware('permission:leads,view');
        Route::post('support-tickets/{ticket}/assign', [SupportTicketController::class, 'assign'])->middleware('permission:leads,edit');
        Route::post('support-tickets/{ticket}/reply', [SupportTicketController::class, 'reply'])->middleware('permission:leads,edit');
        Route::post('support-tickets/{ticket}/close', [SupportTicketController::class, 'close'])->middleware('permission:leads,edit');

        // Step 17: B2C Customer Portal (PORTAL-B2C-001..008)
        Route::prefix('portal/customer')->middleware('permission:b2c_portal,view')->group(function () {
            Route::get('dashboard', [B2cPortalController::class, 'dashboard']);
            Route::get('profile', [B2cPortalController::class, 'profile']);
            Route::post('travellers', [B2cPortalController::class, 'storeTraveller']);
            Route::get('enquiries', [B2cPortalController::class, 'enquiries']);
            Route::post('enquiries', [B2cPortalController::class, 'storeEnquiry']);
            Route::get('quotations', [B2cPortalController::class, 'quotations']);
            Route::post('quotations/{quotation}/accept', [B2cPortalController::class, 'acceptQuotation']);
            Route::post('quotations/{quotation}/request-revision', [B2cPortalController::class, 'requestQuotationRevision']);
            Route::get('bookings', [B2cPortalController::class, 'bookings']);
            Route::post('bookings', [B2cPortalController::class, 'storeBookingFromQuotation']);
            Route::post('bookings/{booking}/amendment-request', [B2cPortalController::class, 'requestAmendment']);
            Route::get('payments', [B2cPortalController::class, 'payments']);
            Route::post('payments/session', [B2cPortalController::class, 'createPaymentSession']);
            Route::get('documents', [B2cPortalController::class, 'documents']);
            Route::get('support-tickets', [B2cPortalController::class, 'supportTickets']);
            Route::post('support-tickets', [B2cPortalController::class, 'storeSupportTicket']);
            Route::post('support-tickets/{ticket}/messages', [B2cPortalController::class, 'replySupportTicket']);
            Route::get('feedback', [B2cPortalController::class, 'feedback']);
            Route::post('feedback', [B2cPortalController::class, 'storeFeedback']);
        });

        // Step 18: Mobile / PWA Push Subscriptions
        Route::post('push/subscribe', [PushController::class, 'subscribe']);
        Route::delete('push/subscribe', [PushController::class, 'unsubscribe']);
        Route::get('push/preferences', [PushController::class, 'preferences']);
    });
});
