<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\SupportTicket;
use App\Models\SupportTicketMessage;
use App\Services\AuditService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SupportTicketController extends Controller
{
    public function __construct(private readonly AuditService $auditService) {}

    public function index(Request $request): JsonResponse
    {
        return response()->json([
            'data' => $this->scopeCompany(SupportTicket::with(['messages', 'assignee:id,name']), $request->user())
                ->orderByDesc('created_at')
                ->get(),
        ]);
    }

    public function assign(Request $request, SupportTicket $ticket): JsonResponse
    {
        $this->ensureSameTenant($ticket, $request->user());
        $data = $request->validate(['assigned_to' => ['required', 'uuid', 'exists:users,id']]);
        $ticket->update(['assigned_to' => $data['assigned_to'], 'status' => 'in_progress']);
        $this->auditService->log('support_ticket.assign', 'support_ticket', $ticket->id, null, $data);
        return response()->json(['data' => $ticket->fresh(['messages', 'assignee:id,name'])]);
    }

    public function reply(Request $request, SupportTicket $ticket): JsonResponse
    {
        $this->ensureSameTenant($ticket, $request->user());
        $data = $request->validate(['body' => ['required', 'string', 'min:1', 'max:2000']]);
        SupportTicketMessage::create([
            'ticket_id' => $ticket->id,
            'sender_type' => 'staff',
            'sender_id' => $request->user()->id,
            'body' => $data['body'],
        ]);
        if ($ticket->status === 'open') {
            $ticket->update(['status' => 'in_progress']);
        }
        return response()->json(['data' => $ticket->fresh(['messages', 'assignee:id,name'])], 201);
    }

    public function close(Request $request, SupportTicket $ticket): JsonResponse
    {
        $this->ensureSameTenant($ticket, $request->user());
        $ticket->update(['status' => 'closed']);
        $this->auditService->log('support_ticket.close', 'support_ticket', $ticket->id);
        return response()->json(['data' => $ticket->fresh()]);
    }
}
