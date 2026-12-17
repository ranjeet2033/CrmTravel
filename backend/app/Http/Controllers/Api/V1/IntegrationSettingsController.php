<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Company;
use App\Models\SystemSetting;
use App\Services\AuditService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Config;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\Mail;
use Symfony\Component\HttpKernel\Exception\HttpException;
use Throwable;

class IntegrationSettingsController extends Controller
{
    public function __construct(
        private readonly AuditService $auditService
    ) {}

    public function show(): JsonResponse
    {
        $company = Company::active();
        $row = SystemSetting::where('company_id', $company->id)
            ->where('key', 'integration_credentials')
            ->first();

        $val = is_array($row?->value) ? $row->value : [];

        return response()->json([
            'data' => [
                'email' => [
                    'mailer' => $val['email']['mailer'] ?? config('mail.default', 'log'),
                    'host' => $val['email']['host'] ?? (string) config('mail.mailers.smtp.host', ''),
                    'port' => (string) ($val['email']['port'] ?? config('mail.mailers.smtp.port', '587')),
                    'encryption' => $val['email']['encryption'] ?? 'tls',
                    'username' => $val['email']['username'] ?? '',
                    'has_password' => !empty($val['email']['password_encrypted']),
                    'from_address' => $val['email']['from_address'] ?? (string) config('mail.from.address', ''),
                    'from_name' => $val['email']['from_name'] ?? (string) config('mail.from.name', 'JUST Tours CRM'),
                ],
                'whatsapp' => [
                    'provider' => $val['whatsapp']['provider'] ?? 'sandbox',
                    'phone_number_id' => $val['whatsapp']['phone_number_id'] ?? '',
                    'business_account_id' => $val['whatsapp']['business_account_id'] ?? '',
                    'has_api_token' => !empty($val['whatsapp']['api_token_encrypted']),
                ],
                'sms' => [
                    'provider' => $val['sms']['provider'] ?? 'sandbox',
                    'sender_id' => $val['sms']['sender_id'] ?? '',
                    'has_api_key' => !empty($val['sms']['api_key_encrypted']),
                ],
                'webhook' => [
                    'has_secret' => !empty($val['webhook']['secret_encrypted']),
                ],
            ],
        ]);
    }

    public function update(Request $request): JsonResponse
    {
        $data = $request->validate([
            'email.mailer' => ['required', 'in:log,smtp'],
            'email.host' => ['nullable', 'string', 'max:200'],
            'email.port' => ['nullable', 'string', 'max:10'],
            'email.encryption' => ['nullable', 'in:tls,ssl,none'],
            'email.username' => ['nullable', 'string', 'max:200'],
            'email.password' => ['nullable', 'string', 'max:300'],
            'email.from_address' => ['nullable', 'email', 'max:200'],
            'email.from_name' => ['nullable', 'string', 'max:150'],

            'whatsapp.provider' => ['required', 'in:sandbox,meta_cloud,interakt,gupshup'],
            'whatsapp.phone_number_id' => ['nullable', 'string', 'max:120'],
            'whatsapp.business_account_id' => ['nullable', 'string', 'max:120'],
            'whatsapp.api_token' => ['nullable', 'string', 'max:1000'],

            'sms.provider' => ['required', 'in:sandbox,msg91,twilio'],
            'sms.sender_id' => ['nullable', 'string', 'max:30'],
            'sms.api_key' => ['nullable', 'string', 'max:500'],

            'webhook.secret' => ['nullable', 'string', 'max:300'],
        ]);

        $company = Company::active();
        $existing = SystemSetting::where('company_id', $company->id)
            ->where('key', 'integration_credentials')
            ->first();
        $prev = is_array($existing?->value) ? $existing->value : [];

        $next = [
            'email' => [
                'mailer' => $data['email']['mailer'],
                'host' => $data['email']['host'] ?? '',
                'port' => $data['email']['port'] ?? '587',
                'encryption' => $data['email']['encryption'] ?? 'tls',
                'username' => $data['email']['username'] ?? '',
                'password_encrypted' => !empty($data['email']['password'])
                    ? Crypt::encryptString($data['email']['password'])
                    : ($prev['email']['password_encrypted'] ?? null),
                'from_address' => $data['email']['from_address'] ?? '',
                'from_name' => $data['email']['from_name'] ?? 'JUST Tours CRM',
            ],
            'whatsapp' => [
                'provider' => $data['whatsapp']['provider'],
                'phone_number_id' => $data['whatsapp']['phone_number_id'] ?? '',
                'business_account_id' => $data['whatsapp']['business_account_id'] ?? '',
                'api_token_encrypted' => !empty($data['whatsapp']['api_token'])
                    ? Crypt::encryptString($data['whatsapp']['api_token'])
                    : ($prev['whatsapp']['api_token_encrypted'] ?? null),
            ],
            'sms' => [
                'provider' => $data['sms']['provider'],
                'sender_id' => $data['sms']['sender_id'] ?? '',
                'api_key_encrypted' => !empty($data['sms']['api_key'])
                    ? Crypt::encryptString($data['sms']['api_key'])
                    : ($prev['sms']['api_key_encrypted'] ?? null),
            ],
            'webhook' => [
                'secret_encrypted' => !empty($data['webhook']['secret'])
                    ? Crypt::encryptString($data['webhook']['secret'])
                    : ($prev['webhook']['secret_encrypted'] ?? null),
            ],
        ];

        SystemSetting::updateOrCreate(
            ['company_id' => $company->id, 'key' => 'integration_credentials'],
            ['value' => $next, 'updated_by' => $request->user()->id]
        );

        $this->auditService->log('integration_settings.update', 'system_setting', $company->id, null, [
            'email_mailer' => $next['email']['mailer'],
            'whatsapp_provider' => $next['whatsapp']['provider'],
            'sms_provider' => $next['sms']['provider'],
        ]);

        return $this->show();
    }

    public function testEmail(Request $request): JsonResponse
    {
        $data = $request->validate([
            'to_email' => ['required', 'email', 'max:200'],
        ]);

        $company = Company::active();
        $row = SystemSetting::where('company_id', $company->id)
            ->where('key', 'integration_credentials')
            ->first();
        $val = is_array($row?->value) ? $row->value : [];
        $emailCfg = $val['email'] ?? [];

        try {
            if (($emailCfg['mailer'] ?? 'log') === 'smtp' && !empty($emailCfg['host'])) {
                $enc = ($emailCfg['encryption'] ?? 'tls') === 'none' ? null : ($emailCfg['encryption'] ?? 'tls');
                $password = !empty($emailCfg['password_encrypted'])
                    ? Crypt::decryptString($emailCfg['password_encrypted'])
                    : null;

                Config::set('mail.mailers.dynamic_smtp', [
                    'transport' => 'smtp',
                    'host' => $emailCfg['host'],
                    'port' => (int) ($emailCfg['port'] ?? 587),
                    'encryption' => $enc,
                    'username' => $emailCfg['username'] ?? null,
                    'password' => $password,
                    'timeout' => 10,
                ]);

                Mail::mailer('dynamic_smtp')->raw(
                    "Test email from {$company->trade_name} CRM. Your SMTP settings are working.",
                    function ($mail) use ($data, $emailCfg, $company) {
                        if (!empty($emailCfg['from_address'])) {
                            $mail->from($emailCfg['from_address'], $emailCfg['from_name'] ?? $company->trade_name);
                        }
                        $mail->to($data['to_email'])->subject('JUST Tours CRM — SMTP Test Email');
                    }
                );
            } else {
                Mail::raw(
                    "Test email from {$company->trade_name} CRM (currently using local log mailer).",
                    function ($mail) use ($data) {
                        $mail->to($data['to_email'])->subject('JUST Tours CRM — Log Mailer Test');
                    }
                );
            }
        } catch (Throwable $e) {
            throw new HttpException(422, 'SMTP test failed: ' . $e->getMessage());
        }

        return response()->json([
            'data' => [
                'message' => 'Test email dispatched successfully.',
                'mailer' => $emailCfg['mailer'] ?? config('mail.default', 'log'),
            ],
        ]);
    }
}
