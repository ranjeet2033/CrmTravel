import { describe, expect, it } from 'vitest';
import { classifyVoucherCategory } from '../utils/pdfDocuments';

describe('Service-Wise Voucher Classification (Price-Free Vouchers)', () => {
  it('classifies flight, hotel, vehicle, and activity services separately', () => {
    expect(classifyVoucherCategory('Flight', 'IndiGo 6E-204 DEL-SXR')).toBe('flight');
    expect(classifyVoucherCategory('other', 'Airfare return PNR ABC123')).toBe('flight');

    expect(classifyVoucherCategory('Accommodation', 'Elaf Residency Deluxe Room MAP')).toBe('hotel');
    expect(classifyVoucherCategory('hotel', 'Dal Lake Deluxe Houseboat')).toBe('hotel');

    expect(classifyVoucherCategory('Transportation - Private', 'Innova Crysta 4 Days')).toBe('vehicle');
    expect(classifyVoucherCategory('transport', 'Airport transfer sedan cab')).toBe('vehicle');

    expect(classifyVoucherCategory('Activity', 'Gulmarg Gondola Phase 1 + 2')).toBe('activity');
    expect(classifyVoucherCategory('other', 'Candle Light Dinner & Room Decoration')).toBe('activity');
  });
});
