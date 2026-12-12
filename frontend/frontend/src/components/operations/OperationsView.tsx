import React, { useState } from 'react';
import { Plane, CheckCircle2, Car, ClipboardList, FileText, Receipt, AlertTriangle, Plus, Download, Upload } from 'lucide-react';
import { jsPDF } from 'jspdf';
import StatusBadge from '../common/StatusBadge';
import MoneyText from '../common/MoneyText';
import {
  useAssignTransportMutation,
  useBookingExpensesQuery,
  useCompleteTourMutation,
  useConfirmReservationMutation,
  useCreateBookingExpenseMutation,
  useCreateOperationTaskMutation,
  useCreateReservationMutation,
  useGenerateVoucherMutation,
  useOperationTasksQuery,
  useReservationsQuery,
  useTransportAssignmentsQuery,
  useUpdateOperationTaskMutation,
  useVouchersQuery,
  VoucherRecord,
} from '../../api/useStep9Api';
import { useBookingsQuery } from '../../api/useStep8Api';
import { useTaxCodesQuery } from '../../api/useStep11Api';
import { useUploadFileMutation } from '../../api/useFoundationApi';
import { useAuthStore } from '../../store/authStore';
import { formatDate } from '../../utils/formatters';

type OpsTab = 'tasks' | 'reservations' | 'transport' | 'vouchers' | 'expenses';

export default function OperationsView() {
  const { theme, addToast } = useAuthStore();
  const [tab, setTab] = useState<OpsTab>('tasks');

  const { data: bookingsRes } = useBookingsQuery({ page_size: 100 });
  const { data: tasksRes } = useOperationTasksQuery();
  const { data: resvRes } = useReservationsQuery();
  const { data: transRes } = useTransportAssignmentsQuery();
  const { data: vouchRes } = useVouchersQuery();
  const { data: expRes } = useBookingExpensesQuery();
  const { data: taxCodesRes } = useTaxCodesQuery();
  const taxCodes = taxCodesRes?.data || [];
  const [expTaxCodeId, setExpTaxCodeId] = useState('');

  const createTaskMut = useCreateOperationTaskMutation();
  const updateTaskMut = useUpdateOperationTaskMutation();
  const createResvMut = useCreateReservationMutation();
  const confirmResvMut = useConfirmReservationMutation();
  const assignTransMut = useAssignTransportMutation();
  const genVoucherMut = useGenerateVoucherMutation();
  const addExpMut = useCreateBookingExpenseMutation();
  const completeMut = useCompleteTourMutation();
  const uploadMut = useUploadFileMutation();

  // Form states
  const [bookingId, setBookingId] = useState('');
  const [taskTitle, setTaskTitle] = useState('');
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [confNo, setConfNo] = useState('');
  const [pickup, setPickup] = useState('');
  const [drop, setDrop] = useState('');
  const [startAt, setStartAt] = useState('');
  const [endAt, setEndAt] = useState('');
  const [expType, setExpType] = useState('fuel_toll');
  const [expAmt, setExpAmt] = useState('');
  const [expFileId, setExpFileId] = useState<string | null>(null);
  const [conflictWarn, setConflictWarn] = useState<string | null>(null);

  const bookings = bookingsRes?.data || [];
  const tasks = tasksRes?.data || [];
  const reservations = resvRes?.data || [];
  const transports = transRes?.data || [];
  const vouchers = vouchRes?.data || [];
  const expenses = expRes?.data || [];

  const isDark = theme === 'dark';
  const cardBg = isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200';
  const inputBg = isDark ? 'bg-slate-950 border-slate-800 text-slate-100' : 'bg-slate-50 border-slate-300 text-slate-900';

  const downloadVoucherPdf = (v: VoucherRecord) => {
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text(`Service Voucher: ${v.voucher_no}`, 14, 18);
    doc.setFontSize(10);
    doc.text(`Booking: ${v.booking?.booking_no || v.booking_id}`, 14, 26);
    doc.text(`Type: ${v.voucher_type.toUpperCase()} · Issued: ${formatDate(v.issued_at, true)}`, 14, 33);
    doc.save(`${v.voucher_no}.pdf`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold font-display flex items-center gap-2.5">
            <Plane className="h-6 w-6 text-blue-500" />
            Reservations & Operations
          </h1>
          <p className="text-xs text-slate-400 mt-1">SCR-060..068 · Tasks Kanban, supplier confirmations, transport conflicts, vouchers & expenses.</p>
        </div>
        <div className="flex items-center gap-2">
          <select value={bookingId} onChange={(e) => setBookingId(e.target.value)} className={`px-3 py-2 rounded-xl border text-xs ${inputBg}`}>
            <option value="">Select Booking for Actions...</option>
            {bookings.map((b) => <option key={b.id} value={b.id}>{b.booking_no} ({b.operations_status})</option>)}
          </select>
          {bookingId && (
            <button
              type="button"
              onClick={async () => {
                try {
                  await completeMut.mutateAsync({ bookingId, remarks: 'All services delivered' });
                  addToast('Tour marked complete.', 'success');
                } catch (err: unknown) {
                  addToast(err instanceof Error ? err.message : 'Cannot complete tour yet', 'error');
                }
              }}
              className="px-3.5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold flex items-center gap-1 cursor-pointer"
            >
              <CheckCircle2 className="h-3.5 w-3.5" /> Mark Complete
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'tasks', label: 'Tasks Board', icon: ClipboardList },
            { id: 'reservations', label: 'Reservations', icon: CheckCircle2 },
            { id: 'transport', label: 'Transport & Drivers', icon: Car },
            { id: 'vouchers', label: 'Vouchers', icon: FileText },
            { id: 'expenses', label: 'Booking Expenses', icon: Receipt },
          ] as const
        ).map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 border cursor-pointer ${
                tab === t.id ? 'bg-blue-600 border-blue-500 text-white' : `${cardBg} text-slate-400`
              }`}
            >
              <Icon className="h-3.5 w-3.5" /> {t.label}
            </button>
          );
        })}
      </div>

      {conflictWarn && (
        <div className="p-3 rounded-xl border border-amber-500/30 bg-amber-500/10 text-amber-400 text-xs flex items-center gap-2">
          <AlertTriangle className="h-4 w-4" />
          <span>{conflictWarn}</span>
        </div>
      )}

      <div className={`rounded-2xl border p-5 space-y-4 ${cardBg}`}>
        {tab === 'tasks' && (
          <>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!bookingId) { addToast('Select a booking first.', 'error'); return; }
                await createTaskMut.mutateAsync({ booking_id: bookingId, task: taskTitle });
                setTaskTitle('');
                addToast('Operation task created.', 'success');
              }}
              className="flex gap-2"
            >
              <input required placeholder="New operation task..." value={taskTitle} onChange={(e) => setTaskTitle(e.target.value)} className={`flex-1 px-3 py-1.5 rounded-xl border text-xs ${inputBg}`} />
              <button type="submit" className="px-3.5 py-1.5 rounded-xl bg-blue-600 text-white text-xs font-semibold flex items-center gap-1"><Plus className="h-3.5 w-3.5" /> Create Task</button>
            </form>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              {(['pending', 'in_progress', 'completed'] as const).map((col) => (
                <div key={col} className="p-3 rounded-xl border border-slate-800/80 space-y-2">
                  <div className="flex justify-between pb-2 border-b border-slate-800">
                    <StatusBadge status={col} />
                    <span className="font-mono text-slate-400">{tasks.filter((t) => t.status === col).length}</span>
                  </div>
                  {tasks.filter((t) => t.status === col).map((t) => (
                    <div key={t.id} className="p-2.5 rounded-lg border border-slate-800 space-y-1.5">
                      <div className="font-semibold">{t.task}</div>
                      <div className="text-[11px] text-slate-400 font-mono">{t.booking?.booking_no}</div>
                      {col !== 'completed' && (
                        <button
                          type="button"
                          onClick={() => updateTaskMut.mutate({ id: t.id, status: col === 'pending' ? 'in_progress' : 'completed' })}
                          className="px-2 py-0.5 rounded bg-blue-600/20 text-blue-400 text-[11px] cursor-pointer"
                        >
                          Move to {col === 'pending' ? 'In Progress' : 'Completed'}
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </>
        )}

        {tab === 'reservations' && (
          <>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!bookingId) { addToast('Select a booking first.', 'error'); return; }
                try {
                  await createResvMut.mutateAsync({ bookingId, payload: { check_in: checkIn, check_out: checkOut, rooms: 1 } });
                  addToast('Reservation requested.', 'success');
                } catch (err: unknown) {
                  addToast(err instanceof Error ? err.message : 'Invalid reservation dates', 'error');
                }
              }}
              className="flex flex-wrap gap-2 text-xs"
            >
              <input required type="date" value={checkIn} onChange={(e) => setCheckIn(e.target.value)} className={`px-3 py-1.5 rounded-xl border ${inputBg}`} />
              <input required type="date" value={checkOut} onChange={(e) => setCheckOut(e.target.value)} className={`px-3 py-1.5 rounded-xl border ${inputBg}`} />
              <button type="submit" className="px-3.5 py-1.5 rounded-xl bg-blue-600 text-white font-semibold">Create Reservation</button>
            </form>
            <div className="space-y-2 text-xs">
              {reservations.map((r) => (
                <div key={r.id} className="p-3 rounded-xl border border-slate-800 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-mono font-semibold text-blue-400">{r.booking?.booking_no}</span>
                    <span className="ml-2 font-mono">{formatDate(r.check_in)} → {formatDate(r.check_out)}</span>
                    {r.confirmation_no && <span className="ml-2 text-emerald-400 font-mono">Conf: {r.confirmation_no}</span>}
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusBadge status={r.status} />
                    {r.status !== 'confirmed' && (
                      <div className="flex gap-1">
                        <input placeholder="Conf #" value={confNo} onChange={(e) => setConfNo(e.target.value)} className={`w-24 px-2 py-1 rounded border text-[11px] font-mono ${inputBg}`} />
                        <button
                          type="button"
                          onClick={async () => {
                            if (!confNo) return;
                            await confirmResvMut.mutateAsync({ id: r.id, confirmation_no: confNo });
                            setConfNo('');
                            addToast('Reservation confirmed; booking moved to In Operations.', 'success');
                          }}
                          className="px-2 py-1 rounded bg-emerald-600 text-white text-[11px] cursor-pointer"
                        >
                          Confirm
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {tab === 'transport' && (
          <>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!bookingId) { addToast('Select a booking first.', 'error'); return; }
                setConflictWarn(null);
                const res = await assignTransMut.mutateAsync({
                  bookingId,
                  payload: { vehicle_category: 'suv', pickup, drop, start_at: startAt, end_at: endAt },
                });
                if (res.meta.has_conflict) {
                  setConflictWarn(`Driver/Vehicle schedule conflict detected (${res.meta.conflicts.length} overlap(s)).`);
                } else {
                  addToast('Transport assigned.', 'success');
                }
              }}
              className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs"
            >
              <input required placeholder="Pickup" value={pickup} onChange={(e) => setPickup(e.target.value)} className={`px-2.5 py-1.5 rounded-xl border ${inputBg}`} />
              <input required placeholder="Drop" value={drop} onChange={(e) => setDrop(e.target.value)} className={`px-2.5 py-1.5 rounded-xl border ${inputBg}`} />
              <input required type="datetime-local" value={startAt} onChange={(e) => setStartAt(e.target.value)} className={`px-2.5 py-1.5 rounded-xl border ${inputBg}`} />
              <input required type="datetime-local" value={endAt} onChange={(e) => setEndAt(e.target.value)} className={`px-2.5 py-1.5 rounded-xl border ${inputBg}`} />
              <button type="submit" className="px-3 py-1.5 rounded-xl bg-blue-600 text-white font-semibold">Assign Driver</button>
            </form>
            <div className="space-y-2 text-xs">
              {transports.map((t) => (
                <div key={t.id} className="p-3 rounded-xl border border-slate-800 flex justify-between">
                  <span><span className="font-mono text-blue-400">{t.booking?.booking_no}</span> · {t.pickup} → {t.drop}</span>
                  <span className="font-mono text-slate-400">{formatDate(t.start_at, true)}</span>
                </div>
              ))}
            </div>
          </>
        )}

        {tab === 'vouchers' && (
          <>
            {bookingId && (
              <button
                type="button"
                onClick={async () => {
                  const res = await genVoucherMut.mutateAsync({ bookingId, voucher_type: 'hotel' });
                  addToast(`Voucher ${res.data.voucher_no} generated.`, 'success');
                }}
                className="px-3.5 py-1.5 rounded-xl bg-blue-600 text-white text-xs font-semibold cursor-pointer"
              >
                Generate Voucher
              </button>
            )}
            <div className="space-y-2 text-xs">
              {vouchers.map((v) => (
                <div key={v.id} className="p-3 rounded-xl border border-slate-800 flex items-center justify-between">
                  <div>
                    <span className="font-mono font-semibold text-blue-400">{v.voucher_no}</span>
                    <span className="ml-2 capitalize">{v.voucher_type} · {v.booking?.booking_no}</span>
                  </div>
                  <button type="button" onClick={() => downloadVoucherPdf(v)} className="px-2.5 py-1 rounded border border-slate-800 inline-flex items-center gap-1 cursor-pointer">
                    <Download className="h-3 w-3" /> PDF
                  </button>
                </div>
              ))}
            </div>
          </>
        )}

        {tab === 'expenses' && (
          <>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!bookingId) { addToast('Select a booking first.', 'error'); return; }
                await addExpMut.mutateAsync({
                  bookingId,
                  payload: { expense_type: expType, amount: expAmt, tax_code_id: expTaxCodeId || undefined, attachment_id: expFileId },
                });
                setExpAmt('');
                addToast('Booking expense recorded.', 'success');
              }}
              className="flex flex-wrap gap-2 text-xs"
            >
              <input required placeholder="Expense Type" value={expType} onChange={(e) => setExpType(e.target.value)} className={`px-3 py-1.5 rounded-xl border ${inputBg}`} />
              <input required type="number" step="0.01" min="0.01" placeholder="Amount INR" value={expAmt} onChange={(e) => setExpAmt(e.target.value)} className={`px-3 py-1.5 rounded-xl border font-mono ${inputBg}`} />
              <select value={expTaxCodeId} onChange={(e) => setExpTaxCodeId(e.target.value)} className={`px-3 py-1.5 rounded-xl border ${inputBg}`}>
                <option value="">Tax Code (Optional)</option>
                {taxCodes.map((tc) => (
                  <option key={tc.id} value={tc.id}>{tc.code} ({tc.rate}%)</option>
                ))}
              </select>
              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-800 cursor-pointer">
                <Upload className="h-3.5 w-3.5" /> {expFileId ? 'Attached' : 'Attach Bill'}
                <input
                  type="file"
                  className="hidden"
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (f) {
                      const up = await uploadMut.mutateAsync(f);
                      setExpFileId(up.data.id);
                    }
                  }}
                />
              </label>
              <button type="submit" className="px-3.5 py-1.5 rounded-xl bg-blue-600 text-white font-semibold">Record Expense</button>
            </form>
            <div className="space-y-2 text-xs">
              {expenses.map((ex) => (
                <div key={ex.id} className="p-3 rounded-xl border border-slate-800 flex items-center justify-between">
                  <span>{ex.booking?.booking_no || ex.overhead_account} · {ex.expense_type}</span>
                  <div className="flex items-center gap-3">
                    <MoneyText value={ex.amount} className="font-bold" />
                    <StatusBadge status={ex.itc_review_status} />
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
