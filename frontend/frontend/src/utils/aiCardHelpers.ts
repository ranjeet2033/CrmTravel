import { AiBusinessCardScanRecord, AiCardExtractedData } from '../api/useAiToolsApi';

export const ALLOWED_CARD_MIMES = ['image/jpeg', 'image/png', 'image/webp'] as const;
export const MAX_CARD_BYTES = 10 * 1024 * 1024;
export const INDIAN_MOBILE_RE = /^(\+91)?[6-9]\d{9}$/;

export function validateBusinessCardFile(file: { type?: string; name: string; size: number }): string | null {
  const mime = (file.type || '').toLowerCase();
  const ext = file.name.split('.').pop()?.toLowerCase() || '';
  const validExt = ['jpg', 'jpeg', 'png', 'webp'].includes(ext);
  const validMime = mime === '' ? validExt : (ALLOWED_CARD_MIMES as readonly string[]).includes(mime);

  if (!validMime || !validExt) {
    return 'Unsupported image format. Please upload JPG, JPEG, PNG, or WEBP.';
  }
  if (file.size <= 0) {
    return 'Selected image file is empty.';
  }
  if (file.size > MAX_CARD_BYTES) {
    return 'Image exceeds the 10 MB maximum size limit.';
  }
  return null;
}

export function isValidIndianMobile(raw: string | null | undefined): boolean {
  if (!raw) return false;
  const compact = raw.replace(/[\s\-()]+/g, '');
  return INDIAN_MOBILE_RE.test(compact);
}

export function buildEmptyCardDraft(leadType: 'B2B' | 'B2C' = 'B2C'): AiCardExtractedData {
  return {
    company_name: '',
    contact_person: '',
    designation: '',
    mobile: '',
    alt_mobile: '',
    email: '',
    website: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
    country: 'India',
    gstin: '',
    services: [],
    social_handles: { linkedin: '', instagram: '', facebook: '', twitter: '', whatsapp: '' },
    suggested_lead_type: leadType,
    is_blurry_or_unreadable: false,
    confidence: {},
    warnings: [],
  };
}

export function filterCardHistory(
  rows: AiBusinessCardScanRecord[],
  searchTerm: string,
  statusFilter: string,
  clientTypeFilter: string
): AiBusinessCardScanRecord[] {
  const q = searchTerm.trim().toLowerCase();
  return rows.filter((row) => {
    if (statusFilter && row.status !== statusFilter) return false;
    const type = row.extracted_json?.suggested_lead_type || '';
    if (clientTypeFilter && type !== clientTypeFilter) return false;
    if (!q) return true;
    const ex = row.extracted_json;
    const haystack = [
      ex?.company_name,
      ex?.contact_person,
      ex?.designation,
      ex?.mobile,
      ex?.email,
      ex?.city,
      row.file?.file_name,
      row.status,
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();
    return haystack.includes(q);
  });
}

export function confidenceBadgeTone(level?: string): string {
  const lower = (level || '').toLowerCase();
  if (lower === 'high') return 'bg-emerald-500/15 text-emerald-500 border-emerald-500/30';
  if (lower === 'low') return 'bg-rose-500/15 text-rose-500 border-rose-500/30';
  return 'bg-amber-500/15 text-amber-500 border-amber-500/30';
}
