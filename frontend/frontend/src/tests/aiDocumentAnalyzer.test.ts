import { describe, it, expect } from 'vitest';
import {
  buildEmptyDraftDocument,
  buildShareSummaryText,
  MAX_AI_DOC_BYTES,
  moveItineraryDay,
  normalizeDaysOrder,
  toQuotationPdfPayload,
  validateAiDocumentFile,
} from '../utils/aiDocumentHelpers';

describe('AI Document Analyzer frontend helpers', () => {
  it('validates supported file types and 10MB max limit', () => {
    expect(validateAiDocumentFile({ name: 'tour.pdf', type: 'application/pdf', size: 1024 })).toBeNull();
    expect(validateAiDocumentFile({ name: 'card.jpg', type: 'image/jpeg', size: 2048 })).toBeNull();
    expect(validateAiDocumentFile({ name: 'plan.png', type: 'image/png', size: 2048 })).toBeNull();
    expect(validateAiDocumentFile({ name: 'flyer.webp', type: 'image/webp', size: 2048 })).toBeNull();

    expect(validateAiDocumentFile({ name: 'plan.docx', type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', size: 1024 })).toContain('Unsupported');
    expect(validateAiDocumentFile({ name: 'empty.pdf', type: 'application/pdf', size: 0 })).toContain('empty');
    expect(validateAiDocumentFile({ name: 'big.pdf', type: 'application/pdf', size: MAX_AI_DOC_BYTES + 1 })).toContain('10 MB');
  });

  it('reorders and renumbers itinerary days deterministically', () => {
    const days = [
      { day_no: 1, title: 'Arrival' },
      { day_no: 2, title: 'Gulmarg' },
      { day_no: 3, title: 'Departure' },
    ];
    const moved = moveItineraryDay(days, 1, 'up');
    expect(moved.map((d) => `${d.day_no}:${d.title}`)).toEqual(['1:Gulmarg', '2:Arrival', '3:Departure']);

    const unchanged = moveItineraryDay(days, 0, 'up');
    expect(unchanged.map((d) => d.title)).toEqual(['Arrival', 'Gulmarg', 'Departure']);

    const renumbered = normalizeDaysOrder([
      { day_no: 5, title: 'First' },
      { day_no: 9, title: 'Second' },
    ]);
    expect(renumbered.map((d) => d.day_no)).toEqual([1, 2]);
  });

  it('maps extracted draft to share summary and Quotation PDF payload without inventing prices', () => {
    const draft = buildEmptyDraftDocument('travel_itinerary');
    draft.package_name = 'Kashmir Luxury Tour';
    draft.destinations = ['Srinagar', 'Pahalgam'];
    draft.travel_start = '2027-01-10';
    draft.travel_end = '2027-01-12';
    draft.duration_days = 3;
    draft.duration_nights = 2;
    draft.days = [{ day_no: 1, destination: 'Srinagar', title: 'Arrival & Shikara' }];
    draft.hotels = [{ name: 'Hotel Naqash', rooms: 1, nights: 2, unit_rate: 4000, meal_plan: 'MAP' }];
    draft.pricing.grand_total = null;

    const summary = buildShareSummaryText(draft, 'JUST Tours', 'JT/QT/001');
    expect(summary).toContain('Kashmir Luxury Tour');
    expect(summary).toContain('JT/QT/001');
    expect(summary).toContain('Srinagar → Pahalgam');
    expect(summary).toContain('Day 1 [Srinagar]: Arrival & Shikara');

    const pdf = toQuotationPdfPayload(draft, 'JT/QT/001');
    expect(pdf.quotation_no).toBe('JT/QT/001');
    expect(pdf.grand_total).toBe(8000);
    expect(pdf.items).toHaveLength(1);
    expect(pdf.items[0].service_type).toBe('Accommodation');
  });
});
