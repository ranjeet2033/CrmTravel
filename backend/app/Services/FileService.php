<?php

namespace App\Services;

use App\Models\FileRecord;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\URL;
use Illuminate\Support\Str;
use Symfony\Component\HttpKernel\Exception\HttpException;

class FileService
{
    public const ALLOWED_MIMES = [
        'application/pdf',
        'image/jpeg',
        'image/png',
        'image/webp',
        'text/csv',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    ];

    public const MAX_SIZE_BYTES = 10 * 1024 * 1024; // 10MB

    public function __construct(
        private readonly AuditService $auditService
    ) {}

    public function store(UploadedFile $file, User $user, string $accessClass = 'private'): FileRecord
    {
        $mime = $file->getMimeType() ?? $file->getClientMimeType();
        if (!in_array($mime, self::ALLOWED_MIMES, true)) {
            throw new HttpException(422, 'Unsupported file type.');
        }

        if ($file->getSize() > self::MAX_SIZE_BYTES) {
            throw new HttpException(422, 'File exceeds maximum 10MB size limit.');
        }

        $scanStatus = $this->scanMalwareHook($file);
        if ($scanStatus === 'infected') {
            throw new HttpException(422, 'File failed security scan.');
        }

        $checksum = hash_file('sha256', $file->getRealPath());
        $ext = $file->getClientOriginalExtension() ?: 'bin';
        $storageKey = 'private/' . date('Y/m') . '/' . Str::uuid() . '.' . $ext;

        Storage::disk('local')->put($storageKey, file_get_contents($file->getRealPath()));

        $record = FileRecord::create([
            'company_id' => $user->company_id,
            'storage_key' => $storageKey,
            'file_name' => $file->getClientOriginalName(),
            'mime_type' => $mime,
            'size' => $file->getSize(),
            'checksum' => $checksum,
            'uploaded_by' => $user->id,
            'access_class' => $accessClass,
            'scan_status' => $scanStatus,
        ]);

        $this->auditService->log('file.upload', 'file', $record->id, null, [
            'file_name' => $record->file_name,
            'mime_type' => $record->mime_type,
            'size' => $record->size,
        ], $user);

        return $record;
    }

    public function signedDownloadUrl(FileRecord $file, int $ttlMinutes = 5): string
    {
        return URL::temporarySignedRoute(
            'api.v1.files.download',
            now()->addMinutes($ttlMinutes),
            ['file' => $file->id]
        );
    }

    protected function scanMalwareHook(UploadedFile $file): string
    {
        // Hook point for ClamAV / external AV scanner; rejects EICAR test signature
        $head = file_get_contents($file->getRealPath(), false, null, 0, 1024);
        if ($head !== false && str_contains($head, 'X5O!P%@AP[4\PZX54(P^)7CC)7}$EICAR-STANDARD-ANTIVIRUS-TEST-FILE!$H+H*')) {
            return 'infected';
        }
        return 'clean';
    }
}
