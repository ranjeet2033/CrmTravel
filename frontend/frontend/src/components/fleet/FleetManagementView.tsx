import React, { useState } from 'react';
import {
  Car,
  Users,
  Route,
  Gauge,
  Fuel,
  Receipt,
  Wrench,
  Wallet,
  TrendingUp,
  Smartphone,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Plus,
  Download,
  BarChart3,
  Shield,
  MessageSquare,
  Edit3,
  BookOpen,
  X,
} from 'lucide-react';
import DataTable, { ColumnDef } from '../common/DataTable';
import ModuleTabs from '../common/ModuleTabs';
import StatusBadge from '../common/StatusBadge';
import MoneyText from '../common/MoneyText';
import {
  FleetDriverRecord,
  FleetDriverSettlementRecord,
  FleetExpenseRecord,
  FleetFuelLogRecord,
  FleetMaintenanceRecord,
  FleetMeterLogRecord,
  FleetProfitabilityRow,
  FleetTripRecord,
  FleetVehicleRecord,
  useApproveFleetExpenseMutation,
  useCollectFleetTripPaymentMutation,
  useCreateFleetDriverMutation,
  useCreateFleetDriverSettlementMutation,
  useCreateFleetDriverTransactionMutation,
  useCreateFleetExpenseMutation,
  useCreateFleetFuelLogMutation,
  useCreateFleetMaintenanceMutation,
  useCreateFleetMeterLogMutation,
  useCreateFleetTripMutation,
  useCreateFleetVehicleMutation,
  useDriverPanelTripActionMutation,
  useFleetAuditLogsQuery,
  useFleetDashboardQuery,
  useFleetDriverPanelQuery,
  useFleetDriverSettlementsQuery,
  useFleetDriverTransactionsQuery,
  useFleetDriversQuery,
  useFleetExpensesQuery,
  useFleetFuelLogsQuery,
  useFleetMaintenanceQuery,
  useFleetMeterLogsQuery,
  useFleetProfitabilityQuery,
  useFleetReportQuery,
  useFleetTripsQuery,
  useFleetVehicleLedgerQuery,
  useFleetVehiclesQuery,
  usePayFleetDriverSettlementMutation,
  useUpdateFleetDriverMutation,
  useUpdateFleetMaintenanceMutation,
  useUpdateFleetMeterLogMutation,
  useUpdateFleetTripMutation,
  useUpdateFleetVehicleMutation,
} from '../../api/useFleetApi';
import { useAuthStore } from '../../store/authStore';
import { formatDate, formatINR, toLocalDateInputValue } from '../../utils/formatters';
import { exportToExcelCSV, exportToPDF } from '../../utils/tableExport';

type FleetTab =
  | 'dashboard'
  | 'vehicles'
  | 'drivers'
  | 'trips'
  | 'meters'
  | 'fuel'
  | 'expenses'
  | 'maintenance'
  | 'settlements'
  | 'profitability'
  | 'reports'
  | 'driver_panel'
  | 'audit';

const FLEET_REPORTS = [
  { key: 'vehicle-income-expense', label: 'Vehicle Income & Expense' },
  { key: 'driver-performance', label: 'Driver Performance & Settlement' },
  { key: 'km-summary', label: 'Daily & Monthly Kilometres' },
  { key: 'fuel-efficiency', label: 'Fuel Consumption & Mileage' },
  { key: 'maintenance-history', label: 'Maintenance & Service History' },
  { key: 'vehicle-profitability', label: 'Vehicle Profitability & Fleet P&L' },
  { key: 'trip-register', label: 'Trip Register & Availability' },
  { key: 'expiry-alerts', label: 'Insurance / Permit / PUC Expiry' },
  { key: 'customer-collections', label: 'Customer Outstanding & Collections' },
  { key: 'vehicle-ledger', label: 'Vehicle-Wise Complete Ledger' },
  { key: 'driver-ledger', label: 'Driver-Wise Account Ledger' },
] as const;

function localDateTimeInputValue() {
  const now = new Date();
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  return toLocalDateInputValue() + 'T' + hours + ':' + minutes;
}

export default function FleetManagementView() {
  const { theme, addToast } = useAuthStore();
  const isDark = theme === 'dark';
  const [tab, setTab] = useState<FleetTab>('dashboard');
  const [fromDate, setFromDate] = useState(() => toLocalDateInputValue().slice(0, 8) + '01');
  const [toDate, setToDate] = useState(() => toLocalDateInputValue());

  const cardClass = isDark
    ? 'bg-slate-900/90 border border-slate-800/90 rounded-2xl p-4 sm:p-5 text-slate-100 shadow-lg shadow-black/20'
    : 'bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-5 text-slate-900 shadow-sm';
  const kpiCardClass = isDark
    ? 'bg-slate-900/90 border border-slate-800/90 rounded-2xl p-3.5 sm:p-5 text-slate-100 shadow-lg shadow-black/20 transition-colors hover:border-slate-700'
    : 'bg-white border border-slate-200/90 rounded-2xl p-3.5 sm:p-5 text-slate-900 shadow-sm transition-colors hover:border-slate-300';
  const inputClass = isDark
    ? 'w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600'
    : 'w-full px-3 py-2 rounded-xl bg-white border border-slate-300 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600';
  const labelClass = isDark ? 'block text-xs font-medium text-slate-400 mb-1' : 'block text-xs font-medium text-slate-600 mb-1';
  const modalBg = isDark ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900';

  const errMsg = (err: unknown, fallback = 'Action failed') => (err instanceof Error ? err.message : fallback);

  // Queries
  const { data: dashRes } = useFleetDashboardQuery(fromDate, toDate);
  const { data: vehiclesRes, isLoading: loadingVehicles } = useFleetVehiclesQuery();
  const { data: driversRes, isLoading: loadingDrivers } = useFleetDriversQuery();
  const { data: tripsRes, isLoading: loadingTrips } = useFleetTripsQuery();
  const { data: metersRes, isLoading: loadingMeters } = useFleetMeterLogsQuery();
  const { data: fuelRes, isLoading: loadingFuel } = useFleetFuelLogsQuery();
  const { data: expRes, isLoading: loadingExp } = useFleetExpensesQuery();
  const { data: maintRes, isLoading: loadingMaint } = useFleetMaintenanceQuery();
  const { data: settleRes, isLoading: loadingSettle } = useFleetDriverSettlementsQuery();
  const { data: profRes, isLoading: loadingProf } = useFleetProfitabilityQuery(fromDate, toDate);
  const [panelDriverId, setPanelDriverId] = useState('');
  const { data: driverPanelRes } = useFleetDriverPanelQuery(panelDriverId || undefined);
  const [fleetReportKey, setFleetReportKey] = useState('trip-register');
  const [repVehicleId, setRepVehicleId] = useState('');
  const [repDriverId, setRepDriverId] = useState('');
  const [repTripType, setRepTripType] = useState('');
  const { data: fleetReportRes, isLoading: loadingReport } = useFleetReportQuery(fleetReportKey, {
    from: fromDate,
    to: toDate,
    vehicle_id: repVehicleId || undefined,
    driver_id: repDriverId || undefined,
    trip_type: repTripType || undefined,
  });
  const { data: auditLogsRes } = useFleetAuditLogsQuery();

  // Ledger & Edit Modals
  const [ledgerVehicleId, setLedgerVehicleId] = useState<string | null>(null);
  const { data: vehicleLedgerRes, isLoading: loadingVehLedger } = useFleetVehicleLedgerQuery(ledgerVehicleId || undefined);
  const [ledgerDriverId, setLedgerDriverId] = useState<string | null>(null);
  const { data: driverLedgerRes, isLoading: loadingDrvLedger } = useFleetDriverTransactionsQuery(ledgerDriverId || undefined);

  const [editVehicle, setEditVehicle] = useState<FleetVehicleRecord | null>(null);
  const [evStatus, setEvStatus] = useState('active');
  const [evDriverId, setEvDriverId] = useState('');
  const [evOdo, setEvOdo] = useState('0');
  const [evIns, setEvIns] = useState('');
  const [evPuc, setEvPuc] = useState('');
  const [evPerm, setEvPerm] = useState('');
  const [evFit, setEvFit] = useState('');
  const [evTax, setEvTax] = useState('');
  const [evFixed, setEvFixed] = useState('0');
  const [evDep, setEvDep] = useState('0');

  const [editDriver, setEditDriver] = useState<FleetDriverRecord | null>(null);
  const [edStatus, setEdStatus] = useState('active');
  const [edSalType, setEdSalType] = useState('monthly');
  const [edSalRate, setEdSalRate] = useState('0');

  const [collectTarget, setCollectTarget] = useState<FleetTripRecord | null>(null);
  const [collectAmt, setCollectAmt] = useState('');
  const [collectMode, setCollectMode] = useState('cash');

  const [completeTarget, setCompleteTarget] = useState<{ trip: FleetTripRecord; fromDriverPanel?: boolean } | null>(null);
  const [compStartOdo, setCompStartOdo] = useState('');
  const [compEndOdo, setCompEndOdo] = useState('');
  const [compStartTaxi, setCompStartTaxi] = useState('0');
  const [compEndTaxi, setCompEndTaxi] = useState('');

  const [correctMeterTarget, setCorrectMeterTarget] = useState<FleetMeterLogRecord | null>(null);
  const [cmStart, setCmStart] = useState('');
  const [cmEnd, setCmEnd] = useState('');
  const [cmReason, setCmReason] = useState('');

  const dash = dashRes?.data;
  const vehicles = vehiclesRes?.data || [];
  const drivers = driversRes?.data || [];
  const trips = tripsRes?.data || [];
  const meters = metersRes?.data || [];
  const fuelLogs = fuelRes?.data || [];
  const expenses = expRes?.data || [];
  const maintenanceLogs = maintRes?.data || [];
  const settlements = settleRes?.data || [];
  const profRows = profRes?.data?.rows || [];
  const profTotals = profRes?.data?.totals || {};
  const driverPanel = driverPanelRes?.data;

  // Mutations
  const createVehicleMut = useCreateFleetVehicleMutation();
  const updateVehicleMut = useUpdateFleetVehicleMutation();
  const createDriverMut = useCreateFleetDriverMutation();
  const updateDriverMut = useUpdateFleetDriverMutation();
  const createTripMut = useCreateFleetTripMutation();
  const updateTripMut = useUpdateFleetTripMutation();
  const createMeterMut = useCreateFleetMeterLogMutation();
  const updateMeterMut = useUpdateFleetMeterLogMutation();
  const createFuelMut = useCreateFleetFuelLogMutation();
  const createExpMut = useCreateFleetExpenseMutation();
  const approveExpMut = useApproveFleetExpenseMutation();
  const createMaintMut = useCreateFleetMaintenanceMutation();
  const updateMaintMut = useUpdateFleetMaintenanceMutation();
  const createSettleMut = useCreateFleetDriverSettlementMutation();
  const paySettleMut = usePayFleetDriverSettlementMutation();
  const collectTripMut = useCollectFleetTripPaymentMutation();
  const createDrvTxnMut = useCreateFleetDriverTransactionMutation();
  const driverPanelActionMut = useDriverPanelTripActionMutation();

  const [drvTxnDriverId, setDrvTxnDriverId] = useState('');
  const [drvTxnType, setDrvTxnType] = useState('advance_given');
  const [drvTxnAmt, setDrvTxnAmt] = useState('');
  const [drvTxnDate, setDrvTxnDate] = useState(() => toLocalDateInputValue());
  const [drvTxnNotes, setDrvTxnNotes] = useState('');

  // Vehicle form state
  const [vReg, setVReg] = useState('');
  const [vModel, setVModel] = useState('');
  const [vCat, setVCat] = useState('sedan');
  const [vCap, setVCap] = useState('4');
  const [vFuel, setVFuel] = useState('diesel');
  const [vOwn, setVOwn] = useState('company_owned');
  const [vDriverId, setVDriverId] = useState('');
  const [vInsExp, setVInsExp] = useState('');
  const [vPucExp, setVPucExp] = useState('');
  const [vPermExp, setVPermExp] = useState('');
  const [vFitExp, setVFitExp] = useState('');
  const [vTaxExp, setVTaxExp] = useState('');
  const [vFixed, setVFixed] = useState('0');
  const [vDep, setVDep] = useState('0');

  // Driver form state
  const [dName, setDName] = useState('');
  const [dMobile, setDMobile] = useState('');
  const [dLic, setDLic] = useState('');
  const [dLicExp, setDLicExp] = useState(() => toLocalDateInputValue(365));
  const [dSalType, setDSalType] = useState('monthly');
  const [dSalRate, setDSalRate] = useState('18000');

  // Trip form state
  const [tCustName, setTCustName] = useState('');
  const [tCustMobile, setTCustMobile] = useState('');
  const [tType, setTType] = useState('local');
  const [tPickup, setTPickup] = useState('');
  const [tDrop, setTDrop] = useState('');
  const [tStart, setTStart] = useState(localDateTimeInputValue);
  const [tVehicleId, setTVehicleId] = useState('');
  const [tDriverId, setTDriverId] = useState('');
  const [tAmount, setTAmount] = useState('2500');
  const [tAdvance, setTAdvance] = useState('0');

  // Meter form state
  const [mVehicleId, setMVehicleId] = useState('');
  const [mDriverId, setMDriverId] = useState('');
  const [mDate, setMDate] = useState(() => toLocalDateInputValue());
  const [mStartOdo, setMStartOdo] = useState('');
  const [mEndOdo, setMEndOdo] = useState('');
  const [mStartTaxi, setMStartTaxi] = useState('0');
  const [mEndTaxi, setMEndTaxi] = useState('');

  // Fuel form state
  const [fVehicleId, setFVehicleId] = useState('');
  const [fDriverId, setFDriverId] = useState('');
  const [fDate, setFDate] = useState(localDateTimeInputValue);
  const [fStation, setFStation] = useState('');
  const [fType, setFType] = useState('diesel');
  const [fQty, setFQty] = useState('30');
  const [fRate, setFRate] = useState('92');
  const [fOdo, setFOdo] = useState('');
  const [fFullTank, setFFullTank] = useState(true);
  const [fPayMode, setFPayMode] = useState('cash');

  // Expense form state
  const [expenseDriverId, setExpenseDriverId] = useState('');
  const [eVehicleId, setEVehicleId] = useState('');
  const [eDate, setEDate] = useState(() => toLocalDateInputValue());
  const [eCat, setECat] = useState('toll_tax');
  const [eAmt, setEAmt] = useState('');
  const [eDesc, setEDesc] = useState('');
  const [ePayMode, setEPayMode] = useState('cash');

  // Maintenance form state
  const [mtVehicleId, setMtVehicleId] = useState('');
  const [mtDate, setMtDate] = useState(() => toLocalDateInputValue());
  const [mtOdo, setMtOdo] = useState('0');
  const [mtType, setMtType] = useState('regular_service');
  const [mtWorkshop, setMtWorkshop] = useState('');
  const [mtJob, setMtJob] = useState('');
  const [mtParts, setMtParts] = useState('0');
  const [mtLabour, setMtLabour] = useState('0');
  const [mtNextDate, setMtNextDate] = useState('');

  // Driver Settlement form state
  const [sDriverId, setSDriverId] = useState('');
  const [sPeriod, setSPeriod] = useState(() => toLocalDateInputValue().slice(0, 7));
  const [sDate, setSDate] = useState(() => toLocalDateInputValue());
  const [sBase, setSBase] = useState('18000');
  const [sComm, setSComm] = useState('0');
  const [sAllow, setSAllow] = useState('0');
  const [sAdv, setSAdv] = useState('0');
  const [sCashDed, setSCashDed] = useState('0');

  const vehicleCols: ColumnDef<FleetVehicleRecord>[] = [
    { key: 'vehicle_code', header: 'ID', render: (r) => <span className="font-mono text-xs">{r.vehicle_code || '—'}</span> },
    { key: 'registration_no', header: 'Reg #', render: (r) => <span className="font-mono font-semibold">{r.registration_no}</span> },
    { key: 'make_model', header: 'Make & Model', render: (r) => <span>{r.make_model || r.category}</span> },
    { key: 'ownership_type', header: 'Ownership', render: (r) => <span className="capitalize text-xs">{r.ownership_type.replace('_', ' ')}</span> },
    { key: 'fuel_type', header: 'Fuel', render: (r) => <span className="uppercase text-xs">{r.fuel_type}</span> },
    { key: 'current_odometer', header: 'Odometer', render: (r) => <span className="font-mono text-xs">{r.current_odometer} KM</span> },
    { key: 'assigned_driver', header: 'Driver', render: (r) => <span className="text-xs">{r.assigned_driver?.name || 'Unassigned'}</span> },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    {
      key: 'actions',
      header: 'Actions',
      render: (r) => (
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => {
              setEditVehicle(r);
              setEvStatus(r.status);
              setEvDriverId(r.assigned_driver_id || '');
              setEvOdo(String(r.current_odometer || 0));
              setEvIns(r.insurance_expiry ? r.insurance_expiry.slice(0, 10) : '');
              setEvPuc(r.puc_expiry ? r.puc_expiry.slice(0, 10) : '');
              setEvPerm(r.permit_expiry ? r.permit_expiry.slice(0, 10) : '');
              setEvFit(r.fitness_expiry ? r.fitness_expiry.slice(0, 10) : '');
              setEvTax(r.token_tax_expiry ? r.token_tax_expiry.slice(0, 10) : '');
              setEvFixed(String(r.monthly_fixed_cost || 0));
              setEvDep(String(r.monthly_depreciation || 0));
            }}
            className="px-2 py-1 rounded-lg bg-slate-500/15 hover:bg-slate-500/25 text-xs font-medium inline-flex items-center gap-1 cursor-pointer"
          >
            <Edit3 className="w-3 h-3" /> Edit
          </button>
          <button
            type="button"
            onClick={() => setLedgerVehicleId(r.id)}
            className="px-2 py-1 rounded-lg bg-blue-600/15 text-blue-600 dark:text-blue-400 hover:bg-blue-600/25 text-xs font-medium inline-flex items-center gap-1 cursor-pointer"
          >
            <BookOpen className="w-3 h-3" /> Ledger
          </button>
        </div>
      ),
    },
  ];

  const driverCols: ColumnDef<FleetDriverRecord>[] = [
    { key: 'driver_code', header: 'ID', render: (r) => <span className="font-mono text-xs">{r.driver_code || '—'}</span> },
    { key: 'name', header: 'Driver', render: (r) => <span className="font-semibold">{r.name}</span> },
    { key: 'mobile', header: 'Mobile', render: (r) => <span className="font-mono text-xs">{r.mobile}</span> },
    { key: 'licence_expiry', header: 'Licence Exp.', render: (r) => <span className="text-xs">{formatDate(r.licence_expiry)}</span> },
    { key: 'salary_type', header: 'Pay Model', render: (r) => <span className="capitalize text-xs">{r.salary_type.replace('_', ' ')}</span> },
    { key: 'salary_rate', header: 'Rate', render: (r) => <MoneyText amount={r.salary_rate} /> },
    { key: 'trips_completed', header: 'Trips', render: (r) => <span className="font-mono text-xs">{r.trips_completed ?? 0}</span> },
    { key: 'employment_status', header: 'Status', render: (r) => <StatusBadge status={r.employment_status} /> },
    {
      key: 'actions',
      header: 'Actions',
      render: (r) => (
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => {
              setEditDriver(r);
              setEdStatus(r.employment_status || 'active');
              setEdSalType(r.salary_type || 'monthly');
              setEdSalRate(String(r.salary_rate || 0));
            }}
            className="px-2 py-1 rounded-lg bg-slate-500/15 hover:bg-slate-500/25 text-xs font-medium inline-flex items-center gap-1 cursor-pointer"
          >
            <Edit3 className="w-3 h-3" /> Edit
          </button>
          <button
            type="button"
            onClick={() => setLedgerDriverId(r.id)}
            className="px-2 py-1 rounded-lg bg-blue-600/15 text-blue-600 dark:text-blue-400 hover:bg-blue-600/25 text-xs font-medium inline-flex items-center gap-1 cursor-pointer"
          >
            <BookOpen className="w-3 h-3" /> Ledger
          </button>
        </div>
      ),
    },
  ];

  const tripCols: ColumnDef<FleetTripRecord>[] = [
    { key: 'trip_no', header: 'Trip #', render: (r) => <span className="font-mono font-semibold text-blue-600 dark:text-blue-400">{r.trip_no}</span> },
    { key: 'customer_name', header: 'Customer', render: (r) => <span className="text-xs">{r.customer_name}</span> },
    { key: 'route', header: 'Route', render: (r) => <span className="text-xs">{r.pickup_location} → {r.drop_location}</span> },
    { key: 'scheduled_start', header: 'Start', render: (r) => <span className="text-xs whitespace-nowrap">{formatDate(r.scheduled_start)}</span> },
    { key: 'vehicle', header: 'Vehicle / Driver', render: (r) => <span className="text-xs">{r.vehicle?.registration_no || '—'} · {r.driver?.name || '—'}</span> },
    { key: 'agreed_amount', header: 'Agreed', render: (r) => <MoneyText amount={r.agreed_amount} /> },
    { key: 'balance_amount', header: 'Balance', render: (r) => <MoneyText amount={r.balance_amount} /> },
    { key: 'total_km', header: 'KM', render: (r) => <span className="font-mono text-xs">{r.total_km || 0}</span> },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    {
      key: 'actions',
      header: 'Actions',
      render: (r) => (
        <div className="flex flex-wrap gap-1">
          {(r.status === 'assigned' || r.status === 'accepted') && (
            <button
              type="button"
              disabled={updateTripMut.isPending}
              onClick={async () => {
                try {
                  await updateTripMut.mutateAsync({ id: r.id, payload: { status: 'started' } });
                  addToast('Trip started.', 'success');
                } catch (err) {
                  addToast(errMsg(err, 'Failed to start trip'), 'error');
                }
              }}
              className="px-2 py-1 rounded bg-blue-600 text-white text-[11px] font-semibold cursor-pointer"
            >
              Start
            </button>
          )}
          {r.status === 'started' && (
            <button
              type="button"
              onClick={() => {
                setCompleteTarget({ trip: r });
                setCompStartOdo(String(r.start_odometer ?? ''));
                setCompEndOdo(String(r.end_odometer ?? ''));
                setCompStartTaxi(String(r.start_taxi_meter ?? '0'));
                setCompEndTaxi(String(r.end_taxi_meter ?? ''));
              }}
              className="px-2 py-1 rounded bg-emerald-600 text-white text-[11px] font-semibold cursor-pointer"
            >
              Complete
            </button>
          )}
          {Number(r.balance_amount || 0) > 0 && r.status !== 'cancelled' && (
            <button
              type="button"
              onClick={() => {
                setCollectTarget(r);
                setCollectAmt(String(r.balance_amount));
                setCollectMode('cash');
              }}
              className="px-2 py-1 rounded bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 text-[11px] font-semibold cursor-pointer"
            >
              Collect
            </button>
          )}
          {r.driver?.mobile && (
            <a
              href={`https://wa.me/${r.driver.mobile.replace(/\D/g, '')}?text=${encodeURIComponent(
                `Trip ${r.trip_no}: ${r.pickup_location} to ${r.drop_location} | Guest: ${r.customer_name} (${r.customer_mobile || ''}) | Start: ${r.scheduled_start}`
              )}`}
              target="_blank"
              rel="noreferrer"
              className="px-2 py-1 rounded bg-green-600/15 text-green-600 dark:text-green-400 text-[11px] font-semibold inline-flex items-center gap-1"
              title="Share Trip Sheet via WhatsApp"
            >
              <MessageSquare className="w-3 h-3" /> Share
            </a>
          )}
        </div>
      ),
    },
  ];

  const meterCols: ColumnDef<FleetMeterLogRecord>[] = [
    { key: 'log_date', header: 'Date', render: (r) => <span className="text-xs">{formatDate(r.log_date)}</span> },
    { key: 'vehicle', header: 'Vehicle', render: (r) => <span className="font-mono text-xs">{r.vehicle?.registration_no || '—'}</span> },
    { key: 'start_odometer', header: 'Start Odo', render: (r) => <span className="font-mono text-xs">{r.start_odometer}</span> },
    { key: 'end_odometer', header: 'End Odo', render: (r) => <span className="font-mono text-xs">{r.end_odometer}</span> },
    { key: 'distance_km', header: 'Distance', render: (r) => <span className="font-mono font-semibold text-xs">{r.distance_km} KM</span> },
    { key: 'taxi_meter', header: 'Taxi Meter', render: (r) => <span className="font-mono text-xs">{r.start_taxi_meter ?? '—'} → {r.end_taxi_meter ?? '—'}</span> },
    {
      key: 'anomaly',
      header: 'Check',
      render: (r) =>
        r.anomaly_flag ? (
          <span className="text-xs text-rose-500 font-semibold" title={r.anomaly_note || ''}>
            Flagged
          </span>
        ) : (
          <span className="text-xs text-emerald-500">Valid</span>
        ),
    },
    {
      key: 'actions',
      header: 'Correct',
      render: (r) => (
        <button
          type="button"
          onClick={() => {
            setCorrectMeterTarget(r);
            setCmStart(String(r.start_odometer));
            setCmEnd(String(r.end_odometer));
            setCmReason('');
          }}
          className="px-2 py-1 rounded bg-slate-500/15 hover:bg-slate-500/25 text-[11px] font-medium cursor-pointer"
        >
          Correct
        </button>
      ),
    },
  ];

  const fuelCols: ColumnDef<FleetFuelLogRecord>[] = [
    { key: 'fuel_date', header: 'Date', render: (r) => <span className="text-xs">{formatDate(r.fuel_date)}</span> },
    { key: 'vehicle', header: 'Vehicle', render: (r) => <span className="font-mono text-xs">{r.vehicle?.registration_no || '—'}</span> },
    { key: 'quantity_litres', header: 'Qty (L)', render: (r) => <span className="font-mono text-xs">{r.quantity_litres}</span> },
    { key: 'rate_per_unit', header: 'Rate', render: (r) => <MoneyText amount={r.rate_per_unit} /> },
    { key: 'total_amount', header: 'Total', render: (r) => <MoneyText amount={r.total_amount} /> },
    { key: 'odometer_reading', header: 'Odo', render: (r) => <span className="font-mono text-xs">{r.odometer_reading}</span> },
    { key: 'mileage_kmpl', header: 'Mileage', render: (r) => <span className="font-mono text-xs">{r.mileage_kmpl ? `${r.mileage_kmpl} KM/L` : '—'}</span> },
    {
      key: 'anomaly',
      header: 'Alert',
      render: (r) =>
        r.anomaly_flag ? (
          <span className="text-xs text-amber-500 font-semibold" title={r.anomaly_note || ''}>
            Alert
          </span>
        ) : (
          <span className="text-xs text-emerald-500">Normal</span>
        ),
    },
  ];

  const expCols: ColumnDef<FleetExpenseRecord>[] = [
    { key: 'expense_date', header: 'Date', render: (r) => <span className="text-xs">{formatDate(r.expense_date)}</span> },
    { key: 'vehicle', header: 'Vehicle', render: (r) => <span className="font-mono text-xs">{r.vehicle?.registration_no || '—'}</span> },
    { key: 'category', header: 'Category', render: (r) => <span className="capitalize text-xs">{r.category.replace(/_/g, ' ')}</span> },
    { key: 'description', header: 'Description', render: (r) => <span className="text-xs">{r.description}</span> },
    { key: 'amount', header: 'Amount', render: (r) => <MoneyText amount={r.amount} /> },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    {
      key: 'actions',
      header: 'Approval',
      render: (r) =>
        r.status === 'pending' ? (
          <div className="flex gap-1">
            <button
              type="button"
              onClick={async () => {
                try {
                  await approveExpMut.mutateAsync({ id: r.id, status: 'approved' });
                  addToast('Expense approved & posted to ledger.', 'success');
                } catch (err) {
                  addToast(errMsg(err, 'Approval failed'), 'error');
                }
              }}
              className="px-2 py-1 rounded bg-emerald-600 text-white text-[11px] inline-flex items-center gap-1 cursor-pointer"
            >
              <CheckCircle2 className="w-3 h-3" /> Approve
            </button>
            <button
              type="button"
              onClick={async () => {
                try {
                  await approveExpMut.mutateAsync({ id: r.id, status: 'rejected' });
                  addToast('Expense rejected.', 'info');
                } catch (err) {
                  addToast(errMsg(err, 'Rejection failed'), 'error');
                }
              }}
              className="px-2 py-1 rounded bg-rose-600/20 text-rose-500 text-[11px] inline-flex items-center gap-1 cursor-pointer"
            >
              <XCircle className="w-3 h-3" /> Reject
            </button>
          </div>
        ) : null,
    },
  ];

  const maintCols: ColumnDef<FleetMaintenanceRecord>[] = [
    { key: 'service_date', header: 'Date', render: (r) => <span className="text-xs">{formatDate(r.service_date)}</span> },
    { key: 'vehicle', header: 'Vehicle', render: (r) => <span className="font-mono text-xs">{r.vehicle?.registration_no || '—'}</span> },
    { key: 'service_type', header: 'Service', render: (r) => <span className="capitalize text-xs">{r.service_type.replace(/_/g, ' ')}</span> },
    { key: 'workshop_name', header: 'Workshop', render: (r) => <span className="text-xs">{r.workshop_name || '—'}</span> },
    { key: 'total_cost', header: 'Total Cost', render: (r) => <MoneyText amount={r.total_cost} /> },
    { key: 'next_service_date', header: 'Next Due', render: (r) => <span className="text-xs">{r.next_service_date ? formatDate(r.next_service_date) : '—'}</span> },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    {
      key: 'actions',
      header: 'Update',
      render: (r) =>
        r.status !== 'completed' ? (
          <button
            type="button"
            onClick={async () => {
              try {
                await updateMaintMut.mutateAsync({ id: r.id, payload: { status: 'completed' } });
                addToast('Maintenance marked completed.', 'success');
              } catch (err) {
                addToast(errMsg(err, 'Update failed'), 'error');
              }
            }}
            className="px-2 py-1 rounded bg-emerald-600 text-white text-[11px] font-semibold cursor-pointer"
          >
            Mark Done
          </button>
        ) : null,
    },
  ];

  const settleCols: ColumnDef<FleetDriverSettlementRecord>[] = [
    { key: 'settlement_no', header: 'Voucher #', render: (r) => <span className="font-mono text-xs">{r.settlement_no}</span> },
    { key: 'driver', header: 'Driver', render: (r) => <span className="font-medium text-xs">{r.driver?.name || '—'}</span> },
    { key: 'period', header: 'Period', render: (r) => <span className="font-mono text-xs">{r.period}</span> },
    { key: 'base_salary', header: 'Base', render: (r) => <MoneyText amount={r.base_salary} /> },
    { key: 'net_payable', header: 'Net Payable', render: (r) => <MoneyText amount={r.net_payable} /> },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    {
      key: 'actions',
      header: 'Pay',
      render: (r) =>
        r.status === 'draft' ? (
          <button
            type="button"
            onClick={async () => {
              try {
                await paySettleMut.mutateAsync(r.id);
                addToast('Driver settlement marked paid.', 'success');
              } catch (err) {
                addToast(errMsg(err, 'Payment failed'), 'error');
              }
            }}
            className="px-2.5 py-1 rounded bg-emerald-600 text-white text-[11px] font-semibold cursor-pointer"
          >
            Mark Paid
          </button>
        ) : null,
    },
  ];

  const profCols: ColumnDef<FleetProfitabilityRow>[] = [
    { key: 'registration_no', header: 'Vehicle', render: (r) => <span className="font-mono font-semibold text-xs">{r.registration_no}</span> },
    { key: 'total_km', header: 'KM', render: (r) => <span className="font-mono text-xs">{r.total_km}</span> },
    { key: 'trip_income', header: 'Trip Income', render: (r) => <MoneyText amount={r.trip_income} /> },
    { key: 'fuel_cost', header: 'Fuel', render: (r) => <MoneyText amount={r.fuel_cost} /> },
    { key: 'driver_salary', header: 'Driver Pay', render: (r) => <MoneyText amount={r.driver_salary} /> },
    { key: 'maintenance_cost', header: 'Maint.', render: (r) => <MoneyText amount={r.maintenance_cost} /> },
    { key: 'operating_profit', header: 'Op. Profit', render: (r) => <MoneyText amount={r.operating_profit} /> },
    { key: 'fixed_ownership_cost', header: 'Fixed/Dep', render: (r) => <MoneyText amount={r.fixed_ownership_cost} /> },
    { key: 'net_after_ownership', header: 'Net Profit', render: (r) => <MoneyText amount={r.net_after_ownership} /> },
  ];

  const exportProfitability = (fmt: 'xlsx' | 'pdf') => {
    const cols = profCols.map((c) => ({ key: c.key, label: c.header || c.key }));
    const data = profRows.map((r) => ({ ...r })) as unknown as Record<string, string | number>[];
    if (fmt === 'xlsx') exportToExcelCSV('fleet-vehicle-profitability', cols, data);
    else exportToPDF('FLEET VEHICLE PROFITABILITY', 'fleet-vehicle-profitability', cols, data);
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-3 sm:gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight flex items-center gap-2.5">
            <span className="p-2 rounded-xl bg-blue-600/15 text-blue-600 dark:text-blue-400 shrink-0">
              <Car className="w-5 h-5 sm:w-6 sm:h-6" />
            </span>
            <span>Taxi &amp; Fleet Management</span>
          </h1>
          <p className={`text-xs sm:text-sm mt-1 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
            Operations, dispatch, fuel, expenses, settlements &amp; vehicle P&amp;L
          </p>
        </div>
        <div className="flex flex-col sm:flex-row sm:items-center gap-2 w-full xl:w-auto shrink-0">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setTab('trips')}
              className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold inline-flex items-center gap-1.5 shadow-sm cursor-pointer transition-colors"
            >
              <Plus className="w-3.5 h-3.5" /> New Trip
            </button>
            <button
              type="button"
              onClick={() => setTab('fuel')}
              className={`px-2.5 py-1.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1 cursor-pointer transition-colors ${isDark ? 'border-slate-700 bg-slate-900 hover:bg-slate-800 text-slate-200' : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'}`}
            >
              <Fuel className="w-3.5 h-3.5 text-amber-500" /> Fuel
            </button>
            <button
              type="button"
              onClick={() => setTab('expenses')}
              className={`px-2.5 py-1.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1 cursor-pointer transition-colors ${isDark ? 'border-slate-700 bg-slate-900 hover:bg-slate-800 text-slate-200' : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'}`}
            >
              <Receipt className="w-3.5 h-3.5 text-emerald-500" /> Expense
            </button>
          </div>
          <div className={`grid grid-cols-2 sm:flex sm:items-center gap-2 p-1.5 rounded-xl border ${isDark ? 'bg-slate-900/70 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
            <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-1.5">
              <span className={`text-[10px] sm:text-xs font-semibold uppercase tracking-wider px-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>From</span>
              <input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} className={`${inputClass} sm:w-auto text-xs py-1`} />
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-1.5">
              <span className={`text-[10px] sm:text-xs font-semibold uppercase tracking-wider px-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>To</span>
              <input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} className={`${inputClass} sm:w-auto text-xs py-1`} />
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <ModuleTabs
        activeTab={tab}
        onChange={setTab}
        tabs={[
          { id: 'dashboard', label: 'Dashboard', icon: TrendingUp },
          { id: 'vehicles', label: `Vehicles (${vehicles.length})`, icon: Car },
          { id: 'drivers', label: `Drivers (${drivers.length})`, icon: Users },
          { id: 'trips', label: `Trips (${trips.length})`, icon: Route },
          { id: 'meters', label: 'Meter & KM', icon: Gauge },
          { id: 'fuel', label: 'Fuel', icon: Fuel },
          { id: 'expenses', label: 'Expenses', icon: Receipt },
          { id: 'maintenance', label: 'Maintenance', icon: Wrench },
          { id: 'settlements', label: 'Settlements', icon: Wallet },
          { id: 'profitability', label: 'Vehicle P&L', icon: TrendingUp },
          { id: 'reports', label: 'Reports', icon: BarChart3 },
          { id: 'driver_panel', label: 'Driver Panel', icon: Smartphone },
          { id: 'audit', label: 'Audit Trail', icon: Shield },
        ]}
      />

      {tab === 'dashboard' && dash && (
        <div className="space-y-4 sm:space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <div className={`${kpiCardClass} border-l-4 border-l-blue-500`}>
              <div className="flex items-center justify-between gap-2">
                <span className={`text-[11px] sm:text-xs font-semibold uppercase tracking-wide truncate ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Registered Vehicles</span>
                <span className="p-2 rounded-xl bg-blue-500/10 text-blue-500 shrink-0"><Car className="w-4 h-4" /></span>
              </div>
              <div className="text-2xl sm:text-3xl font-bold mt-2">{dash.vehicles.total}</div>
              <div className="flex flex-wrap items-center gap-1.5 mt-2 text-[11px]">
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-medium">{dash.vehicles.available} Avail</span>
                <span className="px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400 font-medium">{dash.vehicles.on_trip} Trip</span>
                <span className="px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 font-medium">{dash.vehicles.maintenance} Maint</span>
              </div>
            </div>
            <div className={`${kpiCardClass} border-l-4 border-l-indigo-500`}>
              <div className="flex items-center justify-between gap-2">
                <span className={`text-[11px] sm:text-xs font-semibold uppercase tracking-wide truncate ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Registered Drivers</span>
                <span className="p-2 rounded-xl bg-indigo-500/10 text-indigo-500 shrink-0"><Users className="w-4 h-4" /></span>
              </div>
              <div className="text-2xl sm:text-3xl font-bold mt-2">{dash.drivers.total}</div>
              <div className="flex flex-wrap items-center gap-1.5 mt-2 text-[11px]">
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-medium">{dash.drivers.available} Avail</span>
                <span className="px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 font-medium">{dash.drivers.on_duty} Duty</span>
                <span className="px-2 py-0.5 rounded-full bg-slate-500/10 text-slate-500 font-medium">{dash.drivers.on_leave} Leave</span>
              </div>
            </div>
            <div className={`${kpiCardClass} border-l-4 border-l-amber-500`}>
              <div className="flex items-center justify-between gap-2">
                <span className={`text-[11px] sm:text-xs font-semibold uppercase tracking-wide truncate ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Today&apos;s Trips</span>
                <span className="p-2 rounded-xl bg-amber-500/10 text-amber-500 shrink-0"><Route className="w-4 h-4" /></span>
              </div>
              <div className="text-2xl sm:text-3xl font-bold mt-2">{dash.today_trips.total}</div>
              <div className="flex flex-wrap items-center gap-1.5 mt-2 text-[11px]">
                <span className="px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 font-medium">{dash.today_trips.started} Running</span>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-medium">{dash.today_trips.completed} Done</span>
              </div>
            </div>
            <div className={`${kpiCardClass} border-l-4 border-l-emerald-500`}>
              <div className="flex items-center justify-between gap-2">
                <span className={`text-[11px] sm:text-xs font-semibold uppercase tracking-wide truncate ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Operating Profit</span>
                <span className="p-2 rounded-xl bg-emerald-500/10 text-emerald-500 shrink-0"><TrendingUp className="w-4 h-4" /></span>
              </div>
              <div className={`text-xl sm:text-2xl font-bold mt-2 truncate ${Number(dash.financials.operating_profit) >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                <MoneyText amount={dash.financials.operating_profit} />
              </div>
              <div className="text-[11px] sm:text-xs text-slate-400 mt-2 leading-snug">
                Rev <MoneyText amount={dash.financials.monthly_revenue} /> · Fuel <MoneyText amount={dash.financials.fuel_expenses} />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <div className={kpiCardClass}>
              <div className="flex items-center justify-between gap-1 text-[11px] sm:text-xs text-slate-400">
                <span className="truncate font-medium">Other Operating Expenses</span>
                <Receipt className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              </div>
              <div className="text-lg sm:text-xl font-bold mt-1.5"><MoneyText amount={dash.financials.other_expenses} /></div>
            </div>
            <div className={kpiCardClass}>
              <div className="flex items-center justify-between gap-1 text-[11px] sm:text-xs text-slate-400">
                <span className="truncate font-medium">Maintenance Cost</span>
                <Wrench className="w-3.5 h-3.5 text-amber-500 shrink-0" />
              </div>
              <div className="text-lg sm:text-xl font-bold mt-1.5"><MoneyText amount={dash.financials.maintenance_cost} /></div>
            </div>
            <div className={kpiCardClass}>
              <div className="flex items-center justify-between gap-1 text-[11px] sm:text-xs text-slate-400">
                <span className="truncate font-medium">Pending Settlements</span>
                <Wallet className="w-3.5 h-3.5 text-amber-500 shrink-0" />
              </div>
              <div className="text-lg sm:text-xl font-bold mt-1.5 text-amber-500"><MoneyText amount={dash.financials.pending_driver_payments} /></div>
            </div>
            <div className={kpiCardClass}>
              <div className="flex items-center justify-between gap-1 text-[11px] sm:text-xs text-slate-400">
                <span className="truncate font-medium">Customer Trip Balances</span>
                <CheckCircle2 className="w-3.5 h-3.5 text-blue-500 shrink-0" />
              </div>
              <div className="text-lg sm:text-xl font-bold mt-1.5 text-blue-500"><MoneyText amount={dash.financials.customer_balances} /></div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
            {/* Recent Trips & Dispatch */}
            <div className={`${cardClass} lg:col-span-2`}>
              <div className="flex items-center justify-between gap-2 mb-4">
                <div>
                  <h2 className="text-sm sm:text-base font-semibold flex items-center gap-2">
                    <Route className="w-4 h-4 text-blue-500" /> Recent Trips &amp; Dispatch
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">Latest trip assignments, fares &amp; completion status</p>
                </div>
                <button
                  type="button"
                  onClick={() => setTab('trips')}
                  className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                >
                  View All ({trips.length}) →
                </button>
              </div>
              {trips.length === 0 ? (
                <div className="text-xs text-slate-400 py-8 text-center">No trips recorded yet. Click &ldquo;New Trip&rdquo; to dispatch a vehicle.</div>
              ) : (
                <div className="space-y-2.5">
                  {trips.slice(0, 5).map((t) => (
                    <div
                      key={t.id}
                      className={`p-3 rounded-xl border flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 ${
                        isDark ? 'border-slate-800 bg-slate-950/50' : 'border-slate-200/80 bg-slate-50/70'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-mono text-xs font-bold text-blue-600 dark:text-blue-400">{t.trip_no}</span>
                          <span className="text-xs font-semibold truncate">{t.pickup_location} → {t.drop_location}</span>
                        </div>
                        <div className="text-[11px] text-slate-400 mt-0.5">
                          {t.vehicle?.registration_no || 'Unassigned'} · {t.driver?.name || 'No Driver'}
                        </div>
                      </div>
                      <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                        <div className="text-right">
                          <div className="text-xs font-bold"><MoneyText amount={t.agreed_amount} /></div>
                          {Number(t.balance_amount) > 0 && (
                            <div className="text-[10px] text-amber-500 font-medium">Due <MoneyText amount={t.balance_amount} /></div>
                          )}
                        </div>
                        <StatusBadge status={t.status} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Vehicle P&L Snapshot & Alerts */}
            <div className="space-y-4">
              <div className={cardClass}>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <h2 className="text-sm font-semibold flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-emerald-500" /> Vehicle P&amp;L Snapshot
                  </h2>
                  <button
                    type="button"
                    onClick={() => setTab('profitability')}
                    className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                  >
                    Full P&amp;L →
                  </button>
                </div>
                {profRows.length === 0 ? (
                  <div className="text-xs text-slate-400 py-4 text-center">No vehicle P&amp;L data in range.</div>
                ) : (
                  <div className="space-y-2.5">
                    {profRows.slice(0, 4).map((v) => (
                      <div key={v.registration_no} className={`p-2.5 rounded-xl border ${isDark ? 'border-slate-800 bg-slate-950/50' : 'border-slate-200/80 bg-slate-50/70'}`}>
                        <div className="flex items-center justify-between text-xs font-semibold">
                          <span className="font-mono">{v.registration_no}</span>
                          <span className={Number(v.operating_profit) >= 0 ? 'text-emerald-500' : 'text-rose-500'}>
                            <MoneyText amount={v.operating_profit} />
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-[11px] text-slate-400 mt-1">
                          <span>{v.total_km} KM</span>
                          <span>Rev <MoneyText amount={v.trip_income} /></span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className={cardClass}>
                <h2 className={`text-sm font-semibold mb-2.5 flex items-center gap-2 ${dash.alerts.length > 0 ? 'text-amber-500' : 'text-emerald-500'}`}>
                  {dash.alerts.length > 0 ? <AlertTriangle className="w-4 h-4 shrink-0" /> : <CheckCircle2 className="w-4 h-4 shrink-0" />}
                  Compliance &amp; Alerts ({dash.alerts.length})
                </h2>
                {dash.alerts.length === 0 ? (
                  <p className="text-xs text-slate-400">All vehicle insurance, PUC, permits, and driver licences are up to date.</p>
                ) : (
                  <div className="space-y-2 text-xs">
                    {dash.alerts.map((a, idx) => (
                      <div key={idx} className="flex flex-col gap-0.5 border-b border-slate-200 dark:border-slate-800 pb-2 last:border-0 last:pb-0">
                        <span>
                          <strong className="uppercase">{a.entity_type}</strong> · {a.entity_name} — {a.document}
                        </span>
                        <span className={a.is_overdue ? 'text-rose-500 font-bold' : 'text-amber-500 font-semibold'}>
                          {a.is_overdue ? 'OVERDUE: ' : 'Due: '}
                          {formatDate(a.expiry_date)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'vehicles' && (
        <div className="space-y-6">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                await createVehicleMut.mutateAsync({
                  registration_no: vReg,
                  make_model: vModel || null,
                  category: vCat,
                  capacity: Number(vCap),
                  fuel_type: vFuel,
                  ownership_type: vOwn,
                  assigned_driver_id: vDriverId || null,
                  insurance_expiry: vInsExp || null,
                  puc_expiry: vPucExp || null,
                  permit_expiry: vPermExp || null,
                  fitness_expiry: vFitExp || null,
                  token_tax_expiry: vTaxExp || null,
                  monthly_fixed_cost: Number(vFixed || 0),
                  monthly_depreciation: Number(vDep || 0),
                });
                setVReg('');
                setVModel('');
                addToast('Vehicle added to fleet.', 'success');
              } catch (err) {
                addToast(errMsg(err, 'Failed to add vehicle'), 'error');
              }
            }}
            className={cardClass}
          >
            <h2 className="text-base font-semibold mb-4 flex items-center gap-2"><Plus className="w-4 h-4 text-blue-500" /> Add Vehicle</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-3 gap-3">
              <div><label className={labelClass}>Registration #</label><input className={inputClass} value={vReg} onChange={(e) => setVReg(e.target.value)} required placeholder="MH01AB1234" /></div>
              <div><label className={labelClass}>Make &amp; Model</label><input className={inputClass} value={vModel} onChange={(e) => setVModel(e.target.value)} placeholder="Toyota Innova Crysta" /></div>
              <div>
                <label className={labelClass}>Type</label>
                <select className={inputClass} value={vCat} onChange={(e) => setVCat(e.target.value)}>
                  <option value="sedan">Sedan</option>
                  <option value="suv">SUV</option>
                  <option value="tempo_traveller">Tempo Traveller</option>
                  <option value="coach">Coach</option>
                  <option value="hatchback">Hatchback</option>
                  <option value="luxury">Luxury</option>
                </select>
              </div>
              <div><label className={labelClass}>Seats</label><input type="number" className={inputClass} value={vCap} onChange={(e) => setVCap(e.target.value)} min={1} required /></div>
              <div>
                <label className={labelClass}>Fuel</label>
                <select className={inputClass} value={vFuel} onChange={(e) => setVFuel(e.target.value)}>
                  <option value="diesel">Diesel</option>
                  <option value="petrol">Petrol</option>
                  <option value="cng">CNG</option>
                  <option value="electric">Electric</option>
                </select>
              </div>
              <div>
                <label className={labelClass}>Ownership</label>
                <select className={inputClass} value={vOwn} onChange={(e) => setVOwn(e.target.value)}>
                  <option value="company_owned">Company Owned</option>
                  <option value="leased">Leased</option>
                  <option value="attached">Attached</option>
                </select>
              </div>
              <div>
                <label className={labelClass}>Assigned Driver</label>
                <select className={inputClass} value={vDriverId} onChange={(e) => setVDriverId(e.target.value)}>
                  <option value="">— None —</option>
                  {drivers.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
              </div>
              <div><label className={labelClass}>Insurance Expiry</label><input type="date" className={inputClass} value={vInsExp} onChange={(e) => setVInsExp(e.target.value)} /></div>
              <div><label className={labelClass}>PUC Expiry</label><input type="date" className={inputClass} value={vPucExp} onChange={(e) => setVPucExp(e.target.value)} /></div>
              <div><label className={labelClass}>Permit Expiry</label><input type="date" className={inputClass} value={vPermExp} onChange={(e) => setVPermExp(e.target.value)} /></div>
              <div><label className={labelClass}>Fitness Expiry</label><input type="date" className={inputClass} value={vFitExp} onChange={(e) => setVFitExp(e.target.value)} /></div>
              <div><label className={labelClass}>Token / Tax Expiry</label><input type="date" className={inputClass} value={vTaxExp} onChange={(e) => setVTaxExp(e.target.value)} /></div>
              <div><label className={labelClass}>Monthly Fixed Cost</label><input type="number" className={inputClass} value={vFixed} onChange={(e) => setVFixed(e.target.value)} min={0} /></div>
              <div><label className={labelClass}>Monthly Depreciation</label><input type="number" className={inputClass} value={vDep} onChange={(e) => setVDep(e.target.value)} min={0} /></div>
            </div>
            <button type="submit" disabled={createVehicleMut.isPending} className="mt-4 px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-medium hover:bg-blue-500 disabled:opacity-50 cursor-pointer">
              {createVehicleMut.isPending ? 'Saving...' : 'Save Vehicle'}
            </button>
          </form>
          <DataTable title="Fleet Vehicles" data={vehicles} columns={vehicleCols} isLoading={loadingVehicles} totalRecords={vehicles.length} theme={theme} />
        </div>
      )}

      {tab === 'drivers' && (
        <div className="space-y-6">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                await createDriverMut.mutateAsync({
                  name: dName.trim(),
                  mobile: dMobile.trim(),
                  licence_ref: dLic.trim(),
                  licence_expiry: dLicExp,
                  salary_type: dSalType,
                  salary_rate: Number(dSalRate || 0),
                });
                setDName('');
                setDMobile('');
                setDLic('');
                addToast('Driver profile created.', 'success');
              } catch (err) {
                addToast(errMsg(err, 'Failed to add driver (check mobile format)'), 'error');
              }
            }}
            className={cardClass}
          >
            <h2 className="text-base font-semibold mb-4 flex items-center gap-2"><Plus className="w-4 h-4 text-blue-500" /> Add Driver</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 gap-3">
              <div><label className={labelClass}>Full Name</label><input className={inputClass} value={dName} onChange={(e) => setDName(e.target.value)} required /></div>
              <div><label className={labelClass}>Mobile Number</label><input className={inputClass} value={dMobile} onChange={(e) => setDMobile(e.target.value)} placeholder="9876543210 or +91 9876543210" required /></div>
              <div><label className={labelClass}>Licence #</label><input className={inputClass} value={dLic} onChange={(e) => setDLic(e.target.value)} required /></div>
              <div><label className={labelClass}>Licence Expiry</label><input type="date" className={inputClass} value={dLicExp} onChange={(e) => setDLicExp(e.target.value)} required /></div>
              <div>
                <label className={labelClass}>Salary Type</label>
                <select className={inputClass} value={dSalType} onChange={(e) => setDSalType(e.target.value)}>
                  <option value="monthly">Monthly</option>
                  <option value="daily">Daily</option>
                  <option value="per_trip">Per Trip</option>
                  <option value="commission">Commission</option>
                </select>
              </div>
              <div><label className={labelClass}>Agreed Rate (INR)</label><input type="number" className={inputClass} value={dSalRate} onChange={(e) => setDSalRate(e.target.value)} min={0} /></div>
            </div>
            <button type="submit" disabled={createDriverMut.isPending} className="mt-4 px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-medium hover:bg-blue-500 disabled:opacity-50 cursor-pointer">
              {createDriverMut.isPending ? 'Saving...' : 'Save Driver'}
            </button>
          </form>
          <DataTable title="Drivers Directory" data={drivers} columns={driverCols} isLoading={loadingDrivers} totalRecords={drivers.length} theme={theme} />
        </div>
      )}

      {tab === 'trips' && (
        <div className="space-y-6">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                await createTripMut.mutateAsync({
                  customer_name: tCustName,
                  customer_mobile: tCustMobile || null,
                  trip_type: tType,
                  pickup_location: tPickup,
                  drop_location: tDrop,
                  scheduled_start: new Date(tStart).toISOString(),
                  vehicle_id: tVehicleId || null,
                  driver_id: tDriverId || null,
                  agreed_amount: Number(tAmount),
                  advance_received: Number(tAdvance || 0),
                });
                setTCustName('');
                setTPickup('');
                setTDrop('');
                addToast('Trip created & scheduled.', 'success');
              } catch (err) {
                addToast(errMsg(err, 'Failed to create trip'), 'error');
              }
            }}
            className={cardClass}
          >
            <h2 className="text-base font-semibold mb-4 flex items-center gap-2"><Plus className="w-4 h-4 text-blue-500" /> Create &amp; Dispatch Trip</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-3 gap-3">
              <div><label className={labelClass}>Customer Name</label><input className={inputClass} value={tCustName} onChange={(e) => setTCustName(e.target.value)} required /></div>
              <div><label className={labelClass}>Customer Mobile</label><input className={inputClass} value={tCustMobile} onChange={(e) => setTCustMobile(e.target.value)} /></div>
              <div>
                <label className={labelClass}>Trip Type</label>
                <select className={inputClass} value={tType} onChange={(e) => setTType(e.target.value)}>
                  <option value="local">Local</option>
                  <option value="airport">Airport</option>
                  <option value="outstation">Outstation</option>
                  <option value="package">Package</option>
                </select>
              </div>
              <div><label className={labelClass}>Pickup</label><input className={inputClass} value={tPickup} onChange={(e) => setTPickup(e.target.value)} required /></div>
              <div><label className={labelClass}>Drop</label><input className={inputClass} value={tDrop} onChange={(e) => setTDrop(e.target.value)} required /></div>
              <div><label className={labelClass}>Start Date/Time</label><input type="datetime-local" className={inputClass} value={tStart} onChange={(e) => setTStart(e.target.value)} required /></div>
              <div>
                <label className={labelClass}>Vehicle</label>
                <select className={inputClass} value={tVehicleId} onChange={(e) => setTVehicleId(e.target.value)}>
                  <option value="">— Pending —</option>
                  {vehicles.map((v) => <option key={v.id} value={v.id}>{v.registration_no} ({v.category})</option>)}
                </select>
              </div>
              <div>
                <label className={labelClass}>Driver</label>
                <select className={inputClass} value={tDriverId} onChange={(e) => setTDriverId(e.target.value)}>
                  <option value="">— Pending —</option>
                  {drivers.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
              </div>
              <div><label className={labelClass}>Agreed Amount</label><input type="number" className={inputClass} value={tAmount} onChange={(e) => setTAmount(e.target.value)} min={0} required /></div>
              <div><label className={labelClass}>Advance Received</label><input type="number" className={inputClass} value={tAdvance} onChange={(e) => setTAdvance(e.target.value)} min={0} max={tAmount} /></div>
            </div>
            <button type="submit" disabled={createTripMut.isPending} className="mt-4 px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-medium hover:bg-blue-500 disabled:opacity-50 cursor-pointer">
              {createTripMut.isPending ? 'Saving...' : 'Save Trip'}
            </button>
          </form>
          <DataTable title="Trips & Assignments" data={trips} columns={tripCols} isLoading={loadingTrips} totalRecords={trips.length} theme={theme} />
        </div>
      )}

      {tab === 'meters' && (
        <div className="space-y-6">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                await createMeterMut.mutateAsync({
                  vehicle_id: mVehicleId,
                  driver_id: mDriverId || null,
                  log_date: mDate,
                  start_odometer: Number(mStartOdo),
                  end_odometer: Number(mEndOdo),
                  start_taxi_meter: mStartTaxi ? Number(mStartTaxi) : null,
                  end_taxi_meter: mEndTaxi ? Number(mEndTaxi) : null,
                });
                setMStartOdo('');
                setMEndOdo('');
                addToast('Meter reading logged.', 'success');
              } catch (err) {
                addToast(errMsg(err, 'Failed to log meter reading'), 'error');
              }
            }}
            className={cardClass}
          >
            <h2 className="text-base font-semibold mb-4">Log Odometer &amp; Taxi Meter</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
              <div>
                <label className={labelClass}>Vehicle</label>
                <select className={inputClass} value={mVehicleId} onChange={(e) => setMVehicleId(e.target.value)} required>
                  <option value="">Select</option>
                  {vehicles.map((v) => <option key={v.id} value={v.id}>{v.registration_no}</option>)}
                </select>
              </div>
              <div>
                <label className={labelClass}>Driver</label>
                <select className={inputClass} value={mDriverId} onChange={(e) => setMDriverId(e.target.value)}>
                  <option value="">Optional</option>
                  {drivers.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
              </div>
              <div><label className={labelClass}>Date</label><input type="date" className={inputClass} value={mDate} onChange={(e) => setMDate(e.target.value)} required /></div>
              <div><label className={labelClass}>Start Odo (KM)</label><input type="number" className={inputClass} value={mStartOdo} onChange={(e) => setMStartOdo(e.target.value)} required /></div>
              <div><label className={labelClass}>End Odo (KM)</label><input type="number" className={inputClass} value={mEndOdo} onChange={(e) => setMEndOdo(e.target.value)} required /></div>
              <div><label className={labelClass}>Start Taxi Meter</label><input type="number" className={inputClass} value={mStartTaxi} onChange={(e) => setMStartTaxi(e.target.value)} /></div>
              <div><label className={labelClass}>End Taxi Meter</label><input type="number" className={inputClass} value={mEndTaxi} onChange={(e) => setMEndTaxi(e.target.value)} /></div>
            </div>
            <button type="submit" disabled={createMeterMut.isPending} className="mt-4 px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-medium hover:bg-blue-500 disabled:opacity-50 cursor-pointer">Save Reading</button>
          </form>
          <DataTable title="Odometer & Taxi Meter Logs" data={meters} columns={meterCols} isLoading={loadingMeters} totalRecords={meters.length} theme={theme} />
        </div>
      )}

      {tab === 'fuel' && (
        <div className="space-y-6">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                await createFuelMut.mutateAsync({
                  vehicle_id: fVehicleId,
                  driver_id: fDriverId || null,
                  fuel_date: new Date(fDate).toISOString(),
                  fuel_station: fStation || null,
                  fuel_type: fType,
                  quantity_litres: Number(fQty),
                  rate_per_unit: Number(fRate),
                  odometer_reading: Number(fOdo),
                  is_full_tank: fFullTank,
                  payment_mode: fPayMode,
                });
                setFOdo('');
                addToast('Fuel log saved & posted.', 'success');
              } catch (err) {
                addToast(errMsg(err, 'Failed to save fuel log'), 'error');
              }
            }}
            className={cardClass}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <h2 className="text-base font-semibold">Record Fuel Purchase</h2>
              <span className="text-xs font-mono font-bold text-blue-500">
                Total: {formatINR((Number(fQty || 0) * Number(fRate || 0)))}
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-3 gap-3">
              <div>
                <label className={labelClass}>Vehicle</label>
                <select className={inputClass} value={fVehicleId} onChange={(e) => setFVehicleId(e.target.value)} required>
                  <option value="">Select</option>
                  {vehicles.map((v) => <option key={v.id} value={v.id}>{v.registration_no}</option>)}
                </select>
              </div>
              <div>
                <label className={labelClass}>Driver</label>
                <select className={inputClass} value={fDriverId} onChange={(e) => setFDriverId(e.target.value)}>
                  <option value="">Optional</option>
                  {drivers.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
              </div>
              <div><label className={labelClass}>Date/Time</label><input type="datetime-local" className={inputClass} value={fDate} onChange={(e) => setFDate(e.target.value)} required /></div>
              <div><label className={labelClass}>Station</label><input className={inputClass} value={fStation} onChange={(e) => setFStation(e.target.value)} /></div>
              <div>
                <label className={labelClass}>Fuel</label>
                <select className={inputClass} value={fType} onChange={(e) => setFType(e.target.value)}>
                  <option value="diesel">Diesel</option>
                  <option value="petrol">Petrol</option>
                  <option value="cng">CNG</option>
                  <option value="electric">EV</option>
                </select>
              </div>
              <div><label className={labelClass}>Qty (L/Unit)</label><input type="number" step="0.01" className={inputClass} value={fQty} onChange={(e) => setFQty(e.target.value)} required /></div>
              <div><label className={labelClass}>Rate</label><input type="number" step="0.01" className={inputClass} value={fRate} onChange={(e) => setFRate(e.target.value)} required /></div>
              <div><label className={labelClass}>Odometer</label><input type="number" className={inputClass} value={fOdo} onChange={(e) => setFOdo(e.target.value)} required /></div>
              <div>
                <label className={labelClass}>Payment Mode</label>
                <select className={inputClass} value={fPayMode} onChange={(e) => setFPayMode(e.target.value)}>
                  <option value="cash">Cash</option>
                  <option value="upi">UPI</option>
                  <option value="fuel_card">Fuel Card</option>
                  <option value="bank_transfer">Bank Transfer</option>
                  <option value="credit">Credit</option>
                </select>
              </div>
              <div className="flex items-end pb-2">
                <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
                  <input type="checkbox" checked={fFullTank} onChange={(e) => setFFullTank(e.target.checked)} />
                  Full Tank (for Mileage)
                </label>
              </div>
            </div>
            <button type="submit" disabled={createFuelMut.isPending} className="mt-4 px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-medium hover:bg-blue-500 disabled:opacity-50 cursor-pointer">Save Fuel Log</button>
          </form>
          <DataTable title="Fuel Register & Mileage" data={fuelLogs} columns={fuelCols} isLoading={loadingFuel} totalRecords={fuelLogs.length} theme={theme} />
        </div>
      )}

      {tab === 'expenses' && (
        <div className="space-y-6">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                await createExpMut.mutateAsync({
                  vehicle_id: eVehicleId,
                  driver_id: ePayMode === 'driver_paid' ? expenseDriverId : null,
                  expense_date: eDate,
                  category: eCat,
                  amount: Number(eAmt),
                  description: eDesc,
                  payment_mode: ePayMode,
                });
                setEAmt('');
                setEDesc('');
                addToast('Vehicle expense recorded.', 'success');
              } catch (err) {
                addToast(errMsg(err, 'Failed to save expense'), 'error');
              }
            }}
            className={cardClass}
          >
            <h2 className="text-base font-semibold mb-4">Record Vehicle Expense</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <div>
                <label className={labelClass}>Vehicle</label>
                <select className={inputClass} value={eVehicleId} onChange={(e) => setEVehicleId(e.target.value)} required>
                  <option value="">Select</option>
                  {vehicles.map((v) => <option key={v.id} value={v.id}>{v.registration_no}</option>)}
                </select>
              </div>
              <div><label className={labelClass}>Date</label><input type="date" className={inputClass} value={eDate} onChange={(e) => setEDate(e.target.value)} required /></div>
              <div>
                <label className={labelClass}>Category</label>
                <select className={inputClass} value={eCat} onChange={(e) => setECat(e.target.value)}>
                  <option value="toll_tax">Toll Tax</option>
                  <option value="parking">Parking</option>
                  <option value="challan">Challan / Fine</option>
                  <option value="engine_oil">Engine Oil</option>
                  <option value="tyres">Tyres</option>
                  <option value="punctures">Punctures</option>
                  <option value="servicing">Servicing</option>
                  <option value="spare_parts">Spare Parts</option>
                  <option value="repairs">Repairs</option>
                  <option value="battery">Battery</option>
                  <option value="cleaning">Cleaning</option>
                  <option value="insurance">Insurance</option>
                  <option value="fitness">Fitness</option>
                  <option value="permit">Permit</option>
                  <option value="puc">PUC</option>
                  <option value="driver_allowance">Driver Allowance</option>
                  <option value="misc">Misc</option>
                </select>
              </div>
              <div><label className={labelClass}>Amount (INR)</label><input type="number" step="0.01" className={inputClass} value={eAmt} onChange={(e) => setEAmt(e.target.value)} required /></div>
              <div>
                <label className={labelClass}>Payment Mode</label>
                <select className={inputClass} value={ePayMode} onChange={(e) => setEPayMode(e.target.value)}>
                  <option value="cash">Cash</option>
                  <option value="upi">UPI</option>
                  <option value="bank_transfer">Bank Transfer</option>
                  <option value="card">Card</option>
                  <option value="driver_paid">Driver Paid</option>
                </select>
              </div>
              {ePayMode === 'driver_paid' && (
                <div>
                  <label htmlFor="expense-driver" className={labelClass}>Driver to reimburse</label>
                  <select id="expense-driver" className={inputClass} value={expenseDriverId} onChange={(e) => setExpenseDriverId(e.target.value)} required>
                    <option value="">Select driver</option>
                    {drivers.map((driver) => <option key={driver.id} value={driver.id}>{driver.name}</option>)}
                  </select>
                </div>
              )}
              <div><label className={labelClass}>Description</label><input className={inputClass} value={eDesc} onChange={(e) => setEDesc(e.target.value)} required /></div>
            </div>
            <button type="submit" disabled={createExpMut.isPending} className="mt-4 px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-medium hover:bg-blue-500 disabled:opacity-50 cursor-pointer">Save Expense</button>
          </form>
          <DataTable title="Vehicle Expense Ledger" data={expenses} columns={expCols} isLoading={loadingExp} totalRecords={expenses.length} theme={theme} />
        </div>
      )}

      {tab === 'maintenance' && (
        <div className="space-y-6">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                await createMaintMut.mutateAsync({
                  vehicle_id: mtVehicleId,
                  service_date: mtDate,
                  odometer_reading: Number(mtOdo || 0),
                  service_type: mtType,
                  workshop_name: mtWorkshop || null,
                  job_details: mtJob,
                  parts_cost: Number(mtParts || 0),
                  labour_cost: Number(mtLabour || 0),
                  next_service_date: mtNextDate || null,
                });
                setMtJob('');
                addToast('Maintenance log recorded.', 'success');
              } catch (err) {
                addToast(errMsg(err, 'Failed to save maintenance log'), 'error');
              }
            }}
            className={cardClass}
          >
            <h2 className="text-base font-semibold mb-4">Record Maintenance &amp; Service</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
              <div>
                <label className={labelClass}>Vehicle</label>
                <select className={inputClass} value={mtVehicleId} onChange={(e) => setMtVehicleId(e.target.value)} required>
                  <option value="">Select</option>
                  {vehicles.map((v) => <option key={v.id} value={v.id}>{v.registration_no}</option>)}
                </select>
              </div>
              <div><label className={labelClass}>Service Date</label><input type="date" className={inputClass} value={mtDate} onChange={(e) => setMtDate(e.target.value)} required /></div>
              <div><label className={labelClass}>Odometer</label><input type="number" className={inputClass} value={mtOdo} onChange={(e) => setMtOdo(e.target.value)} /></div>
              <div>
                <label className={labelClass}>Service Type</label>
                <select className={inputClass} value={mtType} onChange={(e) => setMtType(e.target.value)}>
                  <option value="regular_service">Regular Service</option>
                  <option value="oil_change">Oil Change</option>
                  <option value="tyre_replacement">Tyre Replacement</option>
                  <option value="battery">Battery</option>
                  <option value="brakes">Brakes</option>
                  <option value="inspection">Inspection</option>
                  <option value="repair">Repair</option>
                </select>
              </div>
              <div><label className={labelClass}>Workshop</label><input className={inputClass} value={mtWorkshop} onChange={(e) => setMtWorkshop(e.target.value)} /></div>
              <div><label className={labelClass}>Parts Cost</label><input type="number" step="0.01" className={inputClass} value={mtParts} onChange={(e) => setMtParts(e.target.value)} /></div>
              <div><label className={labelClass}>Labour Cost</label><input type="number" step="0.01" className={inputClass} value={mtLabour} onChange={(e) => setMtLabour(e.target.value)} /></div>
              <div><label className={labelClass}>Next Service Due</label><input type="date" className={inputClass} value={mtNextDate} onChange={(e) => setMtNextDate(e.target.value)} /></div>
              <div className="md:col-span-4"><label className={labelClass}>Job Details</label><input className={inputClass} value={mtJob} onChange={(e) => setMtJob(e.target.value)} required /></div>
            </div>
            <button type="submit" disabled={createMaintMut.isPending} className="mt-4 px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-medium hover:bg-blue-500 disabled:opacity-50 cursor-pointer">Save Service Log</button>
          </form>
          <DataTable title="Maintenance & Service History" data={maintenanceLogs} columns={maintCols} isLoading={loadingMaint} totalRecords={maintenanceLogs.length} theme={theme} />
        </div>
      )}

      {tab === 'settlements' && (
        <div className="space-y-6">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                await createDrvTxnMut.mutateAsync({
                  driver_id: drvTxnDriverId,
                  txn_date: drvTxnDate,
                  txn_type: drvTxnType,
                  amount: Number(drvTxnAmt),
                  notes: drvTxnNotes || null,
                });
                setDrvTxnAmt('');
                setDrvTxnNotes('');
                addToast('Driver transaction recorded.', 'success');
              } catch (err) {
                addToast(errMsg(err, 'Failed to record driver transaction'), 'error');
              }
            }}
            className={cardClass}
          >
            <h2 className="text-base font-semibold mb-4">Record Driver Advance / Cash Collected / Reimbursement</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <div>
                <label className={labelClass}>Driver</label>
                <select className={inputClass} value={drvTxnDriverId} onChange={(e) => setDrvTxnDriverId(e.target.value)} required>
                  <option value="">Select</option>
                  {drivers.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
              </div>
              <div>
                <label className={labelClass}>Type</label>
                <select className={inputClass} value={drvTxnType} onChange={(e) => setDrvTxnType(e.target.value)}>
                  <option value="advance_given">Advance Given</option>
                  <option value="cash_collected">Cash Collected</option>
                  <option value="reimbursement">Expense Reimbursement</option>
                  <option value="deduction">Deduction</option>
                </select>
              </div>
              <div><label className={labelClass}>Date</label><input type="date" className={inputClass} value={drvTxnDate} onChange={(e) => setDrvTxnDate(e.target.value)} required /></div>
              <div><label className={labelClass}>Amount (INR)</label><input type="number" step="0.01" className={inputClass} value={drvTxnAmt} onChange={(e) => setDrvTxnAmt(e.target.value)} required /></div>
              <div><label className={labelClass}>Notes</label><input className={inputClass} value={drvTxnNotes} onChange={(e) => setDrvTxnNotes(e.target.value)} /></div>
            </div>
            <button type="submit" disabled={createDrvTxnMut.isPending} className="mt-4 px-4 py-2 rounded-xl bg-slate-700 text-white text-sm font-medium hover:bg-slate-600 disabled:opacity-50 cursor-pointer">Record Transaction</button>
          </form>

          <form
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                await createSettleMut.mutateAsync({
                  driver_id: sDriverId,
                  period: sPeriod,
                  settlement_date: sDate,
                  base_salary: Number(sBase || 0),
                  trip_commission: Number(sComm || 0),
                  allowances: Number(sAllow || 0),
                  advances_deducted: Number(sAdv || 0),
                  cash_collected_deducted: Number(sCashDed || 0),
                });
                addToast('Driver settlement voucher created.', 'success');
              } catch (err) {
                addToast(errMsg(err, 'Failed to create settlement'), 'error');
              }
            }}
            className={cardClass}
          >
            <h2 className="text-base font-semibold mb-4">Driver Salary &amp; Settlement</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3">
              <div>
                <label className={labelClass}>Driver</label>
                <select className={inputClass} value={sDriverId} onChange={(e) => setSDriverId(e.target.value)} required>
                  <option value="">Select</option>
                  {drivers.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
              </div>
              <div><label className={labelClass}>Period</label><input className={inputClass} value={sPeriod} onChange={(e) => setSPeriod(e.target.value)} required /></div>
              <div><label className={labelClass}>Date</label><input type="date" className={inputClass} value={sDate} onChange={(e) => setSDate(e.target.value)} required /></div>
              <div><label className={labelClass}>Base Salary</label><input type="number" className={inputClass} value={sBase} onChange={(e) => setSBase(e.target.value)} /></div>
              <div><label className={labelClass}>Commission</label><input type="number" className={inputClass} value={sComm} onChange={(e) => setSComm(e.target.value)} /></div>
              <div><label className={labelClass}>Allowances</label><input type="number" className={inputClass} value={sAllow} onChange={(e) => setSAllow(e.target.value)} /></div>
              <div><label className={labelClass}>Advances Ded.</label><input type="number" className={inputClass} value={sAdv} onChange={(e) => setSAdv(e.target.value)} /></div>
              <div><label className={labelClass}>Cash Coll. Ded.</label><input type="number" className={inputClass} value={sCashDed} onChange={(e) => setSCashDed(e.target.value)} /></div>
            </div>
            <button type="submit" disabled={createSettleMut.isPending} className="mt-4 px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-medium hover:bg-blue-500 disabled:opacity-50 cursor-pointer">Create Settlement</button>
          </form>
          <DataTable title="Driver Settlement Vouchers" data={settlements} columns={settleCols} isLoading={loadingSettle} totalRecords={settlements.length} theme={theme} />
        </div>
      )}

      {tab === 'profitability' && (
        <div className="space-y-6">
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => exportProfitability('xlsx')} className="px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs inline-flex items-center gap-1 cursor-pointer">
              <Download className="w-3.5 h-3.5" /> Export Excel
            </button>
            <button type="button" onClick={() => exportProfitability('pdf')} className="px-3 py-1.5 rounded-xl bg-blue-600 text-white text-xs inline-flex items-center gap-1 cursor-pointer">
              <Download className="w-3.5 h-3.5" /> Export PDF
            </button>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className={cardClass}><div className="text-xs text-slate-400">Total Trip Income</div><div className="text-lg font-bold mt-1"><MoneyText amount={profTotals.trip_income || '0.00'} /></div></div>
            <div className={cardClass}><div className="text-xs text-slate-400">Total Fuel + Maint.</div><div className="text-lg font-bold mt-1"><MoneyText amount={String((Number(profTotals.fuel_cost || 0) + Number(profTotals.maintenance_cost || 0)).toFixed(2))} /></div></div>
            <div className={cardClass}><div className="text-xs text-slate-400">Operating Profit</div><div className="text-lg font-bold mt-1 text-emerald-500"><MoneyText amount={profTotals.operating_profit || '0.00'} /></div></div>
            <div className={cardClass}><div className="text-xs text-slate-400">Fixed Ownership / Dep.</div><div className="text-lg font-bold mt-1"><MoneyText amount={profTotals.fixed_ownership_cost || '0.00'} /></div></div>
          </div>
          <DataTable title="Vehicle-Wise Income & Profitability" data={profRows} columns={profCols} isLoading={loadingProf} totalRecords={profRows.length} theme={theme} />
        </div>
      )}

      {tab === 'reports' && (() => {
        const repRows = (fleetReportRes?.data?.rows || []) as Array<Record<string, unknown> & { id?: string }>;
        const repSummary = fleetReportRes?.data?.summary || {};
        const repCols: ColumnDef<Record<string, unknown> & { id?: string }>[] =
          repRows.length > 0
            ? Object.keys(repRows[0])
                .filter((k) => k !== 'id' && k !== 'vehicle_id')
                .map((k) => ({
                  key: k,
                  header: k.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
                  render: (r) => <span className="text-xs">{String(r[k] ?? '—')}</span>,
                }))
            : [];
        return (
          <div className="space-y-6">
            <div className={cardClass}>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 items-end">
                <div className="md:col-span-2">
                  <label className={labelClass}>Fleet Report (Section 13)</label>
                  <select className={inputClass} value={fleetReportKey} onChange={(e) => setFleetReportKey(e.target.value)}>
                    {FLEET_REPORTS.map((r) => (
                      <option key={r.key} value={r.key}>{r.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={labelClass}>Vehicle Filter</label>
                  <select className={inputClass} value={repVehicleId} onChange={(e) => setRepVehicleId(e.target.value)}>
                    <option value="">All Vehicles</option>
                    {vehicles.map((v) => <option key={v.id} value={v.id}>{v.registration_no}</option>)}
                  </select>
                </div>
                <div>
                  <label className={labelClass}>Driver Filter</label>
                  <select className={inputClass} value={repDriverId} onChange={(e) => setRepDriverId(e.target.value)}>
                    <option value="">All Drivers</option>
                    {drivers.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className={labelClass}>Trip Type</label>
                  <select className={inputClass} value={repTripType} onChange={(e) => setRepTripType(e.target.value)}>
                    <option value="">All Types</option>
                    <option value="local">Local</option>
                    <option value="airport">Airport</option>
                    <option value="outstation">Outstation</option>
                    <option value="package">Package</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-2 mt-3">
                <button
                  type="button"
                  onClick={() => {
                    const cols = repCols.map((c) => ({ key: c.key, label: c.header || c.key }));
                    exportToExcelCSV(`fleet-${fleetReportKey}`, cols, repRows as Record<string, string | number>[]);
                  }}
                  className="px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs inline-flex items-center gap-1 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" /> Export Excel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const cols = repCols.map((c) => ({ key: c.key, label: c.header || c.key }));
                    exportToPDF(fleetReportKey.toUpperCase(), `fleet-${fleetReportKey}`, cols, repRows as Record<string, string | number>[]);
                  }}
                  className="px-3 py-1.5 rounded-xl bg-blue-600 text-white text-xs inline-flex items-center gap-1 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" /> Export PDF
                </button>
              </div>
            </div>
            {Object.keys(repSummary).length > 0 && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {Object.entries(repSummary).map(([k, v]) => (
                  <div key={k} className={cardClass}>
                    <div className="text-xs text-slate-400 capitalize">{k.replace(/_/g, ' ')}</div>
                    <div className="text-base font-bold mt-1">{String(v ?? '—')}</div>
                  </div>
                ))}
              </div>
            )}
            <DataTable
              title={FLEET_REPORTS.find((r) => r.key === fleetReportKey)?.label || fleetReportKey}
              data={repRows}
              columns={repCols}
              isLoading={loadingReport}
              totalRecords={repRows.length}
              theme={theme}
            />
          </div>
        );
      })()}

      {tab === 'driver_panel' && (
        <div className="space-y-4">
          <div className={cardClass}>
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div>
                <h2 className="text-base font-semibold">Driver Mobile Panel</h2>
                <p className="text-xs text-slate-400">Assigned trips, meter submissions, breakdown reporting &amp; payout statements</p>
              </div>
              <select value={panelDriverId} onChange={(e) => setPanelDriverId(e.target.value)} className={`${inputClass} w-full sm:max-w-xs`}>
                <option value="">Logged-in Driver / Select Driver</option>
                {drivers.map((d) => <option key={d.id} value={d.id}>{d.name} ({d.mobile})</option>)}
              </select>
            </div>
            {driverPanel?.driver ? (
              <div className="space-y-4 text-xs">
                <div className="font-semibold text-sm">{driverPanel.driver.name} ({driverPanel.driver.driver_code || 'DRV'}) · {driverPanel.driver.mobile}</div>
                {driverPanel.trips.length === 0 ? (
                  <div className="py-6 text-center text-slate-400 border border-dashed border-slate-700/40 rounded-xl">
                    No trips assigned to this driver yet.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {driverPanel.trips.map((t) => (
                      <div key={t.id} className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <div className="font-semibold">{t.trip_no} · {t.pickup_location} → {t.drop_location}</div>
                          <div className="text-slate-400">{t.customer_name} · {t.vehicle?.registration_no || 'No vehicle'} · Status: {t.status}</div>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {t.status === 'assigned' && (
                            <button
                              type="button"
                              onClick={async () => {
                                try {
                                  await driverPanelActionMut.mutateAsync({ id: t.id, payload: { driver_id: t.driver_id, status: 'accepted' } });
                                  addToast('Trip accepted.', 'success');
                                } catch (err) {
                                  addToast(errMsg(err, 'Failed to accept trip'), 'error');
                                }
                              }}
                              className="px-2.5 py-1 rounded-lg bg-blue-600 text-white font-semibold cursor-pointer"
                            >
                              Accept
                            </button>
                          )}
                          {(t.status === 'assigned' || t.status === 'accepted') && (
                            <button
                              type="button"
                              onClick={async () => {
                                try {
                                  await driverPanelActionMut.mutateAsync({ id: t.id, payload: { driver_id: t.driver_id, status: 'started' } });
                                  addToast('Trip started.', 'success');
                                } catch (err) {
                                  addToast(errMsg(err, 'Failed to start trip'), 'error');
                                }
                              }}
                              className="px-2.5 py-1 rounded-lg bg-indigo-600 text-white font-semibold cursor-pointer"
                            >
                              Start Trip
                            </button>
                          )}
                          {t.status === 'started' && (
                            <button
                              type="button"
                              onClick={() => {
                                setCompleteTarget({ trip: t, fromDriverPanel: true });
                                setCompStartOdo(String(t.start_odometer ?? '0'));
                                setCompEndOdo(String(t.end_odometer ?? '0'));
                                setCompStartTaxi(String(t.start_taxi_meter ?? '0'));
                                setCompEndTaxi(String(t.end_taxi_meter ?? ''));
                              }}
                              className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-semibold cursor-pointer"
                            >
                              Complete Trip
                            </button>
                          )}
                          {t.status !== 'completed' && t.status !== 'cancelled' && (
                            <button
                              type="button"
                              onClick={async () => {
                                try {
                                  await driverPanelActionMut.mutateAsync({ id: t.id, payload: { driver_id: t.driver_id, status: 'issue_reported', issue_note: 'Reported from Driver Panel' } });
                                  addToast('Issue reported to fleet manager.', 'info');
                                } catch (err) {
                                  addToast(errMsg(err, 'Failed to report issue'), 'error');
                                }
                              }}
                              className="px-2.5 py-1 rounded-lg bg-rose-600/20 text-rose-500 font-semibold cursor-pointer"
                            >
                              Report Issue
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                <DataTable title="Driver Salary & Settlement Statements" data={driverPanel.settlements} columns={settleCols} totalRecords={driverPanel.settlements.length} theme={theme} />
              </div>
            ) : (
              <div className="text-xs text-slate-400">Select a driver above (or link a driver profile to a CRM user) to view their mobile panel.</div>
            )}
          </div>
        </div>
      )}

      {tab === 'audit' && (
        <div className="space-y-4">
          <DataTable
            title="Fleet Audit Trail"
            data={auditLogsRes?.data || []}
            columns={[
              { key: 'occurred_at', header: 'Timestamp', render: (r) => <span className="text-xs font-mono whitespace-nowrap">{formatDate(r.occurred_at, true)}</span> },
              {
                key: 'action',
                header: 'Action',
                render: (r) => (
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium capitalize ${isDark ? 'bg-blue-500/15 text-blue-300' : 'bg-blue-50 text-blue-700 border border-blue-200'}`}>
                    {r.action.replace(/^fleet\./, '').replace(/[._]/g, ' ')}
                  </span>
                ),
              },
              { key: 'entity_type', header: 'Module / Entity', render: (r) => <span className="text-xs capitalize">{r.entity_type.replace(/^fleet_/, '').replace(/_/g, ' ')}</span> },
              { key: 'actor', header: 'User', render: (r) => <span className="text-xs font-medium">{r.actor?.name || 'System'}</span> },
            ]}
            totalRecords={(auditLogsRes?.data || []).length}
            theme={theme}
          />
        </div>
      )}

      {/* Edit Vehicle Modal */}
      {editVehicle && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                await updateVehicleMut.mutateAsync({
                  id: editVehicle.id,
                  payload: {
                    status: evStatus,
                    assigned_driver_id: evDriverId || null,
                    current_odometer: Number(evOdo || 0),
                    insurance_expiry: evIns || null,
                    puc_expiry: evPuc || null,
                    permit_expiry: evPerm || null,
                    fitness_expiry: evFit || null,
                    token_tax_expiry: evTax || null,
                    monthly_fixed_cost: Number(evFixed || 0),
                    monthly_depreciation: Number(evDep || 0),
                  },
                });
                setEditVehicle(null);
                addToast('Vehicle updated.', 'success');
              } catch (err) {
                addToast(errMsg(err, 'Failed to update vehicle'), 'error');
              }
            }}
            className={`w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl border p-4 sm:p-5 space-y-4 ${modalBg}`}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold">Edit Vehicle · {editVehicle.registration_no}</h3>
              <button type="button" onClick={() => setEditVehicle(null)} className="p-1 rounded-lg hover:bg-slate-500/20 cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className={labelClass}>Status</label>
                <select className={inputClass} value={evStatus} onChange={(e) => setEvStatus(e.target.value)}>
                  <option value="active">Available / Active</option>
                  <option value="maintenance">Under Maintenance</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
              <div>
                <label className={labelClass}>Assigned Driver</label>
                <select className={inputClass} value={evDriverId} onChange={(e) => setEvDriverId(e.target.value)}>
                  <option value="">— None —</option>
                  {drivers.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
              </div>
              <div><label className={labelClass}>Current Odometer</label><input type="number" className={inputClass} value={evOdo} onChange={(e) => setEvOdo(e.target.value)} /></div>
              <div><label className={labelClass}>Insurance Expiry</label><input type="date" className={inputClass} value={evIns} onChange={(e) => setEvIns(e.target.value)} /></div>
              <div><label className={labelClass}>PUC Expiry</label><input type="date" className={inputClass} value={evPuc} onChange={(e) => setEvPuc(e.target.value)} /></div>
              <div><label className={labelClass}>Permit Expiry</label><input type="date" className={inputClass} value={evPerm} onChange={(e) => setEvPerm(e.target.value)} /></div>
              <div><label className={labelClass}>Fitness Expiry</label><input type="date" className={inputClass} value={evFit} onChange={(e) => setEvFit(e.target.value)} /></div>
              <div><label className={labelClass}>Token / Tax Expiry</label><input type="date" className={inputClass} value={evTax} onChange={(e) => setEvTax(e.target.value)} /></div>
              <div><label className={labelClass}>Monthly Fixed Cost</label><input type="number" className={inputClass} value={evFixed} onChange={(e) => setEvFixed(e.target.value)} /></div>
              <div className="col-span-2"><label className={labelClass}>Monthly Depreciation</label><input type="number" className={inputClass} value={evDep} onChange={(e) => setEvDep(e.target.value)} /></div>
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setEditVehicle(null)} className="px-3 py-1.5 rounded-xl border border-slate-600/40 text-xs cursor-pointer">Cancel</button>
              <button type="submit" disabled={updateVehicleMut.isPending} className="px-4 py-1.5 rounded-xl bg-blue-600 text-white text-xs font-semibold cursor-pointer">Save Changes</button>
            </div>
          </form>
        </div>
      )}

      {/* Edit Driver Modal */}
      {editDriver && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                await updateDriverMut.mutateAsync({
                  id: editDriver.id,
                  payload: {
                    employment_status: edStatus,
                    salary_type: edSalType,
                    salary_rate: Number(edSalRate || 0),
                  },
                });
                setEditDriver(null);
                addToast('Driver updated.', 'success');
              } catch (err) {
                addToast(errMsg(err, 'Failed to update driver'), 'error');
              }
            }}
            className={`w-full max-w-md rounded-2xl border p-5 space-y-4 ${modalBg}`}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold">Edit Driver · {editDriver.name}</h3>
              <button type="button" onClick={() => setEditDriver(null)} className="p-1 rounded-lg hover:bg-slate-500/20 cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <div className="space-y-3">
              <div>
                <label className={labelClass}>Employment Status</label>
                <select className={inputClass} value={edStatus} onChange={(e) => setEdStatus(e.target.value)}>
                  <option value="active">Active</option>
                  <option value="on_leave">On Leave</option>
                  <option value="inactive">Inactive</option>
                  <option value="terminated">Terminated</option>
                </select>
              </div>
              <div>
                <label className={labelClass}>Salary Type</label>
                <select className={inputClass} value={edSalType} onChange={(e) => setEdSalType(e.target.value)}>
                  <option value="monthly">Monthly</option>
                  <option value="daily">Daily</option>
                  <option value="per_trip">Per Trip</option>
                  <option value="commission">Commission</option>
                </select>
              </div>
              <div><label className={labelClass}>Agreed Rate (INR)</label><input type="number" className={inputClass} value={edSalRate} onChange={(e) => setEdSalRate(e.target.value)} /></div>
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setEditDriver(null)} className="px-3 py-1.5 rounded-xl border border-slate-600/40 text-xs cursor-pointer">Cancel</button>
              <button type="submit" disabled={updateDriverMut.isPending} className="px-4 py-1.5 rounded-xl bg-blue-600 text-white text-xs font-semibold cursor-pointer">Save Changes</button>
            </div>
          </form>
        </div>
      )}

      {/* Collect Trip Payment Modal */}
      {collectTarget && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                await collectTripMut.mutateAsync({
                  id: collectTarget.id,
                  payload: { amount: Number(collectAmt), payment_mode: collectMode },
                });
                setCollectTarget(null);
                addToast('Trip collection recorded & posted.', 'success');
              } catch (err) {
                addToast(errMsg(err, 'Failed to record collection'), 'error');
              }
            }}
            className={`w-full max-w-md rounded-2xl border p-5 space-y-4 ${modalBg}`}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold">Collect Payment · {collectTarget.trip_no}</h3>
              <button type="button" onClick={() => setCollectTarget(null)} className="p-1 rounded-lg hover:bg-slate-500/20 cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <div className="space-y-3">
              <div><label className={labelClass}>Amount (INR)</label><input type="number" step="0.01" min="0.01" max={collectTarget.balance_amount} className={inputClass} value={collectAmt} onChange={(e) => setCollectAmt(e.target.value)} required /></div>
              <div>
                <label className={labelClass}>Payment Mode</label>
                <select className={inputClass} value={collectMode} onChange={(e) => setCollectMode(e.target.value)}>
                  <option value="cash">Cash (Office)</option>
                  <option value="driver_cash">Cash Collected by Driver</option>
                  <option value="upi">UPI</option>
                  <option value="bank_transfer">Bank Transfer</option>
                  <option value="card">Card</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setCollectTarget(null)} className="px-3 py-1.5 rounded-xl border border-slate-600/40 text-xs cursor-pointer">Cancel</button>
              <button type="submit" disabled={collectTripMut.isPending} className="px-4 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-semibold cursor-pointer">Record Collection</button>
            </div>
          </form>
        </div>
      )}

      {/* Complete Trip Modal */}
      {completeTarget && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                const payload = {
                  status: 'completed',
                  start_odometer: compStartOdo !== '' ? Number(compStartOdo) : null,
                  end_odometer: compEndOdo !== '' ? Number(compEndOdo) : null,
                  start_taxi_meter: compStartTaxi !== '' ? Number(compStartTaxi) : null,
                  end_taxi_meter: compEndTaxi !== '' ? Number(compEndTaxi) : null,
                };
                if (completeTarget.fromDriverPanel) {
                  await driverPanelActionMut.mutateAsync({ id: completeTarget.trip.id, payload: { ...payload, driver_id: completeTarget.trip.driver_id } });
                } else {
                  await updateTripMut.mutateAsync({ id: completeTarget.trip.id, payload });
                }
                setCompleteTarget(null);
                addToast('Trip completed & meter synced.', 'success');
              } catch (err) {
                addToast(errMsg(err, 'Failed to complete trip'), 'error');
              }
            }}
            className={`w-full max-w-md max-h-[90vh] overflow-y-auto rounded-2xl border p-4 sm:p-5 space-y-4 ${modalBg}`}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold">Complete Trip · {completeTarget.trip.trip_no}</h3>
              <button type="button" onClick={() => setCompleteTarget(null)} className="p-1 rounded-lg hover:bg-slate-500/20 cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div><label className={labelClass}>Start Odometer (KM)</label><input type="number" className={inputClass} value={compStartOdo} onChange={(e) => setCompStartOdo(e.target.value)} /></div>
              <div><label className={labelClass}>End Odometer (KM)</label><input type="number" className={inputClass} value={compEndOdo} onChange={(e) => setCompEndOdo(e.target.value)} /></div>
              <div><label className={labelClass}>Start Taxi Meter</label><input type="number" step="0.01" className={inputClass} value={compStartTaxi} onChange={(e) => setCompStartTaxi(e.target.value)} /></div>
              <div><label className={labelClass}>End Taxi Meter</label><input type="number" step="0.01" className={inputClass} value={compEndTaxi} onChange={(e) => setCompEndTaxi(e.target.value)} /></div>
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setCompleteTarget(null)} className="px-3 py-1.5 rounded-xl border border-slate-600/40 text-xs cursor-pointer">Cancel</button>
              <button type="submit" className="px-4 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-semibold cursor-pointer">Complete Trip</button>
            </div>
          </form>
        </div>
      )}

      {/* Correct Meter Reading Modal */}
      {correctMeterTarget && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                await updateMeterMut.mutateAsync({
                  id: correctMeterTarget.id,
                  payload: {
                    start_odometer: Number(cmStart),
                    end_odometer: Number(cmEnd),
                    correction_reason: cmReason,
                  },
                });
                setCorrectMeterTarget(null);
                addToast('Meter reading corrected & audit logged.', 'success');
              } catch (err) {
                addToast(errMsg(err, 'Correction failed'), 'error');
              }
            }}
            className={`w-full max-w-md max-h-[90vh] overflow-y-auto rounded-2xl border p-4 sm:p-5 space-y-4 ${modalBg}`}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold">Correct Odometer Reading</h3>
              <button type="button" onClick={() => setCorrectMeterTarget(null)} className="p-1 rounded-lg hover:bg-slate-500/20 cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div><label className={labelClass}>Start Odometer</label><input type="number" className={inputClass} value={cmStart} onChange={(e) => setCmStart(e.target.value)} required /></div>
              <div><label className={labelClass}>End Odometer</label><input type="number" className={inputClass} value={cmEnd} onChange={(e) => setCmEnd(e.target.value)} required /></div>
              <div className="col-span-2"><label className={labelClass}>Correction Reason (min 5 chars)</label><input className={inputClass} value={cmReason} onChange={(e) => setCmReason(e.target.value)} minLength={5} required /></div>
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setCorrectMeterTarget(null)} className="px-3 py-1.5 rounded-xl border border-slate-600/40 text-xs cursor-pointer">Cancel</button>
              <button type="submit" disabled={updateMeterMut.isPending} className="px-4 py-1.5 rounded-xl bg-blue-600 text-white text-xs font-semibold cursor-pointer">Save Correction</button>
            </div>
          </form>
        </div>
      )}

      {/* Vehicle Ledger Modal */}
      {ledgerVehicleId && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className={`w-full max-w-3xl max-h-[85vh] overflow-y-auto rounded-2xl border p-5 space-y-4 ${modalBg}`}>
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold">
                Vehicle Ledger · {vehicleLedgerRes?.data?.vehicle?.registration_no || ''}
              </h3>
              <button type="button" onClick={() => setLedgerVehicleId(null)} className="p-1 rounded-lg hover:bg-slate-500/20 cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            {vehicleLedgerRes?.data && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3 text-xs">
                <div className="p-3 rounded-xl border border-slate-700/40">Credit: <MoneyText amount={vehicleLedgerRes.data.total_credit} /></div>
                <div className="p-3 rounded-xl border border-slate-700/40">Debit: <MoneyText amount={vehicleLedgerRes.data.total_debit} /></div>
                <div className="p-3 rounded-xl border border-slate-700/40">Net: <MoneyText amount={vehicleLedgerRes.data.net_balance} /></div>
              </div>
            )}
            <DataTable
              title="Vehicle Entries"
              data={(vehicleLedgerRes?.data?.entries || []).map((e, i) => ({ ...e, id: String(i) }))}
              columns={[
                { key: 'date', header: 'Date', render: (r) => <span className="text-xs">{formatDate(r.date)}</span> },
                { key: 'type', header: 'Type', render: (r) => <span className="text-xs font-medium">{r.type}</span> },
                { key: 'description', header: 'Description', render: (r) => <span className="text-xs">{r.description}</span> },
                { key: 'credit', header: 'Credit', render: (r) => <MoneyText amount={r.credit} /> },
                { key: 'debit', header: 'Debit', render: (r) => <MoneyText amount={r.debit} /> },
              ]}
              isLoading={loadingVehLedger}
              theme={theme}
            />
          </div>
        </div>
      )}

      {/* Driver Ledger Modal */}
      {ledgerDriverId && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className={`w-full max-w-3xl max-h-[85vh] overflow-y-auto rounded-2xl border p-5 space-y-4 ${modalBg}`}>
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold">
                Driver Account Ledger · {driverLedgerRes?.data?.driver?.name || ''}
              </h3>
              <button type="button" onClick={() => setLedgerDriverId(null)} className="p-1 rounded-lg hover:bg-slate-500/20 cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <DataTable
              title="Driver Transactions"
              data={driverLedgerRes?.data?.transactions || []}
              columns={[
                { key: 'txn_date', header: 'Date', render: (r) => <span className="text-xs">{formatDate(r.txn_date)}</span> },
                { key: 'txn_type', header: 'Type', render: (r) => <span className="capitalize text-xs">{r.txn_type.replace(/_/g, ' ')}</span> },
                { key: 'payment_mode', header: 'Mode', render: (r) => <span className="uppercase text-xs">{r.payment_mode}</span> },
                { key: 'amount', header: 'Amount', render: (r) => <MoneyText amount={r.amount} /> },
                { key: 'notes', header: 'Notes', render: (r) => <span className="text-xs">{r.notes || '—'}</span> },
              ]}
              isLoading={loadingDrvLedger}
              theme={theme}
            />
          </div>
        </div>
      )}
    </div>
  );
}
