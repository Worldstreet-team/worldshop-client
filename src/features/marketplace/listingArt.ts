import { sectionImage } from '@/features/shell/sectionArt';
import type { Listing } from '@ws/lib/data/types';

export function listingArt(listing: Pick<Listing, 'section_id' | 'category_id'>) {
  return (listing.section_id && sectionImage(listing.section_id)) || sectionImage(listing.category_id);
}
