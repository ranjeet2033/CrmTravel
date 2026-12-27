import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { generateQuotationPdf, toPdfCompanyMeta } from '../../utils/pdfDocuments';
import {
  ArrowLeft,
  BedDouble,
  Building2,
  Calendar,
  Car,
  CheckCircle2,
  ChevronRight,
  Compass,
  Download,
  Edit3,
  FileCheck,
  FileText,
  GitBranch,
  Image as ImageIcon,
  Layers,
  Loader2,
  Mail,
  MapPin,
  MessageSquare,
  Plane,
  Plus,
  Printer,
  Save,
  Search,
  Shield,
  Sparkles,
  Star,
  Trash2,
  Utensils,
  X,
} from 'lucide-react';
import StatusBadge from '../common/StatusBadge';
import MoneyText from '../common/MoneyText';
import {
  ItineraryLibraryRecord,
  PricingSummaryMeta,
  QuotationDayRecord,
  QuotationDetailRecord,
  QuotationItemRecord,
  useAddQuotationItemMutation,
  useDeleteQuotationItemMutation,
  useInsertPackageIntoQuotationMutation,
  useItineraryLibraryQuery,
  useQuotationActionMutation,
  useQuotationDetailQuery,
  useSendQuotationMutation,
  useUpdateQuotationBuilderMutation,
  useUpdateQuotationItemMutation,
  useUpdateQuotationPricingMutation,
} from '../../api/useStep7Api';
import { useCreateBookingMutation } from '../../api/useStep8Api';
import { HotelVendorRateRecord, useActivityRatesQuery, useHotelRatesQuery, useTransportRatesQuery } from '../../api/useStep4Api';
import { useCompanyQuery } from '../../api/useFoundationApi';
import { useAuthStore } from '../../store/authStore';
import { formatDate, formatINR, formatRoomRequirement } from '../../utils/formatters';
import PackageSuggestionsPanel from './PackageSuggestionsPanel';

type BuilderTab = 'build' | 'pricing' | 'final';

const LIBRARY_SECTIONS = [
  { value: '', label: 'All Sections' },
  { value: 'DayItinerary', label: 'Day Itinerary' },
  { value: 'Accommodation', label: 'Accommodation' },
  { value: 'Activity', label: 'Activity / Sightseeing' },
  { value: 'Transportation', label: 'Transportation' },
  { value: 'Meal', label: 'Meal' },
  { value: 'Insurance', label: 'Insurance' },
  { value: 'Flight', label: 'Flight' },
];

const SERVICE_TYPES = [
  'DayItinerary',
  'Accommodation',
  'Activity',
  'Transportation - Private',
  'Meal',
  'Insurance',
  'Flight',
];

const COVER_PRESETS = [
  {
    label: 'Kashmir Alpine Blue',
    url: 'https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=1400&q=80',
  },
  {
    label: 'Dal Lake Houseboat',
    url: 'https://images.unsplash.com/photo-1566837945700-30057527ade0?auto=format&fit=crop&w=1400&q=80',
  },
  {
    label: 'Kerala Backwaters',
    url: 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1400&q=80',
  },
  {
    label: 'Mountain Peaks',
    url: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=1400&q=80',
  },
];

function serviceIcon(serviceType: string) {
  const s = serviceType.toLowerCase();
  if (s.includes('accom') || s.includes('hotel')) return BedDouble;
  if (s.includes('trans') || s.includes('cab')) return Car;
  if (s.includes('flight') || s.includes('air')) return Plane;
  if (s.includes('meal') || s.includes('dinner')) return Utensils;
  if (s.includes('insur')) return Shield;
  if (s.includes('act') || s.includes('sight')) return Compass;
  return MapPin;
}

function formatDayShort(dateStr: string | null | undefined): string {
  if (!dateStr) return 'Flexible Date';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', weekday: 'short' }).toUpperCase();
}

function computeNightsCount(checkIn?: string | null, checkOut?: string | null): number {
  if (!checkIn || !checkOut) return 1;
  const start = new Date(checkIn);
  const end = new Date(checkOut);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return 1;
  const diff = Math.round((end.getTime() - start.getTime()) / 86400000);
  return diff >= 1 ? Math.min(90, diff) : 1;
}

interface EventFormState {
  id?: string;
  day_no: number;
  service_type: string;
  description: string;
  hotel_option: number;
  vendor_id: string;
  hotel_id: string;
  vendor_rate_id: string;
  qty: string;
  rooms: string;
  nights: string;
  net_cost: string;
  room_rate: string;
  extra_persons: string;
  extra_person_rate: string;
  children_no_bed: string;
  child_without_bed_rate: string;
  markup_percent: string;
  star_rating: string;
  room_type: string;
  meal_plan: string;
  vehicle_category: string;
  season_name: string;
  adult_count: string;
  child_count: string;
  child_rate: string;
  check_in: string;
  check_out: string;
  start_time: string;
  end_time: string;
  notes: string;
}

export default function QuotationBuilderView() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { theme, can, addToast } = useAuthStore();
  const isDark = theme === 'dark';

  const { data: detailRes, isLoading, isError, refetch } = useQuotationDetailQuery(id || null);
  const { data: companyRes } = useCompanyQuery(can('company', 'view'));
  const quotation: QuotationDetailRecord | undefined = detailRes?.data;
  const serverSummary: PricingSummaryMeta | undefined = detailRes?.meta?.pricing_summary;
  const revisions = detailRes?.meta?.revisions || [];
  const latestRevision = revisions[0];

  const [tab, setTab] = useState<BuilderTab>('build');
  const [selectedDayNo, setSelectedDayNo] = useState<number>(1);
  const [termsMode, setTermsMode] = useState<boolean>(false);

  // Library query
  const [libSearch, setLibSearch] = useState('');
  const [libSection, setLibSection] = useState('');
  const [addHotelOption, setAddHotelOption] = useState<number>(1);
  const { data: libraryRes, isFetching: libLoading } = useItineraryLibraryQuery(libSection || undefined, libSearch || undefined);
  const libraryItems: ItineraryLibraryRecord[] = libraryRes?.data || [];
  const { data: hotelRatesRes } = useHotelRatesQuery({}, can('suppliers', 'view'));
  const hotelRates: HotelVendorRateRecord[] = hotelRatesRes?.data || [];
  const { data: transportRatesRes } = useTransportRatesQuery({}, can('suppliers', 'view'));
  const transportRates: HotelVendorRateRecord[] = transportRatesRes?.data || [];
  const { data: activityRatesRes } = useActivityRatesQuery({}, can('suppliers', 'view'));
  const activityRates: HotelVendorRateRecord[] = activityRatesRes?.data || [];

  // Mutations
  const updateBuilderMut = useUpdateQuotationBuilderMutation();
  const addItemMut = useAddQuotationItemMutation();
  const insertPkgMut = useInsertPackageIntoQuotationMutation();
  const updateItemMut = useUpdateQuotationItemMutation();
  const deleteItemMut = useDeleteQuotationItemMutation();
  const updatePricingMut = useUpdateQuotationPricingMutation();
  const sendMut = useSendQuotationMutation();
  const acceptMut = useQuotationActionMutation('accept');
  const approveMut = useQuotationActionMutation('approve');
  const submitApprovalMut = useQuotationActionMutation('submit-approval');
  const reviseMut = useQuotationActionMutation('revise');
  const createBookingMut = useCreateBookingMutation();

  // Header & Cover Modal State
  const [metaModalOpen, setMetaModalOpen] = useState(false);
  const [insertPkgOpen, setInsertPkgOpen] = useState(false);
  const [insertPkgMode, setInsertPkgMode] = useState<'replace' | 'append'>('replace');
  const [titleInput, setTitleInput] = useState('');
  const [routeInput, setRouteInput] = useState('');
  const [coverInput, setCoverInput] = useState('');

  // Editable Days local copy for quick inline edits
  const [daysDraft, setDaysDraft] = useState<QuotationDayRecord[]>([]);
  const [termsDraft, setTermsDraft] = useState({
    terms: '',
    inclusions: '',
    exclusions: '',
    cancellation_policy: '',
  });

  // Event / Item Modal State (used on both Build & Pricing edit)
  const [eventModalOpen, setEventModalOpen] = useState(false);
  const [eventForm, setEventForm] = useState<EventFormState>({
    day_no: 1,
    service_type: 'Activity',
    description: '',
    hotel_option: 0,
    vendor_id: '',
    hotel_id: '',
    vendor_rate_id: '',
    qty: '1',
    rooms: '1',
    nights: '1',
    net_cost: '0',
    room_rate: '0',
    extra_persons: '0',
    extra_person_rate: '0',
    children_no_bed: '0',
    child_without_bed_rate: '0',
    markup_percent: '0',
    star_rating: '3',
    room_type: 'Deluxe Room',
    meal_plan: 'MAP',
    vehicle_category: '',
    season_name: '',
    adult_count: '1',
    child_count: '0',
    child_rate: '0',
    check_in: '',
    check_out: '',
    start_time: '13:00',
    end_time: '14:00',
    notes: '',
  });

  // Pricing Form State
  const [pricingForm, setPricingForm] = useState({
    pricing_mode: 'total' as 'total' | 'per_traveller',
    gst_mode: 'on_total' as 'on_total' | 'on_markup',
    base_markup_percent: '0',
    extra_markup: '0',
    discount_total: '0',
    cgst_percent: '0',
    sgst_percent: '0',
    igst_percent: '5',
    tcs_percent: '0',
    currency: 'INR',
    selected_option: 1,
    early_bird_offer: '',
  });

  useEffect(() => {
    if (!quotation) return;
    setTitleInput(quotation.title || quotation.package?.name || `${quotation.lead?.destination_name || 'Holiday'} Package`);
    setRouteInput(quotation.destinations_route || quotation.lead?.destination_name || '');
    setCoverInput(quotation.cover_photo_url || COVER_PRESETS[0].url);
    setDaysDraft(quotation.days && quotation.days.length > 0 ? quotation.days : [{ day_no: 1, day_date: quotation.travel_start, destination_name: quotation.lead?.destination_name || '', title: 'Day 1', description: '' }]);
    setTermsDraft({
      terms: quotation.terms || '',
      inclusions: quotation.inclusions || '',
      exclusions: quotation.exclusions || '',
      cancellation_policy: quotation.cancellation_policy || '',
    });
    setPricingForm({
      pricing_mode: quotation.pricing_mode === 'per_traveller' ? 'per_traveller' : 'total',
      gst_mode: quotation.gst_mode === 'on_markup' ? 'on_markup' : 'on_total',
      base_markup_percent: String(quotation.base_markup_percent ?? '0'),
      extra_markup: String(quotation.extra_markup ?? '0'),
      discount_total: String(quotation.discount_total ?? '0'),
      cgst_percent: String(quotation.cgst_percent ?? '0'),
      sgst_percent: String(quotation.sgst_percent ?? '0'),
      igst_percent: String(quotation.igst_percent ?? '0'),
      tcs_percent: String(quotation.tcs_percent ?? '0'),
      currency: quotation.currency || 'INR',
      selected_option: Number(quotation.selected_option || 1),
      early_bird_offer: quotation.early_bird_offer || '',
    });
  }, [quotation]);

  const isLocked = quotation ? ['accepted', 'withdrawn'].includes(quotation.status) : false;
  const canEdit = can('quotations', 'edit') && !isLocked;

  const isB2B = (quotation?.lead?.lead_type || (quotation?.agent_id ? 'B2B' : 'B2C')).toUpperCase() === 'B2B';
  const paxAdults = quotation?.lead?.adults ?? 2;
  const paxChildren = quotation?.lead?.children ?? 0;
  const paxInfants = quotation?.lead?.infants ?? 0;
  const totalTravellers = Math.max(1, paxAdults + paxChildren);

  const queryShortNo = useMemo(() => {
    const ln = quotation?.lead?.lead_no || '';
    const m = ln.match(/(\d+)$/);
    return m ? m[1] : ln || quotation?.quotation_no || '';
  }, [quotation]);

  const activeDay = useMemo(
    () => daysDraft.find((d) => d.day_no === selectedDayNo) || daysDraft[0],
    [daysDraft, selectedDayNo]
  );

  const dayItems = useMemo(() => {
    if (!quotation?.items) return [];
    return quotation.items.filter((it) => Number(it.day_no || 1) === selectedDayNo);
  }, [quotation?.items, selectedDayNo]);

  // Live preview of totals reflecting unsaved changes in Pricing form
  const liveCalc = useMemo(() => {
    const items = quotation?.items || [];
    const baseMkPct = parseFloat(pricingForm.base_markup_percent || '0') || 0;
    const extraMk = parseFloat(pricingForm.extra_markup || '0') || 0;
    const discount = parseFloat(pricingForm.discount_total || '0') || 0;
    const cgst = parseFloat(pricingForm.cgst_percent || '0') || 0;
    const sgst = parseFloat(pricingForm.sgst_percent || '0') || 0;
    const igst = parseFloat(pricingForm.igst_percent || '0') || 0;
    const tcs = parseFloat(pricingForm.tcs_percent || '0') || 0;
    const gstRate = cgst + sgst + igst;

    let sharedNet = 0;
    let sharedGross = 0;
    const optNet: Record<number, number> = { 1: 0, 2: 0, 3: 0 };
    const optGross: Record<number, number> = { 1: 0, 2: 0, 3: 0 };

    items.forEach((it) => {
      const qty = Math.max(0.01, parseFloat(String(it.qty || '1')) || 1);
      const net = parseFloat(String(it.net_cost ?? 0)) || 0;
      const mkPct = parseFloat(String(it.markup_percent ?? 0)) || 0;
      const unitRate = net > 0 ? net * (1 + mkPct / 100) : parseFloat(String(it.unit_rate || 0)) || 0;
      const lineGross = qty * unitRate - (parseFloat(String(it.discount || 0)) || 0);
      const lineNet = net > 0 ? qty * net : parseFloat(String(it.cost_snapshot || 0)) || 0;
      const opt = Number(it.hotel_option || 0);
      const isHotelOpt = String(it.service_type || '').toLowerCase() === 'accommodation' && [1, 2, 3].includes(opt);
      if (isHotelOpt) {
        optNet[opt] += lineNet;
        optGross[opt] += lineGross;
      } else {
        sharedNet += lineNet;
        sharedGross += lineGross;
      }
    });

    const calcOption = (opt: number) => {
      const netTotal = sharedNet + (optNet[opt] || 0);
      const itemsGross = sharedGross + (optGross[opt] || 0);
      const baseMarkupAmt = itemsGross * (baseMkPct / 100);
      const subtotal = itemsGross + baseMarkupAmt + extraMk;
      const taxable = Math.max(0, subtotal - discount);
      const gstBase = pricingForm.gst_mode === 'on_markup' ? Math.max(0, taxable - netTotal) : taxable;
      const cgstAmt = (gstBase * cgst) / 100;
      const sgstAmt = (gstBase * sgst) / 100;
      const igstAmt = (gstBase * igst) / 100;
      const gstAmt = (gstBase * gstRate) / 100;
      const tcsAmt = (taxable * tcs) / 100;
      const grand = taxable + gstAmt + tcsAmt;
      const divisor = pricingForm.pricing_mode === 'per_traveller' ? totalTravellers : 1;

      return {
        netTotal,
        itemsGross,
        totalMarkup: subtotal - netTotal,
        subtotal,
        taxable,
        cgstAmt,
        sgstAmt,
        igstAmt,
        gstAmt,
        tcsAmt,
        grand,
        displayGrand: grand / divisor,
      };
    };

    return {
      selected: calcOption(pricingForm.selected_option),
      options: {
        1: optGross[1] > 0 ? calcOption(1) : null,
        2: optGross[2] > 0 ? calcOption(2) : null,
        3: optGross[3] > 0 ? calcOption(3) : null,
      },
    };
  }, [quotation?.items, pricingForm, totalTravellers]);

  const cardBg = isDark ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900';
  const subCardBg = isDark ? 'bg-slate-950/70 border-slate-800 text-slate-100' : 'bg-slate-50 border-slate-200 text-slate-900';
  const inputBg = isDark ? 'bg-slate-950 border-slate-700 text-slate-100' : 'bg-white border-slate-300 text-slate-900';

  const formatMoneyWithCurr = (val: string | number) => {
    const num = typeof val === 'string' ? parseFloat(val) : val;
    if (Number.isNaN(num)) return `${pricingForm.currency} 0`;
    if (pricingForm.currency === 'INR') return formatINR(num);
    return `${pricingForm.currency} ${num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const handleSaveBuilder = async (nextDays?: QuotationDayRecord[]) => {
    if (!quotation || !canEdit) return;
    try {
      await updateBuilderMut.mutateAsync({
        id: quotation.id,
        payload: {
          title: titleInput,
          destinations_route: routeInput,
          cover_photo_url: coverInput,
          terms: termsDraft.terms,
          inclusions: termsDraft.inclusions,
          exclusions: termsDraft.exclusions,
          cancellation_policy: termsDraft.cancellation_policy,
          days: nextDays || daysDraft,
        },
      });
      addToast('Itinerary & package details saved to database.', 'success');
      setMetaModalOpen(false);
    } catch (err: unknown) {
      addToast(err instanceof Error ? err.message : 'Failed to save itinerary', 'error');
    }
  };

  const handleAddDay = async () => {
    const nextNo = (daysDraft[daysDraft.length - 1]?.day_no || 0) + 1;
    let nextDate: string | null = null;
    const prevDate = daysDraft[daysDraft.length - 1]?.day_date;
    if (prevDate) {
      const d = new Date(prevDate);
      if (!Number.isNaN(d.getTime())) {
        d.setDate(d.getDate() + 1);
        nextDate = d.toISOString().slice(0, 10);
      }
    }
    const updated = [
      ...daysDraft,
      {
        day_no: nextNo,
        day_date: nextDate,
        destination_name: quotation?.lead?.destination_name || routeInput.split(',')[0] || '',
        title: `Day ${nextNo}`,
        description: '',
      },
    ];
    setDaysDraft(updated);
    setSelectedDayNo(nextNo);
    setTermsMode(false);
    await handleSaveBuilder(updated);
  };

  const handleDeleteDay = async (dayNoToDelete: number) => {
    if (daysDraft.length <= 1) return;
    const filtered = daysDraft
      .filter((d) => d.day_no !== dayNoToDelete)
      .map((d, idx) => ({ ...d, day_no: idx + 1 }));
    setDaysDraft(filtered);
    setSelectedDayNo(Math.min(selectedDayNo, filtered.length));
    await handleSaveBuilder(filtered);
    addToast(`Day ${dayNoToDelete} removed.`, 'info');
  };

  const handleAddFromLibrary = async (lib: ItineraryLibraryRecord) => {
    if (!quotation || !canEdit) return;
    const svc =
      lib.section_type === 'Transportation' ? 'Transportation - Private' : lib.section_type;
    const isAccom = svc === 'Accommodation';
    const checkInDate = activeDay?.day_date || quotation.travel_start || null;
    let checkOutDate: string | null = null;
    if (isAccom && checkInDate) {
      const d = new Date(checkInDate);
      if (!Number.isNaN(d.getTime())) {
        d.setDate(d.getDate() + 1);
        checkOutDate = d.toISOString().slice(0, 10);
      } else {
        checkOutDate = quotation.travel_end || checkInDate;
      }
    }
    try {
      await addItemMut.mutateAsync({
        id: quotation.id,
        payload: {
          day_no: selectedDayNo,
          event_date: activeDay?.day_date || quotation.travel_start || undefined,
          hotel_option: isAccom ? addHotelOption : 0,
          service_type: svc,
          description: lib.title,
          qty: '1',
          net_cost: lib.default_net_cost || '0',
          markup_percent: lib.default_markup_percent || '0',
          meal_plan: lib.meal_plan,
          room_type: lib.room_type || (isAccom ? 'Deluxe' : null),
          star_rating: lib.star_rating,
          check_in: isAccom ? checkInDate : null,
          check_out: isAccom ? checkOutDate : null,
          notes: lib.description,
        },
      });
      addToast(`Added "${lib.title}" to Day ${selectedDayNo}.`, 'success');
    } catch (err: unknown) {
      addToast(err instanceof Error ? err.message : 'Failed to add item', 'error');
    }
  };

  const openNewEventModal = () => {
    const defaultIn = activeDay?.day_date || quotation?.travel_start || '';
    const defaultOut = quotation?.travel_end || activeDay?.day_date || '';
    const defaultNights = computeNightsCount(defaultIn, defaultOut);
    setEventForm({
      day_no: selectedDayNo,
      service_type: 'Activity',
      description: '',
      hotel_option: 0,
      vendor_id: '',
      hotel_id: '',
      vendor_rate_id: '',
      qty: '1',
      rooms: '1',
      nights: String(defaultNights),
      net_cost: '0',
      room_rate: '0',
      extra_persons: '0',
      extra_person_rate: '0',
      children_no_bed: '0',
      child_without_bed_rate: '0',
      markup_percent: '0',
      star_rating: '3',
      room_type: 'Deluxe Room',
      meal_plan: 'MAP',
      vehicle_category: '',
      season_name: '',
      adult_count: String(Math.max(1, paxAdults)),
      child_count: String(Math.max(0, paxChildren)),
      child_rate: '0',
      check_in: defaultIn,
      check_out: defaultOut,
      start_time: '13:00',
      end_time: '14:00',
      notes: '',
    });
    setEventModalOpen(true);
  };

  const openEditItemModal = (item: QuotationItemRecord) => {
    const rawQty = Math.max(0.01, parseFloat(String(item.qty || '1')) || 1);
    const rawNet = parseFloat(String(item.net_cost ?? 0)) || 0;
    const snapNet = parseFloat(String(item.cost_snapshot ?? 0)) || 0;
    const resolvedNet = rawNet > 0 ? rawNet : snapNet > 0 ? snapNet / rawQty : parseFloat(String(item.unit_rate ?? 0)) || 0;
    const ci = item.check_in ? String(item.check_in).slice(0, 10) : '';
    const co = item.check_out ? String(item.check_out).slice(0, 10) : '';
    const resolvedNights = Number(item.nights || 0) > 0 ? Number(item.nights) : computeNightsCount(ci, co);
    setEventForm({
      id: item.id,
      day_no: Number(item.day_no || 1),
      service_type: item.service_type || 'Activity',
      description: item.description || '',
      hotel_option: Number(item.hotel_option || 0),
      vendor_id: item.vendor_id || '',
      hotel_id: item.hotel_id || '',
      vendor_rate_id: item.vendor_rate_id || '',
      qty: String(item.qty || '1'),
      rooms: String(item.rooms ?? 1),
      nights: String(resolvedNights),
      net_cost: resolvedNet.toFixed(2),
      room_rate: String(item.room_rate ?? '0'),
      extra_persons: String(item.extra_persons ?? '0'),
      extra_person_rate: String(item.extra_person_rate ?? '0'),
      children_no_bed: String(item.children_no_bed ?? '0'),
      child_without_bed_rate: String(item.child_without_bed_rate ?? '0'),
      markup_percent: String(item.markup_percent ?? '0'),
      star_rating: String(item.star_rating ?? '3'),
      room_type: item.room_type || 'Deluxe Room',
      meal_plan: item.meal_plan || 'MAP',
      vehicle_category: item.vehicle_category || '',
      season_name: item.season_name || '',
      adult_count: String(item.adult_count ?? Math.max(1, paxAdults)),
      child_count: String(item.child_count ?? 0),
      child_rate: String(item.child_rate ?? '0'),
      check_in: ci,
      check_out: co,
      start_time: item.start_time || '13:00',
      end_time: item.end_time || '14:00',
      notes: item.notes || '',
    });
    setEventModalOpen(true);
  };

  const handleSaveEventModal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quotation || !canEdit) return;
    const sLower = eventForm.service_type.toLowerCase();
    const isAccom = sLower.includes('accom') || sLower.includes('hotel');
    const isTransport = !isAccom && (sLower.includes('trans') || sLower.includes('cab'));
    const isActivity = !isAccom && !isTransport && (sLower.includes('act') || sLower.includes('sight'));

    const roomsNum = Math.max(1, Number(eventForm.rooms || 1));
    const nightsNum = Math.max(1, Number(eventForm.nights || 1));
    const roomRateNum = Math.max(0, Number(eventForm.room_rate || 0));
    const extraPaxNum = Math.max(0, Number(eventForm.extra_persons || 0));
    const extraRateNum = Math.max(0, Number(eventForm.extra_person_rate || 0));
    const cnbPaxNum = Math.max(0, Number(eventForm.children_no_bed || 0));
    const cnbRateNum = Math.max(0, Number(eventForm.child_without_bed_rate || 0));
    const adultCountNum = Math.max(0, Number(eventForm.adult_count || 0));
    const childCountNum = Math.max(0, Number(eventForm.child_count || 0));
    const childRateNum = Math.max(0, Number(eventForm.child_rate || 0));

    const hasRoomBreakdown =
      isAccom && (roomRateNum > 0 || extraPaxNum > 0 || cnbPaxNum > 0 || Boolean(eventForm.vendor_rate_id));
    const hasTransportBreakdown =
      isTransport && (Boolean(eventForm.vehicle_category.trim()) || Boolean(eventForm.vendor_rate_id) || roomRateNum > 0);
    const hasActivityBreakdown =
      isActivity && (Boolean(eventForm.vendor_rate_id) || roomRateNum > 0 || childRateNum > 0);

    const computedNet = hasRoomBreakdown
      ? roomsNum * roomRateNum + extraPaxNum * extraRateNum + cnbPaxNum * cnbRateNum
      : hasTransportBreakdown
      ? roomsNum * roomRateNum
      : hasActivityBreakdown
      ? adultCountNum * roomRateNum + childCountNum * childRateNum
      : Number(eventForm.net_cost || 0);

    const useBreakdownQty = hasRoomBreakdown || hasTransportBreakdown || hasActivityBreakdown;

    const payload: Partial<QuotationItemRecord> & { service_type: string; description: string } = {
      day_no: eventForm.day_no,
      event_date: daysDraft.find((d) => d.day_no === eventForm.day_no)?.day_date || quotation.travel_start || null,
      hotel_option: isAccom ? (eventForm.hotel_option || 1) : 0,
      vendor_id: (isAccom || isTransport || isActivity) && eventForm.vendor_id ? eventForm.vendor_id : null,
      hotel_id: isAccom && eventForm.hotel_id ? eventForm.hotel_id : null,
      vendor_rate_id: (isAccom || isTransport || isActivity) && eventForm.vendor_rate_id ? eventForm.vendor_rate_id : null,
      service_type: eventForm.service_type,
      description: eventForm.description,
      qty: useBreakdownQty ? String(nightsNum) : (eventForm.qty || '1'),
      rooms: (isAccom || isTransport) ? roomsNum : 1,
      nights: (isAccom || isTransport || isActivity) ? nightsNum : 1,
      net_cost: computedNet.toFixed(2),
      room_rate: useBreakdownQty ? roomRateNum.toFixed(2) : '0.00',
      extra_persons: isAccom ? extraPaxNum : 0,
      adult_count: isActivity ? adultCountNum : 0,
      extra_person_rate: isAccom ? extraRateNum.toFixed(2) : '0.00',
      children_no_bed: isAccom ? cnbPaxNum : 0,
      child_count: isActivity ? childCountNum : 0,
      child_without_bed_rate: isAccom ? cnbRateNum.toFixed(2) : '0.00',
      child_rate: isActivity ? childRateNum.toFixed(2) : '0.00',
      markup_percent: eventForm.markup_percent || '0',
      star_rating: isAccom ? Number(eventForm.star_rating || 3) : null,
      room_type: isAccom ? eventForm.room_type : null,
      meal_plan: isAccom || eventForm.service_type === 'Meal' ? eventForm.meal_plan : null,
      vehicle_category: isTransport && eventForm.vehicle_category ? eventForm.vehicle_category.trim() : null,
      season_name: (isAccom || isTransport || isActivity) && eventForm.season_name ? eventForm.season_name.trim() : null,
      check_in: isAccom && eventForm.check_in ? eventForm.check_in : null,
      check_out: isAccom && eventForm.check_out ? eventForm.check_out : null,
      start_time: eventForm.start_time || null,
      end_time: eventForm.end_time || null,
      notes: eventForm.notes || null,
    };

    try {
      if (eventForm.id) {
        await updateItemMut.mutateAsync({ quotationId: quotation.id, itemId: eventForm.id, payload });
        addToast('Event / Pricing item updated.', 'success');
      } else {
        await addItemMut.mutateAsync({ id: quotation.id, payload });
        addToast(`Added to Day ${eventForm.day_no}.`, 'success');
      }
      setEventModalOpen(false);
    } catch (err: unknown) {
      addToast(err instanceof Error ? err.message : 'Save item failed', 'error');
    }
  };

  const handleDeleteItem = async (itemId?: string) => {
    if (!quotation || !itemId || !canEdit) return;
    try {
      await deleteItemMut.mutateAsync({ quotationId: quotation.id, itemId });
      addToast('Item removed from itinerary.', 'success');
    } catch (err: unknown) {
      addToast(err instanceof Error ? err.message : 'Delete failed', 'error');
    }
  };

  const handleSavePricing = async (overrideOption?: number) => {
    if (!quotation || !canEdit) return;
    const chosenOpt = overrideOption ?? pricingForm.selected_option;
    try {
      await updatePricingMut.mutateAsync({
        id: quotation.id,
        payload: {
          pricing_mode: pricingForm.pricing_mode,
          gst_mode: pricingForm.gst_mode,
          base_markup_percent: parseFloat(pricingForm.base_markup_percent || '0') || 0,
          extra_markup: parseFloat(pricingForm.extra_markup || '0') || 0,
          discount_total: parseFloat(pricingForm.discount_total || '0') || 0,
          cgst_percent: parseFloat(pricingForm.cgst_percent || '0') || 0,
          sgst_percent: parseFloat(pricingForm.sgst_percent || '0') || 0,
          igst_percent: parseFloat(pricingForm.igst_percent || '0') || 0,
          tcs_percent: parseFloat(pricingForm.tcs_percent || '0') || 0,
          currency: pricingForm.currency,
          selected_option: chosenOpt,
          early_bird_offer: pricingForm.early_bird_offer || null,
        },
      });
      if (overrideOption) {
        setPricingForm((p) => ({ ...p, selected_option: overrideOption }));
      }
      addToast('Pricing & GST calculations saved to database.', 'success');
    } catch (err: unknown) {
      addToast(err instanceof Error ? err.message : 'Failed to save pricing', 'error');
    }
  };

  const handleConvertBooking = async () => {
    if (!quotation) return;
    try {
      await createBookingMut.mutateAsync({
        booking_type: isB2B ? 'B2B' : 'B2C',
        lead_id: quotation.lead_id,
        quotation_id: quotation.id,
        agent_id: isB2B ? quotation.agent_id : undefined,
        customer_id: !isB2B ? quotation.customer_id : undefined,
        booking_date: new Date().toISOString().slice(0, 10),
        travel_start: quotation.travel_start || undefined,
        travel_end: quotation.travel_end || undefined,
        pax: { adults: paxAdults, children: paxChildren, infants: paxInfants },
        selling_value: quotation.taxable_total || quotation.subtotal,
        discount: quotation.discount_total || '0.00',
        tax: quotation.tax_total || '0.00',
        total: quotation.grand_total,
      });
      addToast(`${isB2B ? 'B2B' : 'B2C'} Booking created from Quotation!`, 'success');
      navigate(quotation.lead_id ? `/leads/${quotation.lead_id}` : '/bookings');
    } catch (err: unknown) {
      addToast(err instanceof Error ? err.message : 'Booking conversion failed', 'error');
    }
  };

  const handleDownloadPdf = () => {
    if (!quotation) return;
    generateQuotationPdf(
      {
        ...quotation,
        title: titleInput || quotation.quotation_no,
        destinations_route: routeInput,
        travel_start: quotation.travel_start || daysDraft[0]?.day_date || null,
        travel_end: quotation.travel_end || daysDraft[daysDraft.length - 1]?.day_date || null,
        pax_adults: paxAdults,
        pax_children: paxChildren,
        pax_infants: paxInfants,
        grand_total: liveCalc.selected.grand,
        early_bird_offer: pricingForm.early_bird_offer,
        inclusions: termsDraft.inclusions,
        exclusions: termsDraft.exclusions,
        terms: termsDraft.terms,
        cancellation_policy: termsDraft.cancellation_policy,
        isB2B,
        days: daysDraft,
      },
      toPdfCompanyMeta(companyRes?.data),
      `Option ${pricingForm.selected_option} Total`
    );
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-24 text-slate-400 gap-2 text-sm">
        <Loader2 className="h-5 w-5 animate-spin text-blue-500" /> Loading Itinerary & Quotation Builder...
      </div>
    );
  }

  if (isError || !quotation) {
    return (
      <div className={`p-8 rounded-2xl border text-center space-y-3 ${cardBg}`}>
        <p className="text-sm font-semibold">Unable to load quotation builder.</p>
        <div className="flex justify-center gap-2">
          <button type="button" onClick={() => refetch()} className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold">
            Retry
          </button>
          <Link to="/leads" className="px-4 py-2 rounded-xl border border-slate-700 text-xs">
            Back to Queries
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Top Builder Navigation & Actions Bar */}
      <div className={`rounded-2xl border px-4 py-3 flex flex-wrap items-center justify-between gap-3 ${cardBg}`}>
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <Link
              to="/quotations"
              className="inline-flex items-center gap-1.5 text-sm font-semibold hover:text-blue-500 transition"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Quotations</span>
            </Link>
            {quotation.lead_id && (
              <>
                <span className="text-slate-400">/</span>
                <Link
                  to={`/leads/${quotation.lead_id}`}
                  className="text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-blue-500 transition"
                >
                  Query (#{queryShortNo})
                </Link>
              </>
            )}
          </div>

          <div className="flex items-center border-b border-transparent gap-1">
            {(['build', 'pricing', 'final'] as BuilderTab[]).map((tKey) => {
              const active = tab === tKey;
              return (
                <button
                  key={tKey}
                  type="button"
                  onClick={() => setTab(tKey)}
                  className={`px-4 py-1.5 text-sm font-semibold capitalize border-b-2 transition cursor-pointer ${
                    active
                      ? 'border-blue-600 text-blue-600 dark:text-blue-400'
                      : 'border-transparent text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                  }`}
                >
                  {tKey}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <span
              className={`px-2 py-0.5 rounded-md text-[11px] font-bold uppercase ${
                isB2B
                  ? 'bg-indigo-100 text-indigo-800 dark:bg-indigo-500/20 dark:text-indigo-300'
                  : 'bg-sky-100 text-sky-800 dark:bg-sky-500/20 dark:text-sky-300'
              }`}
            >
              {isB2B ? 'B2B Partner' : 'B2C Direct'}
            </span>
            <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
              {quotation.quotation_no} · R{quotation.revision_no}
            </span>
            <StatusBadge status={quotation.status} />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(quotation.status === 'draft' || quotation.status === 'revision_requested') && can('quotations', 'edit') && (
            <button
              type="button"
              onClick={() => setInsertPkgOpen(true)}
              className="px-3 py-1.5 rounded-lg border border-blue-500/40 bg-blue-500/10 text-blue-600 dark:text-blue-300 hover:bg-blue-500/20 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Layers className="h-3.5 w-3.5" /> Insert Package
            </button>
          )}
          {quotation.status === 'draft' && can('quotations', 'edit') && can('files', 'create') && (
            <Link
              to={`/ai/itinerary-generator?appendQuotationId=${quotation.id}`}
              className="px-3 py-1.5 rounded-lg border border-sky-500/40 bg-sky-500/10 text-sky-600 dark:text-sky-300 hover:bg-sky-500/20 text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Sparkles className="h-3.5 w-3.5" /> Import Travel Document
            </Link>
          )}
          {quotation.status === 'draft' && can('quotations', 'edit') && (
            <button
              type="button"
              disabled={submitApprovalMut.isPending}
              onClick={async () => {
                try {
                  await submitApprovalMut.mutateAsync({ id: quotation.id });
                  addToast('Submitted for approval.', 'success');
                } catch (err: unknown) {
                  addToast(err instanceof Error ? err.message : 'Failed', 'error');
                }
              }}
              className="px-3 py-1.5 rounded-lg bg-amber-100 text-amber-900 dark:bg-amber-500/20 dark:text-amber-300 text-xs font-semibold cursor-pointer"
            >
              Submit Approval
            </button>
          )}
          {quotation.status === 'pending_approval' && can('quotations', 'approve') && (
            <button
              type="button"
              disabled={approveMut.isPending}
              onClick={async () => {
                try {
                  await approveMut.mutateAsync({ id: quotation.id });
                  addToast('Quotation approved.', 'success');
                } catch (err: unknown) {
                  addToast(err instanceof Error ? err.message : 'Approval error', 'error');
                }
              }}
              className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold cursor-pointer"
            >
              Approve
            </button>
          )}
          {can('quotations', 'edit') && !isLocked && (
            <>
              <button
                type="button"
                onClick={async () => {
                  try {
                    await sendMut.mutateAsync({ id: quotation.id, channel: 'email' });
                    addToast('Quotation sent via Email & Lead status updated to Package Sent.', 'success');
                  } catch (err: unknown) {
                    addToast(err instanceof Error ? err.message : 'Send failed', 'error');
                  }
                }}
                className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <Mail className="h-3.5 w-3.5 text-amber-500" /> Send Email
              </button>
              <button
                type="button"
                onClick={async () => {
                  try {
                    await acceptMut.mutateAsync({ id: quotation.id });
                    addToast('Quotation confirmed!', 'success');
                  } catch (err: unknown) {
                    addToast(err instanceof Error ? err.message : 'Confirm failed', 'error');
                  }
                }}
                className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
              >
                <CheckCircle2 className="h-3.5 w-3.5" /> Make Confirm
              </button>
            </>
          )}
          {can('quotations', 'create') && (
            <button
              type="button"
              disabled={reviseMut.isPending}
              onClick={async () => {
                try {
                  const res = await reviseMut.mutateAsync({ id: quotation.id });
                  addToast(`Created Revision R${res.data.revision_no}.`, 'success');
                  navigate(`/quotations/${res.data.id}`);
                } catch (err: unknown) {
                  addToast(err instanceof Error ? err.message : 'Revise failed', 'error');
                }
              }}
              className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50"
            >
              <GitBranch className="h-3.5 w-3.5 text-blue-500" /> Revise
            </button>
          )}
          {quotation.status === 'accepted' && can('bookings', 'create') && (
            <button
              type="button"
              disabled={createBookingMut.isPending}
              onClick={handleConvertBooking}
              className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5" /> Convert to Booking
            </button>
          )}
          <Link
            to={quotation.lead_id ? `/leads/${quotation.lead_id}` : '/quotations'}
            className="px-3 py-1.5 rounded-lg border border-blue-500/40 text-blue-600 dark:text-blue-400 text-xs font-semibold hover:bg-blue-500/10"
          >
            {isB2B ? 'Agent Quotations' : 'Client Proposals'}
          </Link>
        </div>
      </div>

      {isLocked && (
        <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-900 dark:text-amber-200">
          <span>
            This quotation revision is <strong>{quotation.status.replace(/_/g, ' ')}</strong> and locked for editing.
          </span>
          <div className="flex items-center gap-2">
            {latestRevision && latestRevision.id !== quotation.id && (
              <Link
                to={`/quotations/${latestRevision.id}`}
                className="px-2.5 py-1 rounded-lg bg-blue-600 text-white font-semibold hover:bg-blue-500"
              >
                Open Latest R{latestRevision.revision_no} ({latestRevision.status})
              </Link>
            )}
            {can('quotations', 'create') && (
              <button
                type="button"
                disabled={reviseMut.isPending}
                onClick={async () => {
                  try {
                    const res = await reviseMut.mutateAsync({ id: quotation.id });
                    addToast(`Created Revision R${res.data.revision_no}.`, 'success');
                    navigate(`/quotations/${res.data.id}`);
                  } catch (err: unknown) {
                    addToast(err instanceof Error ? err.message : 'Revise failed', 'error');
                  }
                }}
                className="px-2.5 py-1 rounded-lg bg-amber-500 text-slate-950 font-semibold hover:bg-amber-400 cursor-pointer disabled:opacity-50"
              >
                Create Revision
              </button>
            )}
          </div>
        </div>
      )}

      {/* TAB 1: BUILD (Day-by-Day Itinerary + Real DB Library) */}
      {tab === 'build' && (
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px] gap-4 items-start">
          {/* Left + Center Wrapper */}
          <div className="min-w-0 space-y-4">
            {/* Hero Cover Banner */}
            <div
              className="relative rounded-2xl overflow-hidden border border-slate-800/40 min-h-[150px] flex flex-col justify-end p-5 text-white shadow-sm"
              style={{
                backgroundImage: `linear-gradient(180deg, rgba(15,23,42,0.28) 0%, rgba(15,23,42,0.88) 100%), url("${coverInput || COVER_PRESETS[0].url}")`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
              }}
            >
              {canEdit && (
                <button
                  type="button"
                  onClick={() => setMetaModalOpen(true)}
                  className="absolute top-3 right-3 px-3 py-1.5 rounded-lg bg-slate-900/80 hover:bg-slate-900 text-white border border-white/20 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <ImageIcon className="h-3.5 w-3.5" /> Change Cover Photo
                </button>
              )}

              <div className="flex items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-bold font-display text-white tracking-tight">
                  {titleInput || 'Custom Package Itinerary'}
                </h1>
                {canEdit && (
                  <button
                    type="button"
                    onClick={() => setMetaModalOpen(true)}
                    className="p-1.5 rounded-lg hover:bg-white/20 text-white cursor-pointer"
                    title="Edit Package Title & Route"
                  >
                    <Edit3 className="h-4 w-4" />
                  </button>
                )}
              </div>
              <p className="text-xs sm:text-sm text-white/90 mt-1 font-medium">
                {routeInput || 'Add Destinations Route'} · {paxAdults} Adult(s)
                {paxChildren > 0 ? `, ${paxChildren} Child` : ''}
                {paxInfants > 0 ? `, ${paxInfants} Infant` : ''}
                {' · '}
                <span className="text-sky-300 font-semibold">{formatRoomRequirement(paxAdults, paxChildren)}</span>
              </p>
            </div>

            {/* Day Sidebar + Day Timeline */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
              {/* Day Navigation Column (4 cols of 12) */}
              <div className="md:col-span-4 space-y-2">
                {daysDraft.map((day) => {
                  const active = !termsMode && day.day_no === selectedDayNo;
                  return (
                    <div
                      key={day.day_no}
                      onClick={() => {
                        setTermsMode(false);
                        setSelectedDayNo(day.day_no);
                      }}
                      className={`rounded-xl border p-3 cursor-pointer transition ${
                        active
                          ? 'bg-sky-100 border-sky-400 text-slate-900 dark:bg-sky-900/40 dark:border-sky-500 dark:text-white'
                          : `${cardBg} hover:border-blue-400`
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <span className="h-6 w-6 rounded-full bg-slate-900 text-white dark:bg-blue-600 text-xs font-bold flex items-center justify-center">
                            {day.day_no}
                          </span>
                          <span className="text-xs font-bold tracking-wide">
                            {formatDayShort(day.day_date)}
                          </span>
                        </div>
                        <div className="flex items-center gap-1">
                          {canEdit && daysDraft.length > 1 && (
                            <button
                              type="button"
                              title={`Delete Day ${day.day_no}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                void handleDeleteDay(day.day_no);
                              }}
                              className="p-1 rounded hover:bg-rose-500/15 text-rose-500 cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                          <ChevronRight className="h-4 w-4 opacity-60" />
                        </div>
                      </div>
                      <div className="mt-2 pl-8">
                        <input
                          value={day.destination_name || ''}
                          disabled={!canEdit}
                          onClick={(e) => e.stopPropagation()}
                          onChange={(e) => {
                            const val = e.target.value;
                            setDaysDraft((prev) =>
                              prev.map((d) => (d.day_no === day.day_no ? { ...d, destination_name: val } : d))
                            );
                          }}
                          onBlur={() => canEdit && handleSaveBuilder()}
                          placeholder="City / Stopover"
                          className={`w-full px-2 py-1 rounded-lg border text-xs ${
                            active
                              ? 'bg-white/90 border-sky-300 text-slate-900 dark:bg-slate-900 dark:border-slate-700 dark:text-slate-100'
                              : inputBg
                          }`}
                        />
                      </div>
                    </div>
                  );
                })}

                {canEdit && (
                  <button
                    type="button"
                    onClick={handleAddDay}
                    disabled={updateBuilderMut.isPending}
                    className="w-full py-2 rounded-xl border border-dashed border-blue-500/50 text-blue-600 dark:text-blue-400 text-xs font-semibold hover:bg-blue-500/10 flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Day
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setTermsMode(true)}
                  className={`w-full rounded-xl border p-3 flex items-center justify-between text-xs font-semibold cursor-pointer transition ${
                    termsMode
                      ? 'bg-sky-100 border-sky-400 text-slate-900 dark:bg-sky-900/40 dark:border-sky-500 dark:text-white'
                      : `${cardBg} hover:border-blue-400`
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-slate-500" /> Package Terms
                  </span>
                  <ChevronRight className="h-4 w-4 opacity-60" />
                </button>
              </div>

              {/* Center Timeline / Package Terms Area (8 cols of 12) */}
              <div className="md:col-span-8 space-y-3">
                {termsMode ? (
                  <div className={`rounded-2xl border p-5 space-y-4 ${cardBg}`}>
                    <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
                      <div>
                        <h2 className="text-base font-bold font-display">Package Terms & Policies</h2>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          Visible in client Final PDF & {isB2B ? 'B2B Agent' : 'B2C Customer'} portal.
                        </p>
                      </div>
                      {canEdit && (
                        <button
                          type="button"
                          onClick={() => handleSaveBuilder()}
                          disabled={updateBuilderMut.isPending}
                          className="px-4 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <Save className="h-3.5 w-3.5" /> Save Terms
                        </button>
                      )}
                    </div>

                    <div className="space-y-3">
                      <div>
                        <label className="block text-xs font-semibold mb-1">Inclusions</label>
                        <textarea
                          rows={4}
                          disabled={!canEdit}
                          value={termsDraft.inclusions}
                          onChange={(e) => setTermsDraft((p) => ({ ...p, inclusions: e.target.value }))}
                          className={`w-full rounded-xl border p-2.5 text-xs ${inputBg}`}
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold mb-1">Exclusions</label>
                        <textarea
                          rows={4}
                          disabled={!canEdit}
                          value={termsDraft.exclusions}
                          onChange={(e) => setTermsDraft((p) => ({ ...p, exclusions: e.target.value }))}
                          className={`w-full rounded-xl border p-2.5 text-xs ${inputBg}`}
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold mb-1">Terms & Conditions</label>
                        <textarea
                          rows={3}
                          disabled={!canEdit}
                          value={termsDraft.terms}
                          onChange={(e) => setTermsDraft((p) => ({ ...p, terms: e.target.value }))}
                          className={`w-full rounded-xl border p-2.5 text-xs ${inputBg}`}
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold mb-1">Cancellation Policy</label>
                        <textarea
                          rows={3}
                          disabled={!canEdit}
                          value={termsDraft.cancellation_policy}
                          onChange={(e) => setTermsDraft((p) => ({ ...p, cancellation_policy: e.target.value }))}
                          className={`w-full rounded-xl border p-2.5 text-xs ${inputBg}`}
                        />
                      </div>
                    </div>
                  </div>
                ) : (
                  <>
                    {/* Day Header */}
                    <div className={`rounded-2xl border p-4 flex flex-wrap items-center justify-between gap-3 ${cardBg}`}>
                      <div className="flex items-center gap-3">
                        <span className="px-2.5 py-1 rounded-lg bg-blue-600 text-white text-xs font-bold leading-tight text-center">
                          DAY {activeDay?.day_no || 1}
                        </span>
                        <div>
                          <div className="text-sm font-bold flex items-center gap-2">
                            <span>{formatDayShort(activeDay?.day_date)}</span>
                            <span className="text-blue-500">→</span>
                            <span>{activeDay?.destination_name || 'Select Destination'}</span>
                          </div>
                          {activeDay?.title && (
                            <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{activeDay.title}</div>
                          )}
                        </div>
                      </div>

                      {canEdit && (
                        <button
                          type="button"
                          onClick={openNewEventModal}
                          className="px-3.5 py-1.5 rounded-xl bg-sky-500 hover:bg-sky-600 text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" /> New Event
                        </button>
                      )}
                    </div>

                    {/* Events for Active Day */}
                    {dayItems.length === 0 ? (
                      <div className={`rounded-2xl border border-dashed p-8 text-center space-y-2 ${cardBg}`}>
                        <Compass className="h-8 w-8 text-slate-400 mx-auto" />
                        <p className="text-sm font-semibold">No events added for Day {selectedDayNo}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          Click + on any card in the Library on the right, or click + New Event above.
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {dayItems.map((it) => {
                          const Icon = serviceIcon(it.service_type);
                          const isAccom = it.service_type.toLowerCase().includes('accom');
                          return (
                            <div key={it.id} className={`rounded-2xl border p-4 transition hover:border-blue-400/60 ${cardBg}`}>
                              <div className="flex items-start justify-between gap-3">
                                <div className="flex items-start gap-3 flex-1 min-w-0">
                                  <div className="h-11 w-11 rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400 flex items-center justify-center shrink-0">
                                    <Icon className="h-5 w-5" />
                                  </div>
                                  <div className="flex-1 min-w-0 space-y-1.5">
                                    <div className="flex flex-wrap items-center gap-2">
                                      <h3 className="text-sm font-bold">{it.description}</h3>
                                      {it.star_rating ? (
                                        <span className="inline-flex items-center text-amber-500">
                                          {Array.from({ length: it.star_rating }).map((_, idx) => (
                                            <Star key={idx} className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                                          ))}
                                        </span>
                                      ) : null}
                                      {isAccom && it.hotel_option ? (
                                        <span className="px-2 py-0.5 rounded-md bg-sky-500 text-white text-[10px] font-bold">
                                          Option {it.hotel_option}
                                        </span>
                                      ) : (
                                        <span className="px-2 py-0.5 rounded-md bg-slate-200 text-slate-800 dark:bg-slate-800 dark:text-slate-300 text-[10px] font-semibold">
                                          {it.service_type}
                                        </span>
                                      )}
                                    </div>

                                    {isAccom ? (
                                      <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                                        <div className="grid grid-cols-3 gap-2 max-w-md pt-0.5">
                                          <div>
                                            <span className="block text-[10px] text-slate-400">Check-in</span>
                                            <span className="font-mono font-semibold flex items-center gap-1">
                                              <Calendar className="h-3 w-3 text-slate-400" />
                                              {it.check_in ? formatDate(it.check_in) : formatDate(activeDay?.day_date)}
                                            </span>
                                          </div>
                                          <div>
                                            <span className="block text-[10px] text-slate-400">Check-out</span>
                                            <span className="font-mono font-semibold flex items-center gap-1">
                                              <Calendar className="h-3 w-3 text-slate-400" />
                                              {it.check_out ? formatDate(it.check_out) : 'Next Day'}
                                            </span>
                                          </div>
                                          <div>
                                            <span className="block text-[10px] text-slate-400">Room Type</span>
                                            <span className="font-semibold">{it.room_type || 'Deluxe'}</span>
                                          </div>
                                        </div>
                                        <div className="text-[11px] font-medium">
                                          Meal: <span className="font-bold">{it.meal_plan || 'MAP'}</span> ·{' '}
                                          {Number(it.room_rate || 0) > 0 || Number(it.extra_persons || 0) > 0 || Number(it.children_no_bed || 0) > 0 ? (
                                            <span className="font-mono">
                                              {it.rooms || 1} Rm ({formatMoneyWithCurr(it.room_rate || 0)})
                                              {Number(it.extra_persons || 0) > 0 ? ` + ${it.extra_persons} Ext (${formatMoneyWithCurr(it.extra_person_rate || 0)})` : ''}
                                              {Number(it.children_no_bed || 0) > 0 ? ` + ${it.children_no_bed} CNB (${formatMoneyWithCurr(it.child_without_bed_rate || 0)})` : ''}
                                              {' '}× {it.nights || it.qty}N · Net/Night: {formatMoneyWithCurr(it.net_cost ?? it.unit_rate)}
                                            </span>
                                          ) : (
                                            <>
                                              Qty: {it.qty} · Net:{' '}
                                              <span className="font-mono">{formatMoneyWithCurr(it.net_cost ?? it.unit_rate)}</span>
                                            </>
                                          )}
                                        </div>
                                      </div>
                                    ) : (
                                      <>
                                        {it.notes && (
                                          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{it.notes}</p>
                                        )}
                                        <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400">
                                          {it.vehicle_category && (
                                            <span className="font-mono font-semibold text-blue-600 dark:text-blue-400">
                                              {it.vehicle_category}{it.season_name ? ` (${it.season_name})` : ''} · {it.rooms || 1} Veh × {formatMoneyWithCurr(it.room_rate || 0)} × {it.nights || it.qty}D
                                            </span>
                                          )}
                                          {!it.vehicle_category && (Number(it.adult_count || 0) > 0 || Number(it.child_count || 0) > 0) && (Number(it.room_rate || 0) > 0 || Number(it.child_rate || 0) > 0) && (
                                            <span className="font-mono font-semibold text-blue-600 dark:text-blue-400">
                                              {it.season_name ? `${it.season_name} · ` : ''}
                                              {it.adult_count || 0}A ({formatMoneyWithCurr(it.room_rate || 0)})
                                              {Number(it.child_count || 0) > 0 ? ` + ${it.child_count}C (${formatMoneyWithCurr(it.child_rate || 0)})` : ''}
                                              {' '}× {it.nights || it.qty}
                                            </span>
                                          )}
                                          {it.start_time && (
                                            <span className="font-mono">
                                              {it.start_time} - {it.end_time || '14:00'}
                                            </span>
                                          )}
                                          {Number(it.net_cost ?? it.unit_rate ?? 0) > 0 && (
                                            <span className="font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                                              Net: {formatMoneyWithCurr(it.net_cost ?? it.unit_rate)} × {it.qty}
                                            </span>
                                          )}
                                        </div>
                                      </>
                                    )}
                                  </div>
                                </div>

                                {canEdit && (
                                  <div className="flex items-center gap-1 shrink-0">
                                    <button
                                      type="button"
                                      onClick={() => openEditItemModal(it)}
                                      title="Edit Event"
                                      className="p-1.5 rounded-full border border-slate-300 dark:border-slate-700 text-sky-600 dark:text-sky-400 hover:bg-sky-50 dark:hover:bg-sky-500/10 cursor-pointer"
                                    >
                                      <Edit3 className="h-3.5 w-3.5" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleDeleteItem(it.id)}
                                      title="Remove Event"
                                      className="p-1.5 rounded-full border border-slate-300 dark:border-slate-700 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 cursor-pointer"
                                    >
                                      <Trash2 className="h-3.5 w-3.5" />
                                    </button>
                                  </div>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Right Column: Live DB Library Sidebar (320px fixed on desktop) */}
          <div className={`rounded-2xl border p-4 space-y-3 ${cardBg}`}>
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                DB Library → Day {selectedDayNo}
              </h3>
              {libLoading && <Loader2 className="h-3.5 w-3.5 animate-spin text-blue-500" />}
            </div>

            <div className="grid grid-cols-1 gap-2">
              <div className="relative">
                <Search className="h-3.5 w-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                <input
                  value={libSearch}
                  onChange={(e) => setLibSearch(e.target.value)}
                  placeholder="Search library..."
                  className={`w-full pl-8 pr-2.5 py-1.5 rounded-lg border text-xs ${inputBg}`}
                />
              </div>
              <select
                value={libSection}
                onChange={(e) => setLibSection(e.target.value)}
                className={`w-full px-2.5 py-1.5 rounded-lg border text-xs ${inputBg}`}
              >
                {LIBRARY_SECTIONS.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>

              {(libSection === '' || libSection === 'Accommodation') && (
                <div className="flex items-center justify-between text-[11px] pt-0.5">
                  <span className="text-slate-500 dark:text-slate-400">Add Hotel As:</span>
                  <div className="flex gap-1">
                    {[1, 2, 3].map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setAddHotelOption(opt)}
                        className={`px-2 py-0.5 rounded font-semibold cursor-pointer ${
                          addHotelOption === opt
                            ? 'bg-sky-500 text-white'
                            : 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                        }`}
                      >
                        Opt {opt}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-2.5 max-h-[620px] overflow-y-auto pr-1">
              {libraryItems.length === 0 ? (
                <p className="text-xs text-slate-400 text-center py-8">No matching DB library items.</p>
              ) : (
                libraryItems.map((lib) => {
                  const Icon = serviceIcon(lib.section_type);
                  return (
                    <div key={lib.id} className={`rounded-xl border p-2.5 flex items-start gap-2.5 ${subCardBg}`}>
                      <div className="h-9 w-9 rounded-lg bg-slate-200 dark:bg-slate-800 flex items-center justify-center shrink-0">
                        <Icon className="h-4 w-4 text-blue-500" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-xs font-bold truncate" title={lib.title}>
                          {lib.title}
                        </div>
                        <div className="text-[10px] text-slate-500 dark:text-slate-400 line-clamp-2 mt-0.5">
                          {lib.description || lib.destination_name || lib.section_type}
                        </div>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-800 font-medium">
                            {lib.section_type}
                          </span>
                          {Number(lib.default_net_cost) > 0 && (
                            <span className="text-[10px] font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                              {formatMoneyWithCurr(lib.default_net_cost)}
                            </span>
                          )}
                        </div>
                      </div>
                      {canEdit && (
                        <button
                          type="button"
                          onClick={() => handleAddFromLibrary(lib)}
                          disabled={addItemMut.isPending}
                          title={`Add to Day ${selectedDayNo}`}
                          className="h-7 w-7 rounded-full bg-slate-900 hover:bg-blue-600 text-white dark:bg-blue-600 dark:hover:bg-blue-500 flex items-center justify-center shrink-0 cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: PRICING (Multi-Option Matrix, Markup & GST Calculator) */}
      {tab === 'pricing' && (
        <div className={`rounded-2xl border p-5 space-y-5 ${cardBg}`}>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-3">
            <div>
              <h2 className="text-lg font-bold font-display">{titleInput || quotation.quotation_no}</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Internal Costing, Supplier Net vs Markup, Hotel Option 1/2/3 & Tax Calculation
              </p>
            </div>
            <div className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              {routeInput} · Adult: {paxAdults} | Child: {paxChildren}
              {paxInfants > 0 ? ` | Infant: ${paxInfants}` : ''}
            </div>
          </div>

          {/* Line Items Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 uppercase text-[11px]">
                  <th className="py-2.5 pr-3">Item</th>
                  <th className="py-2.5 px-3">Option</th>
                  <th className="py-2.5 px-3">Type</th>
                  <th className="py-2.5 px-3 text-right">Net</th>
                  <th className="py-2.5 px-3 text-right">Markup %</th>
                  <th className="py-2.5 px-3 text-right">Gross</th>
                  <th className="py-2.5 pl-3 text-right">Edit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {(quotation.items || []).map((it) => {
                  const Icon = serviceIcon(it.service_type);
                  const qty = Math.max(0.01, parseFloat(String(it.qty || '1')) || 1);
                  const rawNet = parseFloat(String(it.net_cost ?? 0)) || 0;
                  const snapNet = parseFloat(String(it.cost_snapshot ?? 0)) || 0;
                  const net = rawNet > 0 ? rawNet : snapNet > 0 ? snapNet / qty : parseFloat(String(it.unit_rate ?? 0)) || 0;
                  const mk = parseFloat(String(it.markup_percent ?? 0)) || 0;
                  const gross = parseFloat(String(it.total ?? it.taxable_value ?? qty * (net * (1 + mk / 100)))) || 0;
                  return (
                    <tr key={it.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="py-3 pr-3">
                        <div className="flex items-start gap-2">
                          <Icon className="h-4 w-4 text-slate-500 mt-0.5 shrink-0" />
                          <div>
                            <div className="font-semibold flex items-center gap-1.5">
                              <span>{it.description}</span>
                              {it.star_rating ? (
                                <span className="inline-flex text-amber-400">
                                  {Array.from({ length: it.star_rating }).map((_, idx) => (
                                    <Star key={idx} className="h-3 w-3 fill-amber-400" />
                                  ))}
                                </span>
                              ) : null}
                            </div>
                            <div className="text-[10px] text-slate-500 font-mono">
                              Day {it.day_no || 1} · {it.room_type ? `${it.room_type}${it.meal_plan ? ` (${it.meal_plan})` : ''} · ` : ''}
                              {it.vehicle_category ? `${it.vehicle_category}${it.season_name ? ` (${it.season_name})` : ''} · ` : ''}
                              {Number(it.room_rate || 0) > 0 && ((it.service_type || '').toLowerCase().includes('accom') || (it.service_type || '').toLowerCase().includes('hotel'))
                                ? `${it.rooms || 1} Rm (${formatMoneyWithCurr(it.room_rate || 0)})${Number(it.extra_persons || 0) > 0 ? ` + ${it.extra_persons} Ext` : ''}${Number(it.children_no_bed || 0) > 0 ? ` + ${it.children_no_bed} CNB` : ''} × ${it.nights || it.qty}N`
                                : it.vehicle_category && Number(it.room_rate || 0) > 0
                                ? `${it.rooms || 1} Veh (${formatMoneyWithCurr(it.room_rate || 0)}) × ${it.nights || it.qty}D`
                                : (Number(it.adult_count || 0) > 0 || Number(it.child_count || 0) > 0) && (Number(it.room_rate || 0) > 0 || Number(it.child_rate || 0) > 0)
                                ? `${it.season_name ? `${it.season_name} · ` : ''}${it.adult_count || 0}A (${formatMoneyWithCurr(it.room_rate || 0)})${Number(it.child_count || 0) > 0 ? ` + ${it.child_count}C (${formatMoneyWithCurr(it.child_rate || 0)})` : ''} × ${it.nights || it.qty}`
                                : it.check_in
                                ? `${formatDate(it.check_in)} to ${formatDate(it.check_out)}`
                                : it.start_time
                                ? `${it.start_time} - ${it.end_time}`
                                : `Qty ${it.qty}`}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-3">
                        {it.hotel_option ? (
                          <span className="px-2 py-0.5 rounded bg-sky-500 text-white text-[10px] font-bold">
                            Option {it.hotel_option}
                          </span>
                        ) : (
                          <span className="text-slate-400">—</span>
                        )}
                      </td>
                      <td className="py-3 px-3">{it.service_type}</td>
                      <td className="py-3 px-3 text-right font-mono">{formatMoneyWithCurr(net * qty)}</td>
                      <td className="py-3 px-3 text-right font-mono">{mk}%</td>
                      <td className="py-3 px-3 text-right font-mono font-bold">{formatMoneyWithCurr(gross)}</td>
                      <td className="py-3 pl-3 text-right">
                        {canEdit && (
                          <button
                            type="button"
                            onClick={() => openEditItemModal(it)}
                            className="h-7 w-7 rounded-full bg-emerald-100 text-emerald-700 hover:bg-emerald-200 dark:bg-emerald-500/20 dark:text-emerald-300 inline-flex items-center justify-center cursor-pointer"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Multi-Option Comparison Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
            {[1, 2, 3].map((opt) => {
              const summary = liveCalc.options[opt as 1 | 2 | 3];
              const serverOpt = serverSummary?.options?.[opt as 1 | 2 | 3];
              const isSelected = pricingForm.selected_option === opt;
              return (
                <div
                  key={opt}
                  className={`rounded-xl border p-3.5 flex items-center justify-between transition ${
                    isSelected
                      ? 'border-blue-500 bg-blue-50/70 dark:bg-blue-500/10'
                      : summary
                      ? subCardBg
                      : 'border-dashed border-slate-300 dark:border-slate-800 opacity-60'
                  }`}
                >
                  <div>
                    <div className="text-xs font-bold flex items-center gap-1.5">
                      Option {opt}
                      {isSelected && (
                        <span className="px-1.5 py-0.5 rounded bg-blue-600 text-white text-[10px]">Active</span>
                      )}
                    </div>
                    <div className="text-base font-bold font-mono text-emerald-600 dark:text-emerald-400 mt-0.5">
                      {summary
                        ? formatMoneyWithCurr(summary.displayGrand)
                        : serverOpt
                        ? formatMoneyWithCurr(serverOpt.grand_total)
                        : 'No hotels'}
                    </div>
                  </div>
                  {summary && canEdit && !isSelected && (
                    <button
                      type="button"
                      onClick={() => handleSavePricing(opt)}
                      className="px-2.5 py-1 rounded-lg bg-slate-900 text-white dark:bg-blue-600 text-[11px] font-semibold cursor-pointer"
                    >
                      Use Option {opt}
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          {/* Calculation Settings Bar */}
          <div className={`rounded-xl border p-4 space-y-4 ${subCardBg}`}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <select
                  disabled={!canEdit}
                  value={pricingForm.gst_mode}
                  onChange={(e) => setPricingForm((p) => ({ ...p, gst_mode: e.target.value as 'on_total' | 'on_markup' }))}
                  className={`px-3 py-1.5 rounded-lg border text-xs font-semibold ${inputBg}`}
                >
                  <option value="on_total">GST On Total</option>
                  <option value="on_markup">GST On Markup Only</option>
                </select>
                <select
                  disabled={!canEdit}
                  value={pricingForm.pricing_mode}
                  onChange={(e) =>
                    setPricingForm((p) => ({ ...p, pricing_mode: e.target.value as 'total' | 'per_traveller' }))
                  }
                  className={`px-3 py-1.5 rounded-lg border text-xs font-semibold ${inputBg}`}
                >
                  <option value="total">Total Package Price</option>
                  <option value="per_traveller">Price Per Traveller ({totalTravellers} Pax)</option>
                </select>
              </div>

              <div className="flex flex-wrap items-center gap-4 text-xs">
                <label className="flex items-center gap-1.5">
                  <span className="text-slate-500">Base Markup %:</span>
                  <input
                    type="number"
                    step="0.01"
                    disabled={!canEdit}
                    value={pricingForm.base_markup_percent}
                    onChange={(e) => setPricingForm((p) => ({ ...p, base_markup_percent: e.target.value }))}
                    className={`w-20 px-2 py-1 rounded-lg border font-mono text-right ${inputBg}`}
                  />
                </label>
                <label className="flex items-center gap-1.5">
                  <span className="text-slate-500">Extra Markup:</span>
                  <input
                    type="number"
                    step="0.01"
                    disabled={!canEdit}
                    value={pricingForm.extra_markup}
                    onChange={(e) => setPricingForm((p) => ({ ...p, extra_markup: e.target.value }))}
                    className={`w-24 px-2 py-1 rounded-lg border font-mono text-right ${inputBg}`}
                  />
                </label>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                    <th className="py-2 text-left">Option</th>
                    <th className="py-2 text-right">Net Cost</th>
                    <th className="py-2 text-right">Total Markup</th>
                    <th className="py-2 text-right">CGST ({pricingForm.cgst_percent}%)</th>
                    <th className="py-2 text-right">SGST ({pricingForm.sgst_percent}%)</th>
                    <th className="py-2 text-right">IGST ({pricingForm.igst_percent}%)</th>
                    <th className="py-2 text-right">TCS ({pricingForm.tcs_percent}%)</th>
                    <th className="py-2 text-right">Discount</th>
                    <th className="py-2 text-right">Grand Total</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="font-mono font-bold text-sm">
                    <td className="py-3 font-sans">Option {pricingForm.selected_option}</td>
                    <td className="py-3 text-right">{formatMoneyWithCurr(liveCalc.selected.netTotal)}</td>
                    <td className="py-3 text-right text-blue-600 dark:text-blue-400">
                      {formatMoneyWithCurr(liveCalc.selected.totalMarkup)}
                    </td>
                    <td className="py-3 text-right">{formatMoneyWithCurr(liveCalc.selected.cgstAmt)}</td>
                    <td className="py-3 text-right">{formatMoneyWithCurr(liveCalc.selected.sgstAmt)}</td>
                    <td className="py-3 text-right">{formatMoneyWithCurr(liveCalc.selected.igstAmt)}</td>
                    <td className="py-3 text-right">{formatMoneyWithCurr(liveCalc.selected.tcsAmt)}</td>
                    <td className="py-3 text-right text-rose-500">
                      -{formatMoneyWithCurr(pricingForm.discount_total)}
                    </td>
                    <td className="py-3 text-right text-emerald-600 dark:text-emerald-400 text-base">
                      {formatMoneyWithCurr(liveCalc.selected.displayGrand)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-6 gap-3 pt-2 border-t border-slate-200 dark:border-slate-800">
              <label className="text-xs space-y-1">
                <span className="block text-slate-500">CGST %</span>
                <input
                  type="number"
                  step="0.1"
                  disabled={!canEdit}
                  value={pricingForm.cgst_percent}
                  onChange={(e) => setPricingForm((p) => ({ ...p, cgst_percent: e.target.value }))}
                  className={`w-full px-2.5 py-1.5 rounded-lg border font-mono ${inputBg}`}
                />
              </label>
              <label className="text-xs space-y-1">
                <span className="block text-slate-500">SGST %</span>
                <input
                  type="number"
                  step="0.1"
                  disabled={!canEdit}
                  value={pricingForm.sgst_percent}
                  onChange={(e) => setPricingForm((p) => ({ ...p, sgst_percent: e.target.value }))}
                  className={`w-full px-2.5 py-1.5 rounded-lg border font-mono ${inputBg}`}
                />
              </label>
              <label className="text-xs space-y-1">
                <span className="block text-slate-500">IGST %</span>
                <input
                  type="number"
                  step="0.1"
                  disabled={!canEdit}
                  value={pricingForm.igst_percent}
                  onChange={(e) => setPricingForm((p) => ({ ...p, igst_percent: e.target.value }))}
                  className={`w-full px-2.5 py-1.5 rounded-lg border font-mono ${inputBg}`}
                />
              </label>
              <label className="text-xs space-y-1">
                <span className="block text-slate-500">TCS %</span>
                <input
                  type="number"
                  step="0.1"
                  disabled={!canEdit}
                  value={pricingForm.tcs_percent}
                  onChange={(e) => setPricingForm((p) => ({ ...p, tcs_percent: e.target.value }))}
                  className={`w-full px-2.5 py-1.5 rounded-lg border font-mono ${inputBg}`}
                />
              </label>
              <label className="text-xs space-y-1">
                <span className="block text-slate-500">Discount</span>
                <input
                  type="number"
                  step="0.01"
                  disabled={!canEdit}
                  value={pricingForm.discount_total}
                  onChange={(e) => setPricingForm((p) => ({ ...p, discount_total: e.target.value }))}
                  className={`w-full px-2.5 py-1.5 rounded-lg border font-mono ${inputBg}`}
                />
              </label>
              <label className="text-xs space-y-1">
                <span className="block text-slate-500">Price In</span>
                <select
                  disabled={!canEdit}
                  value={pricingForm.currency}
                  onChange={(e) => setPricingForm((p) => ({ ...p, currency: e.target.value }))}
                  className={`w-full px-2.5 py-1.5 rounded-lg border font-semibold ${inputBg}`}
                >
                  <option value="INR">INR</option>
                  <option value="USD">USD</option>
                  <option value="AED">AED</option>
                  <option value="EUR">EUR</option>
                </select>
              </label>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <input
                disabled={!canEdit}
                value={pricingForm.early_bird_offer}
                onChange={(e) => setPricingForm((p) => ({ ...p, early_bird_offer: e.target.value }))}
                placeholder="Early Bird Offer / Special Partner Note..."
                className={`flex-1 min-w-[240px] px-3 py-2 rounded-xl border text-xs ${inputBg}`}
              />
              {canEdit && (
                <button
                  type="button"
                  onClick={() => handleSavePricing()}
                  disabled={updatePricingMut.isPending}
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Save className="h-3.5 w-3.5" /> Save & Recalculate
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: FINAL (Partner / Customer-Ready Itinerary Preview & Export — zero internal net/markup shown) */}
      {tab === 'final' && (
        <div className="space-y-4">
          <div className={`rounded-2xl border p-4 flex flex-wrap items-center justify-between gap-3 ${cardBg}`}>
            <div>
              <h2 className="text-sm font-bold flex items-center gap-2">
                <FileCheck className="h-4 w-4 text-emerald-500" />
                Client & {isB2B ? 'B2B Partner' : 'B2C Traveller'} Final Quotation Preview
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Internal supplier net costs and markups are strictly hidden in this view and PDF export.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleDownloadPdf}
                className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" /> Download PDF
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="h-3.5 w-3.5" /> Print
              </button>
              {quotation.lead?.mobile && (
                <a
                  href={`https://api.whatsapp.com/send?phone=${quotation.lead.mobile.replace(/[^0-9+]/g, '')}&text=${encodeURIComponent(
                    `Hello, please review your quotation ${quotation.quotation_no} (${titleInput}) Total: ${formatMoneyWithCurr(
                      liveCalc.selected.grand
                    )}.`
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  <MessageSquare className="h-3.5 w-3.5" /> Share WhatsApp
                </a>
              )}
            </div>
          </div>

          <div className={`rounded-2xl border overflow-hidden ${cardBg}`}>
            <div
              className="p-6 text-white"
              style={{
                backgroundImage: `linear-gradient(120deg, rgba(15,23,42,0.75) 0%, rgba(30,58,138,0.85) 100%), url("${coverInput || COVER_PRESETS[0].url}")`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
              }}
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <span className="text-[11px] uppercase tracking-widest text-sky-300 font-semibold">
                    {isB2B ? 'B2B Partner Quotation' : 'Customer Holiday Proposal'} · {quotation.quotation_no}
                  </span>
                  <h2 className="text-2xl font-bold font-display mt-1 text-white">{titleInput}</h2>
                  <p className="text-xs text-white/90 mt-1">{routeInput}</p>
                </div>
                <div className="bg-white/10 backdrop-blur-xs rounded-xl px-4 py-3 text-right">
                  <div className="text-[11px] text-white/90">
                    Option {pricingForm.selected_option} Total ({pricingForm.pricing_mode === 'per_traveller' ? 'Per Person' : 'Total Package'})
                  </div>
                  <div className="text-2xl font-bold font-mono text-white">
                    {formatMoneyWithCurr(liveCalc.selected.displayGrand)}
                  </div>
                  <div className="text-[10px] text-white/85">
                    Valid Until: {formatDate(quotation.valid_until)}
                  </div>
                </div>
              </div>
            </div>

            <div className="p-6 space-y-6">
              {/* Prepared For Summary */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                <div className={`p-3.5 rounded-xl border ${subCardBg}`}>
                  <div className="text-[10px] uppercase text-slate-500 font-bold mb-1">
                    {isB2B ? 'Prepared For B2B Agency' : 'Prepared For Traveller'}
                  </div>
                  <div className="font-bold text-sm flex items-center gap-1.5">
                    {isB2B && <Building2 className="h-3.5 w-3.5 text-indigo-500" />}
                    {quotation.agent?.trading_name || quotation.lead?.agent?.trading_name || quotation.customer?.name || quotation.lead?.contact_name}
                  </div>
                  <div className="text-slate-500 mt-0.5">{quotation.lead?.mobile || quotation.customer?.mobile}</div>
                </div>
                <div className={`p-3.5 rounded-xl border ${subCardBg}`}>
                  <div className="text-[10px] uppercase text-slate-500 font-bold mb-1">Travel Dates & Pax</div>
                  <div className="font-mono font-semibold">
                    {formatDate(quotation.travel_start)} → {formatDate(quotation.travel_end)}
                  </div>
                  <div className="text-slate-500 mt-0.5">
                    {paxAdults} Adults · {paxChildren} Children · {paxInfants} Infants
                  </div>
                  <div className="text-[11px] font-semibold text-blue-600 dark:text-blue-400 mt-0.5">
                    Room Requirement: {formatRoomRequirement(paxAdults, paxChildren)}
                  </div>
                </div>
                <div className={`p-3.5 rounded-xl border ${subCardBg}`}>
                  <div className="text-[10px] uppercase text-slate-500 font-bold mb-1">Package Options Available</div>
                  <div className="space-y-0.5">
                    {!liveCalc.options[1] && !liveCalc.options[2] && !liveCalc.options[3] ? (
                      <div className="flex justify-between font-mono">
                        <span className="font-bold text-blue-600 dark:text-blue-400">Standard Package:</span>
                        <span className="font-bold">{formatMoneyWithCurr(liveCalc.selected.displayGrand)}</span>
                      </div>
                    ) : (
                      [1, 2, 3].map((opt) => {
                        const o = liveCalc.options[opt as 1 | 2 | 3];
                        if (!o) return null;
                        return (
                          <div key={opt} className="flex justify-between font-mono">
                            <span className={pricingForm.selected_option === opt ? 'font-bold text-blue-600 dark:text-blue-400' : ''}>
                              Option {opt}:
                            </span>
                            <span className="font-bold">{formatMoneyWithCurr(o.displayGrand)}</span>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              </div>

              {pricingForm.early_bird_offer && (
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-300 text-amber-900 dark:bg-amber-500/15 dark:border-amber-500/30 dark:text-amber-300 text-xs font-semibold flex items-center gap-2">
                  <Sparkles className="h-4 w-4 shrink-0" />
                  Special Offer: {pricingForm.early_bird_offer}
                </div>
              )}

              {/* Day-by-Day Customer View */}
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-blue-500" /> Day-by-Day Luxury Itinerary
                  </h3>
                  <span className="text-[11px] font-semibold text-slate-400">
                    {companyRes?.data?.trade_name || companyRes?.data?.legal_name || 'JUST Tours & Travels'} · {daysDraft.length} Day(s)
                  </span>
                </div>
                {daysDraft.map((day) => {
                  const itemsForDay = (quotation.items || []).filter((it) => Number(it.day_no || 1) === day.day_no);
                  return (
                    <div key={day.day_no} className={`rounded-2xl border overflow-hidden shadow-xs ${subCardBg}`}>
                      {/* Luxury Navy Day Pill Header */}
                      <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 text-white px-4 py-3 flex flex-wrap items-center justify-between gap-2 border-b-2 border-sky-500/70">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span className="px-3 py-1 rounded-full bg-sky-500/20 border border-sky-400/40 text-sky-200 text-xs font-extrabold uppercase tracking-wider">
                            Day {day.day_no}
                          </span>
                          {day.destination_name && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/10 text-slate-100 text-xs font-semibold">
                              <MapPin className="h-3 w-3 text-sky-300" /> {day.destination_name}
                            </span>
                          )}
                          {day.title && (
                            <span className="font-bold text-sm text-white tracking-tight">{day.title}</span>
                          )}
                        </div>
                        {day.day_date && (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/10 text-sky-100 text-xs font-mono">
                            <Calendar className="h-3 w-3 text-sky-300" /> {formatDayShort(day.day_date)}
                          </span>
                        )}
                      </div>

                      <div className="p-4 space-y-3">
                        {day.description && (
                          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{day.description}</p>
                        )}
                        {itemsForDay.length > 0 && (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                            {itemsForDay.map((it) => {
                              const sType = (it.service_type || '').toLowerCase();
                              const isStay = sType.includes('accom') || sType.includes('hotel');
                              const isCab = sType.includes('transp') || sType.includes('cab');
                              const isFlight = sType.includes('flight');
                              const isActivity = sType.includes('activ') || sType.includes('sight');
                              const isMeal = sType.includes('meal');
                              const chipClass = isStay
                                ? 'bg-blue-500/15 text-blue-600 dark:text-blue-300 border-blue-500/30'
                                : isCab
                                ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30'
                                : isFlight
                                ? 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border-cyan-500/30'
                                : isActivity
                                ? 'bg-violet-500/15 text-violet-700 dark:text-violet-300 border-violet-500/30'
                                : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30';
                              const chipLabel = isStay
                                ? 'Stay'
                                : isCab
                                ? 'Cab'
                                : isFlight
                                ? 'Flight'
                                : isActivity
                                ? 'Excursion'
                                : isMeal
                                ? 'Meal'
                                : 'Included';

                              return (
                                <div key={it.id} className={`p-3 rounded-xl border text-xs space-y-1.5 ${cardBg}`}>
                                  <div className="flex items-start justify-between gap-2">
                                    <div className="flex flex-wrap items-center gap-1.5">
                                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[10px] font-bold uppercase tracking-wider ${chipClass}`}>
                                        {isStay && <BedDouble className="h-3 w-3" />}
                                        {isCab && <Car className="h-3 w-3" />}
                                        {isFlight && <Plane className="h-3 w-3" />}
                                        {isActivity && <Compass className="h-3 w-3" />}
                                        {isMeal && <Utensils className="h-3 w-3" />}
                                        {!isStay && !isCab && !isFlight && !isActivity && !isMeal && <CheckCircle2 className="h-3 w-3" />}
                                        {chipLabel}
                                      </span>
                                      {it.hotel_option ? (
                                        <span className="text-[10px] px-2 py-0.5 rounded-md bg-sky-600 text-white font-semibold">
                                          Option {it.hotel_option}
                                        </span>
                                      ) : null}
                                    </div>
                                  </div>
                                  <div className="font-semibold text-sm leading-snug">{it.description}</div>
                                  <div className="flex flex-wrap gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                                    {it.room_type && (
                                      <span className="px-2 py-0.5 rounded bg-slate-500/10">Room: {it.room_type}</span>
                                    )}
                                    {it.meal_plan && (
                                      <span className="px-2 py-0.5 rounded bg-slate-500/10">Plan: {it.meal_plan}</span>
                                    )}
                                    {it.vehicle_category && (
                                      <span className="px-2 py-0.5 rounded bg-slate-500/10">Vehicle: {it.vehicle_category}</span>
                                    )}
                                    {it.check_in && (
                                      <span className="px-2 py-0.5 rounded bg-slate-500/10 font-mono">
                                        {formatDate(it.check_in)}{it.check_out ? ` → ${formatDate(it.check_out)}` : ''}
                                      </span>
                                    )}
                                  </div>
                                  {it.notes && (
                                    <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">{it.notes}</p>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Terms, Inclusions, Exclusions */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                {termsDraft.inclusions && (
                  <div className="p-4 rounded-2xl border border-emerald-300/70 bg-emerald-50/70 dark:bg-emerald-950/20 dark:border-emerald-500/30">
                    <h4 className="font-bold text-emerald-700 dark:text-emerald-300 mb-2 flex items-center gap-1.5 text-sm">
                      <CheckCircle2 className="h-4 w-4 text-emerald-500" /> Package Inclusions
                    </h4>
                    <pre className="whitespace-pre-wrap font-sans leading-relaxed text-emerald-950 dark:text-emerald-100/90">{termsDraft.inclusions}</pre>
                  </div>
                )}
                {termsDraft.exclusions && (
                  <div className="p-4 rounded-2xl border border-rose-300/70 bg-rose-50/70 dark:bg-rose-950/20 dark:border-rose-500/30">
                    <h4 className="font-bold text-rose-700 dark:text-rose-300 mb-2 flex items-center gap-1.5 text-sm">
                      <X className="h-4 w-4 text-rose-500" /> Exclusions
                    </h4>
                    <pre className="whitespace-pre-wrap font-sans leading-relaxed text-rose-950 dark:text-rose-100/90">{termsDraft.exclusions}</pre>
                  </div>
                )}
              </div>
              {(termsDraft.terms || termsDraft.cancellation_policy) && (
                <div className={`p-4 rounded-2xl border text-xs space-y-2 ${subCardBg}`}>
                  <h4 className="font-bold flex items-center gap-1.5 text-sm">
                    <Shield className="h-4 w-4 text-blue-500" /> Terms &amp; Cancellation Policy
                  </h4>
                  {termsDraft.terms && <p className="whitespace-pre-wrap text-slate-600 dark:text-slate-300 leading-relaxed">{termsDraft.terms}</p>}
                  {termsDraft.cancellation_policy && (
                    <p className="whitespace-pre-wrap text-slate-600 dark:text-slate-300 leading-relaxed">{termsDraft.cancellation_policy}</p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Package Title / Cover Photo Modal */}
      {metaModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className={`w-full max-w-lg rounded-2xl border p-6 shadow-2xl space-y-4 ${cardBg}`}>
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <h3 className="text-base font-bold font-display flex items-center gap-2">
                <Layers className="h-4 w-4 text-blue-500" /> Edit Package Header & Cover Photo
              </h3>
              <button type="button" onClick={() => setMetaModalOpen(false)}>
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <label className="block space-y-1">
                <span className="font-semibold">Package Title</span>
                <input
                  value={titleInput}
                  onChange={(e) => setTitleInput(e.target.value)}
                  className={`w-full px-3 py-2 rounded-xl border ${inputBg}`}
                />
              </label>
              <label className="block space-y-1">
                <span className="font-semibold">Destinations Route</span>
                <input
                  value={routeInput}
                  onChange={(e) => setRouteInput(e.target.value)}
                  placeholder="e.g. Srinagar, Pahalgam, Gulmarg, Sonmarg, Srinagar"
                  className={`w-full px-3 py-2 rounded-xl border ${inputBg}`}
                />
              </label>
              <label className="block space-y-1">
                <span className="font-semibold">Cover Photo URL</span>
                <input
                  value={coverInput}
                  onChange={(e) => setCoverInput(e.target.value)}
                  className={`w-full px-3 py-2 rounded-xl border ${inputBg}`}
                />
              </label>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {COVER_PRESETS.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => setCoverInput(preset.url)}
                    className="px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-700 text-[11px] hover:border-blue-500 cursor-pointer"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setMetaModalOpen(false)} className="px-4 py-2 text-xs text-slate-500">
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleSaveBuilder()}
                disabled={updateBuilderMut.isPending}
                className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold cursor-pointer"
              >
                Save Header
              </button>
            </div>
          </div>
        </div>
      )}

      {/* New / Edit Event or Pricing Item Modal */}
      {eventModalOpen && (() => {
        const sModalLower = eventForm.service_type.toLowerCase();
        const isAccomModal = sModalLower.includes('accom') || sModalLower.includes('hotel');
        const isTransportModal = !isAccomModal && (sModalLower.includes('trans') || sModalLower.includes('cab'));
        const isActivityModal = !isAccomModal && !isTransportModal && (sModalLower.includes('act') || sModalLower.includes('sight'));

        const roomsVal = Math.max(1, Number(eventForm.rooms || 1));
        const nightsVal = Math.max(1, Number(eventForm.nights || 1));
        const roomRateVal = Math.max(0, Number(eventForm.room_rate || 0));
        const extraPaxVal = Math.max(0, Number(eventForm.extra_persons || 0));
        const extraRateVal = Math.max(0, Number(eventForm.extra_person_rate || 0));
        const cnbPaxVal = Math.max(0, Number(eventForm.children_no_bed || 0));
        const cnbRateVal = Math.max(0, Number(eventForm.child_without_bed_rate || 0));
        const adultCountVal = Math.max(0, Number(eventForm.adult_count || 0));
        const childCountVal = Math.max(0, Number(eventForm.child_count || 0));
        const childRateVal = Math.max(0, Number(eventForm.child_rate || 0));

        const usingRoomBreakdown =
          isAccomModal && (roomRateVal > 0 || extraPaxVal > 0 || cnbPaxVal > 0 || Boolean(eventForm.vendor_rate_id));
        const usingTransportBreakdown =
          isTransportModal && (Boolean(eventForm.vehicle_category.trim()) || Boolean(eventForm.vendor_rate_id) || roomRateVal > 0);
        const usingActivityBreakdown =
          isActivityModal && (Boolean(eventForm.vendor_rate_id) || roomRateVal > 0 || childRateVal > 0);

        const perNightComputed = roomsVal * roomRateVal + extraPaxVal * extraRateVal + cnbPaxVal * cnbRateVal;
        const perDayTransportComputed = roomsVal * roomRateVal;
        const perSessionActivityComputed = adultCountVal * roomRateVal + childCountVal * childRateVal;

        return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className={`w-full max-w-2xl rounded-2xl border p-6 shadow-2xl max-h-[92vh] overflow-y-auto ${cardBg}`}>
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <h3 className="text-base font-bold font-display">
                {eventForm.id ? 'Edit Service / Pricing Line' : `Add New Event (Day ${eventForm.day_no})`}
              </h3>
              <button type="button" onClick={() => setEventModalOpen(false)}>
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEventModal} className="mt-4 space-y-3 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <label className="space-y-1 min-w-0">
                  <span className="font-semibold">Day</span>
                  <select
                    value={eventForm.day_no}
                    onChange={(e) => setEventForm((p) => ({ ...p, day_no: Number(e.target.value) }))}
                    className={`w-full px-2.5 py-2 rounded-xl border truncate ${inputBg}`}
                  >
                    {daysDraft.map((d) => (
                      <option key={d.day_no} value={d.day_no}>
                        Day {d.day_no} ({d.destination_name || 'Stop'})
                      </option>
                    ))}
                  </select>
                </label>
                <label className="space-y-1 min-w-0">
                  <span className="font-semibold">Service Type</span>
                  <select
                    value={eventForm.service_type}
                    onChange={(e) => setEventForm((p) => ({
                      ...p,
                      service_type: e.target.value,
                      vendor_rate_id: '',
                      hotel_option: e.target.value.toLowerCase().includes('accom') ? (p.hotel_option || 1) : 0,
                    }))}
                    className={`w-full px-2.5 py-2 rounded-xl border truncate ${inputBg}`}
                  >
                    {SERVICE_TYPES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="space-y-1 min-w-0">
                  <span className="font-semibold">Hotel Option Tier</span>
                  <select
                    value={eventForm.hotel_option}
                    onChange={(e) => setEventForm((p) => ({ ...p, hotel_option: Number(e.target.value) }))}
                    className={`w-full px-2.5 py-2 rounded-xl border truncate ${inputBg}`}
                  >
                    <option value={0}>Shared (All Options)</option>
                    <option value={1}>Option 1</option>
                    <option value={2}>Option 2</option>
                    <option value={3}>Option 3</option>
                  </select>
                </label>
              </div>

              {isAccomModal && (
                <label className="block space-y-1">
                  <span className="font-semibold text-blue-600 dark:text-blue-400">Load from Supplier Hotel Room Rate (Optional)</span>
                  <select
                    value={eventForm.vendor_rate_id}
                    onChange={(e) => {
                      const rid = e.target.value;
                      const found = hotelRates.find((r) => r.id === rid);
                      if (!found) {
                        setEventForm((p) => ({ ...p, vendor_rate_id: '' }));
                        return;
                      }
                      const hotelLabel = found.hotel?.name || found.vendor?.name || 'Hotel';
                      const nextStar = found.hotel?.category?.startsWith('5')
                        ? '5'
                        : found.hotel?.category?.startsWith('4')
                        ? '4'
                        : '3';
                      setEventForm((p) => {
                        const roomsCount = Math.max(1, Number(p.rooms || 1));
                        const extraPax = Number(p.extra_persons || 0);
                        const cnbPax = Number(p.children_no_bed || 0);
                        const rr = Number(found.rate || 0);
                        const er = Number(found.extra_person_rate || 0);
                        const cr = Number(found.child_without_bed_rate || 0);
                        const perNight = roomsCount * rr + extraPax * er + cnbPax * cr;
                        return {
                          ...p,
                          vendor_id: found.vendor_id,
                          hotel_id: found.hotel_id || '',
                          vendor_rate_id: found.id,
                          description: hotelLabel,
                          star_rating: nextStar,
                          room_type: found.room_category || found.service || 'Deluxe Room',
                          meal_plan: found.meal_plan || 'CP',
                          room_rate: String(rr),
                          extra_person_rate: String(er),
                          child_without_bed_rate: String(cr),
                          qty: p.nights || '1',
                          net_cost: perNight.toFixed(2),
                        };
                      });
                    }}
                    className={`w-full px-3 py-2 rounded-xl border ${inputBg}`}
                  >
                    <option value="">-- Pick Room-Wise Hotel Rate from Suppliers --</option>
                    {hotelRates.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.hotel?.name || r.vendor?.name || 'Hotel'} — {r.room_category || r.service} ({r.meal_plan || 'Plan'}) | Room: ₹{Number(r.rate)} · Extra: ₹{Number(r.extra_person_rate || 0)} · CNB: ₹{Number(r.child_without_bed_rate || 0)}
                      </option>
                    ))}
                  </select>
                </label>
              )}

              {isTransportModal && (
                <label className="block space-y-1">
                  <span className="font-semibold text-blue-600 dark:text-blue-400">Load from Supplier Transport Rate (Optional)</span>
                  <select
                    value={eventForm.vendor_rate_id}
                    onChange={(e) => {
                      const rid = e.target.value;
                      const found = transportRates.find((r) => r.id === rid);
                      if (!found) {
                        setEventForm((p) => ({ ...p, vendor_rate_id: '' }));
                        return;
                      }
                      const label = `${found.vendor?.name || 'Transport'} · ${found.vehicle_category || found.service}${found.season_name ? ` (${found.season_name})` : ''}`;
                      setEventForm((p) => {
                        const vehCount = Math.max(1, Number(p.rooms || 1));
                        const rateVal = Number(found.rate || 0);
                        return {
                          ...p,
                          vendor_id: found.vendor_id,
                          vendor_rate_id: found.id,
                          description: p.description.trim() ? p.description : label,
                          vehicle_category: found.vehicle_category || found.service || '',
                          season_name: found.season_name || '',
                          room_rate: String(rateVal),
                          qty: p.nights || '1',
                          net_cost: (vehCount * rateVal).toFixed(2),
                        };
                      });
                    }}
                    className={`w-full px-3 py-2 rounded-xl border ${inputBg}`}
                  >
                    <option value="">-- Pick Vehicle & Season Rate from Suppliers --</option>
                    {transportRates.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.vendor?.name || 'Transport'} — {r.vehicle_category || r.service} ({r.season_name || 'Standard'}) | ₹{Number(r.rate)} {r.pricing_unit === 'per_trip' ? '/ trip' : '/ day'}
                      </option>
                    ))}
                  </select>
                </label>
              )}

              {isActivityModal && (
                <label className="block space-y-1">
                  <span className="font-semibold text-blue-600 dark:text-blue-400">Load from Supplier Activity Rate (Optional)</span>
                  <select
                    value={eventForm.vendor_rate_id}
                    onChange={(e) => {
                      const rid = e.target.value;
                      const found = activityRates.find((r) => r.id === rid);
                      if (!found) {
                        setEventForm((p) => ({ ...p, vendor_rate_id: '' }));
                        return;
                      }
                      const label = `${found.vendor?.name || 'Activity'} · ${found.activity_name || found.service}${found.season_name ? ` (${found.season_name})` : ''}`;
                      setEventForm((p) => {
                        const adults = Math.max(0, Number(p.adult_count || 0));
                        const children = Math.max(0, Number(p.child_count || 0));
                        const aRate = Number(found.rate || 0);
                        const cRate = Number(found.child_rate || 0);
                        return {
                          ...p,
                          vendor_id: found.vendor_id,
                          vendor_rate_id: found.id,
                          description: p.description.trim() ? p.description : label,
                          season_name: found.season_name || '',
                          room_rate: String(aRate),
                          child_rate: String(cRate),
                          qty: p.nights || '1',
                          net_cost: (adults * aRate + children * cRate).toFixed(2),
                        };
                      });
                    }}
                    className={`w-full px-3 py-2 rounded-xl border ${inputBg}`}
                  >
                    <option value="">-- Pick Activity / Sightseeing Rate from Suppliers --</option>
                    {activityRates.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.vendor?.name || 'Activity'} — {r.activity_name || r.service} ({r.season_name || 'Standard'}) | Adult: ₹{Number(r.rate)} · Child: ₹{Number(r.child_rate || 0)}
                      </option>
                    ))}
                  </select>
                </label>
              )}

              <label className="block space-y-1">
                <span className="font-semibold">Title / Service Description *</span>
                <input
                  required
                  value={eventForm.description}
                  onChange={(e) => setEventForm((p) => ({ ...p, description: e.target.value }))}
                  placeholder="e.g. Pahalgam Retreat or Sedan Private Transfer"
                  className={`w-full px-3 py-2 rounded-xl border ${inputBg}`}
                />
              </label>

              {isAccomModal ? (
                <div className={`p-3.5 rounded-xl border space-y-3 ${subCardBg}`}>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    <label className="space-y-1">
                      <span className="font-semibold">Room Category</span>
                      <input
                        list="qb-room-categories"
                        value={eventForm.room_type}
                        onChange={(e) => setEventForm((p) => ({ ...p, room_type: e.target.value }))}
                        placeholder="Deluxe Room / Super Deluxe Room"
                        className={`w-full px-2.5 py-1.5 rounded-xl border ${inputBg}`}
                      />
                      <datalist id="qb-room-categories">
                        <option value="Standard Room" />
                        <option value="Deluxe Room" />
                        <option value="Super Deluxe Room" />
                        <option value="Executive Suite" />
                      </datalist>
                    </label>
                    <label className="space-y-1">
                      <span className="font-semibold">Meal Plan</span>
                      <select
                        value={eventForm.meal_plan}
                        onChange={(e) => setEventForm((p) => ({ ...p, meal_plan: e.target.value }))}
                        className={`w-full px-2.5 py-1.5 rounded-xl border ${inputBg}`}
                      >
                        <option value="EP">EP (Room Only)</option>
                        <option value="CP">CP (Breakfast)</option>
                        <option value="MAP">MAP (Bkfst + Dinner)</option>
                        <option value="AP">AP (All Meals)</option>
                      </select>
                    </label>
                    <label className="space-y-1">
                      <span className="font-semibold">Star Rating</span>
                      <select
                        value={eventForm.star_rating}
                        onChange={(e) => setEventForm((p) => ({ ...p, star_rating: e.target.value }))}
                        className={`w-full px-2.5 py-1.5 rounded-xl border ${inputBg}`}
                      >
                        {[2, 3, 4, 5].map((s) => (
                          <option key={s} value={s}>
                            {String(s).padStart(2, '0')} Star
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="space-y-1">
                      <span className="font-semibold">Check-in</span>
                      <input
                        type="date"
                        value={eventForm.check_in}
                        onChange={(e) => {
                          const ci = e.target.value;
                          const nextNights = computeNightsCount(ci, eventForm.check_out);
                          setEventForm((p) => ({ ...p, check_in: ci, nights: ci && p.check_out ? String(nextNights) : p.nights }));
                        }}
                        className={`w-full px-2.5 py-1.5 rounded-xl border ${inputBg}`}
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="font-semibold">Check-out</span>
                      <input
                        type="date"
                        min={eventForm.check_in || undefined}
                        value={eventForm.check_out}
                        onChange={(e) => {
                          const co = e.target.value;
                          const nextNights = computeNightsCount(eventForm.check_in, co);
                          setEventForm((p) => ({ ...p, check_out: co, nights: p.check_in && co ? String(nextNights) : p.nights }));
                        }}
                        className={`w-full px-2.5 py-1.5 rounded-xl border ${inputBg}`}
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="font-semibold">Nights</span>
                      <input
                        type="number"
                        min={1}
                        max={90}
                        value={eventForm.nights}
                        onChange={(e) => setEventForm((p) => ({ ...p, nights: e.target.value, qty: e.target.value }))}
                        className={`w-full px-2.5 py-1.5 rounded-xl border font-mono ${inputBg}`}
                      />
                    </label>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-1 border-t border-slate-200/70 dark:border-slate-800">
                    <label className="space-y-1">
                      <span className="font-semibold">Rooms</span>
                      <input
                        type="number"
                        min={1}
                        value={eventForm.rooms}
                        onChange={(e) => setEventForm((p) => ({ ...p, rooms: e.target.value }))}
                        className={`w-full px-2.5 py-1.5 rounded-xl border font-mono ${inputBg}`}
                      />
                    </label>
                    <label className="space-y-1 sm:col-span-2">
                      <span className="font-semibold">Room Rate / Night (INR)</span>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={eventForm.room_rate}
                        onChange={(e) => setEventForm((p) => ({ ...p, room_rate: e.target.value }))}
                        placeholder="e.g. 3000 (CP) or 3500 (MAP)"
                        className={`w-full px-2.5 py-1.5 rounded-xl border font-mono ${inputBg}`}
                      />
                    </label>

                    <label className="space-y-1">
                      <span className="font-semibold">Extra Persons</span>
                      <input
                        type="number"
                        min={0}
                        value={eventForm.extra_persons}
                        onChange={(e) => setEventForm((p) => ({ ...p, extra_persons: e.target.value }))}
                        className={`w-full px-2.5 py-1.5 rounded-xl border font-mono ${inputBg}`}
                      />
                    </label>
                    <label className="space-y-1 sm:col-span-2">
                      <span className="font-semibold">Extra Person Rate / Night (INR)</span>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={eventForm.extra_person_rate}
                        onChange={(e) => setEventForm((p) => ({ ...p, extra_person_rate: e.target.value }))}
                        placeholder="e.g. 1000 (CP) or 1200 (MAP)"
                        className={`w-full px-2.5 py-1.5 rounded-xl border font-mono ${inputBg}`}
                      />
                    </label>

                    <label className="space-y-1">
                      <span className="font-semibold">Child w/o Bed</span>
                      <input
                        type="number"
                        min={0}
                        value={eventForm.children_no_bed}
                        onChange={(e) => setEventForm((p) => ({ ...p, children_no_bed: e.target.value }))}
                        className={`w-full px-2.5 py-1.5 rounded-xl border font-mono ${inputBg}`}
                      />
                    </label>
                    <label className="space-y-1 sm:col-span-2">
                      <span className="font-semibold">Child w/o Bed Rate / Night (INR)</span>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={eventForm.child_without_bed_rate}
                        onChange={(e) => setEventForm((p) => ({ ...p, child_without_bed_rate: e.target.value }))}
                        placeholder="e.g. 700 (CP) or 800 (MAP)"
                        className={`w-full px-2.5 py-1.5 rounded-xl border font-mono ${inputBg}`}
                      />
                    </label>
                  </div>

                  {usingRoomBreakdown ? (
                    <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-emerald-700 dark:text-emerald-300">
                      <span>
                        Per Night: ({roomsVal}×{formatINR(roomRateVal)}) + ({extraPaxVal}×{formatINR(extraRateVal)}) + ({cnbPaxVal}×{formatINR(cnbRateVal)}) ={' '}
                        <strong>{formatINR(perNightComputed)}</strong>
                      </span>
                      <span>
                        {nightsVal} Night(s) Total Net: <strong>{formatINR(perNightComputed * nightsVal)}</strong>
                      </span>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-3 pt-1">
                      <label className="space-y-1">
                        <span className="font-semibold">Manual Quantity</span>
                        <input
                          type="number"
                          step="0.01"
                          min="0.01"
                          value={eventForm.qty}
                          onChange={(e) => setEventForm((p) => ({ ...p, qty: e.target.value }))}
                          className={`w-full px-3 py-1.5 rounded-xl border font-mono ${inputBg}`}
                        />
                      </label>
                      <label className="space-y-1">
                        <span className="font-semibold">Manual Flat Net Cost</span>
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          value={eventForm.net_cost}
                          onChange={(e) => setEventForm((p) => ({ ...p, net_cost: e.target.value }))}
                          className={`w-full px-3 py-1.5 rounded-xl border font-mono ${inputBg}`}
                        />
                      </label>
                    </div>
                  )}

                  <label className="block space-y-1">
                    <span className="font-semibold">Item Markup %</span>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={eventForm.markup_percent}
                      onChange={(e) => setEventForm((p) => ({ ...p, markup_percent: e.target.value }))}
                      className={`w-full sm:w-40 px-3 py-1.5 rounded-xl border font-mono ${inputBg}`}
                    />
                  </label>
                </div>
              ) : isTransportModal ? (
                <div className={`p-3.5 rounded-xl border space-y-3 ${subCardBg}`}>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    <label className="space-y-1 sm:col-span-2">
                      <span className="font-semibold">Vehicle Category</span>
                      <input
                        list="qb-vehicle-categories"
                        value={eventForm.vehicle_category}
                        onChange={(e) => setEventForm((p) => ({ ...p, vehicle_category: e.target.value }))}
                        placeholder="e.g. Innova Crysta / Swift Dzire"
                        className={`w-full px-2.5 py-1.5 rounded-xl border ${inputBg}`}
                      />
                      <datalist id="qb-vehicle-categories">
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
                    <label className="space-y-1">
                      <span className="font-semibold">Season</span>
                      <input
                        list="qb-seasons"
                        value={eventForm.season_name}
                        onChange={(e) => setEventForm((p) => ({ ...p, season_name: e.target.value }))}
                        placeholder="Off / Mid / Peak"
                        className={`w-full px-2.5 py-1.5 rounded-xl border ${inputBg}`}
                      />
                      <datalist id="qb-seasons">
                        <option value="Off Season" />
                        <option value="Mid Season" />
                        <option value="Peak Season" />
                        <option value="Standard" />
                      </datalist>
                    </label>
                    <label className="space-y-1">
                      <span className="font-semibold">Vehicles</span>
                      <input
                        type="number"
                        min={1}
                        value={eventForm.rooms}
                        onChange={(e) => setEventForm((p) => ({ ...p, rooms: e.target.value }))}
                        className={`w-full px-2.5 py-1.5 rounded-xl border font-mono ${inputBg}`}
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="font-semibold">Rate / Day or Trip (INR)</span>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={eventForm.room_rate}
                        onChange={(e) => setEventForm((p) => ({ ...p, room_rate: e.target.value }))}
                        placeholder="e.g. 3500"
                        className={`w-full px-2.5 py-1.5 rounded-xl border font-mono ${inputBg}`}
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="font-semibold">Days / Trips</span>
                      <input
                        type="number"
                        min={1}
                        value={eventForm.nights}
                        onChange={(e) => setEventForm((p) => ({ ...p, nights: e.target.value, qty: e.target.value }))}
                        className={`w-full px-2.5 py-1.5 rounded-xl border font-mono ${inputBg}`}
                      />
                    </label>
                  </div>

                  {usingTransportBreakdown ? (
                    <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-emerald-700 dark:text-emerald-300">
                      <span>Per Day/Trip: {roomsVal} Veh × {formatINR(roomRateVal)} = <strong>{formatINR(perDayTransportComputed)}</strong></span>
                      <span>{nightsVal} Day(s) Total Net: <strong>{formatINR(perDayTransportComputed * nightsVal)}</strong></span>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-3 pt-1">
                      <label className="space-y-1">
                        <span className="font-semibold">Manual Quantity</span>
                        <input type="number" step="0.01" min="0.01" value={eventForm.qty} onChange={(e) => setEventForm((p) => ({ ...p, qty: e.target.value }))} className={`w-full px-3 py-1.5 rounded-xl border font-mono ${inputBg}`} />
                      </label>
                      <label className="space-y-1">
                        <span className="font-semibold">Manual Flat Net Cost</span>
                        <input type="number" step="0.01" min="0" value={eventForm.net_cost} onChange={(e) => setEventForm((p) => ({ ...p, net_cost: e.target.value }))} className={`w-full px-3 py-1.5 rounded-xl border font-mono ${inputBg}`} />
                      </label>
                    </div>
                  )}

                  <label className="block space-y-1">
                    <span className="font-semibold">Item Markup %</span>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={eventForm.markup_percent}
                      onChange={(e) => setEventForm((p) => ({ ...p, markup_percent: e.target.value }))}
                      className={`w-full sm:w-40 px-3 py-1.5 rounded-xl border font-mono ${inputBg}`}
                    />
                  </label>
                </div>
              ) : isActivityModal ? (
                <div className={`p-3.5 rounded-xl border space-y-3 ${subCardBg}`}>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    <label className="space-y-1">
                      <span className="font-semibold">Adults</span>
                      <input
                        type="number"
                        min={0}
                        value={eventForm.adult_count}
                        onChange={(e) => setEventForm((p) => ({ ...p, adult_count: e.target.value }))}
                        className={`w-full px-2.5 py-1.5 rounded-xl border font-mono ${inputBg}`}
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="font-semibold">Adult Rate (INR)</span>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={eventForm.room_rate}
                        onChange={(e) => setEventForm((p) => ({ ...p, room_rate: e.target.value }))}
                        placeholder="e.g. 1800"
                        className={`w-full px-2.5 py-1.5 rounded-xl border font-mono ${inputBg}`}
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="font-semibold">Season</span>
                      <input
                        list="qb-seasons"
                        value={eventForm.season_name}
                        onChange={(e) => setEventForm((p) => ({ ...p, season_name: e.target.value }))}
                        placeholder="Peak / All Year"
                        className={`w-full px-2.5 py-1.5 rounded-xl border ${inputBg}`}
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="font-semibold">Children</span>
                      <input
                        type="number"
                        min={0}
                        value={eventForm.child_count}
                        onChange={(e) => setEventForm((p) => ({ ...p, child_count: e.target.value }))}
                        className={`w-full px-2.5 py-1.5 rounded-xl border font-mono ${inputBg}`}
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="font-semibold">Child Rate (INR)</span>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={eventForm.child_rate}
                        onChange={(e) => setEventForm((p) => ({ ...p, child_rate: e.target.value }))}
                        placeholder="e.g. 1200"
                        className={`w-full px-2.5 py-1.5 rounded-xl border font-mono ${inputBg}`}
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="font-semibold">Sessions / Days</span>
                      <input
                        type="number"
                        min={1}
                        value={eventForm.nights}
                        onChange={(e) => setEventForm((p) => ({ ...p, nights: e.target.value, qty: e.target.value }))}
                        className={`w-full px-2.5 py-1.5 rounded-xl border font-mono ${inputBg}`}
                      />
                    </label>
                  </div>

                  {usingActivityBreakdown ? (
                    <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-emerald-700 dark:text-emerald-300">
                      <span>Per Session: ({adultCountVal}A × {formatINR(roomRateVal)}) + ({childCountVal}C × {formatINR(childRateVal)}) = <strong>{formatINR(perSessionActivityComputed)}</strong></span>
                      <span>{nightsVal} Session(s) Net: <strong>{formatINR(perSessionActivityComputed * nightsVal)}</strong></span>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-3 pt-1">
                      <label className="space-y-1">
                        <span className="font-semibold">Manual Quantity</span>
                        <input type="number" step="0.01" min="0.01" value={eventForm.qty} onChange={(e) => setEventForm((p) => ({ ...p, qty: e.target.value }))} className={`w-full px-3 py-1.5 rounded-xl border font-mono ${inputBg}`} />
                      </label>
                      <label className="space-y-1">
                        <span className="font-semibold">Manual Flat Net Cost</span>
                        <input type="number" step="0.01" min="0" value={eventForm.net_cost} onChange={(e) => setEventForm((p) => ({ ...p, net_cost: e.target.value }))} className={`w-full px-3 py-1.5 rounded-xl border font-mono ${inputBg}`} />
                      </label>
                    </div>
                  )}

                  <label className="block space-y-1">
                    <span className="font-semibold">Item Markup %</span>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={eventForm.markup_percent}
                      onChange={(e) => setEventForm((p) => ({ ...p, markup_percent: e.target.value }))}
                      className={`w-full sm:w-40 px-3 py-1.5 rounded-xl border font-mono ${inputBg}`}
                    />
                  </label>
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-3">
                  <label className="space-y-1">
                    <span className="font-semibold">Quantity</span>
                    <input
                      type="number"
                      step="0.01"
                      min="0.01"
                      value={eventForm.qty}
                      onChange={(e) => setEventForm((p) => ({ ...p, qty: e.target.value }))}
                      className={`w-full px-3 py-2 rounded-xl border font-mono ${inputBg}`}
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="font-semibold">Net Cost (Unit)</span>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={eventForm.net_cost}
                      onChange={(e) => setEventForm((p) => ({ ...p, net_cost: e.target.value }))}
                      className={`w-full px-3 py-2 rounded-xl border font-mono ${inputBg}`}
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="font-semibold">Item Markup %</span>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={eventForm.markup_percent}
                      onChange={(e) => setEventForm((p) => ({ ...p, markup_percent: e.target.value }))}
                      className={`w-full px-3 py-2 rounded-xl border font-mono ${inputBg}`}
                    />
                  </label>
                </div>
              )}

              <label className="block space-y-1">
                <span className="font-semibold">Notes / Sightseeing Description</span>
                <textarea
                  rows={2}
                  value={eventForm.notes}
                  onChange={(e) => setEventForm((p) => ({ ...p, notes: e.target.value }))}
                  className={`w-full px-3 py-2 rounded-xl border ${inputBg}`}
                />
              </label>

              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setEventModalOpen(false)} className="px-4 py-2 text-slate-500">
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={addItemMut.isPending || updateItemMut.isPending}
                  className="px-5 py-2 rounded-xl bg-blue-600 text-white font-semibold cursor-pointer"
                >
                  Save Event
                </button>
              </div>
            </form>
          </div>
        </div>
        );
      })()}

      {insertPkgOpen && quotation && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4" onClick={() => setInsertPkgOpen(false)}>
          <div className={`w-full max-w-2xl rounded-2xl border p-6 shadow-2xl space-y-4 ${cardBg}`} onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
              <div>
                <h2 className="text-base font-bold font-display flex items-center gap-2">
                  <Layers className="h-4 w-4 text-blue-500" /> Insert Existing Package
                </h2>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Suggestions are ranked automatically against this quotation&apos;s destination and trip duration.
                </p>
              </div>
              <button type="button" onClick={() => setInsertPkgOpen(false)} className="p-1 cursor-pointer">
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="text-slate-500 font-medium">Insert mode:</span>
              <button
                type="button"
                onClick={() => setInsertPkgMode('replace')}
                className={`px-3 py-1 rounded-lg border font-semibold cursor-pointer ${
                  insertPkgMode === 'replace' ? 'bg-blue-600 border-blue-600 text-white' : 'border-slate-300 dark:border-slate-700 text-slate-500'
                }`}
              >
                Replace existing days &amp; items
              </button>
              <button
                type="button"
                onClick={() => setInsertPkgMode('append')}
                className={`px-3 py-1 rounded-lg border font-semibold cursor-pointer ${
                  insertPkgMode === 'append' ? 'bg-blue-600 border-blue-600 text-white' : 'border-slate-300 dark:border-slate-700 text-slate-500'
                }`}
              >
                Append to existing draft
              </button>
            </div>

            <PackageSuggestionsPanel
              selectedPackageId={quotation.package_id || undefined}
              destinationHint={quotation.destinations_route || quotation.lead?.destination_name || quotation.title}
              durationDaysHint={daysDraft.length || null}
              theme={theme}
              actionLabel={insertPkgMut.isPending ? 'Inserting...' : 'Insert'}
              busy={insertPkgMut.isPending}
              onSelect={async (pkg) => {
                try {
                  await insertPkgMut.mutateAsync({
                    id: quotation.id,
                    package_id: pkg.id,
                    mode: insertPkgMode,
                  });
                  setInsertPkgOpen(false);
                  addToast(`Inserted package "${pkg.name}" (${insertPkgMode}).`, 'success');
                } catch (err: unknown) {
                  addToast(err instanceof Error ? err.message : 'Failed to insert package', 'error');
                }
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
