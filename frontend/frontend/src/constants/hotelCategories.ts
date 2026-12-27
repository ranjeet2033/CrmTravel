export const HOTEL_CATEGORY_OPTIONS = [
  { value: 'standard', label: 'Standard' },
  { value: 'deluxe', label: 'Deluxe' },
  { value: 'super_deluxe', label: 'Super Deluxe' },
  { value: 'premium', label: 'Premium' },
  { value: 'luxury', label: 'Luxury' },
  { value: 'resort', label: 'Resort' },
  { value: 'boutique', label: 'Boutique' },
  { value: '2_star', label: '02 Star' },
  { value: '3_star', label: '03 Star' },
  { value: '4_star', label: '04 Star' },
  { value: '5_star', label: '05 Star' },
] as const;

export function formatHotelCategoryLabel(value?: string | null): string {
  if (!value) return '04 Star';
  return HOTEL_CATEGORY_OPTIONS.find((opt) => opt.value === value)?.label ?? value.replace(/_/g, ' ');
}
