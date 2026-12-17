<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\FileRecord;
use App\Services\FileService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\StreamedResponse;
use Symfony\Component\HttpKernel\Exception\HttpException;

class FileController extends Controller
{
    public function __construct(
        private readonly FileService $fileService
    ) {}

    public function store(Request $request): JsonResponse
    {
        $request->validate([
            'file' => ['required', 'file', 'max:10240'],
            'access_class' => ['sometimes', 'in:private,internal,public'],
        ]);

        $record = $this->fileService->store(
            $request->file('file'),
            $request->user(),
            $request->input('access_class', 'private')
        );

        return response()->json([
            'data' => [
                'id' => $record->id,
                'file_name' => $record->file_name,
                'mime_type' => $record->mime_type,
                'size' => $record->size,
                'checksum' => $record->checksum,
                'access_class' => $record->access_class,
                'scan_status' => $record->scan_status,
                'download_url' => $this->fileService->signedDownloadUrl($record),
            ],
        ], 201);
    }

    public function signedLink(Request $request, FileRecord $file): JsonResponse
    {
        $this->ensureSameTenant($file, $request->user());
        return response()->json([
            'data' => [
                'download_url' => $this->fileService->signedDownloadUrl($file),
                'expires_in_seconds' => 300,
            ],
        ]);
    }

    public function download(Request $request, FileRecord $file): StreamedResponse
    {
        if (!$request->hasValidSignature()) {
            throw new HttpException(403, 'Invalid or expired download link.');
        }

        if (!Storage::disk('local')->exists($file->storage_key)) {
            throw new HttpException(404, 'File not found in storage.');
        }

        return Storage::disk('local')->download($file->storage_key, $file->file_name);
    }
}
