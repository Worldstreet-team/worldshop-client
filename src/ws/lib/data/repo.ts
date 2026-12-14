import type { Category, CategoryId, Listing, ListingStatus, ListingWithSeller, Review, SellerProfile } from "./types";

export type ListingFilter = {
  ids?: readonly string[];
  category_id?: CategoryId;
  seller_id?: string;
  status?: readonly ListingStatus[];
};

export const BUYER_VISIBLE: readonly ListingStatus[] = ["live", "reserved"];

export interface ListingRepo {
  get(id: string): Promise<ListingWithSeller | null>;
  list(filter?: ListingFilter): Promise<ListingWithSeller[]>;
}

export interface SellerRepo {
  get(id: string): Promise<SellerProfile | null>;
  getByHandle(handle: string): Promise<SellerProfile | null>;
  list(): Promise<SellerProfile[]>;
}

export interface CategoryRepo {
  get(id: CategoryId): Promise<Category | null>;
  list(): Promise<Category[]>;
}

export interface ReviewRepo {
  forListing(listingId: string): Promise<Review[]>;
  forSeller(sellerId: string): Promise<Review[]>;
}

export interface SearchRepo {
  trending(): Promise<string[]>;
}

export type Repos = {
  listings: ListingRepo;
  sellers: SellerRepo;
  categories: CategoryRepo;
  reviews: ReviewRepo;
  search: SearchRepo;
};

export function listingPath(listing: Pick<Listing, "id" | "slug">) {
  return `/listing/${listing.id}-${listing.slug}`;
}

export function matchListingParam<L extends Pick<Listing, "id">>(param: string, listings: readonly L[]) {
  const listing = listings.find((l) => param === l.id || param.startsWith(`${l.id}-`));
  return listing ? { listing, slug: param.slice(listing.id.length + 1) } : null;
}

export function parseListingParam(param: string): { id: string; slug: string } | null {
  const match = /^([A-Za-z0-9]+)(?:-(.*))?$/.exec(param);
  return match ? { id: match[1], slug: match[2] ?? "" } : null;
}
