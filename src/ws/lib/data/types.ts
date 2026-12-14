import type { LatLng } from "@ws/lib/geo";
import type { Kobo } from "@ws/lib/money";

export type ISODateTime = string;

export type CategoryId = string;

export type Category = {
  id: CategoryId;
  sections?: readonly { id: string; name: string; image?: string }[];
  image?: string;
  name: string;
  inspection: "fashion" | "home" | "electronics" | "phones" | "appliances" | "furniture" | "vehicles" | "property" | "default";
  kind: "goods" | "vehicle" | "property";
  card_facts?: readonly string[];
};

export type Condition = "new" | "like_new" | "refurbished" | "used" | "for_parts";

export type ListingFormat = "buy_now" | "best_offer" | "auction";

export type ListingStatus = "draft" | "in_review" | "live" | "rejected" | "paused" | "reserved" | "sold" | "ended" | "removed";

export type DeliveryMethod = "rider" | "pickup_station" | "meet_up" | "courier";

export type DeliveryOption = {
  method: DeliveryMethod;
  fee_minor: Kobo;
  eta_days: readonly [number, number];
  coverage: "same_city" | "nationwide";
};

export type Place = LatLng & {
  area: string;
  city: string;
  state: string;
  known?: boolean;
};

export type SellerLevel = "new" | "standard" | "trusted";

export type SellerProfile = {
  id: string;
  handle: string;
  shop_name: string;
  area: Place;
  country: string;
  rating: { average: number; count: number };
  level: SellerLevel;
  verified: boolean;
  top_rated: boolean;
  feedback: { positive_percent: number; count: number };
  reply_hours?: number;
  logo?: string;
  phone?: string;
  whatsapp?: string;
  website?: string;
  joined_at: ISODateTime;
  show_watchers: boolean;
};

export type ReviewTopic = "as_described" | "quality" | "value" | "delivery" | "communication" | "packaging";

export type ReviewDimensions = { accuracy: number; delivery: number; communication: number; packaging: number };

export type Review = {
  id: string;
  listing_id: string;
  seller_id: string;
  buyer: string;
  buyer_feedback_count?: number;
  rating: 1 | 2 | 3 | 4 | 5;
  dimensions?: ReviewDimensions;
  text: string;
  topics: readonly ReviewTopic[];
  created_at: ISODateTime;
  reply?: { text: string; created_at: ISODateTime };
};

export type ListingRevision =
  | { at: ISODateTime; change: "price"; from_minor: Kobo; to_minor: Kobo }
  | { at: ISODateTime; change: "description" | "photos" | "quantity" };

export type ListingMedia = {
  url: string;
  alt: string;
  order: number;
  type: "image" | "video";
  width: number;
  height: number;
};

export type ListingAttribute = { key: string; value: string };

export type Listing = {
  id: string;
  slug: string;
  seller_id: string;
  category_id: CategoryId;
  section?: string;
  section_id?: string;
  title: string;
  description: string;
  condition?: Condition;
  price_minor: Kobo;
  price_kind?: "fixed" | "range" | "on_request";
  max_price_minor?: Kobo;
  price_period?: "night" | "month" | "year";
  was_minor?: Kobo;
  qty: number;
  format: ListingFormat;
  offers_enabled: boolean;
  auto_accept_minor?: Kobo;
  auto_decline_minor?: Kobo;
  location: Place;
  country: string;
  listing_type: "product" | "service";
  featured: boolean;
  deal_ends_at?: ISODateTime;
  views?: number;
  enquiries?: number;
  delivery: readonly DeliveryOption[];
  return_days: 3 | 7 | 14 | null;
  seller_notes?: string;
  revisions?: readonly ListingRevision[];
  media: readonly ListingMedia[];
  attributes: readonly ListingAttribute[];
  status: ListingStatus;
  created_at: ISODateTime;
  rating?: { average: number; count: number };
  sold_count?: number;
  watchers?: number;
};

export type ListingWithSeller = Listing & { seller: SellerProfile; category: Category };
