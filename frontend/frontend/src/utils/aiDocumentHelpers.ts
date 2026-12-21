import {
  AiDocType,
  AiExtractedDay,
  AiExtractedDocument,
} from '../api/useAiToolsApi';
import { formatDate, formatINR } from './formatters';

export const ALLOWED_AI_DOC_MIMES = [
  'application/pdf',
  'image/jpeg',
  'image/png',
  'image/webp',
] as const;

export const MAX_AI_DOC_BYTES = 10 * 1024 * 1024; // 10MB

export const AI_DOC_TYPE_OPTIONS: Array<{ value: AiDocType; label: string }> = [
  { value: 'travel_itinerary', label: 'Travel Itinerary' },
  { value: 'tour_quotation', label: 'Tour Quotation' },
  { value: 'hotel_tariff', label: 'Hotel Tariff' },
  { value: 'travel_enquiry', label: 'Travel Enquiry' },
  { value: 'flight_ticket', label: 'Flight Ticket' },
  { value: 'other', label: 'Other Travel Document' },
];

export function validateAiDocumentFile(file: { type?: string; name: string; size: number }): string | null {
  const mime = (file.type || '').toLowerCase();
  const ext = file.name.split('.').pop()?.toLowerCase() || '';
  const validExt = ['pdf', 'jpg', 'jpeg', 'png', 'webp'].includes(ext);
  const validMime = mime === '' ? validExt : (ALLOWED_AI_DOC_MIMES as readonly string[]).includes(mime);

  if (!validMime || !validExt) {
    return 'Unsupported file type. Upload a PDF, JPEG, PNG, or WEBP document.';
  }
  if (file.size <= 0) {
    return 'Selected file is empty.';
  }
  if (file.size > MAX_AI_DOC_BYTES) {
    return 'File exceeds the maximum 10 MB limit.';
  }
  return null;
}

export function normalizeDaysOrder(days: AiExtractedDay[]): AiExtractedDay[] {
  return days.map((d, idx) => ({
    ...d,
    day_no: idx + 1,
  }));
}

export function moveItineraryDay(
  days: AiExtractedDay[],
  fromIndex: number,
  direction: 'up' | 'down'
): AiExtractedDay[] {
  const targetIndex = direction === 'up' ? fromIndex - 1 : fromIndex + 1;
  if (fromIndex < 0 || fromIndex >= days.length || targetIndex < 0 || targetIndex >= days.length) {
    return days;
  }
  const copy = [...days];
  const [moved] = copy.splice(fromIndex, 1);
  copy.splice(targetIndex, 0, moved);
  return normalizeDaysOrder(copy);
}

export function createBlankDay(nextDayNo: number): AiExtractedDay {
  return {
    day_no: nextDayNo,
    day_date: '',
    destination: '',
    title: `Day ${nextDayNo}`,
    description: '',
    sightseeing: '',
    activities: [],
    meals: '',
    transport: '',
    hotel: '',
    notes: '',
  };
}

export function buildEmptyDraftDocument(docType: AiDocType = 'travel_itinerary'): AiExtractedDocument {
  return {
    doc_type: docType,
    package_name: '',
    customer: { name: '', mobile: '', email: '', city: '' },
    travel_start: '',
    travel_end: '',
    duration_days: null,
    duration_nights: null,
    travellers: { adults: null, children: null, infants: null },
    destinations: [],
    days: [],
    hotels: [],
    transportation: [],
    activities: [],
    inclusions: [],
    exclusions: [],
    pricing: {
      package_cost: null,
      currency: 'INR',
      gst_percent: null,
      gst_amount: null,
      tcs_percent: null,
      tcs_amount: null,
      grand_total: null,
    },
    terms_and_conditions: '',
    provenance: { found: [], inferred: [], missing: [] },
    grounding: { destinations: [], hotels: [], services: [] },
  };
}

export function buildShareSummaryText(
  draft: AiExtractedDocument,
  companyName?: string | null,
  quotationNo?: string | null
): string {
  const co = companyName || 'JUST Tours & Travels';
  const lines = [
    `*${draft.package_name || 'Custom Holiday Itinerary'}* — ${co}`,
    ...(quotationNo ? [`Quotation Ref: ${quotationNo}`] : []),
    ...(draft.destinations.length > 0 ? [`Route: ${draft.destinations.join(' → ')}`] : []),
    ...(draft.travel_start || draft.travel_end
      ? [`Dates: ${formatDate(draft.travel_start)} to ${formatDate(draft.travel_end)}`]
      : []),
    ...(draft.duration_days
      ? [`Duration: ${draft.duration_days}D / ${draft.duration_nights ?? Math.max(0, draft.duration_days - 1)}N`]
      : []),
    ...(draft.pricing.grand_total || draft.pricing.package_cost
      ? [`Indicative Price: ${formatINR(draft.pricing.grand_total ?? draft.pricing.package_cost)}`]
      : []),
    '',
    'DAY-WISE HIGHLIGHTS:',
    ...draft.days.slice(0, 7).map((d) => {
      const dest = d.destination ? ` [${d.destination}]` : '';
      return `Day ${d.day_no}${dest}: ${d.title || 'Itinerary'}`;
    }),
    ...(draft.days.length > 7 ? [`...and ${draft.days.length - 7} more day(s).`] : []),
  ];
  return lines.join('\n');
}

export function toQuotationPdfPayload(
  draft: AiExtractedDocument,
  quotationNo?: string | null
) {
  const items: Array<{
    day_no?: number | null;
    service_type?: string;
    description: string;
    room_type?: string | null;
    meal_plan?: string | null;
    vehicle_category?: string | null;
    check_in?: string | null;
    check_out?: string | null;
    qty?: number;
    unit_rate?: number;
    total?: number;
  }> = [];

  draft.hotels.forEach((h) => {
    if (!h.name) return;
    const qty = (h.rooms || 1) * (h.nights || 1);
    const rate = h.unit_rate ?? 0;
    items.push({
      day_no: 1,
      service_type: 'Accommodation',
      description: h.name,
      room_type: h.room_category || null,
      meal_plan: h.meal_plan || null,
      check_in: h.check_in || null,
      check_out: h.check_out || null,
      qty,
      unit_rate: rate,
      total: qty * rate,
    });
  });

  draft.transportation.forEach((t) => {
    const desc = t.description || t.vehicle_type || t.mode;
    if (!desc) return;
    items.push({
      day_no: 1,
      service_type: 'Transportation',
      description: desc,
      vehicle_category: t.vehicle_type || null,
      qty: 1,
      unit_rate: t.unit_rate ?? 0,
      total: t.unit_rate ?? 0,
    });
  });

  draft.activities.forEach((a) => {
    if (!a.name) return;
    items.push({
      day_no: 1,
      service_type: 'Activity',
      description: a.name,
      qty: 1,
      unit_rate: a.unit_rate ?? 0,
      total: a.unit_rate ?? 0,
    });
  });

  const computedTotal =
    draft.pricing.grand_total ??
    draft.pricing.package_cost ??
    items.reduce((acc, it) => acc + (it.total || 0), 0);

  return {
    quotation_no: quotationNo || 'AI-DRAFT',
    revision_no: 1,
    title: draft.package_name || 'AI Generated Itinerary',
    travel_start: draft.travel_start || null,
    travel_end: draft.travel_end || null,
    status: 'draft',
    destinations_route: draft.destinations.join(' -> ') || null,
    pax_adults: draft.travellers.adults ?? 2,
    pax_children: draft.travellers.children ?? 0,
    pax_infants: draft.travellers.infants ?? 0,
    grand_total: computedTotal,
    inclusions: draft.inclusions.join('\n') || null,
    exclusions: draft.exclusions.join('\n') || null,
    terms: draft.terms_and_conditions || null,
    customer: draft.customer.name ? { name: draft.customer.name } : null,
    days: draft.days.map((d) => ({
      day_no: d.day_no,
      day_date: d.day_date || null,
      destination_name: d.destination || null,
      title: d.title || null,
      description: d.description || d.notes || null,
    })),
    items,
  };
}
