import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { generateQuotationPdf } from '../../utils/pdfDocuments';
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
  useItineraryLibraryQuery,
  useQuotationActionMutation,
  useQuotationDetailQuery,
  useSendQuotationMutation,
  useUpdateQuotationBuilderMutation,
  useUpdateQuotationItemMutation,
  useUpdateQuotationPricingMutation,
} from '../../api/useStep7Api';
import { useCreateBookingMutation } from '../../api/useStep8Api';
import { useAuthStore } from '../../store/authStore';
import { formatDate, formatINR } from '../../utils/formatters';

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

interface EventFormState {
  id?: string;
  day_no: number;
  service_type: string;
  description: string;
  hotel_option: number;
  qty: string;
  net_cost: string;
  markup_percent: string;
  star_rating: string;
  room_type: string;
  meal_plan: string;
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

  // Mutations
  const updateBuilderMut = useUpdateQuotationBuilderMutation();
  const addItemMut = useAddQuotationItemMutation();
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
    qty: '1',
    net_cost: '0',
    markup_percent: '0',
    star_rating: '3',
    room_type: 'Deluxe (1 Double)',
    meal_plan: 'MAP',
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
      igst_percent: String(quotation.igst_percent ?? '5'),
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
    setEventForm({
      day_no: selectedDayNo,
      service_type: 'Activity',
      description: '',
      hotel_option: 0,
      qty: '1',
      net_cost: '0',
      markup_percent: '0',
      star_rating: '3',
      room_type: 'Deluxe (1 Double)',
      meal_plan: 'MAP',
      check_in: activeDay?.day_date || quotation?.travel_start || '',
      check_out: activeDay?.day_date || quotation?.travel_end || '',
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
    setEventForm({
      id: item.id,
      day_no: Number(item.day_no || 1),
      service_type: item.service_type || 'Activity',
      description: item.description || '',
      hotel_option: Number(item.hotel_option || 0),
      qty: String(item.qty || '1'),
      net_cost: resolvedNet.toFixed(2),
      markup_percent: String(item.markup_percent ?? '0'),
      star_rating: String(item.star_rating ?? '3'),
      room_type: item.room_type || 'Deluxe',
      meal_plan: item.meal_plan || 'MAP',
      check_in: item.check_in ? String(item.check_in).slice(0, 10) : '',
      check_out: item.check_out ? String(item.check_out).slice(0, 10) : '',
      start_time: item.start_time || '13:00',
      end_time: item.end_time || '14:00',
      notes: item.notes || '',
    });
    setEventModalOpen(true);
  };

  const handleSaveEventModal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quotation || !canEdit) return;
    const isAccom = eventForm.service_type.toLowerCase().includes('accom');
    const payload: Partial<QuotationItemRecord> & { service_type: string; description: string } = {
      day_no: eventForm.day_no,
      event_date: daysDraft.find((d) => d.day_no === eventForm.day_no)?.day_date || quotation.travel_start || null,
      hotel_option: isAccom ? (eventForm.hotel_option || 1) : 0,
      service_type: eventForm.service_type,
      description: eventForm.description,
      qty: eventForm.qty || '1',
      net_cost: eventForm.net_cost || '0',
      markup_percent: eventForm.markup_percent || '0',
      star_rating: isAccom ? Number(eventForm.star_rating || 3) : null,
      room_type: isAccom ? eventForm.room_type : null,
      meal_plan: isAccom || eventForm.service_type === 'Meal' ? eventForm.meal_plan : null,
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
        pax_adults: paxAdults,
        pax_children: paxChildren,
        pax_infants: paxInfants,
        grand_total: liveCalc.selected.grand,
        isB2B,
        days: daysDraft,
      },
      undefined,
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
                                          Meal: <span className="font-bold">{it.meal_plan || 'MAP'}</span> · Qty: {it.qty} · Net:{' '}
                                          <span className="font-mono">{formatMoneyWithCurr(it.net_cost ?? it.unit_rate)}</span>
                                        </div>
                                      </div>
                                    ) : (
                                      <>
                                        {it.notes && (
                                          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{it.notes}</p>
                                        )}
                                        <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400">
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
                              Day {it.day_no || 1} · {it.room_type ? `${it.room_type} · ` : ''}
                              {it.check_in ? `${formatDate(it.check_in)} to ${formatDate(it.check_out)}` : it.start_time ? `${it.start_time} - ${it.end_time}` : `Qty ${it.qty}`}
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
              <div className="space-y-3">
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500">Day-by-Day Itinerary</h3>
                {daysDraft.map((day) => {
                  const itemsForDay = (quotation.items || []).filter((it) => Number(it.day_no || 1) === day.day_no);
                  return (
                    <div key={day.day_no} className={`rounded-xl border p-4 space-y-2 ${subCardBg}`}>
                      <div className="flex items-center justify-between">
                        <div className="font-bold text-sm">
                          <span className="text-blue-600 dark:text-blue-400 mr-2">Day {day.day_no}</span>
                          {day.destination_name || ''} {day.title ? `— ${day.title}` : ''}
                        </div>
                        <span className="text-xs font-mono text-slate-500">{formatDayShort(day.day_date)}</span>
                      </div>
                      {day.description && <p className="text-xs text-slate-600 dark:text-slate-300">{day.description}</p>}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2 pt-1">
                        {itemsForDay.map((it) => (
                          <div key={it.id} className={`p-2.5 rounded-lg border text-xs ${cardBg}`}>
                            <div className="font-semibold flex items-center justify-between gap-2">
                              <span>{it.description}</span>
                              {it.hotel_option ? (
                                <span className="text-[10px] px-1.5 py-0.5 rounded bg-sky-500 text-white">Option {it.hotel_option}</span>
                              ) : null}
                            </div>
                            <div className="text-[11px] text-slate-500 mt-0.5">
                              {it.room_type ? `${it.room_type} · Meal: ${it.meal_plan || 'MAP'}` : it.notes || it.service_type}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Terms, Inclusions, Exclusions */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                {termsDraft.inclusions && (
                  <div className={`p-4 rounded-xl border ${subCardBg}`}>
                    <h4 className="font-bold text-emerald-600 dark:text-emerald-400 mb-1.5">Inclusions</h4>
                    <pre className="whitespace-pre-wrap font-sans leading-relaxed">{termsDraft.inclusions}</pre>
                  </div>
                )}
                {termsDraft.exclusions && (
                  <div className={`p-4 rounded-xl border ${subCardBg}`}>
                    <h4 className="font-bold text-rose-600 dark:text-rose-400 mb-1.5">Exclusions</h4>
                    <pre className="whitespace-pre-wrap font-sans leading-relaxed">{termsDraft.exclusions}</pre>
                  </div>
                )}
              </div>
              {termsDraft.cancellation_policy && (
                <div className={`p-4 rounded-xl border text-xs ${subCardBg}`}>
                  <h4 className="font-bold mb-1">Terms & Cancellation Policy</h4>
                  <p className="whitespace-pre-wrap text-slate-600 dark:text-slate-300">{termsDraft.terms}</p>
                  <p className="whitespace-pre-wrap text-slate-600 dark:text-slate-300 mt-2">{termsDraft.cancellation_policy}</p>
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
      {eventModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className={`w-full max-w-xl rounded-2xl border p-6 shadow-2xl ${cardBg}`}>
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
                    onChange={(e) => setEventForm((p) => ({ ...p, service_type: e.target.value }))}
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

              {eventForm.service_type.toLowerCase().includes('accom') && (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-1">
                  <label className="space-y-1">
                    <span className="font-semibold">Star Rating</span>
                    <select
                      value={eventForm.star_rating}
                      onChange={(e) => setEventForm((p) => ({ ...p, star_rating: e.target.value }))}
                      className={`w-full px-2.5 py-2 rounded-xl border ${inputBg}`}
                    >
                      {[2, 3, 4, 5].map((s) => (
                        <option key={s} value={s}>
                          {s} Star
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="space-y-1">
                    <span className="font-semibold">Room Type</span>
                    <input
                      value={eventForm.room_type}
                      onChange={(e) => setEventForm((p) => ({ ...p, room_type: e.target.value }))}
                      className={`w-full px-2.5 py-2 rounded-xl border ${inputBg}`}
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="font-semibold">Meal Plan</span>
                    <select
                      value={eventForm.meal_plan}
                      onChange={(e) => setEventForm((p) => ({ ...p, meal_plan: e.target.value }))}
                      className={`w-full px-2.5 py-2 rounded-xl border ${inputBg}`}
                    >
                      <option value="EP">EP (Room Only)</option>
                      <option value="CP">CP (Breakfast)</option>
                      <option value="MAP">MAP (Bkfst + Dinner)</option>
                      <option value="AP">AP (All Meals)</option>
                    </select>
                  </label>
                  <label className="space-y-1">
                    <span className="font-semibold">Check-in</span>
                    <input
                      type="date"
                      value={eventForm.check_in}
                      onChange={(e) => setEventForm((p) => ({ ...p, check_in: e.target.value }))}
                      className={`w-full px-2.5 py-2 rounded-xl border ${inputBg}`}
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="font-semibold">Check-out</span>
                    <input
                      type="date"
                      value={eventForm.check_out}
                      onChange={(e) => setEventForm((p) => ({ ...p, check_out: e.target.value }))}
                      className={`w-full px-2.5 py-2 rounded-xl border ${inputBg}`}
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
      )}
    </div>
  );
}
