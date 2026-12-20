import { formatDate, formatINR } from './formatters';

export type GuestMailPresetKey = 'proposal' | 'voucher' | 'invoice' | 'pre_departure';

export interface GuestMailContext {
  guestName?: string | null;
  companyName?: string | null;
  leadNo?: string | null;
  destination?: string | null;
  travelStart?: string | null;
  travelEnd?: string | null;
  paxSummary?: string | null;
  quotationNo?: string | null;
  quotationTotal?: string | number | null;
  validUntil?: string | null;
  bookingNo?: string | null;
  voucherNo?: string | null;
  hotelName?: string | null;
  invoiceNo?: string | null;
  invoiceTotal?: string | number | null;
  balanceDue?: string | number | null;
  supportPhone?: string | null;
}

export const GUEST_MAIL_PRESETS: Array<{ key: GuestMailPresetKey; label: string; tag: string }> = [
  { key: 'proposal', label: 'Itinerary Proposal', tag: 'Pre-Sale' },
  { key: 'voucher', label: 'Booking & Vouchers', tag: 'Confirmed' },
  { key: 'invoice', label: 'Tax Invoice & Payment', tag: 'Billing' },
  { key: 'pre_departure', label: 'Pre-Departure Checklist', tag: 'Dispatch' },
];

export function buildGuestMailTemplate(
  preset: GuestMailPresetKey,
  ctx: GuestMailContext
): { subject: string; body: string } {
  const guest = ctx.guestName?.trim() || 'Valued Traveller';
  const co = ctx.companyName?.trim() || 'JUST Tours & Travels';
  const dest = ctx.destination?.trim() || 'your upcoming holiday';
  const dates =
    ctx.travelStart || ctx.travelEnd
      ? `${formatDate(ctx.travelStart)} to ${formatDate(ctx.travelEnd)}`
      : 'as per confirmed schedule';
  const pax = ctx.paxSummary?.trim() || 'As discussed';
  const phone = ctx.supportPhone?.trim() || '+91 22 4000 1234';

  switch (preset) {
    case 'proposal':
      return {
        subject: `Curated Holiday Proposal for ${dest}${ctx.quotationNo ? ` · ${ctx.quotationNo}` : ''} | ${co}`,
        body: [
          `Dear ${guest},`,
          '',
          `Greetings from ${co}!`,
          '',
          `We are delighted to share your customized travel proposal for ${dest}.`,
          '',
          `TRIP SUMMARY`,
          `• Query / Proposal Ref: ${ctx.quotationNo || ctx.leadNo || 'Custom Quote'}`,
          `• Destination & Dates: ${dest} (${dates})`,
          `• Travellers: ${pax}`,
          ...(ctx.quotationTotal ? [`• Package Investment: ${formatINR(ctx.quotationTotal)}`] : []),
          ...(ctx.validUntil ? [`• Offer Valid Until: ${formatDate(ctx.validUntil)}`] : []),
          '',
          `Please review the attached day-by-day itinerary and let us know if you would like any customization to hotel rooms, meal plans (EP/CP/MAP/AP), or vehicle options.`,
          '',
          `Warm regards,`,
          `${co} Holiday Desk · ${phone}`,
        ].join('\n'),
      };

    case 'voucher':
      return {
        subject: `Confirmed Booking & Travel Vouchers${ctx.bookingNo ? ` · ${ctx.bookingNo}` : ''} | ${co}`,
        body: [
          `Dear ${guest},`,
          '',
          `Your booking${ctx.bookingNo ? ` (${ctx.bookingNo})` : ''} for ${dest} is CONFIRMED!`,
          '',
          `VOUCHER & STAY HIGHLIGHTS`,
          ...(ctx.voucherNo ? [`• Service Voucher #: ${ctx.voucherNo}`] : []),
          ...(ctx.hotelName ? [`• Property Confirmed: ${ctx.hotelName}`] : []),
          `• Travel Dates: ${dates}`,
          `• Guests: ${pax}`,
          '',
          `Please find your prepaid service voucher(s) attached. Kindly carry a valid government photo ID / passport for all travellers at hotel check-in and cab pickup.`,
          '',
          `24x7 Assistance: ${phone}`,
          `Warm regards,`,
          `${co} Operations Team`,
        ].join('\n'),
      };

    case 'invoice':
      return {
        subject: `Tax Invoice${ctx.invoiceNo ? ` ${ctx.invoiceNo}` : ''} & Payment Summary${ctx.bookingNo ? ` (${ctx.bookingNo})` : ''} | ${co}`,
        body: [
          `Dear ${guest},`,
          '',
          `Thank you for travelling with ${co}. Please find your GST Tax Invoice details below:`,
          '',
          `BILLING SUMMARY`,
          ...(ctx.invoiceNo ? [`• Invoice No: ${ctx.invoiceNo}`] : []),
          ...(ctx.bookingNo ? [`• Booking Ref: ${ctx.bookingNo}`] : []),
          ...(ctx.invoiceTotal ? [`• Invoice Total: ${formatINR(ctx.invoiceTotal)}`] : []),
          ...(ctx.balanceDue && Number(ctx.balanceDue) > 0 ? [`• Balance Pending: ${formatINR(ctx.balanceDue)}`] : []),
          '',
          `Please quote your Invoice / Booking reference number when remitting NEFT, RTGS, or UPI payments so our accounts desk can allocate your receipt promptly.`,
          '',
          `Regards,`,
          `${co} Accounts Desk · ${phone}`,
        ].join('\n'),
      };

    case 'pre_departure':
      return {
        subject: `Have a Wonderful Journey to ${dest}! Pre-Departure Checklist | ${co}`,
        body: [
          `Dear ${guest},`,
          '',
          `We are excited to welcome you on your trip to ${dest} (${dates})!`,
          '',
          `QUICK PRE-DEPARTURE CHECKLIST`,
          `1. Keep printed / PDF copies of your Hotel & Transport Vouchers ready.`,
          `2. Carry original Photo ID / Passport & Flight / Rail tickets for all travellers.`,
          `3. Driver & local coordinator contact details are active 12 hours before pickup.`,
          ...(ctx.bookingNo ? [`4. Quote Booking Ref ${ctx.bookingNo} if you need instant help.`] : []),
          '',
          `For any on-tour support, reach our 24x7 Helpdesk at ${phone}.`,
          '',
          `Wishing you unforgettable memories!`,
          `${co}`,
        ].join('\n'),
      };
  }
}
