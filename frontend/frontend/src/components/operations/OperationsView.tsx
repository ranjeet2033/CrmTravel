import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Calendar,
  Car,
  CheckCircle2,
  ClipboardList,
  Download,
  Eye,
  FileText,
  Hotel,
  Plane,
  Plus,
  Printer,
  Receipt,
  Upload,
  X,
  XCircle,
  Ban,
} from 'lucide-react';
import { generateServiceVoucherPdf, toPdfCompanyMeta } from '../../utils/pdfDocuments';
import { GuestVoucherPreviewModal } from '../common/GuestDocumentPreviewModal';
import StatusBadge from '../common/StatusBadge';
import MoneyText from '../common/MoneyText';
import FormField from '../common/FormField';
import {
  OperationTaskRecord,
  useAssignTransportMutation,
  useBookingExpensesQuery,
  useCancelReservationMutation,
  useCompleteTourMutation,
  useConfirmReservationMutation,
  useCreateBookingExpenseMutation,
  useCreateOperationTaskMutation,
  useCreateReservationMutation,
  useGenerateVoucherMutation,
  useOperationTasksQuery,
  useRejectReservationMutation,
  useReservationsQuery,
  useTransportAssignmentsQuery,
  useUpdateOperationTaskMutation,
  useVouchersQuery,
  VoucherRecord,
} from '../../api/useStep9Api';
import { useDriversQuery, useHotelsQuery, useVehiclesQuery, useVendorsQuery } from '../../api/useStep4Api';
import { useBookingsQuery } from '../../api/useStep8Api';
import { useTaxCodesQuery } from '../../api/useStep11Api';
import { useFleetTripsQuery } from '../../api/useFleetApi';
import { useCompanyQuery, useUploadFileMutation } from '../../api/useFoundationApi';
import { useAuthStore } from '../../store/authStore';
import { formatDate, formatINR } from '../../utils/formatters';

type OpsTab = 'dashboard' | 'tasks' | 'reservations' | 'transport' | 'vouchers' | 'expenses';
type OpsPeriod = 'today' | 'tomorrow' | 'week' | 'month';
type OpsCategory = 'tours' | 'checkin' | 'checkout' | 'transport' | 'gondola' | 'activities';
type DrawerKind = 'task' | 'reservation' | 'transport' | 'voucher' | 'expense' | null;

export default function OperationsView() {
  const { theme, addToast } = useAuthStore();
  const [tab, setTab] = useState<OpsTab>('dashboard');
  const [opsPeriod, setOpsPeriod] = useState<OpsPeriod>('today');
  const [opsCategory, setOpsCategory] = useState<OpsCategory>('tours');
  const [bookingFilter, setBookingFilter] = useState('');
  const [drawerKind, setDrawerKind] = useState<DrawerKind>(null);
  const [selectedTask, setSelectedTask] = useState<OperationTaskRecord | null>(null);
  const [previewVoucher, setPreviewVoucher] = useState<VoucherRecord | null>(null);

  const { data: companyRes } = useCompanyQuery();

  const { data: bookingsRes } = useBookingsQuery({ page_size: 100 });
  const { data: tasksRes } = useOperationTasksQuery();
  const { data: resvRes } = useReservationsQuery();
  const { data: transRes } = useTransportAssignmentsQuery();
  const { data: vouchRes } = useVouchersQuery();
  const { data: expRes } = useBookingExpensesQuery();
  const { data: fleetTripsRes } = useFleetTripsQuery();
  const { data: taxCodesRes } = useTaxCodesQuery();
  const { data: hotelsRes } = useHotelsQuery();
  const { data: vendorsRes } = useVendorsQuery({ page_size: 100 });
  const { data: vehiclesRes } = useVehiclesQuery();
  const { data: driversRes } = useDriversQuery();

  const taxCodes = taxCodesRes?.data || [];
  const hotels = hotelsRes?.data || [];
  const vendors = vendorsRes?.data || [];
  const vehicles = vehiclesRes?.data || [];
  const drivers = driversRes?.data || [];

  const createTaskMut = useCreateOperationTaskMutation();
  const updateTaskMut = useUpdateOperationTaskMutation();
  const createResvMut = useCreateReservationMutation();
  const confirmResvMut = useConfirmReservationMutation();
  const rejectResvMut = useRejectReservationMutation();
  const cancelResvMut = useCancelReservationMutation();
  const assignTransMut = useAssignTransportMutation();
  const genVoucherMut = useGenerateVoucherMutation();
  const addExpMut = useCreateBookingExpenseMutation();
  const completeMut = useCompleteTourMutation();
  const uploadMut = useUploadFileMutation();

  // Shared booking selector inside slide-over drawer
  const [formBookingId, setFormBookingId] = useState('');

  // Task form state
  const [taskTitle, setTaskTitle] = useState('');
  const [taskPriority, setTaskPriority] = useState<'low' | 'medium' | 'high' | 'urgent'>('medium');
  const [taskDueAt, setTaskDueAt] = useState('');
  const [taskNotes, setTaskNotes] = useState('');

  // Reservation form state
  const [resvHotelId, setResvHotelId] = useState('');
  const [resvSupplierId, setResvSupplierId] = useState('');
  const [resvRoomType, setResvRoomType] = useState('Deluxe');
  const [resvRooms, setResvRooms] = useState(1);
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [confNos, setConfNos] = useState<Record<string, string>>({});

  // Transport form state
  const [vehCategory, setVehCategory] = useState('suv');
  const [driverId, setDriverId] = useState('');
  const [vehicleId, setVehicleId] = useState('');
  const [pickup, setPickup] = useState('');
  const [drop, setDrop] = useState('');
  const [startAt, setStartAt] = useState('');
  const [endAt, setEndAt] = useState('');

  // Voucher & Expense form states
  const [voucherType, setVoucherType] = useState<'hotel' | 'transport' | 'activity' | 'package'>('hotel');
  const [expVendorId, setExpVendorId] = useState('');
  const [expTaxCodeId, setExpTaxCodeId] = useState('');
  const [expType, setExpType] = useState('fuel_toll');
  const [expAmt, setExpAmt] = useState('');
  const [expFileId, setExpFileId] = useState<string | null>(null);
  const [conflictWarn, setConflictWarn] = useState<string | null>(null);

  const bookings = useMemo(
    () => (bookingsRes?.data || []).filter((b) => b.operations_status !== 'cancelled'),
    [bookingsRes?.data]
  );

  const allTasks = tasksRes?.data || [];
  const allReservations = resvRes?.data || [];
  const allTransports = transRes?.data || [];
  const allVouchers = vouchRes?.data || [];
  const allExpenses = expRes?.data || [];

  const tasks = useMemo(
    () => (bookingFilter ? allTasks.filter((t) => t.booking_id === bookingFilter) : allTasks),
    [allTasks, bookingFilter]
  );
  const reservations = useMemo(
    () => (bookingFilter ? allReservations.filter((r) => r.booking_id === bookingFilter) : allReservations),
    [allReservations, bookingFilter]
  );
  const transports = useMemo(
    () => (bookingFilter ? allTransports.filter((t) => t.booking_id === bookingFilter) : allTransports),
    [allTransports, bookingFilter]
  );
  const vouchers = useMemo(
    () => (bookingFilter ? allVouchers.filter((v) => v.booking_id === bookingFilter) : allVouchers),
    [allVouchers, bookingFilter]
  );
  const expenses = useMemo(
    () => (bookingFilter ? allExpenses.filter((e) => e.booking_id === bookingFilter) : allExpenses),
    [allExpenses, bookingFilter]
  );

  const openTasksCount = tasks.filter((t) => t.status === 'pending' || t.status === 'in_progress').length;
  const confirmedResvCount = reservations.filter((r) => r.status === 'confirmed').length;
  const totalExpAmt = expenses.reduce((acc, ex) => acc + (parseFloat(String(ex.amount || '0')) || 0), 0);
  const fleetTrips = fleetTripsRes?.data || [];

  const toYmd = (d: Date) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };

  const inOpsPeriod = (rawDate: string | null | undefined, period: OpsPeriod): boolean => {
    if (!rawDate) return false;
    const ymd = rawDate.slice(0, 10);
    const now = new Date();
    const todayStr = toYmd(now);
    if (period === 'today') return ymd === todayStr;
    if (period === 'tomorrow') {
      const tom = new Date(now);
      tom.setDate(tom.getDate() + 1);
      return ymd === toYmd(tom);
    }
    if (period === 'week') {
      const dayOfWeek = now.getDay();
      const diffToMon = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
      const mon = new Date(now);
      mon.setDate(now.getDate() + diffToMon);
      const sun = new Date(mon);
      sun.setDate(mon.getDate() + 6);
      return ymd >= toYmd(mon) && ymd <= toYmd(sun);
    }
    return ymd.slice(0, 7) === todayStr.slice(0, 7);
  };

  type OpsDashItem = { id: string; title: string; subtitle: string; date: string; status: string };

  const opsDashboardItems = useMemo(() => {
    const getItems = (cat: OpsCategory, period: OpsPeriod): OpsDashItem[] => {
      if (cat === 'tours') {
        const bItems: OpsDashItem[] = bookings
          .filter((b) => inOpsPeriod(b.travel_start, period))
          .map((b) => ({
            id: `bk-${b.id}`,
            title: `${b.booking_no} · ${b.agent?.trading_name || b.customer?.name || 'Guest'}`,
            subtitle: `${b.booking_type?.toUpperCase() || 'TOUR'} · ${b.travel_start?.slice(0, 10) || ''} to ${b.travel_end?.slice(0, 10) || ''}`,
            date: b.travel_start?.slice(0, 10) || '',
            status: b.operations_status,
          }));
        const fItems: OpsDashItem[] = fleetTrips
          .filter((t) => inOpsPeriod(t.scheduled_start, period))
          .map((t) => ({
            id: `ft-${t.id}`,
            title: `${t.trip_no} · ${t.customer_name}`,
            subtitle: `${t.pickup_location} → ${t.drop_location} (${t.vehicle?.registration_no || 'Unassigned'})`,
            date: t.scheduled_start?.slice(0, 10) || '',
            status: t.status,
          }));
        return [...bItems, ...fItems];
      }
      if (cat === 'checkin') {
        return reservations
          .filter((r) => inOpsPeriod(r.check_in, period))
          .map((r) => ({
            id: `ci-${r.id}`,
            title: `${r.hotel?.name || 'Hotel'} · ${r.booking?.booking_no || ''}`,
            subtitle: `${r.rooms} ${r.rooms === 1 ? 'Room' : 'Rooms'} (${r.room_type || 'Standard'}) · Conf: ${r.confirmation_no || 'Pending'}`,
            date: r.check_in?.slice(0, 10) || '',
            status: r.status,
          }));
      }
      if (cat === 'checkout') {
        return reservations
          .filter((r) => inOpsPeriod(r.check_out, period))
          .map((r) => ({
            id: `co-${r.id}`,
            title: `${r.hotel?.name || 'Hotel'} · ${r.booking?.booking_no || ''}`,
            subtitle: `${r.rooms} ${r.rooms === 1 ? 'Room' : 'Rooms'} (${r.room_type || 'Standard'})`,
            date: r.check_out?.slice(0, 10) || '',
            status: r.status,
          }));
      }
      if (cat === 'transport') {
        const tItems: OpsDashItem[] = transports
          .filter((t) => inOpsPeriod(t.start_at, period))
          .map((t) => ({
            id: `tr-${t.id}`,
            title: `${t.booking?.booking_no || 'Trip'} · ${t.pickup} → ${t.drop}`,
            subtitle: `${t.vehicle?.registration_no || t.vehicle_category} · ${t.driver?.name || 'Driver TBD'}`,
            date: t.start_at?.slice(0, 10) || '',
            status: 'assigned',
          }));
        const fItems: OpsDashItem[] = fleetTrips
          .filter((t) => inOpsPeriod(t.scheduled_start, period))
          .map((t) => ({
            id: `ftr-${t.id}`,
            title: `${t.trip_no} · ${t.pickup_location} → ${t.drop_location}`,
            subtitle: `${t.vehicle?.registration_no || 'No Vehicle'} · ${t.driver?.name || 'No Driver'}`,
            date: t.scheduled_start?.slice(0, 10) || '',
            status: t.status,
          }));
        return [...tItems, ...fItems];
      }
      if (cat === 'gondola') {
        const gTasks: OpsDashItem[] = tasks
          .filter((t) => inOpsPeriod(t.due_at, period) && `${t.task} ${t.notes || ''}`.toLowerCase().includes('gondola'))
          .map((t) => ({
            id: `gt-${t.id}`,
            title: `${t.task} · ${t.booking?.booking_no || ''}`,
            subtitle: t.notes || 'Gondola Slot / Ticket',
            date: t.due_at?.slice(0, 10) || '',
            status: t.status,
          }));
        const gVouchers: OpsDashItem[] = vouchers
          .filter((v) => {
            const d = v.booking?.travel_start || v.issued_at;
            const text = `${v.voucher_type} ${(v.booking?.services || []).map((s) => s.description).join(' ')}`.toLowerCase();
            return inOpsPeriod(d, period) && text.includes('gondola');
          })
          .map((v) => ({
            id: `gv-${v.id}`,
            title: `${v.voucher_no} · ${v.booking?.booking_no || ''}`,
            subtitle: 'Gondola Service Voucher',
            date: (v.booking?.travel_start || v.issued_at)?.slice(0, 10) || '',
            status: v.status,
          }));
        return [...gTasks, ...gVouchers];
      }
      // activities
      const aVouchers: OpsDashItem[] = vouchers
        .filter((v) => {
          const d = v.booking?.travel_start || v.issued_at;
          const desc = (v.booking?.services || []).map((s) => s.description).join(' ').toLowerCase();
          return inOpsPeriod(d, period) && v.voucher_type === 'activity' && !desc.includes('gondola');
        })
        .map((v) => ({
          id: `av-${v.id}`,
          title: `${v.voucher_no} · ${v.booking?.booking_no || ''}`,
          subtitle: v.booking?.customer?.name || v.booking?.agent?.trading_name || 'Activity Voucher',
          date: (v.booking?.travel_start || v.issued_at)?.slice(0, 10) || '',
          status: v.status,
        }));
      const aTasks: OpsDashItem[] = tasks
        .filter((t) => {
          const txt = `${t.task} ${t.notes || ''}`.toLowerCase();
          return (
            inOpsPeriod(t.due_at, period) &&
            !txt.includes('gondola') &&
            (txt.includes('activit') || txt.includes('sightseeing') || txt.includes('safari') || txt.includes('shikara') || txt.includes('rafting'))
          );
        })
        .map((t) => ({
          id: `at-${t.id}`,
          title: `${t.task} · ${t.booking?.booking_no || ''}`,
          subtitle: t.notes || 'Activity Task',
          date: t.due_at?.slice(0, 10) || '',
          status: t.status,
        }));
      return [...aVouchers, ...aTasks];
    };

    return {
      tours: getItems('tours', opsPeriod),
      checkin: getItems('checkin', opsPeriod),
      checkout: getItems('checkout', opsPeriod),
      transport: getItems('transport', opsPeriod),
      gondola: getItems('gondola', opsPeriod),
      activities: getItems('activities', opsPeriod),
    };
  }, [bookings, fleetTrips, reservations, transports, tasks, vouchers, opsPeriod]);

  const isDark = theme === 'dark';
  const cardBg = isDark ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900';
  const subCardBg = isDark ? 'bg-slate-950/60 border-slate-800' : 'bg-slate-50 border-slate-200';
  const inputBg = isDark ? 'bg-slate-950 border-slate-800 text-slate-100' : 'bg-slate-50 border-slate-300 text-slate-900';
  const borderCls = isDark ? 'border-slate-800' : 'border-slate-200';
  const secBtnCls = isDark
    ? 'border-slate-700 bg-slate-900 text-slate-200 hover:bg-slate-800'
    : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50';

  const openDrawer = (kind: DrawerKind) => {
    setFormBookingId(bookingFilter || bookings[0]?.id || '');
    setDrawerKind(kind);
  };

  const downloadVoucherPdf = (v: VoucherRecord) => {
    generateServiceVoucherPdf(v, toPdfCompanyMeta(companyRes?.data));
  };

  const primaryActionLabel: Record<OpsTab, { label: string; kind: DrawerKind }> = {
    dashboard: { label: 'New Task', kind: 'task' },
    tasks: { label: 'New Task', kind: 'task' },
    reservations: { label: 'New Reservation', kind: 'reservation' },
    transport: { label: 'Assign Transport', kind: 'transport' },
    vouchers: { label: 'Generate Voucher', kind: 'voucher' },
    expenses: { label: 'Record Expense', kind: 'expense' },
  };

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold font-display flex items-center gap-2.5">
            <Plane className="h-6 w-6 text-blue-500" />
            Reservations & Operations
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            SCR-060..068 · Operations tasks, supplier confirmations, driver dispatch, vouchers & trip expenses.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={bookingFilter}
            onChange={(e) => setBookingFilter(e.target.value)}
            className={`px-3 py-2 rounded-xl border text-xs ${inputBg}`}
          >
            <option value="">All Active Bookings</option>
            {bookings.map((b) => (
              <option key={b.id} value={b.id}>
                {b.booking_no} ({b.operations_status})
              </option>
            ))}
          </select>
          {bookingFilter && (
            <button
              type="button"
              disabled={completeMut.isPending}
              onClick={async () => {
                try {
                  await completeMut.mutateAsync({ bookingId: bookingFilter, remarks: 'All services delivered' });
                  addToast('Tour marked complete.', 'success');
                } catch (err: unknown) {
                  addToast(err instanceof Error ? err.message : 'Cannot complete tour yet', 'error');
                }
              }}
              className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <CheckCircle2 className="h-3.5 w-3.5" /> Mark Complete
            </button>
          )}
          <Link
            to="/masters"
            className={`px-3.5 py-2 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 ${secBtnCls}`}
            title="Manage Destinations, Hotels, Vehicles & Drivers"
          >
            <Hotel className="h-3.5 w-3.5" /> Supply Masters
          </Link>
          <button
            type="button"
            onClick={() => openDrawer(primaryActionLabel[tab].kind)}
            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer shadow-sm"
          >
            <Plus className="h-4 w-4" /> {primaryActionLabel[tab].label}
          </button>
        </div>
      </div>

      {/* KPI Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className={`rounded-2xl border p-3.5 ${cardBg}`}>
          <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Open Tasks</div>
          <div className="mt-1 flex items-baseline justify-between">
            <span className="text-xl font-bold font-mono">{openTasksCount}</span>
            <span className="text-[11px] text-slate-500 dark:text-slate-400">{tasks.length} total</span>
          </div>
        </div>
        <div className={`rounded-2xl border p-3.5 ${cardBg}`}>
          <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Reservations</div>
          <div className="mt-1 flex items-baseline justify-between">
            <span className="text-xl font-bold font-mono text-emerald-600 dark:text-emerald-400">{confirmedResvCount}</span>
            <span className="text-[11px] text-slate-500 dark:text-slate-400">{reservations.length} total</span>
          </div>
        </div>
        <div className={`rounded-2xl border p-3.5 ${cardBg}`}>
          <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Transport Assigned</div>
          <div className="mt-1 flex items-baseline justify-between">
            <span className="text-xl font-bold font-mono text-blue-600 dark:text-blue-400">{transports.length}</span>
            <span className="text-[11px] text-slate-500 dark:text-slate-400">Trips</span>
          </div>
        </div>
        <div className={`rounded-2xl border p-3.5 ${cardBg}`}>
          <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Vouchers & Expenses</div>
          <div className="mt-1 flex items-baseline justify-between">
            <span className="text-xl font-bold font-mono">{vouchers.length}</span>
            <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">{formatINR(totalExpAmt)}</span>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className={`p-1.5 rounded-2xl border inline-flex flex-wrap gap-1 ${cardBg}`}>
        {(
          [
            { id: 'dashboard', label: 'Operations Dashboard', icon: Calendar, count: openTasksCount },
            { id: 'tasks', label: 'Tasks Board', icon: ClipboardList, count: tasks.length },
            { id: 'reservations', label: 'Reservations', icon: Hotel, count: reservations.length },
            { id: 'transport', label: 'Transport & Drivers', icon: Car, count: transports.length },
            { id: 'vouchers', label: 'Vouchers', icon: FileText, count: vouchers.length },
            { id: 'expenses', label: 'Booking Expenses', icon: Receipt, count: expenses.length },
          ] as const
        ).map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-2 transition cursor-pointer ${
                active
                  ? 'bg-blue-600 text-white shadow-sm'
                  : isDark
                  ? 'text-slate-300 hover:bg-slate-800'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{t.label}</span>
              <span
                className={`px-1.5 py-0.5 rounded-md text-[10px] font-mono ${
                  active
                    ? 'bg-white/20 text-white'
                    : isDark
                    ? 'bg-slate-800 text-slate-300'
                    : 'bg-slate-200/80 text-slate-700'
                }`}
              >
                {t.count}
              </span>
            </button>
          );
        })}
      </div>

      {conflictWarn && (
        <div className="p-3 rounded-xl border border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-300 text-xs flex items-center justify-between gap-2">
          <span className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>{conflictWarn}</span>
          </span>
          <button type="button" onClick={() => setConflictWarn(null)} className="cursor-pointer opacity-70 hover:opacity-100">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Active Tab Content */}
      <div className={`rounded-2xl border p-5 space-y-4 ${cardBg}`}>
        {tab === 'dashboard' && (
          <div className="space-y-5">
            {/* Period Filter Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <h2 className="text-base font-bold font-display">Operations Schedule &amp; Task Board</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Live operational overview across Tours, Check-In, Checkout, Transport, Gondola &amp; Activities
                </p>
              </div>
              <div className={`inline-flex p-1 rounded-xl border ${subCardBg}`}>
                {(
                  [
                    { id: 'today', label: 'Today' },
                    { id: 'tomorrow', label: 'Tomorrow' },
                    { id: 'week', label: 'This Week' },
                    { id: 'month', label: 'This Month' },
                  ] as const
                ).map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setOpsPeriod(p.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                      opsPeriod === p.id
                        ? 'bg-blue-600 text-white shadow-xs'
                        : isDark
                        ? 'text-slate-300 hover:text-white'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            {/* 6 Operations Category Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {(
                [
                  { id: 'tours', label: 'Tours / Trips', icon: Plane, accent: 'border-l-blue-500 text-blue-600 dark:text-blue-400' },
                  { id: 'checkin', label: 'Check In', icon: Hotel, accent: 'border-l-emerald-500 text-emerald-600 dark:text-emerald-400' },
                  { id: 'checkout', label: 'Checkout', icon: Hotel, accent: 'border-l-amber-500 text-amber-600 dark:text-amber-400' },
                  { id: 'transport', label: 'Transport', icon: Car, accent: 'border-l-indigo-500 text-indigo-600 dark:text-indigo-400' },
                  { id: 'gondola', label: 'Gondola', icon: Calendar, accent: 'border-l-cyan-500 text-cyan-600 dark:text-cyan-400' },
                  { id: 'activities', label: 'Activities', icon: CheckCircle2, accent: 'border-l-rose-500 text-rose-600 dark:text-rose-400' },
                ] as const
              ).map((c) => {
                const Icon = c.icon;
                const count = opsDashboardItems[c.id].length;
                const active = opsCategory === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setOpsCategory(c.id)}
                    className={`text-left p-3.5 rounded-2xl border border-l-4 transition-all cursor-pointer ${c.accent} ${
                      active
                        ? isDark
                          ? 'bg-slate-800/80 border-slate-600 ring-2 ring-blue-500/40'
                          : 'bg-blue-50/70 border-blue-300 ring-2 ring-blue-500/25'
                        : subCardBg
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1 text-xs font-semibold text-slate-600 dark:text-slate-300">
                      <span className="truncate">{c.label}</span>
                      <Icon className="h-4 w-4 shrink-0" />
                    </div>
                    <div className="text-2xl font-bold font-mono mt-1.5 text-slate-900 dark:text-white">{count}</div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 capitalize mt-0.5">
                      {opsPeriod === 'week' ? 'This Week' : opsPeriod === 'month' ? 'This Month' : opsPeriod}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Split View: Selected Category Schedule + Task Board */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div className={`lg:col-span-2 rounded-2xl border p-4 space-y-3 ${subCardBg}`}>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold capitalize">
                    {opsCategory === 'tours'
                      ? 'Tours / Trips'
                      : opsCategory === 'checkin'
                      ? 'Hotel Check-Ins'
                      : opsCategory === 'checkout'
                      ? 'Hotel Checkouts'
                      : opsCategory}{' '}
                    ({opsDashboardItems[opsCategory].length})
                  </h3>
                  <span className="text-xs text-slate-500 dark:text-slate-400 capitalize">
                    Filter: {opsPeriod === 'week' ? 'This Week' : opsPeriod === 'month' ? 'This Month' : opsPeriod}
                  </span>
                </div>
                {opsDashboardItems[opsCategory].length === 0 ? (
                  <div className="py-8 text-center text-xs text-slate-500 dark:text-slate-400">
                    No {opsCategory} scheduled for {opsPeriod === 'week' ? 'this week' : opsPeriod === 'month' ? 'this month' : opsPeriod}.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {opsDashboardItems[opsCategory].map((item) => (
                      <div
                        key={item.id}
                        className={`p-3 rounded-xl border flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 ${cardBg}`}
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-semibold truncate">{item.title}</div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">{item.subtitle}</div>
                        </div>
                        <div className="flex items-center gap-2.5 shrink-0">
                          <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">{item.date ? formatDate(item.date) : '—'}</span>
                          <StatusBadge status={item.status} />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Task Board Snapshot */}
              <div className={`rounded-2xl border p-4 space-y-3 ${subCardBg}`}>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold flex items-center gap-1.5">
                    <ClipboardList className="h-4 w-4 text-blue-500" /> Task Board
                  </h3>
                  <button
                    type="button"
                    onClick={() => setTab('tasks')}
                    className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                  >
                    Full Board ({tasks.length}) →
                  </button>
                </div>
                <div className="grid grid-cols-3 gap-2 text-center text-xs">
                  <div className={`p-2 rounded-xl border ${cardBg}`}>
                    <div className="text-[10px] text-slate-500">Pending</div>
                    <div className="font-bold font-mono text-amber-500">{tasks.filter((t) => t.status === 'pending').length}</div>
                  </div>
                  <div className={`p-2 rounded-xl border ${cardBg}`}>
                    <div className="text-[10px] text-slate-500">Running</div>
                    <div className="font-bold font-mono text-blue-500">{tasks.filter((t) => t.status === 'in_progress').length}</div>
                  </div>
                  <div className={`p-2 rounded-xl border ${cardBg}`}>
                    <div className="text-[10px] text-slate-500">Done</div>
                    <div className="font-bold font-mono text-emerald-500">{tasks.filter((t) => t.status === 'completed').length}</div>
                  </div>
                </div>
                <div className="space-y-2 max-h-72 overflow-y-auto">
                  {tasks.filter((t) => t.status !== 'completed').slice(0, 6).map((t) => (
                    <div key={t.id} className={`p-2.5 rounded-xl border space-y-1.5 ${cardBg}`}>
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-semibold truncate">{t.task}</span>
                        <StatusBadge status={t.priority} />
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                        <span>{t.booking?.booking_no || '—'}</span>
                        <span>{t.due_at ? formatDate(t.due_at) : 'No due date'}</span>
                      </div>
                    </div>
                  ))}
                  {tasks.filter((t) => t.status !== 'completed').length === 0 && (
                    <div className="py-6 text-center text-xs text-slate-500 dark:text-slate-400">All operations tasks completed.</div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {tab === 'tasks' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            {(['pending', 'in_progress', 'completed'] as const).map((col) => {
              const colTasks = tasks.filter((t) => t.status === col);
              return (
                <div key={col} className={`p-3.5 rounded-2xl border space-y-2.5 ${subCardBg}`}>
                  <div className={`flex items-center justify-between pb-2.5 border-b ${borderCls}`}>
                    <StatusBadge status={col} />
                    <span className="font-mono text-slate-500 dark:text-slate-400 font-semibold">{colTasks.length}</span>
                  </div>
                  {colTasks.length === 0 ? (
                    <p className="text-slate-500 dark:text-slate-400 text-[11px] py-4 text-center">No tasks in this column.</p>
                  ) : (
                    colTasks.map((t) => (
                      <div
                        key={t.id}
                        onClick={() => setSelectedTask(t)}
                        className={`p-3 rounded-xl border space-y-2 cursor-pointer transition hover:border-blue-500/60 ${cardBg}`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className="font-semibold leading-snug">{t.task}</span>
                          {t.priority && (
                            <span
                              className={`text-[10px] uppercase font-mono px-1.5 py-0.5 rounded shrink-0 ${
                                t.priority === 'urgent' || t.priority === 'high'
                                  ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                                  : isDark
                                  ? 'bg-slate-800 text-slate-300'
                                  : 'bg-slate-100 text-slate-700'
                              }`}
                            >
                              {t.priority}
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono flex items-center justify-between">
                          <span>{t.booking?.booking_no || '—'}</span>
                          {t.due_at && (
                            <span className="inline-flex items-center gap-1">
                              <Calendar className="h-3 w-3" /> {formatDate(t.due_at)}
                            </span>
                          )}
                        </div>
                        {col !== 'completed' && (
                          <div className="flex flex-wrap gap-1.5 pt-1" onClick={(e) => e.stopPropagation()}>
                            <button
                              type="button"
                              disabled={updateTaskMut.isPending}
                              onClick={async () => {
                                try {
                                  await updateTaskMut.mutateAsync({
                                    id: t.id,
                                    status: col === 'pending' ? 'in_progress' : 'completed',
                                  });
                                  addToast('Task status updated.', 'success');
                                } catch (err: unknown) {
                                  addToast(err instanceof Error ? err.message : 'Update failed', 'error');
                                }
                              }}
                              className="px-2.5 py-1 rounded-lg bg-blue-600/15 text-blue-700 dark:text-blue-400 font-semibold text-[11px] cursor-pointer hover:bg-blue-600/25 disabled:opacity-50"
                            >
                              Move to {col === 'pending' ? 'In Progress' : 'Completed'}
                            </button>
                            <button
                              type="button"
                              disabled={updateTaskMut.isPending}
                              onClick={async () => {
                                try {
                                  await updateTaskMut.mutateAsync({ id: t.id, status: 'cancelled' });
                                  addToast('Task cancelled.', 'info');
                                } catch (err: unknown) {
                                  addToast(err instanceof Error ? err.message : 'Cancel failed', 'error');
                                }
                              }}
                              className="px-2.5 py-1 rounded-lg bg-rose-600/15 text-rose-700 dark:text-rose-400 font-semibold text-[11px] cursor-pointer hover:bg-rose-600/25 disabled:opacity-50"
                            >
                              Cancel
                            </button>
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              );
            })}
          </div>
        )}

        {tab === 'reservations' && (
          <div className="space-y-2.5 text-xs">
            {reservations.length === 0 ? (
              <p className="text-slate-500 dark:text-slate-400 py-6 text-center">No supplier reservations yet. Click "+ New Reservation" to add one.</p>
            ) : (
              reservations.map((r) => (
                <div key={r.id} className={`p-3.5 rounded-xl border flex flex-wrap items-center justify-between gap-3 ${subCardBg}`}>
                  <div className="space-y-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono font-semibold text-blue-600 dark:text-blue-400">{r.booking?.booking_no}</span>
                      <span className="font-mono">{formatDate(r.check_in)} → {formatDate(r.check_out)}</span>
                      {r.hotel?.name && <span className="font-semibold">· {r.hotel.name}</span>}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 flex flex-wrap gap-2">
                      {r.supplier?.name && <span>Supplier: {r.supplier.name}</span>}
                      {r.room_type && <span>{r.rooms}× {r.room_type}</span>}
                      {r.confirmation_no && (
                        <span className="text-emerald-700 dark:text-emerald-400 font-mono font-semibold">Conf: {r.confirmation_no}</span>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={r.status} />
                    {r.status !== 'confirmed' && r.status !== 'cancelled' && r.status !== 'rejected' && (
                      <div className="flex gap-1">
                        <input
                          placeholder="Conf #"
                          value={confNos[r.id] || ''}
                          onChange={(e) => setConfNos((p) => ({ ...p, [r.id]: e.target.value }))}
                          className={`w-24 px-2 py-1 rounded-lg border text-[11px] font-mono ${inputBg}`}
                        />
                        <button
                          type="button"
                          disabled={confirmResvMut.isPending}
                          onClick={async () => {
                            const code = confNos[r.id]?.trim();
                            if (!code) { addToast('Enter confirmation number first.', 'error'); return; }
                            try {
                              await confirmResvMut.mutateAsync({ id: r.id, confirmation_no: code });
                              setConfNos((p) => ({ ...p, [r.id]: '' }));
                              addToast('Reservation confirmed; booking moved to In Operations.', 'success');
                            } catch (err: unknown) {
                              addToast(err instanceof Error ? err.message : 'Confirm failed', 'error');
                            }
                          }}
                          className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-[11px] font-semibold cursor-pointer"
                        >
                          Confirm
                        </button>
                        <button
                          type="button"
                          disabled={rejectResvMut.isPending}
                          onClick={async () => {
                            try {
                              await rejectResvMut.mutateAsync(r.id);
                              addToast('Reservation rejected.', 'info');
                            } catch (err: unknown) {
                              addToast(err instanceof Error ? err.message : 'Reject failed', 'error');
                            }
                          }}
                          className="px-2.5 py-1 rounded-lg bg-amber-500/15 text-amber-800 dark:text-amber-300 text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                        >
                          <XCircle className="h-3 w-3" /> Reject
                        </button>
                      </div>
                    )}
                    {r.status !== 'cancelled' && (
                      <button
                        type="button"
                        disabled={cancelResvMut.isPending}
                        onClick={async () => {
                          try {
                            await cancelResvMut.mutateAsync(r.id);
                            addToast('Reservation cancelled.', 'info');
                          } catch (err: unknown) {
                            addToast(err instanceof Error ? err.message : 'Cancel failed', 'error');
                          }
                        }}
                        className="px-2.5 py-1 rounded-lg bg-rose-600/15 text-rose-700 dark:text-rose-400 text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                      >
                        <Ban className="h-3 w-3" /> Cancel
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'transport' && (
          <div className="space-y-2.5 text-xs">
            {transports.length === 0 ? (
              <p className="text-slate-500 dark:text-slate-400 py-6 text-center">No transport assignments yet. Click "+ Assign Transport" to schedule a trip.</p>
            ) : (
              transports.map((t) => (
                <div key={t.id} className={`p-3.5 rounded-xl border flex flex-wrap justify-between items-center gap-2 ${subCardBg}`}>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono font-semibold text-blue-600 dark:text-blue-400">{t.booking?.booking_no}</span>
                    <span className="font-medium">{t.pickup} → {t.drop}</span>
                    <span className={`uppercase text-[10px] font-mono px-2 py-0.5 rounded ${isDark ? 'bg-slate-800 text-slate-300' : 'bg-slate-200 text-slate-700'}`}>
                      {t.vehicle_category}
                    </span>
                    {t.driver?.name && <span className="text-slate-500 dark:text-slate-400">Driver: {t.driver.name}</span>}
                    {t.vehicle?.registration_no && <span className="text-slate-500 dark:text-slate-400">({t.vehicle.registration_no})</span>}
                  </div>
                  <span className="font-mono text-slate-500 dark:text-slate-400">{formatDate(t.start_at, true)}</span>
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'vouchers' && (
          <div className="space-y-3 text-xs">
            {vouchers.length === 0 ? (
              <p className="text-slate-500 dark:text-slate-400 py-6 text-center">No vouchers generated yet. Click &quot;+ Generate Voucher&quot; to issue one.</p>
            ) : (
              vouchers.map((v) => {
                const guestLabel = v.booking?.customer?.name || v.booking?.agent?.trading_name || 'Confirmed Guest';
                const ciDate = v.reservation?.check_in || v.booking?.travel_start || null;
                const coDate = v.reservation?.check_out || v.booking?.travel_end || null;
                const nights =
                  ciDate && coDate
                    ? Math.max(0, Math.round((new Date(coDate).getTime() - new Date(ciDate).getTime()) / 86400000))
                    : null;
                const pax = v.booking?.pax;
                const persons = pax
                  ? Number(pax.adults || 0) + Number(pax.children || 0) + Number(pax.infants || 0)
                  : (v.booking?.travellers || []).length;
                return (
                <div key={v.id} className={`p-4 rounded-xl border flex flex-wrap items-center justify-between gap-3 ${subCardBg}`}>
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono font-bold text-sm text-blue-600 dark:text-blue-400">{v.voucher_no}</span>
                      <span className={`capitalize px-2 py-0.5 rounded-md text-[10px] font-bold ${isDark ? 'bg-blue-500/15 text-blue-300 border border-blue-500/30' : 'bg-blue-50 text-blue-800 border border-blue-200'}`}>
                        {v.voucher_type} Voucher
                      </span>
                      <StatusBadge status={v.status} />
                    </div>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-0.5 text-[11px] text-slate-600 dark:text-slate-300">
                      <span className="font-semibold">{guestLabel}</span>
                      <span className="font-mono text-slate-500 dark:text-slate-400">Booking: {v.booking?.booking_no || v.booking_id}</span>
                      {v.reservation?.hotel?.name && (
                        <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                          {v.reservation.hotel.name}{v.reservation.confirmation_no ? ` · Conf# ${v.reservation.confirmation_no}` : ''}
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                      <span>Check-In: <strong className="text-slate-700 dark:text-slate-200">{ciDate ? formatDate(ciDate) : '—'}</strong></span>
                      <span>Check-Out: <strong className="text-slate-700 dark:text-slate-200">{coDate ? formatDate(coDate) : '—'}</strong></span>
                      <span>Nights: <strong className="text-slate-700 dark:text-slate-200">{nights !== null ? nights : '—'}</strong></span>
                      <span>Rooms: <strong className="text-slate-700 dark:text-slate-200">{v.reservation?.rooms ?? 1}</strong></span>
                      <span>Persons: <strong className="text-slate-700 dark:text-slate-200">{persons > 0 ? persons : '—'}</strong></span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setPreviewVoucher(v)}
                      className={`px-3 py-1.5 rounded-lg border inline-flex items-center gap-1.5 font-semibold cursor-pointer ${secBtnCls}`}
                    >
                      <Eye className="h-3.5 w-3.5 text-blue-500" /> Preview / Print
                    </button>
                    <button
                      type="button"
                      onClick={() => downloadVoucherPdf(v)}
                      className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Download className="h-3.5 w-3.5" /> PDF
                    </button>
                  </div>
                </div>
                );
              })
            )}
          </div>
        )}

        {tab === 'expenses' && (
          <div className="space-y-2.5 text-xs">
            {expenses.length === 0 ? (
              <p className="text-slate-500 dark:text-slate-400 py-6 text-center">No booking expenses recorded yet. Click "+ Record Expense" to add one.</p>
            ) : (
              expenses.map((ex) => (
                <div key={ex.id} className={`p-3.5 rounded-xl border flex items-center justify-between gap-2 ${subCardBg}`}>
                  <div>
                    <span className="font-mono font-semibold text-blue-600 dark:text-blue-400">{ex.booking?.booking_no || ex.overhead_account}</span>
                    <span className="ml-2 font-medium">{ex.expense_type}</span>
                    {ex.vendor?.name && <span className="ml-2 text-slate-500 dark:text-slate-400">({ex.vendor.name})</span>}
                  </div>
                  <div className="flex items-center gap-3">
                    <MoneyText value={ex.amount} className="font-bold" />
                    <StatusBadge status={ex.itc_review_status} />
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* Right Slide-Over Drawer for Creating Tasks / Reservations / Transport / Vouchers / Expenses */}
      {drawerKind && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex justify-end" onClick={() => setDrawerKind(null)}>
          <div
            className={`w-full max-w-md h-full border-l p-6 flex flex-col overflow-y-auto space-y-5 shadow-2xl ${cardBg}`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className={`flex items-center justify-between pb-4 border-b ${borderCls}`}>
              <div>
                <h2 className="text-base font-bold font-display">
                  {drawerKind === 'task' && 'Create Operation Task'}
                  {drawerKind === 'reservation' && 'Create Supplier Reservation'}
                  {drawerKind === 'transport' && 'Assign Transport & Driver'}
                  {drawerKind === 'voucher' && 'Generate Service Voucher'}
                  {drawerKind === 'expense' && 'Record Booking Expense'}
                </h2>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Select the booking and fill in the details below.</p>
              </div>
              <button type="button" onClick={() => setDrawerKind(null)} className="p-1.5 rounded-lg hover:bg-slate-500/10 cursor-pointer">
                <X className="h-4 w-4" />
              </button>
            </div>

            {drawerKind === 'task' && (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!formBookingId) { addToast('Please select a booking.', 'error'); return; }
                  try {
                    await createTaskMut.mutateAsync({
                      booking_id: formBookingId,
                      task: taskTitle,
                      priority: taskPriority,
                      due_at: taskDueAt || undefined,
                      notes: taskNotes || undefined,
                    });
                    setTaskTitle('');
                    setTaskDueAt('');
                    setTaskNotes('');
                    setDrawerKind(null);
                    addToast('Operation task created.', 'success');
                  } catch (err: unknown) {
                    addToast(err instanceof Error ? err.message : 'Failed to create task', 'error');
                  }
                }}
                className="space-y-4 text-xs"
              >
                <FormField label="Booking" required>
                  <select required value={formBookingId} onChange={(e) => setFormBookingId(e.target.value)} className={`w-full px-3 py-2 rounded-xl border ${inputBg}`}>
                    <option value="">Select Booking</option>
                    {bookings.map((b) => <option key={b.id} value={b.id}>{b.booking_no} ({b.operations_status})</option>)}
                  </select>
                </FormField>
                <FormField label="Task Title" required>
                  <input required placeholder="e.g. Confirm Houseboat Check-in & Shikara" value={taskTitle} onChange={(e) => setTaskTitle(e.target.value)} className={`w-full px-3 py-2 rounded-xl border ${inputBg}`} />
                </FormField>
                <div className="grid grid-cols-2 gap-3">
                  <FormField label="Priority">
                    <select value={taskPriority} onChange={(e) => setTaskPriority(e.target.value as 'low' | 'medium' | 'high' | 'urgent')} className={`w-full px-3 py-2 rounded-xl border ${inputBg}`}>
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                      <option value="urgent">Urgent</option>
                    </select>
                  </FormField>
                  <FormField label="Due Date">
                    <input type="datetime-local" value={taskDueAt} onChange={(e) => setTaskDueAt(e.target.value)} className={`w-full px-3 py-2 rounded-xl border ${inputBg}`} />
                  </FormField>
                </div>
                <FormField label="Notes (Optional)">
                  <textarea rows={3} placeholder="Instructions for operations team..." value={taskNotes} onChange={(e) => setTaskNotes(e.target.value)} className={`w-full px-3 py-2 rounded-xl border ${inputBg}`} />
                </FormField>
                <div className={`flex justify-end gap-2 pt-4 border-t ${borderCls}`}>
                  <button type="button" onClick={() => setDrawerKind(null)} className={`px-3.5 py-2 rounded-xl border cursor-pointer ${secBtnCls}`}>Cancel</button>
                  <button type="submit" disabled={createTaskMut.isPending} className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-semibold cursor-pointer">Create Task</button>
                </div>
              </form>
            )}

            {drawerKind === 'reservation' && (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!formBookingId) { addToast('Please select a booking.', 'error'); return; }
                  try {
                    await createResvMut.mutateAsync({
                      bookingId: formBookingId,
                      payload: {
                        hotel_id: resvHotelId || undefined,
                        supplier_id: resvSupplierId || undefined,
                        room_type: resvRoomType || undefined,
                        rooms: resvRooms,
                        check_in: checkIn,
                        check_out: checkOut,
                      },
                    });
                    setCheckIn('');
                    setCheckOut('');
                    setDrawerKind(null);
                    addToast('Reservation requested.', 'success');
                  } catch (err: unknown) {
                    addToast(err instanceof Error ? err.message : 'Invalid reservation dates', 'error');
                  }
                }}
                className="space-y-4 text-xs"
              >
                <FormField label="Booking" required>
                  <select required value={formBookingId} onChange={(e) => setFormBookingId(e.target.value)} className={`w-full px-3 py-2 rounded-xl border ${inputBg}`}>
                    <option value="">Select Booking</option>
                    {bookings.map((b) => <option key={b.id} value={b.id}>{b.booking_no} ({b.operations_status})</option>)}
                  </select>
                </FormField>
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold">Hotel (Optional)</span>
                    <Link to="/masters" className="text-[11px] font-semibold text-blue-600 dark:text-blue-400 hover:underline">
                      + Add Hotel
                    </Link>
                  </div>
                  <select value={resvHotelId} onChange={(e) => setResvHotelId(e.target.value)} className={`w-full px-3 py-2 rounded-xl border ${inputBg}`}>
                    <option value="">Select Hotel</option>
                    {hotels.map((h) => <option key={h.id} value={h.id}>{h.name}</option>)}
                  </select>
                </div>
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold">Supplier / Vendor (Optional)</span>
                    <Link to="/vendors" className="text-[11px] font-semibold text-blue-600 dark:text-blue-400 hover:underline">
                      + Add Supplier
                    </Link>
                  </div>
                  <select value={resvSupplierId} onChange={(e) => setResvSupplierId(e.target.value)} className={`w-full px-3 py-2 rounded-xl border ${inputBg}`}>
                    <option value="">Select Supplier</option>
                    {vendors.map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <FormField label="Room Type">
                    <input value={resvRoomType} onChange={(e) => setResvRoomType(e.target.value)} className={`w-full px-3 py-2 rounded-xl border ${inputBg}`} />
                  </FormField>
                  <FormField label="Rooms">
                    <input type="number" min={1} value={resvRooms} onChange={(e) => setResvRooms(Number(e.target.value) || 1)} className={`w-full px-3 py-2 rounded-xl border font-mono ${inputBg}`} />
                  </FormField>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <FormField label="Check-in Date" required>
                    <input required type="date" value={checkIn} onChange={(e) => setCheckIn(e.target.value)} className={`w-full px-3 py-2 rounded-xl border ${inputBg}`} />
                  </FormField>
                  <FormField label="Check-out Date" required>
                    <input required type="date" value={checkOut} onChange={(e) => setCheckOut(e.target.value)} className={`w-full px-3 py-2 rounded-xl border ${inputBg}`} />
                  </FormField>
                </div>
                <div className={`flex justify-end gap-2 pt-4 border-t ${borderCls}`}>
                  <button type="button" onClick={() => setDrawerKind(null)} className={`px-3.5 py-2 rounded-xl border cursor-pointer ${secBtnCls}`}>Cancel</button>
                  <button type="submit" disabled={createResvMut.isPending} className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-semibold cursor-pointer">Create Reservation</button>
                </div>
              </form>
            )}

            {drawerKind === 'transport' && (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!formBookingId) { addToast('Please select a booking.', 'error'); return; }
                  setConflictWarn(null);
                  try {
                    const res = await assignTransMut.mutateAsync({
                      bookingId: formBookingId,
                      payload: {
                        vehicle_category: vehCategory,
                        driver_id: driverId || undefined,
                        vehicle_id: vehicleId || undefined,
                        pickup,
                        drop,
                        start_at: startAt,
                        end_at: endAt,
                      },
                    });
                    setPickup('');
                    setDrop('');
                    setDrawerKind(null);
                    if (res.meta.has_conflict) {
                      setConflictWarn(`Driver/Vehicle schedule conflict detected (${res.meta.conflicts.length} overlap(s)).`);
                    } else {
                      addToast('Transport assigned.', 'success');
                    }
                  } catch (err: unknown) {
                    addToast(err instanceof Error ? err.message : 'Failed to assign transport', 'error');
                  }
                }}
                className="space-y-4 text-xs"
              >
                <FormField label="Booking" required>
                  <select required value={formBookingId} onChange={(e) => setFormBookingId(e.target.value)} className={`w-full px-3 py-2 rounded-xl border ${inputBg}`}>
                    <option value="">Select Booking</option>
                    {bookings.map((b) => <option key={b.id} value={b.id}>{b.booking_no} ({b.operations_status})</option>)}
                  </select>
                </FormField>
                <div className="grid grid-cols-2 gap-3">
                  <FormField label="Vehicle Category">
                    <select value={vehCategory} onChange={(e) => setVehCategory(e.target.value)} className={`w-full px-3 py-2 rounded-xl border ${inputBg}`}>
                      <option value="sedan">Sedan</option>
                      <option value="suv">SUV</option>
                      <option value="tempo_traveller">Tempo Traveller</option>
                      <option value="coach">Coach / Bus</option>
                    </select>
                  </FormField>
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold">Driver (Optional)</span>
                      <Link to="/masters" className="text-[11px] font-semibold text-blue-600 dark:text-blue-400 hover:underline">
                        + Add Driver
                      </Link>
                    </div>
                    <select value={driverId} onChange={(e) => setDriverId(e.target.value)} className={`w-full px-3 py-2 rounded-xl border ${inputBg}`}>
                      <option value="">Select Driver</option>
                      {drivers.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                    </select>
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold">Vehicle (Optional)</span>
                    <Link to="/masters" className="text-[11px] font-semibold text-blue-600 dark:text-blue-400 hover:underline">
                      + Add Vehicle
                    </Link>
                  </div>
                  <select value={vehicleId} onChange={(e) => setVehicleId(e.target.value)} className={`w-full px-3 py-2 rounded-xl border ${inputBg}`}>
                    <option value="">Select Vehicle</option>
                    {vehicles.map((v) => <option key={v.id} value={v.id}>{v.registration_no} ({v.category})</option>)}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <FormField label="Pickup Location" required>
                    <input required placeholder="e.g. Srinagar Airport" value={pickup} onChange={(e) => setPickup(e.target.value)} className={`w-full px-3 py-2 rounded-xl border ${inputBg}`} />
                  </FormField>
                  <FormField label="Drop Location" required>
                    <input required placeholder="e.g. Pahalgam Hotel" value={drop} onChange={(e) => setDrop(e.target.value)} className={`w-full px-3 py-2 rounded-xl border ${inputBg}`} />
                  </FormField>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <FormField label="Start Date/Time" required>
                    <input required type="datetime-local" value={startAt} onChange={(e) => setStartAt(e.target.value)} className={`w-full px-3 py-2 rounded-xl border ${inputBg}`} />
                  </FormField>
                  <FormField label="End Date/Time" required>
                    <input required type="datetime-local" value={endAt} onChange={(e) => setEndAt(e.target.value)} className={`w-full px-3 py-2 rounded-xl border ${inputBg}`} />
                  </FormField>
                </div>
                <div className={`flex justify-end gap-2 pt-4 border-t ${borderCls}`}>
                  <button type="button" onClick={() => setDrawerKind(null)} className={`px-3.5 py-2 rounded-xl border cursor-pointer ${secBtnCls}`}>Cancel</button>
                  <button type="submit" disabled={assignTransMut.isPending} className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-semibold cursor-pointer">Assign Driver</button>
                </div>
              </form>
            )}

            {drawerKind === 'voucher' && (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!formBookingId) { addToast('Please select a booking.', 'error'); return; }
                  try {
                    const res = await genVoucherMut.mutateAsync({ bookingId: formBookingId, voucher_type: voucherType });
                    setDrawerKind(null);
                    addToast(`Voucher ${res.data.voucher_no} generated.`, 'success');
                  } catch (err: unknown) {
                    addToast(err instanceof Error ? err.message : 'Voucher generation failed', 'error');
                  }
                }}
                className="space-y-4 text-xs"
              >
                <FormField label="Booking" required>
                  <select required value={formBookingId} onChange={(e) => setFormBookingId(e.target.value)} className={`w-full px-3 py-2 rounded-xl border ${inputBg}`}>
                    <option value="">Select Booking</option>
                    {bookings.map((b) => <option key={b.id} value={b.id}>{b.booking_no} ({b.operations_status})</option>)}
                  </select>
                </FormField>
                <FormField label="Voucher Type" required>
                  <select value={voucherType} onChange={(e) => setVoucherType(e.target.value as 'hotel' | 'transport' | 'activity' | 'package')} className={`w-full px-3 py-2 rounded-xl border ${inputBg}`}>
                    <option value="hotel">Hotel Voucher</option>
                    <option value="transport">Transport Voucher</option>
                    <option value="activity">Activity Voucher</option>
                    <option value="package">Full Package Voucher</option>
                  </select>
                </FormField>
                <div className={`flex justify-end gap-2 pt-4 border-t ${borderCls}`}>
                  <button type="button" onClick={() => setDrawerKind(null)} className={`px-3.5 py-2 rounded-xl border cursor-pointer ${secBtnCls}`}>Cancel</button>
                  <button type="submit" disabled={genVoucherMut.isPending} className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-semibold cursor-pointer">Generate Voucher</button>
                </div>
              </form>
            )}

            {drawerKind === 'expense' && (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!formBookingId) { addToast('Please select a booking.', 'error'); return; }
                  try {
                    await addExpMut.mutateAsync({
                      bookingId: formBookingId,
                      payload: {
                        expense_type: expType,
                        amount: expAmt,
                        vendor_id: expVendorId || undefined,
                        tax_code_id: expTaxCodeId || undefined,
                        attachment_id: expFileId || undefined,
                      },
                    });
                    setExpAmt('');
                    setExpFileId(null);
                    setDrawerKind(null);
                    addToast('Booking expense recorded.', 'success');
                  } catch (err: unknown) {
                    addToast(err instanceof Error ? err.message : 'Failed to record expense', 'error');
                  }
                }}
                className="space-y-4 text-xs"
              >
                <FormField label="Booking" required>
                  <select required value={formBookingId} onChange={(e) => setFormBookingId(e.target.value)} className={`w-full px-3 py-2 rounded-xl border ${inputBg}`}>
                    <option value="">Select Booking</option>
                    {bookings.map((b) => <option key={b.id} value={b.id}>{b.booking_no} ({b.operations_status})</option>)}
                  </select>
                </FormField>
                <div className="grid grid-cols-2 gap-3">
                  <FormField label="Expense Type" required>
                    <input required placeholder="e.g. fuel_toll" value={expType} onChange={(e) => setExpType(e.target.value)} className={`w-full px-3 py-2 rounded-xl border ${inputBg}`} />
                  </FormField>
                  <FormField label="Amount (INR)" required>
                    <input required type="number" step="0.01" min="0.01" placeholder="0.00" value={expAmt} onChange={(e) => setExpAmt(e.target.value)} className={`w-full px-3 py-2 rounded-xl border font-mono ${inputBg}`} />
                  </FormField>
                </div>
                <FormField label="Vendor (Optional)">
                  <select value={expVendorId} onChange={(e) => setExpVendorId(e.target.value)} className={`w-full px-3 py-2 rounded-xl border ${inputBg}`}>
                    <option value="">Select Vendor</option>
                    {vendors.map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}
                  </select>
                </FormField>
                <FormField label="Tax Code (Optional)">
                  <select value={expTaxCodeId} onChange={(e) => setExpTaxCodeId(e.target.value)} className={`w-full px-3 py-2 rounded-xl border ${inputBg}`}>
                    <option value="">No Tax Code</option>
                    {taxCodes.map((tc) => <option key={tc.id} value={tc.id}>{tc.code} ({tc.rate}%)</option>)}
                  </select>
                </FormField>
                <FormField label="Bill Attachment (Optional)">
                  <label className={`w-full inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border border-dashed cursor-pointer ${borderCls}`}>
                    <Upload className="h-4 w-4" />
                    <span>{uploadMut.isPending ? 'Uploading...' : expFileId ? 'Bill Attached ✓' : 'Upload Receipt / Bill'}</span>
                    <input
                      type="file"
                      className="hidden"
                      onChange={async (e) => {
                        const f = e.target.files?.[0];
                        if (f) {
                          try {
                            const up = await uploadMut.mutateAsync(f);
                            setExpFileId(up.data.id);
                            addToast(`Attached ${up.data.file_name}`, 'success');
                          } catch (err: unknown) {
                            addToast(err instanceof Error ? err.message : 'File upload failed', 'error');
                          }
                        }
                      }}
                    />
                  </label>
                </FormField>
                <div className={`flex justify-end gap-2 pt-4 border-t ${borderCls}`}>
                  <button type="button" onClick={() => setDrawerKind(null)} className={`px-3.5 py-2 rounded-xl border cursor-pointer ${secBtnCls}`}>Cancel</button>
                  <button type="submit" disabled={addExpMut.isPending || uploadMut.isPending} className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-semibold cursor-pointer">Record Expense</button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Task Detail Slide-Over Drawer */}
      {selectedTask && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex justify-end" onClick={() => setSelectedTask(null)}>
          <div
            className={`w-full max-w-md h-full border-l p-6 flex flex-col overflow-y-auto space-y-5 shadow-2xl ${cardBg}`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className={`flex items-start justify-between pb-4 border-b ${borderCls}`}>
              <div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={selectedTask.status} />
                  {selectedTask.priority && (
                    <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                      {selectedTask.priority}
                    </span>
                  )}
                </div>
                <h2 className="text-base font-bold font-display mt-2">{selectedTask.task}</h2>
              </div>
              <button type="button" onClick={() => setSelectedTask(null)} className="p-1.5 rounded-lg hover:bg-slate-500/10 cursor-pointer">
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className={`rounded-xl border p-4 space-y-2 text-xs ${subCardBg}`}>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">Booking</span>
                <span className="font-mono font-semibold">{selectedTask.booking?.booking_no || '—'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">Due Date</span>
                <span className="font-mono">{selectedTask.due_at ? formatDate(selectedTask.due_at, true) : 'Not set'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">Assignee</span>
                <span>{selectedTask.assignee?.name || 'Unassigned'}</span>
              </div>
              {selectedTask.notes && (
                <div className="pt-2 border-t border-slate-500/20">
                  <div className="text-slate-500 dark:text-slate-400 mb-1">Notes</div>
                  <p className="whitespace-pre-wrap">{selectedTask.notes}</p>
                </div>
              )}
            </div>

            {selectedTask.status !== 'completed' && (
              <div className="flex flex-wrap gap-2 text-xs">
                <button
                  type="button"
                  disabled={updateTaskMut.isPending}
                  onClick={async () => {
                    const nextStatus = selectedTask.status === 'pending' ? 'in_progress' : 'completed';
                    try {
                      await updateTaskMut.mutateAsync({ id: selectedTask.id, status: nextStatus });
                      setSelectedTask({ ...selectedTask, status: nextStatus });
                      addToast('Task status updated.', 'success');
                    } catch (err: unknown) {
                      addToast(err instanceof Error ? err.message : 'Update failed', 'error');
                    }
                  }}
                  className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold cursor-pointer disabled:opacity-50"
                >
                  Move to {selectedTask.status === 'pending' ? 'In Progress' : 'Completed'}
                </button>
                <button
                  type="button"
                  disabled={updateTaskMut.isPending}
                  onClick={async () => {
                    try {
                      await updateTaskMut.mutateAsync({ id: selectedTask.id, status: 'cancelled' });
                      setSelectedTask(null);
                      addToast('Task cancelled.', 'info');
                    } catch (err: unknown) {
                      addToast(err instanceof Error ? err.message : 'Cancel failed', 'error');
                    }
                  }}
                  className="px-3.5 py-2 rounded-xl bg-rose-600/15 text-rose-700 dark:text-rose-400 font-semibold cursor-pointer disabled:opacity-50"
                >
                  Cancel Task
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {previewVoucher && (
        <GuestVoucherPreviewModal
          voucher={previewVoucher}
          company={companyRes?.data}
          onClose={() => setPreviewVoucher(null)}
        />
      )}
    </div>
  );
}
