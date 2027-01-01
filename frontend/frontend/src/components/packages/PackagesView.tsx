import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  BedDouble,
  Building2,
  Calculator,
  CheckCircle2,
  Compass,
  Copy,
  Download,
  Edit3,
  Eye,
  FileText,
  Globe2,
  MapPin,
  Package as PackageIcon,
  Plus,
  Save,
  Search,
  Trash2,
  Truck,
  Utensils,
  X,
} from 'lucide-react';
import { generatePackageItineraryPdf, toPdfCompanyMeta } from '../../utils/pdfDocuments';
import DataTable, { ColumnDef } from '../common/DataTable';
import StatusBadge from '../common/StatusBadge';
import MoneyText from '../common/MoneyText';
import FormField from '../common/FormField';
import {
  PackageDayRecord,
  PackageRecord,
  PackageServiceRecord,
  useAddPackageCostMutation,
  useAddPackageDayMutation,
  useCalculatePackageMutation,
  useClonePackageMutation,
  useCreatePackageMutation,
  useDeletePackageCostMutation,
  useDeletePackageDayMutation,
  useDeletePackageMutation,
  usePackageDetailQuery,
  usePackagePreviewQuery,
  usePackagesQuery,
  useReorderPackageDaysMutation,
  useUpdatePackageCostMutation,
  useUpdatePackageDayMutation,
  useUpdatePackageMutation,
} from '../../api/useStep6Api';
import {
  HotelVendorRateRecord,
  useActivityRatesQuery,
  useDestinationsQuery,
  useHotelRatesQuery,
  useHotelsQuery,
  useTransportRatesQuery,
  useVendorsQuery,
} from '../../api/useStep4Api';
import { useTaxCodesQuery } from '../../api/useStep11Api';
import { useCompanyQuery } from '../../api/useFoundationApi';
import { useAuthStore } from '../../store/authStore';
import { formatINR, formatRoomAllocation } from '../../utils/formatters';
import { exportToExcelCSV, exportToPDF } from '../../utils/tableExport';
import { HOTEL_CATEGORY_OPTIONS, formatHotelCategoryLabel } from '../../constants/hotelCategories';

const MEAL_PLANS = ['EP', 'CP', 'MAP', 'AP'] as const;

export default function PackagesView() {
  const { theme, can, addToast } = useAuthStore();
  const isDark = theme === 'dark';

  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [starFilter, setStarFilter] = useState('');
  const [destRepoFilter, setDestRepoFilter] = useState('');
  const [page, setPage] = useState(1);

  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState({
    package_code: '',
    name: '',
    category: 'domestic' as 'domestic' | 'international',
    duration_days: 4,
    duration_nights: 3,
    hotel_category: '4_star',
    meal_plan: 'MAP',
  });

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [drawerTab, setDrawerTab] = useState<'details' | 'itinerary' | 'costing'>('details');
  const [previewId, setPreviewId] = useState<string | null>(null);

  // Editable package metadata state inside Drawer
  const [metaDraft, setMetaDraft] = useState({
    name: '',
    category: 'domestic' as 'domestic' | 'international',
    duration_days: 4,
    duration_nights: 3,
    hotel_category: '4_star',
    meal_plan: 'MAP',
    status: 'active',
  });

  // Day form (supports Add or Edit)
  const [editingDayId, setEditingDayId] = useState<string | null>(null);
  const [dayNo, setDayNo] = useState(1);
  const [dayDestId, setDayDestId] = useState('');
  const [dayHotelId, setDayHotelId] = useState('');
  const [dayHotelStarFilter, setDayHotelStarFilter] = useState('');
  const [dayTitle, setDayTitle] = useState('');
  const [dayMeals, setDayMeals] = useState('Breakfast & Dinner');
  const [dayTransport, setDayTransport] = useState('Private Sedan Cab');
  const [daySightseeing, setDaySightseeing] = useState('');
  const [dayDesc, setDayDesc] = useState('');

  // Cost form (supports Add or Edit)
  const [editingCostId, setEditingCostId] = useState<string | null>(null);
  const [svcType, setSvcType] = useState('hotel');
  const [svcVendorId, setSvcVendorId] = useState('');
  const [svcHotelId, setSvcHotelId] = useState('');
  const [svcVendorRateId, setSvcVendorRateId] = useState('');
  const [svcRoomCategory, setSvcRoomCategory] = useState('Deluxe Room');
  const [svcMealPlan, setSvcMealPlan] = useState('CP');
  const [svcVehicleCategory, setSvcVehicleCategory] = useState('');
  const [svcSeasonName, setSvcSeasonName] = useState('');
  const [svcDesc, setSvcDesc] = useState('');
  const [svcQty, setSvcQty] = useState('1');
  const [svcUnit, setSvcUnit] = useState('room');
  const [svcNights, setSvcNights] = useState(1);
  const [svcExtraPersons, setSvcExtraPersons] = useState(0);
  const [svcCost, setSvcCost] = useState('0.00');
  const [svcExtraRate, setSvcExtraRate] = useState('0.00');
  const [svcChildrenNoBed, setSvcChildrenNoBed] = useState(0);
  const [svcCnbRate, setSvcCnbRate] = useState('0.00');
  const [svcChildCount, setSvcChildCount] = useState(0);
  const [svcChildRate, setSvcChildRate] = useState('0.00');
  const [svcTaxCodeId, setSvcTaxCodeId] = useState('');

  // Pricing inputs (B2B / B2C)
  const [markup, setMarkup] = useState('');
  const [discount, setDiscount] = useState('');
  const [commission, setCommission] = useState('');

  const { data: listRes, isLoading, isError, refetch } = usePackagesQuery({
    search: search || undefined,
    category: catFilter || undefined,
    status: statusFilter || undefined,
    page,
    page_size: 20,
  });
  const { data: detailRes, isLoading: detailLoading } = usePackageDetailQuery(selectedId);
  const { data: previewRes } = usePackagePreviewQuery(previewId);
  const { data: companyRes } = useCompanyQuery(can('company', 'view'));

  // Supply Masters & Tax Codes for dynamic dropdowns
  const { data: destinationsRes } = useDestinationsQuery(can('suppliers', 'view'));
  const { data: hotelsRes } = useHotelsQuery(can('suppliers', 'view'));
  const { data: vendorsRes } = useVendorsQuery({ page_size: 100 }, can('suppliers', 'view'));
  const { data: hotelRatesRes } = useHotelRatesQuery({}, Boolean(selectedId));
  const { data: transportRatesRes } = useTransportRatesQuery({}, Boolean(selectedId));
  const { data: activityRatesRes } = useActivityRatesQuery({}, Boolean(selectedId));
  const { data: taxCodesRes } = useTaxCodesQuery();

  const destinations = destinationsRes?.data || [];
  const hotels = hotelsRes?.data || [];
  const vendors = vendorsRes?.data || [];
  const activeVendors = vendors.filter((v) => !v.status || v.status === 'active');
  const activeVendorIds = new Set(activeVendors.map((v) => v.id));
  const hotelRates: HotelVendorRateRecord[] = (hotelRatesRes?.data || []).filter((r) => !r.vendor_id || activeVendorIds.has(r.vendor_id));
  const transportRates: HotelVendorRateRecord[] = (transportRatesRes?.data || []).filter((r) => !r.vendor_id || activeVendorIds.has(r.vendor_id));
  const activityRates: HotelVendorRateRecord[] = (activityRatesRes?.data || []).filter((r) => !r.vendor_id || activeVendorIds.has(r.vendor_id));
  const taxCodes = taxCodesRes?.data || [];

  const createMut = useCreatePackageMutation();
  const updateMut = useUpdatePackageMutation();
  const deletePkgMut = useDeletePackageMutation();
  const addDayMut = useAddPackageDayMutation();
  const updateDayMut = useUpdatePackageDayMutation();
  const deleteDayMut = useDeletePackageDayMutation();
  const reorderMut = useReorderPackageDaysMutation();
  const addCostMut = useAddPackageCostMutation();
  const updateCostMut = useUpdatePackageCostMutation();
  const deleteCostMut = useDeletePackageCostMutation();
  const calcMut = useCalculatePackageMutation();
  const cloneMut = useClonePackageMutation();

  const packages = listRes?.data || [];
  const filteredRepoPackages = useMemo(
    () =>
      packages.filter((p) => {
        if (starFilter && (p.hotel_category || '').toLowerCase() !== starFilter) return false;
        if (destRepoFilter && !(p.destinations || []).some((d) => d.id === destRepoFilter || d.name === destRepoFilter)) return false;
        return true;
      }),
    [packages, starFilter, destRepoFilter]
  );
  const filteredDayHotels = useMemo(() => {
    return hotels
      .filter((h) => {
        if (dayDestId && h.destination_id !== dayDestId) return false;
        if (dayHotelStarFilter && h.category !== dayHotelStarFilter) return false;
        return true;
      })
      .sort((a, b) => a.category.localeCompare(b.category) || a.name.localeCompare(b.name));
  }, [hotels, dayDestId, dayHotelStarFilter]);
  const meta = listRes?.meta;
  const detail = detailRes?.data;
  const preview = previewRes?.data;
  const canSeeCosts = can('packages', 'reveal');

  const lastPkgIdRef = useRef<string | null>(null);
  const lastMetaSnapshotRef = useRef<string>('');
  const lastPricingSnapshotRef = useRef<string>('');
  const lastDaysCountRef = useRef<number>(-1);

  useEffect(() => {
    if (!detail) {
      lastPkgIdRef.current = null;
      lastMetaSnapshotRef.current = '';
      lastPricingSnapshotRef.current = '';
      lastDaysCountRef.current = -1;
      return;
    }

    const pkgChanged = lastPkgIdRef.current !== detail.id;
    const metaSnapshot = JSON.stringify([
      detail.id,
      detail.name,
      detail.category,
      detail.duration_days,
      detail.duration_nights,
      detail.hotel_category || '4_star',
      detail.meal_plan || 'MAP',
      detail.status,
    ]);
    const pricingSnapshot = JSON.stringify([
      detail.id,
      detail.markup ?? '0.00',
      detail.discount ?? '0.00',
      detail.commission ?? '0.00',
    ]);

    if (pkgChanged || lastMetaSnapshotRef.current !== metaSnapshot) {
      setMetaDraft({
        name: detail.name,
        category: detail.category,
        duration_days: detail.duration_days,
        duration_nights: detail.duration_nights,
        hotel_category: detail.hotel_category || '4_star',
        meal_plan: detail.meal_plan || 'MAP',
        status: detail.status,
      });
      lastMetaSnapshotRef.current = metaSnapshot;
    }

    if (pkgChanged || lastPricingSnapshotRef.current !== pricingSnapshot) {
      setMarkup(detail.markup ?? '0.00');
      setDiscount(detail.discount ?? '0.00');
      setCommission(detail.commission ?? '0.00');
      lastPricingSnapshotRef.current = pricingSnapshot;
    }

    if (pkgChanged) {
      setEditingDayId(null);
      setEditingCostId(null);
      setSvcNights(detail.duration_nights > 0 ? detail.duration_nights : Math.max(1, detail.duration_days || 1));
    }

    const nextDaysCount = detail.days?.length || 0;
    if (pkgChanged || lastDaysCountRef.current !== nextDaysCount) {
      if (!editingDayId || pkgChanged) {
        setDayNo(nextDaysCount + 1);
      }
      lastDaysCountRef.current = nextDaysCount;
    }

    lastPkgIdRef.current = detail.id;
  }, [detail, editingDayId]);

  const isMetaDirty = Boolean(
    detail &&
      (metaDraft.name.trim() !== detail.name ||
        metaDraft.category !== detail.category ||
        Number(metaDraft.duration_days) !== Number(detail.duration_days) ||
        Number(metaDraft.duration_nights) !== Number(detail.duration_nights) ||
        (metaDraft.hotel_category || '4_star') !== (detail.hotel_category || '4_star') ||
        (metaDraft.meal_plan || 'MAP') !== (detail.meal_plan || 'MAP') ||
        metaDraft.status !== detail.status)
  );

  const isPricingDirty = Boolean(
    detail &&
      canSeeCosts &&
      (Number(markup || 0).toFixed(2) !== Number(detail.markup ?? 0).toFixed(2) ||
        Number(discount || 0).toFixed(2) !== Number(detail.discount ?? 0).toFixed(2) ||
        Number(commission || 0).toFixed(2) !== Number(detail.commission ?? 0).toFixed(2))
  );

  const hasDraftCostInput = Boolean(
    editingCostId ||
      svcDesc.trim() !== '' ||
      Number(svcCost || 0) > 0 ||
      Number(svcExtraRate || 0) > 0 ||
      Number(svcCnbRate || 0) > 0 ||
      Number(svcChildRate || 0) > 0
  );

  const handleSavePackage = async (activate = false) => {
    if (!detail) return;
    const cleanName = metaDraft.name.trim();
    if (!cleanName) {
      addToast('Package Name is required.', 'error');
      return;
    }
    const cleanDays = Math.min(90, Math.max(1, Number(metaDraft.duration_days) || 1));
    const cleanNights = Math.min(90, Math.max(0, Number(metaDraft.duration_nights) || 0));
    const pricingPayload = canSeeCosts
      ? {
          markup: String(Math.max(0, Number(markup || 0))),
          discount: String(Math.max(0, Number(discount || 0))),
          commission: String(Math.max(0, Number(commission || 0))),
        }
      : {};
    try {
      await updateMut.mutateAsync({
        id: detail.id,
        payload: {
          ...metaDraft,
          name: cleanName,
          duration_days: cleanDays,
          duration_nights: cleanNights,
          ...(activate ? { status: 'active', approval_status: 'approved' } : {}),
          ...pricingPayload,
        },
      });
      addToast(
        activate ? 'Package updated, approved & set Active.' : 'Package details & pricing updated.',
        'success'
      );
    } catch (err: unknown) {
      addToast(err instanceof Error ? err.message : 'Update failed', 'error');
    }
  };

  const kpis = useMemo(() => {
    const active = packages.filter((p) => p.status === 'active').length;
    const domestic = packages.filter((p) => p.category === 'domestic').length;
    const intl = packages.filter((p) => p.category === 'international').length;
    return { total: meta?.total ?? packages.length, active, domestic, intl };
  }, [packages, meta?.total]);

  const resetDayForm = (nextDayNo: number) => {
    setEditingDayId(null);
    setDayNo(nextDayNo);
    setDayDestId('');
    setDayHotelId('');
    setDayTitle('');
    setDayMeals('Breakfast & Dinner');
    setDayTransport('Private Sedan Cab');
    setDaySightseeing('');
    setDayDesc('');
  };

  const resetCostForm = () => {
    setEditingCostId(null);
    setSvcType('hotel');
    setSvcVendorId('');
    setSvcHotelId('');
    setSvcVendorRateId('');
    setSvcRoomCategory('Deluxe Room');
    setSvcMealPlan('CP');
    setSvcVehicleCategory('');
    setSvcSeasonName('');
    setSvcDesc('');
    setSvcQty('1');
    setSvcUnit('room');
    setSvcNights(detail?.duration_nights ? Math.max(1, detail.duration_nights) : 1);
    setSvcExtraPersons(0);
    setSvcCost('0.00');
    setSvcExtraRate('0.00');
    setSvcChildrenNoBed(0);
    setSvcCnbRate('0.00');
    setSvcChildCount(0);
    setSvcChildRate('0.00');
    setSvcTaxCodeId('');
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await createMut.mutateAsync(form);
      setFormOpen(false);
      setForm({
        package_code: '',
        name: '',
        category: 'domestic',
        duration_days: 4,
        duration_nights: 3,
        hotel_category: '4_star',
        meal_plan: 'MAP',
      });
      setSelectedId(res.data.id);
      addToast('Package created! Now add itinerary days and costing.', 'success');
    } catch (err: unknown) {
      addToast(err instanceof Error ? err.message : 'Failed to create package', 'error');
    }
  };

  const handleMoveDay = async (idx: number, dir: -1 | 1) => {
    if (!detail) return;
    const ids = detail.days.map((d) => d.id);
    const target = idx + dir;
    if (target < 0 || target >= ids.length) return;
    const copy = [...ids];
    const tmp = copy[idx];
    copy[idx] = copy[target];
    copy[target] = tmp;
    try {
      await reorderMut.mutateAsync({ id: detail.id, day_ids: copy });
      addToast('Itinerary days reordered.', 'info');
    } catch (err: unknown) {
      addToast(err instanceof Error ? err.message : 'Reorder failed', 'error');
    }
  };

  const handleDaySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!detail) return;
    const destName = destinations.find((d) => d.id === dayDestId)?.name;
    const hotelName = hotels.find((h) => h.id === dayHotelId)?.name;
    const resolvedTitle =
      dayTitle.trim() ||
      (destName ? `Day ${dayNo} · ${destName}` : hotelName ? `Day ${dayNo} · ${hotelName}` : '');
    if (!resolvedTitle) {
      addToast('Enter a Day Title or select a Destination / Hotel first.', 'error');
      return;
    }
    const payload = {
      ...(editingDayId ? {} : { day_no: Math.max(1, Number(dayNo || 1)) }),
      destination_id: dayDestId || null,
      hotel_id: dayHotelId || null,
      title: resolvedTitle,
      meals: dayMeals || null,
      transport: dayTransport || null,
      sightseeing: daySightseeing || null,
      description: dayDesc || null,
    };
    try {
      if (editingDayId) {
        await updateDayMut.mutateAsync({ packageId: detail.id, dayId: editingDayId, payload });
        addToast(`Day ${dayNo} updated.`, 'success');
      } else {
        await addDayMut.mutateAsync({ id: detail.id, payload });
        addToast(`Day ${dayNo} added.`, 'success');
      }
      resetDayForm(editingDayId ? detail.days.length + 1 : dayNo + 1);
    } catch (err: unknown) {
      addToast(err instanceof Error ? err.message : 'Failed to save day', 'error');
    }
  };

  const handleEditDay = (d: PackageDayRecord) => {
    setEditingDayId(d.id);
    setDayNo(d.day_no);
    setDayDestId(d.destination_id || '');
    setDayHotelId(d.hotel_id || '');
    setDayTitle(d.title || '');
    setDayMeals(d.meals || '');
    setDayTransport(d.transport || '');
    setDaySightseeing(d.sightseeing || '');
    setDayDesc(d.description || '');
  };

  const handleCostSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!detail) return;
    const isHotelSvc = svcType === 'hotel';
    const isTransportSvc = svcType === 'transport';
    const isActivitySvc = svcType === 'activity';
    const selectedVendorName = vendors.find((v) => v.id === svcVendorId)?.name || '';
    const autoDescription = (() => {
      if (svcDesc.trim()) return svcDesc.trim();
      const prefix = selectedVendorName ? `${selectedVendorName} · ` : '';
      if (isHotelSvc) {
        return `${prefix}${svcRoomCategory || 'Hotel Room'} (${svcMealPlan || 'CP'})`;
      }
      if (isTransportSvc) {
        return `${prefix}${svcVehicleCategory || 'Private Vehicle'}${svcSeasonName ? ` (${svcSeasonName})` : ''}`;
      }
      if (isActivitySvc) {
        return `${prefix}Activity${svcSeasonName ? ` (${svcSeasonName})` : ''}`;
      }
      return `${prefix}${svcType.charAt(0).toUpperCase() + svcType.slice(1)} Service`;
    })();
    const resolvedQty = Math.max(0.01, Number(svcQty || 1));
    const resolvedNights = Math.max(1, Number(svcNights || 1));
    const resolvedUnitCost = Math.max(0, Number(svcCost || 0));
    const payload = {
      service_type: svcType,
      vendor_id: svcVendorId || null,
      hotel_id: isHotelSvc ? (svcHotelId || null) : null,
      vendor_rate_id: (isHotelSvc || isTransportSvc || isActivitySvc) ? (svcVendorRateId || null) : null,
      tax_code_id: svcTaxCodeId || null,
      description: autoDescription,
      room_category: isHotelSvc ? (svcRoomCategory || null) : null,
      meal_plan: isHotelSvc ? (svcMealPlan || null) : null,
      vehicle_category: isTransportSvc ? (svcVehicleCategory || null) : null,
      season_name: (isHotelSvc || isTransportSvc || isActivitySvc) ? (svcSeasonName || null) : null,
      quantity: String(resolvedQty),
      unit: svcUnit || 'unit',
      nights_days: resolvedNights,
      extra_persons: isHotelSvc ? Math.max(0, Number(svcExtraPersons || 0)) : 0,
      unit_cost: String(resolvedUnitCost),
      extra_person_rate: isHotelSvc ? Math.max(0, Number(svcExtraRate || 0)) : 0,
      children_no_bed: isHotelSvc ? Math.max(0, Number(svcChildrenNoBed || 0)) : 0,
      child_count: isActivitySvc ? Math.max(0, Number(svcChildCount || 0)) : 0,
      child_without_bed_rate: isHotelSvc ? Math.max(0, Number(svcCnbRate || 0)) : 0,
      child_rate: isActivitySvc ? Math.max(0, Number(svcChildRate || 0)) : 0,
    };
    try {
      if (editingCostId) {
        await updateCostMut.mutateAsync({ packageId: detail.id, serviceId: editingCostId, payload });
        addToast('Cost line updated & totals recalculated.', 'success');
      } else {
        await addCostMut.mutateAsync({ id: detail.id, payload });
        addToast('Service cost added & totals recalculated.', 'success');
      }
      resetCostForm();
    } catch (err: unknown) {
      addToast(err instanceof Error ? err.message : 'Failed to save cost', 'error');
    }
  };

  const handleEditCost = (s: PackageServiceRecord) => {
    setEditingCostId(s.id);
    setSvcType(s.service_type);
    setSvcVendorId(s.vendor_id || '');
    setSvcHotelId(s.hotel_id || '');
    setSvcVendorRateId(s.vendor_rate_id || '');
    setSvcRoomCategory(s.room_category || 'Deluxe Room');
    setSvcMealPlan(s.meal_plan || 'CP');
    setSvcVehicleCategory(s.vehicle_category || '');
    setSvcSeasonName(s.season_name || '');
    setSvcDesc(s.description);
    setSvcQty(String(s.quantity));
    setSvcUnit(s.unit || 'unit');
    setSvcNights(Number(s.nights_days || 1));
    setSvcExtraPersons(Number(s.extra_persons || 0));
    setSvcCost(String(s.unit_cost));
    setSvcExtraRate(String(s.extra_person_rate ?? '0.00'));
    setSvcChildrenNoBed(Number(s.children_no_bed || 0));
    setSvcCnbRate(String(s.child_without_bed_rate ?? '0.00'));
    setSvcChildCount(Number(s.child_count || 0));
    setSvcChildRate(String(s.child_rate ?? '0.00'));
    setSvcTaxCodeId(s.tax_code_id || '');
  };

  const downloadClientPdf = () => {
    if (!preview) return;
    generatePackageItineraryPdf(preview, toPdfCompanyMeta(companyRes?.data));
  };

  const columns: ColumnDef<PackageRecord>[] = [
    {
      key: 'package_code',
      label: 'Code',
      render: (p) => (
        <button
          type="button"
          onClick={() => setSelectedId(p.id)}
          className="font-mono font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
        >
          {p.package_code}
        </button>
      ),
    },
    {
      key: 'name',
      label: 'Package',
      render: (p) => (
        <div>
          <div className="font-semibold">{p.name}</div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 capitalize">
            {p.category} · {p.duration_days}D/{p.duration_nights}N · {p.meal_plan || 'MAP'}
          </div>
        </div>
      ),
    },
    {
      key: 'selling_price',
      label: 'B2B / Selling Price',
      render: (p) => (
        <div>
          <MoneyText value={p.selling_price} className="font-bold text-emerald-600 dark:text-emerald-400" />
          {canSeeCosts && p.commission && Number(p.commission) > 0 && (
            <div className="text-[10px] text-slate-500 dark:text-slate-400 font-mono">
              B2C: {formatINR(Number(p.selling_price) + Number(p.commission))}
            </div>
          )}
        </div>
      ),
    },
    { key: 'status', label: 'Status', render: (p) => <StatusBadge status={p.status} /> },
    {
      key: 'actions',
      label: 'Actions',
      className: 'text-right',
      render: (p) => (
        <div className="flex items-center justify-end gap-1">
          <button
            type="button"
            onClick={() => setSelectedId(p.id)}
            title="Open Package & Costing Builder"
            className="p-1.5 rounded-lg hover:bg-blue-500/10 text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 cursor-pointer"
          >
            <Eye className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setPreviewId(p.id)}
            title="Client & Partner Preview"
            className="p-1.5 rounded-lg hover:bg-emerald-500/10 text-slate-500 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 cursor-pointer"
          >
            <FileText className="h-3.5 w-3.5" />
          </button>
          {can('packages', 'create') && (
            <button
              type="button"
              onClick={async () => {
                try {
                  await cloneMut.mutateAsync({
                    id: p.id,
                    package_code: `${p.package_code}-C${Math.floor(Math.random() * 90 + 10)}`,
                  });
                  addToast('Package & days cloned to draft.', 'success');
                } catch (err: unknown) {
                  addToast(err instanceof Error ? err.message : 'Clone failed', 'error');
                }
              }}
              title="Clone Package"
              className="p-1.5 rounded-lg hover:bg-amber-500/10 text-slate-500 dark:text-slate-400 hover:text-amber-600 dark:hover:text-amber-400 cursor-pointer"
            >
              <Copy className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      ),
    },
  ];

  const exportCols = [
    { key: 'package_code', label: 'Code' },
    { key: 'name', label: 'Name' },
    { key: 'category', label: 'Category' },
    { key: 'duration_days', label: 'Days' },
    { key: 'selling_price', label: 'Selling Price (INR)', accessor: (p: PackageRecord) => formatINR(p.selling_price) },
    { key: 'status', label: 'Status' },
  ];

  const cardBg = isDark ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900';
  const subCardBg = isDark ? 'bg-slate-950/70 border-slate-800 text-slate-100' : 'bg-slate-50 border-slate-200 text-slate-900';
  const inputBg = isDark ? 'bg-slate-950 border-slate-700 text-slate-100' : 'bg-white border-slate-300 text-slate-900';
  const secBtnCls = isDark
    ? 'border-slate-700 bg-slate-800 text-slate-100 hover:bg-slate-700'
    : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50';
  const borderCls = isDark ? 'border-slate-800' : 'border-slate-200';

  const b2cRetailPreview = detail
    ? Number(detail.totals?.selling_price ?? detail.selling_price ?? 0) + Number(commission || detail.commission || 0)
    : 0;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold font-display flex items-center gap-2.5">
            <PackageIcon className="h-6 w-6 text-blue-500" />
            Packages & Itinerary Builder
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Dynamic master templates · Day-by-day DB itineraries, B2B/B2C server-side bcmath costing, and client-safe PDF preview.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => exportToExcelCSV('just-tours-packages', exportCols, packages)}
            className={`px-3 py-2 rounded-xl border text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition ${secBtnCls}`}
          >
            <Download className="h-3.5 w-3.5" /> Excel
          </button>
          <button
            type="button"
            onClick={() => exportToPDF('Packages', 'just-tours-packages', exportCols, packages)}
            className={`px-3 py-2 rounded-xl border text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition ${secBtnCls}`}
          >
            <FileText className="h-3.5 w-3.5" /> PDF
          </button>
          {can('packages', 'create') && (
            <button
              type="button"
              onClick={() => setFormOpen(true)}
              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer shadow-xs"
            >
              <Plus className="h-4 w-4" /> Add Package
            </button>
          )}
        </div>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Total Packages', val: kpis.total, icon: PackageIcon, tone: 'text-blue-600 dark:text-blue-400' },
          { label: 'Active Ready', val: kpis.active, icon: CheckCircle2, tone: 'text-emerald-600 dark:text-emerald-400' },
          { label: 'Domestic', val: kpis.domestic, icon: MapPin, tone: 'text-amber-600 dark:text-amber-400' },
          { label: 'International', val: kpis.intl, icon: Globe2, tone: 'text-indigo-600 dark:text-indigo-400' },
        ].map((k) => {
          const Icon = k.icon;
          return (
            <div key={k.label} className={`rounded-2xl border p-3.5 flex items-center justify-between ${cardBg}`}>
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  {k.label}
                </div>
                <div className={`text-xl font-bold font-mono mt-0.5 ${k.tone}`}>{k.val}</div>
              </div>
              <Icon className={`h-5 w-5 opacity-75 ${k.tone}`} />
            </div>
          );
        })}
      </div>

      {/* Filters */}
      <div className={`p-3 rounded-2xl border flex flex-wrap items-center gap-2 ${cardBg}`}>
        <div className="relative flex-1 min-w-[200px] max-w-xs">
          <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-2.5" />
          <input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search package code or name..."
            className={`w-full pl-9 pr-3 py-1.5 rounded-xl border text-xs ${inputBg}`}
          />
        </div>
        <select
          value={catFilter}
          onChange={(e) => {
            setCatFilter(e.target.value);
            setPage(1);
          }}
          className={`px-3 py-1.5 rounded-xl border text-xs ${inputBg}`}
        >
          <option value="">All Categories</option>
          <option value="domestic">Domestic</option>
          <option value="international">International</option>
        </select>
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className={`px-3 py-1.5 rounded-xl border text-xs ${inputBg}`}
        >
          <option value="">All Statuses</option>
          <option value="active">Active</option>
          <option value="draft">Draft</option>
          <option value="inactive">Inactive</option>
        </select>
        <select
          value={starFilter}
          onChange={(e) => setStarFilter(e.target.value)}
          className={`px-3 py-1.5 rounded-xl border text-xs ${inputBg}`}
        >
          <option value="">All Star Categories</option>
          {HOTEL_CATEGORY_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        {destinations.length > 0 && (
          <select
            value={destRepoFilter}
            onChange={(e) => setDestRepoFilter(e.target.value)}
            className={`px-3 py-1.5 rounded-xl border text-xs ${inputBg}`}
          >
            <option value="">All Destinations</option>
            {destinations.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
        )}
      </div>

      <DataTable
        columns={columns}
        data={filteredRepoPackages}
        isLoading={isLoading}
        isError={isError}
        onRetry={refetch}
        currentPage={meta?.current_page || 1}
        totalPages={meta?.last_page || 1}
        totalRecords={meta?.total || 0}
        onPageChange={setPage}
        theme={theme}
      />

      {/* Create Package Modal */}
      {formOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className={`w-full max-w-lg rounded-2xl border p-6 shadow-2xl ${cardBg}`}>
            <div className={`flex items-center justify-between pb-3 border-b ${borderCls}`}>
              <h2 className="text-base font-bold font-display">New Package Template</h2>
              <button type="button" onClick={() => setFormOpen(false)} className="cursor-pointer">
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="mt-4 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <FormField label="Package Code" required>
                  <input
                    required
                    value={form.package_code}
                    onChange={(e) => setForm({ ...form, package_code: e.target.value.toUpperCase() })}
                    placeholder="PKG-GOA-04"
                    className={`w-full px-3 py-2 rounded-xl border text-xs font-mono ${inputBg}`}
                  />
                </FormField>
                <FormField label="Category" required>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value as 'domestic' | 'international' })}
                    className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`}
                  >
                    <option value="domestic">Domestic</option>
                    <option value="international">International</option>
                  </select>
                </FormField>
                <FormField label="Package Name" required className="col-span-2">
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g. Rajasthan Royal Heritage 5N/6D"
                    className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`}
                  />
                </FormField>
                <FormField label="Days" required>
                  <input
                    type="number"
                    min={1}
                    required
                    value={form.duration_days}
                    onChange={(e) => setForm({ ...form, duration_days: Number(e.target.value) })}
                    className={`w-full px-3 py-2 rounded-xl border text-xs font-mono ${inputBg}`}
                  />
                </FormField>
                <FormField label="Nights" required>
                  <input
                    type="number"
                    min={0}
                    required
                    value={form.duration_nights}
                    onChange={(e) => setForm({ ...form, duration_nights: Number(e.target.value) })}
                    className={`w-full px-3 py-2 rounded-xl border text-xs font-mono ${inputBg}`}
                  />
                </FormField>
                <FormField label="Hotel Category">
                  <select
                    value={form.hotel_category}
                    onChange={(e) => setForm({ ...form, hotel_category: e.target.value })}
                    className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`}
                  >
                    {HOTEL_CATEGORY_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </FormField>
                <FormField label="Default Meal Plan">
                  <select
                    value={form.meal_plan}
                    onChange={(e) => setForm({ ...form, meal_plan: e.target.value })}
                    className={`w-full px-3 py-2 rounded-xl border text-xs ${inputBg}`}
                  >
                    {MEAL_PLANS.map((mp) => (
                      <option key={mp} value={mp}>
                        {mp}
                      </option>
                    ))}
                  </select>
                </FormField>
              </div>
              <div className={`flex justify-end gap-2 pt-3 border-t ${borderCls}`}>
                <button type="button" onClick={() => setFormOpen(false)} className="px-3 py-1.5 text-xs text-slate-500">
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createMut.isPending}
                  className="px-4 py-1.5 rounded-xl bg-blue-600 text-white text-xs font-semibold cursor-pointer"
                >
                  Create Package
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Package Builder Drawer */}
      {selectedId && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex justify-end">
          <div className={`w-full max-w-5xl h-full border-l flex flex-col overflow-hidden ${cardBg}`}>
            {detailLoading || !detail ? (
              <div className="py-24 text-center text-xs text-slate-400">Loading package builder from database...</div>
            ) : (
              <>
                {/* Sticky Drawer Header */}
                <div
                  className={`sticky top-0 z-20 px-6 py-4 border-b flex flex-wrap items-center justify-between gap-3 shrink-0 ${
                    isDark ? 'bg-slate-900/95 border-slate-800' : 'bg-white/95 border-slate-200'
                  } backdrop-blur-sm`}
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2 py-0.5 rounded-md bg-blue-600/10 text-blue-600 dark:text-blue-400 font-mono text-[11px] font-bold">
                        {detail.package_code}
                      </span>
                      <h2 className="text-lg font-bold font-display truncate">{metaDraft.name || detail.name}</h2>
                      <StatusBadge status={detail.status} />
                      {detail.approval_status && <StatusBadge status={detail.approval_status} />}
                      {(isMetaDirty || isPricingDirty) && (
                        <span className="px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400 text-[10px] font-semibold">
                          Unsaved Changes
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 flex flex-wrap items-center gap-2">
                      <span className="font-mono font-semibold">
                        {metaDraft.duration_days}D/{metaDraft.duration_nights}N
                      </span>
                      <span>·</span>
                      <span className="capitalize">{metaDraft.category}</span>
                      <span>·</span>
                      <span>{formatHotelCategoryLabel(metaDraft.hotel_category)}</span>
                      <span>·</span>
                      <span>{metaDraft.meal_plan || 'MAP'}</span>
                      <span>·</span>
                      <span>
                        B2B Selling:{' '}
                        <MoneyText value={detail.selling_price} className="text-emerald-600 dark:text-emerald-400 font-bold" />
                      </span>
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setPreviewId(detail.id)}
                      className={`px-3 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5 ${secBtnCls}`}
                    >
                      <FileText className="h-3.5 w-3.5" /> Client Preview
                    </button>
                    {can('packages', 'edit') && (
                      <>
                        <button
                          type="button"
                          disabled={updateMut.isPending}
                          onClick={() => handleSavePackage(false)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5 transition ${
                            isMetaDirty || isPricingDirty
                              ? 'bg-blue-600 hover:bg-blue-500 text-white shadow-xs'
                              : `border ${secBtnCls}`
                          } disabled:opacity-50`}
                        >
                          <Save className="h-3.5 w-3.5" />
                          {updateMut.isPending ? 'Saving...' : 'Save Changes'}
                        </button>
                        <button
                          type="button"
                          disabled={updateMut.isPending}
                          onClick={() => handleSavePackage(true)}
                          className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Save & Activate
                        </button>
                        <button
                          type="button"
                          disabled={deletePkgMut.isPending}
                          onClick={async () => {
                            try {
                              await deletePkgMut.mutateAsync(detail.id);
                              setSelectedId(null);
                              addToast('Package moved to archive.', 'info');
                            } catch (err: unknown) {
                              addToast(err instanceof Error ? err.message : 'Delete failed', 'error');
                            }
                          }}
                          title="Delete Package"
                          className="p-1.5 rounded-xl border border-rose-500/40 text-rose-500 hover:bg-rose-500/10 disabled:opacity-50 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </>
                    )}
                    <button
                      type="button"
                      onClick={() => setSelectedId(null)}
                      className={`p-1.5 rounded-xl border ${secBtnCls} cursor-pointer`}
                      title="Close Builder"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Section Tabs */}
                <div className={`px-6 py-2.5 border-b flex flex-wrap items-center gap-1.5 ${borderCls} ${isDark ? 'bg-slate-900/60' : 'bg-slate-50/70'}`}>
                  <button
                    type="button"
                    onClick={() => setDrawerTab('details')}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-all ${
                      drawerTab === 'details'
                        ? 'bg-blue-600 text-white shadow-xs'
                        : isDark
                        ? 'text-slate-300 hover:bg-slate-800'
                        : 'text-slate-600 hover:bg-white hover:text-slate-900'
                    }`}
                  >
                    <PackageIcon className="h-3.5 w-3.5" /> 1. Package Details
                  </button>
                  <button
                    type="button"
                    onClick={() => setDrawerTab('itinerary')}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-all ${
                      drawerTab === 'itinerary'
                        ? 'bg-blue-600 text-white shadow-xs'
                        : isDark
                        ? 'text-slate-300 hover:bg-slate-800'
                        : 'text-slate-600 hover:bg-white hover:text-slate-900'
                    }`}
                  >
                    <Compass className="h-3.5 w-3.5" /> 2. Itinerary ({detail.days.length}/{metaDraft.duration_days})
                  </button>
                  {canSeeCosts && (
                    <button
                      type="button"
                      onClick={() => setDrawerTab('costing')}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-all ${
                        drawerTab === 'costing'
                          ? 'bg-blue-600 text-white shadow-xs'
                          : isDark
                          ? 'text-slate-300 hover:bg-slate-800'
                          : 'text-slate-600 hover:bg-white hover:text-slate-900'
                      }`}
                    >
                      <Calculator className="h-3.5 w-3.5" /> 3. Costing &amp; Pricing ({(detail.services || []).length})
                    </button>
                  )}
                </div>

                {/* Scrollable Body */}
                <div className="flex-1 overflow-y-auto p-6 space-y-6">
                  {/* Section 1: Package Details & Configuration */}
                  {drawerTab === 'details' && can('packages', 'edit') && (
                    <section className={`p-4 rounded-2xl border space-y-3 ${subCardBg}`}>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 flex items-center gap-2">
                          <PackageIcon className="h-4 w-4 text-blue-500" />
                          Package Details & Configuration
                        </h3>
                        {isMetaDirty && (
                          <span className="text-[11px] font-medium text-amber-600 dark:text-amber-400">
                            Edited — click Update Details to save
                          </span>
                        )}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 text-xs">
                        <label className="sm:col-span-5 space-y-1">
                          <span className="text-[10px] font-bold uppercase text-slate-500">Package Name *</span>
                          <input
                            value={metaDraft.name}
                            onChange={(e) => setMetaDraft((p) => ({ ...p, name: e.target.value }))}
                            placeholder="e.g. Goa Beach Retreat 4D/3N"
                            className={`w-full px-3 py-2 rounded-xl border ${inputBg}`}
                          />
                        </label>
                        <label className="sm:col-span-3 space-y-1">
                          <span className="text-[10px] font-bold uppercase text-slate-500">Category</span>
                          <select
                            value={metaDraft.category}
                            onChange={(e) => setMetaDraft((p) => ({ ...p, category: e.target.value as 'domestic' | 'international' }))}
                            className={`w-full px-2.5 py-2 rounded-xl border ${inputBg}`}
                          >
                            <option value="domestic">Domestic</option>
                            <option value="international">International</option>
                          </select>
                        </label>
                        <label className="sm:col-span-2 space-y-1">
                          <span className="text-[10px] font-bold uppercase text-slate-500">Hotel Category</span>
                          <select
                            value={metaDraft.hotel_category}
                            onChange={(e) => setMetaDraft((p) => ({ ...p, hotel_category: e.target.value }))}
                            className={`w-full px-2.5 py-2 rounded-xl border ${inputBg}`}
                          >
                            {HOTEL_CATEGORY_OPTIONS.map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                {opt.label}
                              </option>
                            ))}
                          </select>
                        </label>
                        <label className="sm:col-span-2 space-y-1">
                          <span className="text-[10px] font-bold uppercase text-slate-500">Meal Plan</span>
                          <select
                            value={metaDraft.meal_plan}
                            onChange={(e) => setMetaDraft((p) => ({ ...p, meal_plan: e.target.value }))}
                            className={`w-full px-2.5 py-2 rounded-xl border ${inputBg}`}
                          >
                            {MEAL_PLANS.map((mp) => (
                              <option key={mp} value={mp}>
                                {mp}
                              </option>
                            ))}
                          </select>
                        </label>

                        <label className="sm:col-span-2 space-y-1">
                          <span className="text-[10px] font-bold uppercase text-slate-500">Days *</span>
                          <input
                            type="number"
                            min={1}
                            max={90}
                            value={metaDraft.duration_days}
                            onChange={(e) =>
                              setMetaDraft((p) => ({ ...p, duration_days: Math.max(1, Number(e.target.value) || 1) }))
                            }
                            className={`w-full px-3 py-2 rounded-xl border font-mono ${inputBg}`}
                          />
                        </label>
                        <label className="sm:col-span-2 space-y-1">
                          <span className="text-[10px] font-bold uppercase text-slate-500">Nights</span>
                          <input
                            type="number"
                            min={0}
                            max={90}
                            value={metaDraft.duration_nights}
                            onChange={(e) =>
                              setMetaDraft((p) => ({ ...p, duration_nights: Math.max(0, Number(e.target.value) || 0) }))
                            }
                            className={`w-full px-3 py-2 rounded-xl border font-mono ${inputBg}`}
                          />
                        </label>
                        <label className="sm:col-span-4 space-y-1">
                          <span className="text-[10px] font-bold uppercase text-slate-500">Workflow Status</span>
                          <select
                            value={metaDraft.status}
                            onChange={(e) => setMetaDraft((p) => ({ ...p, status: e.target.value }))}
                            className={`w-full px-2.5 py-2 rounded-xl border ${inputBg}`}
                          >
                            <option value="active">Active</option>
                            <option value="draft">Draft</option>
                            <option value="inactive">Inactive</option>
                          </select>
                        </label>
                        <div className="sm:col-span-4 flex items-end justify-end">
                          <button
                            type="button"
                            disabled={updateMut.isPending}
                            onClick={() => handleSavePackage(false)}
                            className="w-full px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-semibold cursor-pointer inline-flex items-center justify-center gap-1.5"
                          >
                            <Save className="h-3.5 w-3.5" />
                            {updateMut.isPending ? 'Updating...' : 'Update Details'}
                          </button>
                        </div>
                      </div>
                    </section>
                  )}

                  {drawerTab === 'details' && (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      <div className={`p-4 rounded-2xl border ${subCardBg}`}>
                        <div className="text-xs text-slate-500 dark:text-slate-400">Duration</div>
                        <div className="text-lg font-bold mt-1">{metaDraft.duration_days}D / {metaDraft.duration_nights}N</div>
                      </div>
                      <div className={`p-4 rounded-2xl border ${subCardBg}`}>
                        <div className="text-xs text-slate-500 dark:text-slate-400">Itinerary Days</div>
                        <div className="text-lg font-bold mt-1">{detail.days.length} / {metaDraft.duration_days}</div>
                      </div>
                      {canSeeCosts && (
                        <>
                          <div className={`p-4 rounded-2xl border ${subCardBg}`}>
                            <div className="text-xs text-slate-500 dark:text-slate-400">B2B Partner Net</div>
                            <MoneyText value={detail.totals.selling_price} className="text-lg font-bold font-mono text-emerald-600 dark:text-emerald-400 mt-1 block" />
                          </div>
                          <div className={`p-4 rounded-2xl border ${subCardBg}`}>
                            <div className="text-xs text-slate-500 dark:text-slate-400">B2C Retail Rate</div>
                            <MoneyText value={b2cRetailPreview} className="text-lg font-bold font-mono text-blue-600 dark:text-blue-400 mt-1 block" />
                          </div>
                        </>
                      )}
                    </div>
                  )}

                {/* Section 2: Day-by-Day Itinerary */}
                {drawerTab === 'itinerary' && (
                <section className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Compass className="h-4 w-4 text-sky-500" />
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                        Day-by-Day Itinerary ({detail.days.length} / {metaDraft.duration_days} Days)
                      </h3>
                    </div>
                    {editingDayId && (
                      <button
                        type="button"
                        onClick={() => resetDayForm(detail.days.length + 1)}
                        className="text-xs font-semibold text-blue-500 hover:underline cursor-pointer"
                      >
                        Cancel Editing Day
                      </button>
                    )}
                  </div>

                  {can('packages', 'edit') && (
                    <form
                      onSubmit={handleDaySubmit}
                      className={`grid grid-cols-1 sm:grid-cols-12 gap-3 p-4 rounded-2xl border text-xs ${subCardBg}`}
                    >
                      <label className="sm:col-span-2 space-y-1">
                        <span className="text-[10px] font-bold uppercase text-slate-500">Day #</span>
                        <input
                          type="number"
                          min={1}
                          required
                          disabled={Boolean(editingDayId)}
                          value={dayNo}
                          onChange={(e) => setDayNo(Number(e.target.value))}
                          className={`w-full px-3 py-2 rounded-xl border font-mono ${inputBg}`}
                        />
                      </label>
                      <label className="sm:col-span-5 space-y-1">
                        <span className="text-[10px] font-bold uppercase text-slate-500">Destination</span>
                        <select
                          value={dayDestId}
                          onChange={(e) => {
                            const nextDest = e.target.value;
                            setDayDestId(nextDest);
                            if (nextDest && dayHotelId) {
                              const currentHotel = hotels.find((h) => h.id === dayHotelId);
                              if (currentHotel && currentHotel.destination_id !== nextDest) {
                                setDayHotelId('');
                              }
                            }
                          }}
                          className={`w-full px-2.5 py-2 rounded-xl border ${inputBg}`}
                        >
                          <option value="">Select Destination (DB Master)</option>
                          {destinations.map((dest) => (
                            <option key={dest.id} value={dest.id}>
                              {dest.name}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="sm:col-span-5 space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[10px] font-bold uppercase text-slate-500">
                            Hotel Stay {dayDestId ? `(${destinations.find((d) => d.id === dayDestId)?.name || 'Location'})` : ''}
                          </span>
                          <select
                            aria-label="Filter hotels by star category"
                            value={dayHotelStarFilter}
                            onChange={(e) => setDayHotelStarFilter(e.target.value)}
                            className={`px-1.5 py-0.5 rounded-lg border text-[10px] ${inputBg}`}
                          >
                            <option value="">All Stars</option>
                            {HOTEL_CATEGORY_OPTIONS.map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                {opt.label}
                              </option>
                            ))}
                          </select>
                        </div>
                        <select
                          value={dayHotelId}
                          onChange={(e) => setDayHotelId(e.target.value)}
                          className={`w-full px-2.5 py-2 rounded-xl border ${inputBg}`}
                        >
                          <option value="">
                            {filteredDayHotels.length === 0 && dayDestId
                              ? `No hotels linked to ${destinations.find((d) => d.id === dayDestId)?.name || 'this destination'}`
                              : 'Select Hotel Stay (DB Master)'}
                          </option>
                          {filteredDayHotels.map((h) => (
                            <option key={h.id} value={h.id}>
                              {h.name} · {h.category.replace('_', ' ').toUpperCase()}
                              {h.destination?.name ? ` (${h.destination.name})` : ''}
                            </option>
                          ))}
                        </select>
                      </label>

                      <label className="sm:col-span-6 space-y-1">
                        <span className="text-[10px] font-bold uppercase text-slate-500">Day Title</span>
                        <input
                          value={dayTitle}
                          onChange={(e) => setDayTitle(e.target.value)}
                          placeholder="e.g. Arrival & North Goa Beach Transfer"
                          className={`w-full px-3 py-2 rounded-xl border ${inputBg}`}
                        />
                      </label>
                      <label className="sm:col-span-3 space-y-1">
                        <span className="text-[10px] font-bold uppercase text-slate-500">Meals Included</span>
                        <input
                          value={dayMeals}
                          onChange={(e) => setDayMeals(e.target.value)}
                          placeholder="Breakfast & Dinner"
                          className={`w-full px-3 py-2 rounded-xl border ${inputBg}`}
                        />
                      </label>
                      <label className="sm:col-span-3 space-y-1">
                        <span className="text-[10px] font-bold uppercase text-slate-500">Transfer / Vehicle</span>
                        <input
                          value={dayTransport}
                          onChange={(e) => setDayTransport(e.target.value)}
                          placeholder="Private Sedan Cab"
                          className={`w-full px-3 py-2 rounded-xl border ${inputBg}`}
                        />
                      </label>

                      <label className="sm:col-span-5 space-y-1">
                        <span className="text-[10px] font-bold uppercase text-slate-500">Key Sightseeing Points</span>
                        <input
                          value={daySightseeing}
                          onChange={(e) => setDaySightseeing(e.target.value)}
                          placeholder="Optional highlights separated by commas..."
                          className={`w-full px-3 py-2 rounded-xl border ${inputBg}`}
                        />
                      </label>
                      <label className="sm:col-span-5 space-y-1">
                        <span className="text-[10px] font-bold uppercase text-slate-500">Detailed Day Notes</span>
                        <input
                          value={dayDesc}
                          onChange={(e) => setDayDesc(e.target.value)}
                          placeholder="Schedule, check-in notes, inclusions..."
                          className={`w-full px-3 py-2 rounded-xl border ${inputBg}`}
                        />
                      </label>
                      <div className="sm:col-span-2 flex items-end">
                        <button
                          type="submit"
                          disabled={addDayMut.isPending || updateDayMut.isPending}
                          className="w-full px-3 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-semibold cursor-pointer inline-flex items-center justify-center gap-1"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          {editingDayId ? `Update D${dayNo}` : 'Add Day'}
                        </button>
                      </div>
                    </form>
                  )}

                  {detail.days.length === 0 && (
                    <div className={`p-4 rounded-2xl border border-dashed text-center text-xs text-slate-500 ${borderCls}`}>
                      No itinerary days added yet. Use the form above to add Day 1 of {metaDraft.duration_days}.
                    </div>
                  )}

                  {detail.days.map((d, idx) => (
                    <div key={d.id} className={`p-3.5 rounded-xl border flex items-start justify-between gap-3 text-xs ${cardBg}`}>
                      <div className="space-y-1 flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="px-2 py-0.5 rounded bg-blue-600 text-white font-bold text-[10px]">
                            Day {d.day_no}
                          </span>
                          <span className="font-bold text-sm">{d.title || 'Itinerary'}</span>
                          {d.destination?.name && (
                            <span className="px-2 py-0.5 rounded bg-sky-100 text-sky-900 dark:bg-sky-500/20 dark:text-sky-300 text-[10px] font-semibold">
                              {d.destination.name}
                            </span>
                          )}
                        </div>
                        <div className="flex flex-wrap gap-3 text-[11px] text-slate-500 dark:text-slate-400">
                          {d.hotel?.name && (
                            <span className="inline-flex items-center gap-1">
                              <BedDouble className="h-3 w-3 text-indigo-500" /> {d.hotel.name}
                            </span>
                          )}
                          {d.meals && (
                            <span className="inline-flex items-center gap-1">
                              <Utensils className="h-3 w-3 text-amber-500" /> {d.meals}
                            </span>
                          )}
                          {d.transport && (
                            <span className="inline-flex items-center gap-1">
                              <Truck className="h-3 w-3 text-emerald-500" /> {d.transport}
                            </span>
                          )}
                        </div>
                        {d.sightseeing && (
                          <div className="text-[11px] text-slate-600 dark:text-slate-300">
                            <span className="font-semibold">Sightseeing:</span> {d.sightseeing}
                          </div>
                        )}
                        {d.description && <p className="text-slate-500 dark:text-slate-400 leading-relaxed">{d.description}</p>}
                      </div>

                      {can('packages', 'edit') && (
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleEditDay(d)}
                            title="Edit Day"
                            className="p-1.5 rounded-lg hover:bg-blue-500/10 text-blue-500 cursor-pointer"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleMoveDay(idx, -1)}
                            disabled={idx === 0}
                            title="Move Up"
                            className="p-1.5 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800 disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowUp className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleMoveDay(idx, 1)}
                            disabled={idx === detail.days.length - 1}
                            title="Move Down"
                            className="p-1.5 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800 disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowDown className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              try {
                                await deleteDayMut.mutateAsync({ packageId: detail.id, dayId: d.id });
                                addToast(`Day ${d.day_no} deleted & remaining days renumbered.`, 'info');
                              } catch (err: unknown) {
                                addToast(err instanceof Error ? err.message : 'Delete day failed', 'error');
                              }
                            }}
                            title="Delete Day"
                            className="p-1.5 rounded-lg hover:bg-rose-500/10 text-rose-500 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </section>
                )}

                {/* Section 3: Costing & Pricing (only visible with packages.reveal) */}
                {drawerTab === 'costing' && canSeeCosts && (
                  <section className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Calculator className="h-4 w-4 text-emerald-500" />
                        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                          Costing &amp; B2B / B2C Pricing ({(detail.services || []).length} Lines)
                        </h3>
                      </div>
                      {editingCostId && (
                        <button
                          type="button"
                          onClick={resetCostForm}
                          className="text-xs font-semibold text-blue-500 hover:underline cursor-pointer"
                        >
                          Cancel Editing Cost Line
                        </button>
                      )}
                    </div>

                    <form
                      onSubmit={handleCostSubmit}
                      className={`p-4 rounded-2xl border space-y-3.5 text-xs ${subCardBg}`}
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                        <label className="sm:col-span-3 space-y-1">
                          <span className="text-[10px] font-bold uppercase text-slate-500">Service Type</span>
                          <select
                            value={svcType}
                            onChange={(e) => {
                              const next = e.target.value;
                              setSvcType(next);
                              setSvcVendorRateId('');
                              if (next === 'hotel') {
                                setSvcUnit('room');
                                if (metaDraft.duration_nights || detail?.duration_nights) {
                                  setSvcNights(Math.max(1, metaDraft.duration_nights || detail?.duration_nights || 1));
                                }
                              } else if (next === 'transport') {
                                setSvcUnit('vehicle');
                                if (metaDraft.duration_days || detail?.duration_days) {
                                  setSvcNights(Math.max(1, metaDraft.duration_days || detail?.duration_days || 1));
                                }
                              } else if (next === 'activity') {
                                setSvcUnit('pax');
                                setSvcNights(1);
                              }
                            }}
                            className={`w-full px-2.5 py-2 rounded-xl border ${inputBg}`}
                          >
                            <option value="hotel">Hotel</option>
                            <option value="transport">Transport</option>
                            <option value="flight">Flight</option>
                            <option value="activity">Activity</option>
                            <option value="guide">Guide</option>
                            <option value="visa">Visa</option>
                            <option value="other">Other</option>
                          </select>
                        </label>
                        <label className="sm:col-span-4 space-y-1">
                          <span className="text-[10px] font-bold uppercase text-slate-500">Vendor / Supplier (Optional)</span>
                          <select
                            value={svcVendorId}
                            onChange={(e) => {
                              setSvcVendorId(e.target.value);
                              setSvcVendorRateId('');
                            }}
                            className={`w-full px-2.5 py-2 rounded-xl border ${inputBg}`}
                          >
                            <option value="">All Vendors / Direct Supplier</option>
                            {activeVendors.map((v) => (
                              <option key={v.id} value={v.id}>
                                {v.name}
                              </option>
                            ))}
                          </select>
                        </label>
                        <label className="sm:col-span-5 space-y-1">
                          <span className="text-[10px] font-bold uppercase text-slate-500">
                            Service Description (Auto-filled if left blank)
                          </span>
                          <input
                            placeholder={
                              svcType === 'hotel'
                                ? 'e.g. Resort Stay · Deluxe Room (CP)'
                                : svcType === 'transport'
                                ? 'e.g. Goa Airport & Sightseeing Cab'
                                : 'Describe service line...'
                            }
                            value={svcDesc}
                            onChange={(e) => setSvcDesc(e.target.value)}
                            className={`w-full px-3 py-2 rounded-xl border ${inputBg}`}
                          />
                        </label>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-12 gap-3">
                        <label className="col-span-1 sm:col-span-2 space-y-1">
                          <span className="block text-[10px] font-bold uppercase text-slate-500">
                            {svcType === 'hotel' ? 'Rooms' : svcType === 'transport' ? 'Vehicles' : svcType === 'activity' ? 'Adults' : 'Qty'}
                          </span>
                          <input
                            required
                            type="number"
                            step="0.01"
                            min="0.01"
                            value={svcQty}
                            onChange={(e) => setSvcQty(e.target.value)}
                            className={`w-full px-3 py-2 rounded-xl border font-mono ${inputBg}`}
                          />
                        </label>
                        <label className="col-span-1 sm:col-span-2 space-y-1">
                          <span className="block text-[10px] font-bold uppercase text-blue-600 dark:text-blue-400">
                            {svcType === 'hotel' ? 'Nights' : svcType === 'transport' ? 'Days' : 'Sessions'}
                            {svcType === 'hotel' && metaDraft.duration_nights > 0 ? ` (max ${metaDraft.duration_nights})` : ''}
                          </span>
                          <input
                            required
                            type="number"
                            min={1}
                            value={svcNights}
                            onChange={(e) => setSvcNights(Number(e.target.value))}
                            className={`w-full px-3 py-2 rounded-xl border font-mono ${inputBg}`}
                          />
                        </label>
                        <label className="col-span-1 sm:col-span-3 space-y-1">
                          <span className="block text-[10px] font-bold uppercase text-slate-500">
                            {svcType === 'hotel'
                              ? 'Room / Night (INR)'
                              : svcType === 'transport'
                              ? 'Rate / Day (INR)'
                              : svcType === 'activity'
                              ? 'Adult Rate (INR)'
                              : 'Unit Cost (INR)'}
                          </span>
                          <input
                            required
                            type="number"
                            step="0.01"
                            min="0"
                            value={svcCost}
                            onChange={(e) => setSvcCost(e.target.value)}
                            className={`w-full px-3 py-2 rounded-xl border font-mono ${inputBg}`}
                          />
                        </label>
                        <label className="col-span-1 sm:col-span-2 space-y-1">
                          <span className="block text-[10px] font-bold uppercase text-slate-500">Unit</span>
                          <select
                            value={svcUnit}
                            onChange={(e) => setSvcUnit(e.target.value)}
                            className={`w-full px-2.5 py-2 rounded-xl border ${inputBg}`}
                          >
                            <option value="room">room</option>
                            <option value="pax">pax</option>
                            <option value="vehicle">vehicle</option>
                            <option value="ticket">ticket</option>
                            <option value="unit">unit</option>
                          </select>
                        </label>
                        <label className="col-span-2 sm:col-span-3 space-y-1">
                          <span className="block text-[10px] font-bold uppercase text-slate-500">Tax Code (Optional)</span>
                          <select
                            value={svcTaxCodeId}
                            onChange={(e) => setSvcTaxCodeId(e.target.value)}
                            className={`w-full px-2.5 py-2 rounded-xl border ${inputBg}`}
                          >
                            <option value="">No Tax Code</option>
                            {taxCodes.map((tc) => (
                              <option key={tc.id} value={tc.id}>
                                {tc.code} ({tc.rate}%)
                              </option>
                            ))}
                          </select>
                        </label>
                      </div>

                      {(svcType === 'hotel' || svcType === 'transport') && (() => {
                        const liveDays = Math.max(1, Number(metaDraft.duration_days) || detail.duration_days || 1);
                        const liveNights = Number(metaDraft.duration_nights ?? detail.duration_nights ?? 1);
                        const suggested = svcType === 'hotel' ? Math.max(1, liveNights || 1) : liveDays;
                        const label = svcType === 'hotel' ? 'night' : 'day';
                        const options = Array.from(new Set([1, 2, 3, suggested, liveDays]))
                          .filter((n) => n >= 1 && n <= Math.max(suggested, liveDays, 7))
                          .sort((a, b) => a - b);
                        return (
                          <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                            <span className="text-slate-500 font-medium">
                              Suggested {label}s (from {liveDays}D/{liveNights}N package):
                            </span>
                            {options.map((n) => (
                              <button
                                key={n}
                                type="button"
                                onClick={() => setSvcNights(n)}
                                className={`px-2.5 py-0.5 rounded-lg border font-mono font-semibold cursor-pointer transition ${
                                  Number(svcNights) === n
                                    ? 'bg-blue-600 border-blue-600 text-white'
                                    : n === suggested
                                    ? 'border-blue-400 text-blue-600 dark:text-blue-400 bg-blue-500/10'
                                    : 'border-slate-300 dark:border-slate-700 text-slate-500 hover:border-blue-400'
                                }`}
                              >
                                {n} {n === 1 ? label : `${label}s`}{n === suggested ? ' ★' : ''}
                              </button>
                            ))}
                          </div>
                        );
                      })()}

                      {svcType === 'hotel' && (
                        <div className={`p-3 rounded-xl border space-y-3 ${cardBg}`}>
                          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                            <label className="sm:col-span-6 space-y-1">
                              <span className="text-[10px] font-bold uppercase text-slate-500">
                                Load from Supplier Hotel Room Rate
                              </span>
                              <select
                                value={svcVendorRateId}
                                onChange={(e) => {
                                  const rid = e.target.value;
                                  setSvcVendorRateId(rid);
                                  const found = hotelRates.find((r) => r.id === rid);
                                  if (found) {
                                    setSvcVendorId(found.vendor_id);
                                    setSvcHotelId(found.hotel_id || '');
                                    setSvcRoomCategory(found.room_category || found.service || 'Deluxe Room');
                                    if (found.meal_plan) setSvcMealPlan(found.meal_plan);
                                    setSvcSeasonName(found.season_name || '');
                                    setSvcCost(String(found.rate));
                                    setSvcExtraRate(String(found.extra_person_rate || '0'));
                                    setSvcCnbRate(String(found.child_without_bed_rate || '0'));
                                    setSvcUnit('room');
                                    const label = found.hotel?.name || found.vendor?.name || 'Hotel';
                                    setSvcDesc(
                                      `${label} · ${found.room_category || found.service}${found.meal_plan ? ` (${found.meal_plan})` : ''}`
                                    );
                                  }
                                }}
                                className={`w-full px-2.5 py-2 rounded-xl border ${inputBg}`}
                              >
                                <option value="">
                                  {hotelRates.filter((r) => !svcVendorId || r.vendor_id === svcVendorId).length === 0
                                    ? 'No saved hotel rates yet (enter Room/Night above)'
                                    : 'Select Supplier Hotel Room Rate...'}
                                </option>
                                {hotelRates
                                  .filter((r) => !svcVendorId || r.vendor_id === svcVendorId)
                                  .map((r) => (
                                    <option key={r.id} value={r.id}>
                                      {r.hotel?.name || r.vendor?.name || 'Hotel'} — {r.room_category || r.service} (
                                      {r.meal_plan || 'Plan'}
                                      {r.season_name ? ` · ${r.season_name}` : ''}) | Rm: ₹{Number(r.rate)} · Ext: ₹
                                      {Number(r.extra_person_rate || 0)} · CNB: ₹{Number(r.child_without_bed_rate || 0)}
                                    </option>
                                  ))}
                              </select>
                            </label>
                            <label className="sm:col-span-3 space-y-1">
                              <span className="text-[10px] font-bold uppercase text-slate-500">Room Category</span>
                              <input
                                placeholder="Deluxe Room"
                                value={svcRoomCategory}
                                onChange={(e) => setSvcRoomCategory(e.target.value)}
                                className={`w-full px-3 py-2 rounded-xl border ${inputBg}`}
                              />
                            </label>
                            <label className="sm:col-span-3 space-y-1">
                              <span className="text-[10px] font-bold uppercase text-slate-500">Meal Plan</span>
                              <select
                                value={svcMealPlan}
                                onChange={(e) => setSvcMealPlan(e.target.value)}
                                className={`w-full px-2.5 py-2 rounded-xl border ${inputBg}`}
                              >
                                {MEAL_PLANS.map((mp) => (
                                  <option key={mp} value={mp}>
                                    Meal: {mp}
                                  </option>
                                ))}
                              </select>
                            </label>
                          </div>

                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                            <label className="space-y-1">
                              <span className="block text-[10px] font-bold uppercase text-slate-500">Extra Persons</span>
                              <input
                                type="number"
                                min={0}
                                value={svcExtraPersons}
                                onChange={(e) => setSvcExtraPersons(Number(e.target.value))}
                                className={`w-full px-2.5 py-1.5 rounded-xl border font-mono ${inputBg}`}
                              />
                            </label>
                            <label className="space-y-1">
                              <span className="block text-[10px] font-bold uppercase text-slate-500">Extra Person / Night</span>
                              <input
                                type="number"
                                step="0.01"
                                min={0}
                                value={svcExtraRate}
                                onChange={(e) => setSvcExtraRate(e.target.value)}
                                className={`w-full px-2.5 py-1.5 rounded-xl border font-mono ${inputBg}`}
                              />
                            </label>
                            <label className="space-y-1">
                              <span className="block text-[10px] font-bold uppercase text-slate-500">Child w/o Bed</span>
                              <input
                                type="number"
                                min={0}
                                value={svcChildrenNoBed}
                                onChange={(e) => setSvcChildrenNoBed(Number(e.target.value))}
                                className={`w-full px-2.5 py-1.5 rounded-xl border font-mono ${inputBg}`}
                              />
                            </label>
                            <label className="space-y-1">
                              <span className="block text-[10px] font-bold uppercase text-slate-500">CNB Rate / Night</span>
                              <input
                                type="number"
                                step="0.01"
                                min={0}
                                value={svcCnbRate}
                                onChange={(e) => setSvcCnbRate(e.target.value)}
                                className={`w-full px-2.5 py-1.5 rounded-xl border font-mono ${inputBg}`}
                              />
                            </label>
                          </div>
                        </div>
                      )}

                      {svcType === 'transport' && (
                        <div className={`p-3 rounded-xl border grid grid-cols-1 sm:grid-cols-12 gap-3 ${cardBg}`}>
                          <label className="sm:col-span-6 space-y-1">
                            <span className="text-[10px] font-bold uppercase text-slate-500">Load from Supplier Transport Rate</span>
                            <select
                              value={svcVendorRateId}
                              onChange={(e) => {
                                const rid = e.target.value;
                                setSvcVendorRateId(rid);
                                const found = transportRates.find((r) => r.id === rid);
                                if (found) {
                                  setSvcVendorId(found.vendor_id);
                                  setSvcVehicleCategory(found.vehicle_category || found.service || '');
                                  setSvcSeasonName(found.season_name || '');
                                  setSvcCost(String(found.rate));
                                  setSvcUnit(found.pricing_unit === 'per_trip' ? 'unit' : 'vehicle');
                                  const label = found.vendor?.name || 'Transport';
                                  setSvcDesc(
                                    `${label} · ${found.vehicle_category || found.service}${found.season_name ? ` (${found.season_name})` : ''}`
                                  );
                                }
                              }}
                              className={`w-full px-2.5 py-2 rounded-xl border ${inputBg}`}
                            >
                              <option value="">Select Supplier Transport Rate...</option>
                              {transportRates
                                .filter((r) => !svcVendorId || r.vendor_id === svcVendorId)
                                .map((r) => (
                                  <option key={r.id} value={r.id}>
                                    {r.vendor?.name || 'Transport'} — {r.vehicle_category || r.service} ({r.season_name || 'Standard'}) | ₹
                                    {Number(r.rate)} {r.pricing_unit === 'per_trip' ? '/ trip' : '/ day'}
                                  </option>
                                ))}
                            </select>
                          </label>
                          <label className="sm:col-span-3 space-y-1">
                            <span className="text-[10px] font-bold uppercase text-slate-500">Vehicle Category</span>
                            <input
                              list="pkg-vehicle-categories"
                              placeholder="e.g. Innova Crysta"
                              value={svcVehicleCategory}
                              onChange={(e) => setSvcVehicleCategory(e.target.value)}
                              className={`w-full px-3 py-2 rounded-xl border ${inputBg}`}
                            />
                            <datalist id="pkg-vehicle-categories">
                              <option value="Swift Dzire / Etios" />
                              <option value="Ertiga" />
                              <option value="Toyota Innova" />
                              <option value="Innova Crysta" />
                              <option value="Toyota Fortuner" />
                              <option value="Tempo Traveller 12 Seater" />
                              <option value="Tempo Traveller 17 Seater" />
                              <option value="Force Urbania" />
                              <option value="Mini Bus 27 Seater" />
                            </datalist>
                          </label>
                          <label className="sm:col-span-3 space-y-1">
                            <span className="text-[10px] font-bold uppercase text-slate-500">Season</span>
                            <input
                              list="pkg-season-options"
                              placeholder="Off / Mid / Peak"
                              value={svcSeasonName}
                              onChange={(e) => setSvcSeasonName(e.target.value)}
                              className={`w-full px-3 py-2 rounded-xl border ${inputBg}`}
                            />
                            <datalist id="pkg-season-options">
                              <option value="Off Season" />
                              <option value="Mid Season" />
                              <option value="Peak Season" />
                              <option value="Standard" />
                            </datalist>
                          </label>
                        </div>
                      )}

                      {svcType === 'activity' && (
                        <div className={`p-3 rounded-xl border grid grid-cols-2 sm:grid-cols-12 gap-3 ${cardBg}`}>
                          <label className="col-span-2 sm:col-span-6 space-y-1">
                            <span className="text-[10px] font-bold uppercase text-slate-500">Load from Supplier Activity Rate</span>
                            <select
                              value={svcVendorRateId}
                              onChange={(e) => {
                                const rid = e.target.value;
                                setSvcVendorRateId(rid);
                                const found = activityRates.find((r) => r.id === rid);
                                if (found) {
                                  setSvcVendorId(found.vendor_id);
                                  setSvcSeasonName(found.season_name || '');
                                  setSvcCost(String(found.rate));
                                  setSvcChildRate(String(found.child_rate || '0'));
                                  setSvcUnit(found.pricing_unit === 'per_ticket' ? 'ticket' : 'pax');
                                  const label = found.vendor?.name || 'Activity';
                                  setSvcDesc(
                                    `${label} · ${found.activity_name || found.service}${found.season_name ? ` (${found.season_name})` : ''}`
                                  );
                                }
                              }}
                              className={`w-full px-2.5 py-2 rounded-xl border ${inputBg}`}
                            >
                              <option value="">Select Supplier Activity Rate...</option>
                              {activityRates
                                .filter((r) => !svcVendorId || r.vendor_id === svcVendorId)
                                .map((r) => (
                                  <option key={r.id} value={r.id}>
                                    {r.vendor?.name || 'Activity'} — {r.activity_name || r.service} ({r.season_name || 'Standard'}) | Adult: ₹
                                    {Number(r.rate)} · Child: ₹{Number(r.child_rate || 0)}
                                  </option>
                                ))}
                            </select>
                          </label>
                          <label className="col-span-2 sm:col-span-2 space-y-1">
                            <span className="text-[10px] font-bold uppercase text-slate-500">Season</span>
                            <input
                              list="pkg-season-options"
                              placeholder="Optional"
                              value={svcSeasonName}
                              onChange={(e) => setSvcSeasonName(e.target.value)}
                              className={`w-full px-2.5 py-2 rounded-xl border ${inputBg}`}
                            />
                          </label>
                          <label className="col-span-1 sm:col-span-2 space-y-1">
                            <span className="text-[10px] font-bold uppercase text-slate-500">Child Count</span>
                            <input
                              type="number"
                              min={0}
                              value={svcChildCount}
                              onChange={(e) => setSvcChildCount(Number(e.target.value))}
                              className={`w-full px-2.5 py-2 rounded-xl border font-mono ${inputBg}`}
                            />
                          </label>
                          <label className="col-span-1 sm:col-span-2 space-y-1">
                            <span className="text-[10px] font-bold uppercase text-slate-500">Child Rate</span>
                            <input
                              type="number"
                              step="0.01"
                              min={0}
                              value={svcChildRate}
                              onChange={(e) => setSvcChildRate(e.target.value)}
                              className={`w-full px-2.5 py-2 rounded-xl border font-mono ${inputBg}`}
                            />
                          </label>
                        </div>
                      )}

                      {/* Live Formula & Add/Update Line CTA */}
                      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                        <div className="text-[11px] font-mono text-emerald-700 dark:text-emerald-400">
                          {svcType === 'hotel' ? (
                            <>
                              <span className="block text-[11px] font-sans font-semibold text-blue-600 dark:text-blue-400 mb-0.5">
                                Room Requirement: {formatRoomAllocation(Number(svcQty || 1), svcExtraPersons, svcChildrenNoBed)}
                              </span>
                              Per Night = ({Number(svcQty || 0)} × {formatINR(svcCost)}) + ({svcExtraPersons} × {formatINR(svcExtraRate)}) + ({svcChildrenNoBed} × {formatINR(svcCnbRate)}) ={' '}
                              <strong>
                                {formatINR(
                                  Number(svcQty || 0) * Number(svcCost || 0) +
                                    svcExtraPersons * Number(svcExtraRate || 0) +
                                    svcChildrenNoBed * Number(svcCnbRate || 0)
                                )}
                              </strong>{' '}
                              × {Math.max(1, svcNights)} Night(s) ={' '}
                              <strong>
                                {formatINR(
                                  (Number(svcQty || 0) * Number(svcCost || 0) +
                                    svcExtraPersons * Number(svcExtraRate || 0) +
                                    svcChildrenNoBed * Number(svcCnbRate || 0)) *
                                    Math.max(1, svcNights)
                                )}
                              </strong>
                            </>
                          ) : svcType === 'activity' ? (
                            <>
                              Per Session = ({Number(svcQty || 0)} Adults × {formatINR(svcCost)}) + ({svcChildCount} Children × {formatINR(svcChildRate)}) ={' '}
                              <strong>{formatINR(Number(svcQty || 0) * Number(svcCost || 0) + svcChildCount * Number(svcChildRate || 0))}</strong> ×{' '}
                              {Math.max(1, svcNights)} Session(s) ={' '}
                              <strong>
                                {formatINR((Number(svcQty || 0) * Number(svcCost || 0) + svcChildCount * Number(svcChildRate || 0)) * Math.max(1, svcNights))}
                              </strong>
                            </>
                          ) : (
                            <>
                              Line Total = {Number(svcQty || 0)} {svcUnit || 'unit'} × {formatINR(svcCost)} × {Math.max(1, svcNights)}{' '}
                              {svcType === 'transport' ? 'Day(s)' : 'Unit(s)'} ={' '}
                              <strong>{formatINR(Number(svcQty || 0) * Number(svcCost || 0) * Math.max(1, svcNights))}</strong>
                            </>
                          )}
                        </div>
                        <button
                          type="submit"
                          disabled={addCostMut.isPending || updateCostMut.isPending}
                          className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-semibold cursor-pointer inline-flex items-center gap-1.5 shrink-0"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          {editingCostId
                            ? updateCostMut.isPending
                              ? 'Updating Line...'
                              : 'Update Cost Line'
                            : addCostMut.isPending
                            ? 'Adding...'
                            : 'Add Cost Line'}
                        </button>
                      </div>
                    </form>

                    {(detail.services || []).length === 0 && (
                      <div className={`p-4 rounded-2xl border border-dashed text-center text-xs text-slate-500 ${borderCls}`}>
                        No supplier service lines added yet. Enter Room / Vehicle / Activity rates above and click{' '}
                        <strong>+ Add Cost Line</strong> to compute Supplier Base Cost.
                      </div>
                    )}

                    {(detail.services || []).map((s) => (
                      <div
                        key={s.id}
                        className={`p-3 rounded-xl border flex flex-wrap items-center justify-between gap-2 text-xs ${cardBg}`}
                      >
                        <div>
                          <div className="font-semibold flex flex-wrap items-center gap-2">
                            <span className="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-800 uppercase text-[10px]">
                              {s.service_type}
                            </span>
                            <span>{s.description}</span>
                            {s.meal_plan && (
                              <span className="px-1.5 py-0.5 rounded bg-blue-600/15 text-blue-600 dark:text-blue-400 text-[10px] font-mono">
                                {s.meal_plan}
                              </span>
                            )}
                            {s.season_name && (
                              <span className="px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-600 dark:text-amber-400 text-[10px] font-mono">
                                {s.season_name}
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono mt-0.5">
                            {s.room_category ? `${s.room_category} · ` : s.vehicle_category ? `${s.vehicle_category} · ` : ''}
                            {s.quantity} {s.unit} @ {formatINR(s.unit_cost)}
                            {Number(s.extra_persons || 0) > 0 ? ` + ${s.extra_persons} Extra @ ${formatINR(s.extra_person_rate || 0)}` : ''}
                            {Number(s.children_no_bed || 0) > 0 ? ` + ${s.children_no_bed} CNB @ ${formatINR(s.child_without_bed_rate || 0)}` : ''}
                            {Number(s.child_count || 0) > 0 ? ` + ${s.child_count} Child @ ${formatINR(s.child_rate || 0)}` : ''}
                            {' '}× {s.nights_days} nights/days
                            {s.vendor?.name ? ` · Vendor: ${s.vendor.name}` : ''}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <MoneyText value={s.total_cost} className="font-bold font-mono" />
                          <button
                            type="button"
                            onClick={() => handleEditCost(s)}
                            className="p-1 rounded hover:bg-blue-500/10 text-blue-500 cursor-pointer"
                            title="Edit Cost Line"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={deleteCostMut.isPending}
                            onClick={async () => {
                              try {
                                await deleteCostMut.mutateAsync({ packageId: detail.id, serviceId: s.id });
                                addToast('Cost line deleted & totals recalculated.', 'info');
                              } catch (err: unknown) {
                                addToast(err instanceof Error ? err.message : 'Delete cost failed', 'error');
                              }
                            }}
                            className="p-1 rounded hover:bg-rose-500/10 disabled:opacity-50 text-rose-500 cursor-pointer"
                            title="Delete Cost Line"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}

                    {hasDraftCostInput && (
                      <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-amber-500/40 bg-amber-500/10 text-xs text-amber-700 dark:text-amber-300">
                        <AlertCircle className="h-4 w-4 shrink-0" />
                        <span>
                          You have unsaved entries in the cost line form above — click <strong>+ Add Cost Line</strong> (or{' '}
                          <strong>Update Cost Line</strong>) to include them in Supplier Base Cost.
                        </span>
                      </div>
                    )}

                    <div className={`p-4 rounded-2xl border space-y-3 ${subCardBg}`}>
                      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
                        <label className="space-y-1">
                          <span className="text-[10px] font-bold uppercase text-slate-500">Gross Markup (INR)</span>
                          <input
                            type="number"
                            step="0.01"
                            min={0}
                            value={markup}
                            onChange={(e) => setMarkup(e.target.value)}
                            className={`w-full px-3 py-2 rounded-xl border font-mono ${inputBg}`}
                          />
                        </label>
                        <label className="space-y-1">
                          <span className="text-[10px] font-bold uppercase text-slate-500">Promo Discount (INR)</span>
                          <input
                            type="number"
                            step="0.01"
                            min={0}
                            value={discount}
                            onChange={(e) => setDiscount(e.target.value)}
                            className={`w-full px-3 py-2 rounded-xl border font-mono ${inputBg}`}
                          />
                        </label>
                        <label className="space-y-1">
                          <span className="text-[10px] font-bold uppercase text-slate-500">B2B Commission (INR)</span>
                          <input
                            type="number"
                            step="0.01"
                            min={0}
                            value={commission}
                            onChange={(e) => setCommission(e.target.value)}
                            className={`w-full px-3 py-2 rounded-xl border font-mono ${inputBg}`}
                          />
                        </label>
                        <div className="flex items-end">
                          <button
                            type="button"
                            disabled={calcMut.isPending}
                            onClick={async () => {
                              try {
                                await calcMut.mutateAsync({
                                  id: detail.id,
                                  payload: {
                                    ...(markup !== '' ? { markup } : {}),
                                    ...(discount !== '' ? { discount } : {}),
                                    ...(commission !== '' ? { commission } : {}),
                                  },
                                });
                                addToast('Pricing calculated & saved.', 'success');
                              } catch (err: unknown) {
                                addToast(err instanceof Error ? err.message : 'Calculation failed', 'error');
                              }
                            }}
                            className="w-full px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <Calculator className="h-3.5 w-3.5" />
                            {calcMut.isPending ? 'Calculating...' : 'Calculate & Save'}
                          </button>
                        </div>
                      </div>

                      {detail.totals && (() => {
                        const base = Number(detail.totals.base_cost || 0);
                        const mk = Number(markup || 0);
                        const disc = Number(discount || 0);
                        const comm = Number(commission || 0);
                        const floored = base + mk - disc - comm < 0;
                        return floored || (detail.services || []).length === 0 ? (
                          <div className="flex items-start gap-2 px-3 py-2 rounded-xl border border-amber-500/30 bg-amber-500/10 text-[11px] text-amber-700 dark:text-amber-300">
                            <AlertCircle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                            <span>
                              {(detail.services || []).length === 0 && (
                                <>
                                  <strong>Supplier Base Cost is ₹0.00</strong> because no cost lines have been added yet.{' '}
                                </>
                              )}
                              {floored && (
                                <>
                                  Discount + Commission ({formatINR(disc + comm)}) exceeds Base Cost + Markup (
                                  {formatINR(base + mk)}), so B2B Partner Net floors at <strong>₹0.00</strong>.
                                </>
                              )}
                            </span>
                          </div>
                        ) : null;
                      })()}
                    </div>

                    {detail.totals && (
                      <div className="space-y-2">
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                          <div className={`p-3.5 rounded-2xl border ${subCardBg}`}>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400">Supplier Base Cost</div>
                            <MoneyText value={detail.totals.base_cost} className="font-bold text-base font-mono mt-1 block" />
                          </div>
                          <div className={`p-3.5 rounded-2xl border ${subCardBg}`}>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
                              <Building2 className="h-3 w-3 text-indigo-500" /> B2B Partner Net
                            </div>
                            <MoneyText
                              value={detail.totals.selling_price}
                              className="font-bold text-base font-mono text-emerald-600 dark:text-emerald-400 mt-1 block"
                            />
                          </div>
                          <div className={`p-3.5 rounded-2xl border ${subCardBg}`}>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
                              <Compass className="h-3 w-3 text-sky-500" /> B2C Retail Rate
                            </div>
                            <MoneyText
                              value={b2cRetailPreview}
                              className="font-bold text-base font-mono text-blue-600 dark:text-blue-400 mt-1 block"
                            />
                          </div>
                          <div className={`p-3.5 rounded-2xl border ${subCardBg}`}>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400">Net Margin</div>
                            <div className="font-bold text-base font-mono text-indigo-600 dark:text-indigo-400 mt-1">
                              {formatINR(detail.totals.gross_margin)} ({detail.totals.margin_percent ?? '0.00'}%)
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </section>
                )}
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Client & B2B Partner Preview Modal (NO internal costs) */}
      {previewId && preview && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className={`w-full max-w-2xl rounded-2xl border p-6 shadow-2xl max-h-[85vh] flex flex-col ${cardBg}`}>
            <div className={`flex items-center justify-between pb-3 border-b ${borderCls}`}>
              <div>
                <h2 className="text-base font-bold font-display">{preview.name}</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {preview.package_code} · {preview.duration_days}D/{preview.duration_nights}N ·{' '}
                  <MoneyText value={preview.selling_price} className="text-emerald-600 dark:text-emerald-400 font-bold" />
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={downloadClientPdf}
                  className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" /> Client PDF
                </button>
                <button type="button" onClick={() => setPreviewId(null)} className="cursor-pointer">
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
            <div className="py-4 space-y-3 overflow-y-auto text-xs">
              {preview.days.length === 0 ? (
                <p className="text-center text-slate-400 py-8">No itinerary days added yet.</p>
              ) : (
                preview.days.map((d) => (
                  <div key={d.id} className={`p-3.5 rounded-xl border space-y-1.5 ${subCardBg}`}>
                    <div className="flex items-center justify-between gap-2">
                      <div className="font-bold text-sm">
                        Day {d.day_no}: {d.title || 'Itinerary'}
                      </div>
                      {d.destination?.name && (
                        <span className="px-2 py-0.5 rounded bg-blue-100 text-blue-800 dark:bg-blue-500/20 dark:text-blue-300 text-[10px] font-semibold">
                          {d.destination.name}
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-3 text-[11px] text-slate-500 dark:text-slate-400">
                      {d.hotel?.name && <span>Hotel: {d.hotel.name}</span>}
                      {d.meals && <span>Meals: {d.meals}</span>}
                      {d.transport && <span>Transport: {d.transport}</span>}
                    </div>
                    {d.sightseeing && (
                      <div className="text-[11px]">
                        <strong>Sightseeing:</strong> {d.sightseeing}
                      </div>
                    )}
                    {d.description && <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{d.description}</p>}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
