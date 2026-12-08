export const SUPPORT_CATEGORIES = [
  { id: 'package', label: 'Paket sorunu' },
  { id: 'usage', label: 'Kullanım sorunu' },
  { id: 'addon', label: 'Ek hak satın alımı sorunu' },
  { id: 'other', label: 'Diğer sorunlar' },
] as const;
export type SupportCategory = typeof SUPPORT_CATEGORIES[number]['id'];
export function validSupportCategory(value: string): value is SupportCategory {
  return SUPPORT_CATEGORIES.some(c => c.id === value);
}
export function supportCategoryLabel(value: string): string {
  return SUPPORT_CATEGORIES.find(c => c.id === value)?.label ?? 'Diğer sorunlar';
}
export function handlesCategory(isAdmin: boolean, isModerator: boolean, _assigned: string | null, category: string): boolean {
  return validSupportCategory(category) && (isAdmin || isModerator);
}
