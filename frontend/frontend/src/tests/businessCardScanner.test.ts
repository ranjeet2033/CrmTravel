import { describe, it, expect } from 'vitest';
import {
  buildEmptyCardDraft,
  confidenceBadgeTone,
  filterCardHistory,
  isValidIndianMobile,
  MAX_CARD_BYTES,
  validateBusinessCardFile,
} from '../utils/aiCardHelpers';
import { AiBusinessCardScanRecord } from '../api/useAiToolsApi';

describe('AI Business Card Scanner frontend helpers', () => {
  it('validates supported card image MIME types and 10MB max limit', () => {
    expect(validateBusinessCardFile({ name: 'card.jpg', type: 'image/jpeg', size: 1024 })).toBeNull();
    expect(validateBusinessCardFile({ name: 'card.jpeg', type: 'image/jpeg', size: 1024 })).toBeNull();
    expect(validateBusinessCardFile({ name: 'card.png', type: 'image/png', size: 1024 })).toBeNull();
    expect(validateBusinessCardFile({ name: 'card.webp', type: 'image/webp', size: 1024 })).toBeNull();

    expect(validateBusinessCardFile({ name: 'card.pdf', type: 'application/pdf', size: 1024 })).toContain('Unsupported');
    expect(validateBusinessCardFile({ name: 'empty.jpg', type: 'image/jpeg', size: 0 })).toContain('empty');
    expect(validateBusinessCardFile({ name: 'huge.jpg', type: 'image/jpeg', size: MAX_CARD_BYTES + 1 })).toContain('10 MB');
  });

  it('distinguishes valid Indian mobiles from international/landline numbers', () => {
    expect(isValidIndianMobile('9876543210')).toBe(true);
    expect(isValidIndianMobile('+91 98765-43210')).toBe(true);
    expect(isValidIndianMobile('+971501234567')).toBe(false);
    expect(isValidIndianMobile('022-40001234')).toBe(false);
    expect(isValidIndianMobile('')).toBe(false);
  });

  it('filters scan history by search, status, and client type', () => {
    const base = (id: string, company: string, name: string, status: AiBusinessCardScanRecord['status'], type: 'B2B' | 'B2C'): AiBusinessCardScanRecord => ({
      id,
      company_id: 'c1',
      file_id: 'f1',
      created_by: 'u1',
      status,
      provider: 'gemini',
      model: 'gemini-2.5-flash',
      extracted_json: { ...buildEmptyCardDraft(type), company_name: company, contact_person: name, city: 'Mumbai' },
      duplicate_matches_json: null,
      committed_lead_id: null,
      committed_customer_id: null,
      committed_agent_id: null,
      error_message: null,
      processed_at: null,
      committed_at: null,
      created_at: '2026-12-22T00:00:00Z',
      updated_at: '2026-12-22T00:00:00Z',
    });

    const rows = [
      base('1', 'Horizon Tours', 'Priya Nair', 'extracted', 'B2B'),
      base('2', 'Mehta Textiles', 'Rohan Mehta', 'committed', 'B2C'),
    ];

    expect(filterCardHistory(rows, 'horizon', '', '')).toHaveLength(1);
    expect(filterCardHistory(rows, '', 'committed', '')).toHaveLength(1);
    expect(filterCardHistory(rows, '', '', 'B2B')[0].id).toBe('1');
    expect(confidenceBadgeTone('high')).toContain('emerald');
    expect(confidenceBadgeTone('low')).toContain('rose');
  });
});
