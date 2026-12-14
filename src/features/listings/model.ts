import type { Listing, PublicStore } from '@/features/stores/api';

export type ListingWithStore = Listing & { store: PublicStore };

export const fmtNaira = (n: number) => '₦' + n.toLocaleString('en-NG');

export type ImageRef = Record<string, unknown> & { key?: string; url?: string };

export const imageSrc = (img: ImageRef): string => String(img.url || img.key || '');

export const firstImage = (l: Pick<Listing, 'images'>): string | null => {
  const imgs = (l.images as ImageRef[]) ?? [];
  return imgs.length ? imageSrc(imgs[0]) : null;
};

export function priceLabel(l: Pick<Listing, 'priceType' | 'basePrice' | 'maxPrice'>): string {
  if (l.priceType === 'ON_REQUEST') return 'Contact for price';
  if (l.priceType === 'RANGE' && l.basePrice != null && l.maxPrice != null) {
    return `${fmtNaira(l.basePrice)} – ${fmtNaira(l.maxPrice)}`;
  }
  return l.basePrice != null ? fmtNaira(l.basePrice) : 'Contact for price';
}

export function waLink(number: string, message?: string): string {
  const digits = number.replace(/\D/g, '');
  const intl = digits.startsWith('234') ? digits : `234${digits.replace(/^0/, '')}`;
  return message ? `https://wa.me/${intl}?text=${encodeURIComponent(message)}` : `https://wa.me/${intl}`;
}

export function timeAgo(iso: string): string {
  const mins = Math.floor((Date.now() - Date.parse(iso)) / 60000);
  if (!Number.isFinite(mins) || mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return `${Math.floor(days / 7)}w ago`;
}

export function postedAgo(iso: string): string | null {
  const ms = Date.now() - new Date(iso).getTime();
  if (!Number.isFinite(ms) || ms < 0) return null;
  const days = Math.floor(ms / 86_400_000);
  if (days === 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 30) return `${days} days ago`;
  const months = Math.floor(days / 30);
  return `${months} month${months === 1 ? '' : 's'} ago`;
}
