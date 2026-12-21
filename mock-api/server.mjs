/**
 * Local mock of the WorldShop API (`shop-api.worldstreetgold.com`).
 *
 * The real backend is a suspended Render service, so the client has nothing to
 * talk to. This stands in for it: zero dependencies, node builtins only, and it
 * speaks the exact envelopes that each `api.ts` under `src/features` expects.
 *
 * There is no real auth. Every account owns the same store (MY_STORE_ID) and
 * mall (MY_MALL_ID), but the profile, chats and unread counts are kept per
 * account, read from the Clerk token the client sends (see uidOf). The one exception is the admin
 * console, which has a sign-in to test: it accepts any email and password.
 *
 *   node mock-api/server.mjs          # http://localhost:8787/api/v1
 *   PORT=9000 node mock-api/server.mjs
 *
 * State is in-memory and resets on restart — writes (send a message, publish a
 * listing, edit the profile) persist for the life of the process only.
 */

import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  categories, categoryAttributes, stores, listings, vendorOnlyListings,
  reviews, conversations, plans, profile, adminUsers, adminStats,
  malls, mallPlans, reportQueue,
  MY_STORE_ID, MY_MALL_ID, iso,
} from './data.mjs';

const PORT = Number(process.env.PORT) || 8787;
const ORIGIN = process.env.MOCK_PUBLIC_URL ?? `http://localhost:${PORT}`;
const PREFIX = '/api/v1';
// Resolved from this file, not cwd, so `node mock-api/server.mjs` works from
// anywhere.
const IMAGE_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), 'images');
const LATENCY_MS = Number(process.env.MOCK_LATENCY ?? 120);

// Mutable working copies — the mock is a tiny database.
const db = {
  listings: [...listings],
  // Every store's catalogue, drafts and hidden rows included. The owner-side
  // routes filter it by store, so a personal store and each mall substore are
  // managed through the same handlers.
  vendorListings: [...listings, ...vendorOnlyListings],
  conversations: conversations.map((c) => ({ ...c, messages: [...c.messages] })),
  categories: [...categories],
  profile: { ...profile },
  // One profile per signed-in account, made on first sight. db.profile above
  // stays as the admin console's own user.
  profiles: new Map(),
  reviews: [...reviews],
  stores: stores.map((s) => ({ ...s })),
  malls: malls.map((m) => ({ ...m, featuredListingIds: [...m.featuredListingIds] })),
  reports: reportQueue.map((r) => ({ ...r })),
  users: [...adminUsers],
  // The console's session. The real API keeps it in an httpOnly cookie; one
  // flag is enough for a single local user.
  adminSignedIn: false,
};

// ─── Helpers ────────────────────────────────────────────────────

const ok = (data, extra = {}) => ({ success: true, data, ...extra });

const paginate = (rows, query, defaultLimit = 24) => {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.max(1, Math.min(100, Number(query.limit) || defaultLimit));
  const total = rows.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  return {
    slice: rows.slice((page - 1) * limit, page * limit),
    pagination: {
      page, limit, total, totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
    },
  };
};

const storeById = (id) => db.stores.find((s) => s.id === id) ?? null;
const mallById = (id) => db.malls.find((m) => m.id === id) ?? null;
const notFound = (what) => ({ status: 404, body: { success: false, message: `${what} not found` } });
const slugify = (name, fallback) =>
  String(name ?? fallback).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || fallback;

const liveCount = (storeId) =>
  db.listings.filter((l) => l.storeId === storeId && l.status === 'PUBLISHED').length;

/**
 * A store as buyers see it. `listingCount` is computed, because the seller
 * card and the directory both print it and neither tolerates it missing, and a
 * substore carries the mall it belongs to for its "Part of" link.
 */
const publicStore = (s) => {
  const m = s.mallId ? mallById(s.mallId) : null;
  const own = db.reviews.filter((r) => r.storeId === s.id);
  const rated = own.length ? reviewSummary(own) : null;
  return {
    ...s,
    // Counted from the reviews that exist, so a store's headline rating
    // agrees with the list a buyer can scroll through under it.
    ...(rated ? { avgRating: rated.averageRating, reviewCount: rated.reviewCount } : {}),
    listingCount: liveCount(s.id),
    mall: m ? { name: m.name, slug: m.slug, status: m.status } : null,
  };
};

const byPlace = (rows, q) => rows.filter((r) =>
  (!q.country || r.country === q.country) && (!q.state || r.state === q.state));

/** Browse and listing detail both need the store denormalised onto the row. */
const withStore = (l) => {
  const s = storeById(l.storeId);
  const own = db.reviews.filter((r) => r.listingId === l.id);
  const rated = own.length ? reviewSummary(own) : null;
  return {
    ...l,
    avgRating: rated ? rated.averageRating : null,
    reviewCount: rated ? rated.reviewCount : 0,
    store: s && publicStore(s),
  };
};

const descendantIds = (categoryId) => {
  const kids = db.categories.filter((c) => c.parentId === categoryId).map((c) => c.id);
  return [categoryId, ...kids];
};

const reviewSummary = (rows) => {
  const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  for (const r of rows) distribution[r.rating] = (distribution[r.rating] ?? 0) + 1;
  const averageRating = rows.length
    ? Number((rows.reduce((sum, r) => sum + r.rating, 0) / rows.length).toFixed(2))
    : 0;
  return {
    averageRating,
    reviewCount: rows.length,
    distribution,
    verifiedCount: rows.filter((r) => r.isVerified).length,
    responseRate: 0.92,
    avgResponseMins: 42,
  };
};

/** Deterministic pastel from a seed, so each placeholder image looks distinct. */
const seedColor = (seed) => {
  let h = 0;
  for (let i = 0; i < seed.length; i += 1) h = (h * 31 + seed.charCodeAt(i)) % 360;
  return { bg: `hsl(${h} 45% 88%)`, fg: `hsl(${h} 55% 32%)` };
};

const placeholderSvg = (seed, label) => {
  const { bg, fg } = seedColor(seed);
  const text = (label || seed).slice(0, 34).replace(/[<>&]/g, '');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">
  <rect width="800" height="600" fill="${bg}"/>
  <circle cx="400" cy="240" r="86" fill="none" stroke="${fg}" stroke-width="10" opacity="0.45"/>
  <path d="M355 260 l38 -44 34 40 24 -26 44 52 z" fill="${fg}" opacity="0.5"/>
  <text x="400" y="420" font-family="system-ui,Segoe UI,sans-serif" font-size="34"
        font-weight="600" fill="${fg}" text-anchor="middle">${text}</text>
  <text x="400" y="462" font-family="system-ui,Segoe UI,sans-serif" font-size="20"
        fill="${fg}" opacity="0.65" text-anchor="middle">mock image</text>
</svg>`;
};

// ─── Routes ─────────────────────────────────────────────────────
// Matched top to bottom, so literal segments must precede `:param` ones.

// Who is asking. The client sends its Clerk session token; the mock reads the
// account id out of it without verifying the signature (local stand-in only),
// so each account gets its own profile, chats and unread counts. No token
// means the shared 'guest' account, which is what curl gets.
const uidOf = (req) => {
  const token = /^Bearer (.+)$/.exec(req.headers.authorization ?? '')?.[1];
  try {
    return JSON.parse(Buffer.from(token.split('.')[1], 'base64url').toString('utf8')).sub || 'guest';
  } catch {
    return 'guest';
  }
};

const profileOf = (uid) => {
  if (!db.profiles.has(uid)) db.profiles.set(uid, { ...profile, id: `profile-${uid}`, userId: uid });
  return db.profiles.get(uid);
};

const nameOf = (uid) => {
  const p = db.profiles.get(uid);
  if (!p?.firstName) return null;
  return `${p.firstName} ${p.lastName ? `${p.lastName[0]}.` : ''}`.trim();
};

const routes = [];
const route = (method, pattern, handler) => routes.push({ method, pattern, handler });
const GET = (p, h) => route('GET', p, h);
const POST = (p, h) => route('POST', p, h);
const PATCH = (p, h) => route('PATCH', p, h);
const PUT = (p, h) => route('PUT', p, h);
const DELETE = (p, h) => route('DELETE', p, h);

// --- Categories ---

// USD exchange rates for showing subscription prices locally. Fixed values,
// near real ones, so local pages are stable; the API fetches live ones.
GET('/fx/usd', () => ok({
  base: 'USD',
  rates: { USD: 1, NGN: 1540, GHS: 15.6, KES: 129, ZAR: 18.1, EGP: 48.5, XOF: 600, GBP: 0.77, EUR: 0.91, CAD: 1.37, AED: 3.67, SAR: 3.75, BRL: 5.6, MXN: 18.4 },
  updatedAt: iso(0),
}));

GET('/categories', () => ok(db.categories));
GET('/categories/featured', (_p, q) => ok(db.categories.filter((c) => !c.parentId).slice(0, Number(q.limit) || 4)));
GET('/categories/id/:id/attributes', ({ id }) => ok(categoryAttributes.filter((a) => a.categoryId === id)));
GET('/categories/id/:id', ({ id }) => ok(db.categories.find((c) => c.id === id) ?? null));
GET('/categories/:slug', ({ slug }, q) => {
  const category = db.categories.find((c) => c.slug === slug);
  if (!category) return { status: 404, body: { success: false, message: 'Category not found' } };
  const rows = db.listings.filter((l) => descendantIds(category.id).includes(l.categoryId));
  const { slice, pagination } = paginate(rows, q);
  return ok({ category, products: { data: slice.map(withStore), pagination } });
});

// The WorldStreet dollar wallet, as the navbar shows it. Same numbers as the
// vendor dashboard's embedded wallet so the two never disagree in the mock.
GET('/wallet', () => ok({ currency: 'USD', availableMinor: 8420, lockedMinor: 0 }));

// --- Public marketplace ---

GET('/listings', (_p, q) => {
  let rows = db.listings.filter((l) => l.status === 'PUBLISHED');

  if (q.categoryId) {
    const ids = descendantIds(q.categoryId);
    rows = rows.filter((l) => ids.includes(l.categoryId));
  }
  rows = byPlace(rows, q);
  if (q.condition) rows = rows.filter((l) => l.condition === q.condition);
  if (q.search) {
    const needle = String(q.search).toLowerCase();
    rows = rows.filter((l) =>
      l.name.toLowerCase().includes(needle) ||
      (l.description ?? '').toLowerCase().includes(needle) ||
      (l.brand ?? '').toLowerCase().includes(needle) ||
      l.tags.some((t) => t.toLowerCase().includes(needle)));
  }
  // `attr.<Name>=<Value>` — the structured filter layer browse builds facets from.
  for (const [key, value] of Object.entries(q)) {
    if (!key.startsWith('attr.') || !value) continue;
    const name = key.slice(5);
    rows = rows.filter((l) => (l.attributes ?? {})[name] === value);
  }

  // Price range. A RANGE listing matches if [basePrice, maxPrice] overlaps the
  // requested window; ON_REQUEST listings have no price to compare, so any
  // price filter excludes them.
  const minPrice = q.minPrice ? Number(q.minPrice) : null;
  const maxPrice = q.maxPrice ? Number(q.maxPrice) : null;
  if (minPrice != null || maxPrice != null) {
    rows = rows.filter((l) => {
      if (l.basePrice == null) return false;
      const lo = l.basePrice;
      const hi = l.maxPrice ?? l.basePrice;
      if (minPrice != null && hi < minPrice) return false;
      if (maxPrice != null && lo > maxPrice) return false;
      return true;
    });
  }

  // deals=1: live vendor-set deals only, soonest-ending first (as the API).
  if (q.deals === '1' || q.deals === 'true') {
    const now = new Date().toISOString();
    rows = rows
      .filter((l) => l.compareAtPrice != null && l.dealEndsAt && l.dealEndsAt > now)
      .sort((a, b) => a.dealEndsAt.localeCompare(b.dealEndsAt));
    const { slice, pagination } = paginate(rows, q);
    return { success: true, data: slice.map(withStore), pagination };
  }

  const sort = q.sort ?? q.sortBy;
  if (sort === 'price_asc') rows = [...rows].sort((a, b) => (a.basePrice ?? 1e15) - (b.basePrice ?? 1e15));
  else if (sort === 'price_desc') rows = [...rows].sort((a, b) => (b.basePrice ?? -1) - (a.basePrice ?? -1));
  else rows = [...rows].sort((a, b) => String(b.publishedAt).localeCompare(String(a.publishedAt)));

  const { slice, pagination } = paginate(rows, q);
  return { success: true, data: slice.map(withStore), pagination };
});

GET('/listings/:idOrSlug/reviews/eligibility', ({ idOrSlug }, _q, _b, { uid }) => {
  const l = findListing(idOrSlug);
  const conv = db.conversations.find((c) => c.listingId === l?.id && c.buyerId === uid);
  return ok({
    canReview: Boolean(conv),
    wouldBeVerified: Boolean(conv?.vendorFirstReplyAt),
    reason: conv ? undefined : 'Message the seller about this item before reviewing.',
    conversationId: conv?.id,
  });
});
GET('/listings/:idOrSlug/reviews/mine', () => ok(null));
GET('/listings/:idOrSlug/reviews', ({ idOrSlug }, q) => {
  const l = findListing(idOrSlug);
  const rows = db.reviews.filter((r) => r.listingId === l?.id && (q.verifiedOnly !== 'true' || r.isVerified));
  const { slice, pagination } = paginate(rows, q, 10);
  return { success: true, data: slice, meta: reviewSummary(rows), pagination };
});
POST('/listings/:idOrSlug/reviews', ({ idOrSlug }, _q, body, { uid }) => {
  const l = findListing(idOrSlug);
  const review = {
    id: `rev-new-${db.reviews.length + 1}`,
    storeId: l?.storeId ?? MY_STORE_ID,
    listingId: l?.id ?? null,
    rating: body.rating ?? 5,
    title: body.title ?? null,
    comment: body.comment ?? '',
    userName: nameOf(uid) ?? 'Buyer',
    userId: uid,
    isVerified: true,
    vendorReply: null,
    vendorRepliedAt: null,
    status: 'PUBLISHED',
    createdAt: iso(0),
    updatedAt: iso(0),
    product: l ? { id: l.id, name: l.name, slug: l.slug } : undefined,
  };
  db.reviews.unshift(review);
  return { status: 201, body: ok(review) };
});

GET('/listings/:idOrSlug', ({ idOrSlug }) => {
  const l = findListing(idOrSlug);
  if (!l) return { status: 404, body: { success: false, message: 'Listing not found' } };
  l.viewCount += 1;
  return ok(withStore(l));
});

function findListing(idOrSlug) {
  return [...db.listings, ...db.vendorListings].find((l) => l.id === idOrSlug || l.slug === idOrSlug) ?? null;
}

// --- Vendor: store + subscription (before /stores/:slug) ---

GET('/stores/plans', () => ok(plans));

GET('/stores/me/dashboard', (_p, _q, _b, { uid }) => {
  const store = storeById(MY_STORE_ID);
  const mine = db.vendorListings.filter((l) => l.storeId === MY_STORE_ID);
  const myReviews = db.reviews.filter((r) => r.storeId === MY_STORE_ID);
  const selling = db.conversations.filter((c) => sideOf(c, 'selling', uid));
  const unread = selling.reduce((n, c) => n + c.vendorUnread, 0);
  const drafts = mine.filter((l) => l.status === 'DRAFT').length;
  const unreplied = myReviews.filter((r) => !r.vendorReply).length;

  const alerts = [];
  if (unread) alerts.push({ type: 'UNREAD', severity: 'info', message: `${unread} unread ${unread === 1 ? 'message' : 'messages'} from buyers.` });
  if (drafts) alerts.push({ type: 'DRAFTS', severity: 'warning', message: `${drafts} listing${drafts === 1 ? '' : 's'} still in draft.` });
  if (unreplied) alerts.push({ type: 'UNREPLIED_REVIEWS', severity: 'info', message: `${unreplied} review${unreplied === 1 ? '' : 's'} awaiting your reply.` });
  alerts.push({ type: 'RENEWAL_DUE', severity: 'warning', message: 'Subscription renews in 12 days.' });

  return ok({
    store: {
      id: store.id, name: store.name, slug: store.slug, logo: store.logo,
      status: store.status, verificationTier: store.verificationTier,
      publiclyVisible: true, country: store.country, state: store.state, city: store.city,
    },
    subscription: {
      status: 'ACTIVE',
      autoRenew: true,
      currentPeriodStart: iso(18),
      currentPeriodEnd: iso(-12),
      graceEndsAt: null,
      daysRemaining: 12,
      plan: { code: 'PRO', name: 'Pro', amountMinor: 1500, currency: 'USD', intervalMonths: 3, listingLimit: 100 },
      creditMinor: 250,
      lastCharge: {
        status: 'SUCCEEDED', amountMinor: 1500, currency: 'USD', creditMinor: 0,
        walletMinor: 1500, chargedAt: iso(18), failureCode: null, periodEnd: iso(-12),
      },
    },
    wallet: { currency: 'USD', availableMinor: 8420, lockedMinor: 0, dueMinor: 1250, sufficient: true },
    listings: {
      published: mine.filter((l) => l.status === 'PUBLISHED').length,
      draft: drafts,
      hidden: mine.filter((l) => l.status === 'HIDDEN').length,
      removed: mine.filter((l) => l.status === 'REMOVED').length,
      total: mine.length,
      limit: 100,
    },
    inbox: { unread, openThreads: selling.filter((c) => c.status === 'OPEN').length },
    engagement: {
      since: iso(18),
      inquiriesThisPeriod: selling.length,
      inquiriesAllTime: selling.length + 27,
      views: mine.reduce((n, l) => n + l.viewCount, 0),
      responseRate: 0.92,
      avgResponseMins: 42,
    },
    reputation: {
      avgRating: reviewSummary(myReviews).averageRating,
      reviewCount: myReviews.length,
      unrepliedReviews: unreplied,
    },
    alerts,
  });
});

/**
 * Listing management for one store. Registered twice, because the client's
 * `createListingApi(base)` talks to a personal store and to each mall substore
 * through the same shape and the real server resolves both to one controller.
 * Literal segments (form-spec, upload) go first, before `:id`.
 */
function registerListingRoutes(base, storeIdOf) {
  const owned = (params) => db.vendorListings.filter((l) => l.storeId === storeIdOf(params));
  const one = (params) => owned(params).find((l) => l.id === params.id);

  GET(`${base}/form-spec`, (_p, q) => {
    const attrs = categoryAttributes.filter((a) => a.categoryId === q.categoryId);
    return ok({
      categoryId: q.categoryId ?? '',
      attributes: attrs.map((a) => ({
        name: a.name, type: a.type, options: a.options, isRequired: a.isRequired,
        appliesTo: a.appliesTo, isFilterable: a.isFilterable, sortOrder: a.sortOrder,
      })),
      customFieldsAllowed: true,
    });
  });

  GET(base, (params, q) => {
    let rows = owned(params);
    if (q.status) rows = rows.filter((l) => l.status === q.status);
    if (q.categoryId) rows = rows.filter((l) => l.categoryId === q.categoryId);
    if (q.search) {
      const needle = String(q.search).toLowerCase();
      rows = rows.filter((l) => l.name.toLowerCase().includes(needle));
    }
    const { slice, pagination } = paginate(rows, q);
    return { success: true, data: slice, pagination };
  });

  POST(base, (params, _q, body) => {
    const store = storeById(storeIdOf(params));
    const category = db.categories.find((c) => c.id === body.categoryId) ?? null;
    const created = {
      shortDesc: null, basePrice: null, maxPrice: null, condition: null, brand: null, material: null,
      country: store?.country ?? 'NG', state: store?.state ?? null, city: store?.city ?? null,
      ...body,
      id: `lst-new-${db.vendorListings.length + 1}`,
      slug: slugify(body.name, 'untitled'),
      category: category && { id: category.id, name: category.name, slug: category.slug, parentId: category.parentId ?? null },
      status: 'DRAFT',
      publishedAt: null,
      viewCount: 0,
      inquiryCount: 0,
      updatedAt: iso(0),
      images: body.images ?? [],
      tags: body.tags ?? [],
      customFields: body.customFields ?? [],
      variants: body.variants ?? [],
      attributes: body.attributes ?? {},
      storeId: storeIdOf(params),
      compliance: { compliant: true, problems: [] },
    };
    db.vendorListings.unshift(created);
    return { status: 201, body: ok(created) };
  });

  POST(`${base}/upload/images`, () => ok([
    { key: 'mock/upload-1', url: `${ORIGIN}/img/upload-1.svg?label=Uploaded`, cloudflareId: 'mock/upload-1' },
  ]));

  POST(`${base}/:id/publish`, (params) => {
    const l = one(params);
    if (!l) return notFound('Listing');
    if (l.compliance && !l.compliance.compliant) {
      return { status: 400, body: { success: false, message: 'Listing does not meet the category standards', errors: { listing: l.compliance.problems.join('; ') } } };
    }
    l.status = 'PUBLISHED';
    l.publishedAt = iso(0);
    if (!db.listings.some((x) => x.id === l.id)) db.listings.push(l);
    // The outcome sentence rides on the envelope, which is where the client reads it.
    return ok(
      { listing: { id: l.id, status: l.status, publishedAt: l.publishedAt }, publiclyVisible: true },
      { message: 'Published. It is live now.' },
    );
  });

  POST(`${base}/:id/unpublish`, (params) => {
    const l = one(params);
    if (!l) return notFound('Listing');
    l.status = 'HIDDEN';
    db.listings = db.listings.filter((x) => x.id !== l.id);
    return ok({ id: l.id, status: l.status });
  });

  GET(`${base}/:id`, (params) => {
    const l = one(params);
    return l ? ok(l) : notFound('Listing');
  });
  PATCH(`${base}/:id`, (params, _q, body) => {
    const l = one(params);
    if (!l) return notFound('Listing');
    Object.assign(l, body, { updatedAt: iso(0) });
    return ok(l);
  });
  DELETE(`${base}/:id`, (params) => {
    if (!one(params)) return notFound('Listing');
    db.vendorListings = db.vendorListings.filter((x) => x.id !== params.id);
    db.listings = db.listings.filter((x) => x.id !== params.id);
    return ok(null);
  });
}

registerListingRoutes('/stores/me/listings', () => MY_STORE_ID);

GET('/stores/me/reviews', (_p, q) => {
  let rows = db.reviews.filter((r) => r.storeId === MY_STORE_ID);
  if (q.unrepliedOnly === 'true') rows = rows.filter((r) => !r.vendorReply);
  const { slice, pagination } = paginate(rows, q, 10);
  return { success: true, data: slice, meta: reviewSummary(rows), pagination };
});

POST('/stores/me/subscription/charge', () => ok({ periodEnd: iso(-102), alreadyPaid: false }));
POST('/stores/me/subscription/cancel', () => ok({ cancelled: true }));

GET('/stores/me', () => {
  const s = storeById(MY_STORE_ID);
  return ok({
    id: s.id, name: s.name, slug: s.slug, status: s.status, isPubliclyVisible: true,
    description: s.description, logo: s.logo, banner: s.banner, phone: s.phone,
    whatsapp: s.whatsapp, email: s.email, website: s.website,
    country: s.country, state: s.state, city: s.city, address: s.address,
  });
});
PATCH('/stores/me', (_p, _q, body) => {
  const s = storeById(MY_STORE_ID);
  Object.assign(s, body);
  return ok({ ...s, isPubliclyVisible: true });
});
POST('/stores', (_p, _q, body) => {
  const created = {
    ...storeById(MY_STORE_ID), ...body,
    id: 'store-new', slug: slugify(body.name, 'new-store'),
    status: 'DRAFT', isPubliclyVisible: false,
  };
  return { status: 201, body: ok(created) };
});

// --- Public store pages ---

GET('/stores/:slug/listings', ({ slug }, q) => {
  const s = db.stores.find((x) => x.slug === slug);
  const rows = db.listings.filter((l) => l.storeId === s?.id && l.status === 'PUBLISHED');
  const { slice, pagination } = paginate(rows, q);
  return { success: true, data: slice, pagination };
});
GET('/stores/:slug/reviews', ({ slug }, q) => {
  const s = db.stores.find((x) => x.slug === slug);
  const rows = db.reviews.filter((r) => r.storeId === s?.id);
  const { slice, pagination } = paginate(rows, q, 10);
  return { success: true, data: slice, meta: reviewSummary(rows), pagination };
});
GET('/stores/:slug', ({ slug }) => {
  const s = db.stores.find((x) => x.slug === slug);
  if (!s) return notFound('Store');
  return ok(publicStore(s));
});
// Archived substores are DRAFT, which is the one status buyers never see.
GET('/stores', (_p, q) => {
  // As the API: a store with no live listings is left out of the directory.
  const live = (s) => db.listings.some((l) => l.storeId === s.id && l.status === 'PUBLISHED');
  const rows = byPlace(db.stores.filter((s) => s.status !== 'DRAFT' && live(s)), q);
  const { slice, pagination } = paginate(rows, q);
  return { success: true, data: slice.map(publicStore), pagination };
});

// --- Malls: owner side (before /malls/:slug) ---

const substoresOf = (mallId) => db.stores.filter((s) => s.mallId === mallId);
const mallListings = (mallId) => {
  const ids = substoresOf(mallId).map((s) => s.id);
  return db.vendorListings.filter((l) => ids.includes(l.storeId));
};
/** The featured picker and the public rail both want the store named on the row. */
const withStoreName = (l) => {
  const s = storeById(l.storeId);
  return { ...l, store: s && { id: s.id, name: s.name, slug: s.slug } };
};
const asSubstore = (s) => ({ ...s, listingCount: db.vendorListings.filter((l) => l.storeId === s.id).length });
const mySubstore = (id) => substoresOf(MY_MALL_ID).find((s) => s.id === id);

const myMall = () => {
  const m = mallById(MY_MALL_ID);
  return {
    ...m,
    isPubliclyVisible: m.status === 'ACTIVE' || m.status === 'GRACE',
    substoreCount: substoresOf(m.id).filter((s) => s.status !== 'DRAFT').length,
    subscription: {
      status: 'ACTIVE',
      autoRenew: true,
      currentPeriodStart: iso(18),
      currentPeriodEnd: iso(-12),
      graceEndsAt: null,
      plan: mallPlans[0],
    },
  };
};

GET('/malls/plans', () => ok(mallPlans));

GET('/malls/me/subscription', () => ok(myMall().subscription));
POST('/malls/me/subscription/charge', () => ok({ periodEnd: iso(-42), alreadyPaid: false }));
POST('/malls/me/subscription/cancel', () => ok({ cancelled: true }));
POST('/malls/me/upload/images', () => ok([
  { key: 'mock/mall-upload-1', url: `${ORIGIN}/img/mall-upload-1.svg?label=Uploaded`, cloudflareId: 'mock/mall-upload-1' },
]));
PUT('/malls/me/featured', (_p, _q, body) => {
  const m = mallById(MY_MALL_ID);
  m.featuredListingIds = Array.isArray(body.listingIds) ? body.listingIds.slice(0, 12) : [];
  return ok({ featuredListingIds: m.featuredListingIds });
});
GET('/malls/me/listings', (_p, q) => {
  let rows = mallListings(MY_MALL_ID);
  if (q.status) rows = rows.filter((l) => l.status === q.status);
  return ok(rows.map(withStoreName));
});

registerListingRoutes('/malls/me/substores/:substoreId/listings', ({ substoreId }) => mySubstore(substoreId)?.id);

GET('/malls/me/substores', () => ok(substoresOf(MY_MALL_ID).map(asSubstore)));
POST('/malls/me/substores', (_p, _q, body) => {
  const m = mallById(MY_MALL_ID);
  const created = {
    description: null, logo: null, banner: null, phone: null, whatsapp: null, email: null,
    website: null, address: null,
    // A substore opens where its mall is unless it says otherwise.
    country: m.country, state: m.state, city: m.city,
    ...body,
    id: `store-sub-${db.stores.length + 1}`,
    slug: slugify(body.name, 'new-store'),
    status: 'ACTIVE', verificationTier: 'BASIC', avgRating: 0, reviewCount: 0,
    responseRate: null, avgResponseMins: null,
    kind: 'MALL_SUBSTORE', mallId: m.id, createdAt: iso(0),
  };
  db.stores.push(created);
  return { status: 201, body: ok(asSubstore(created)) };
});
POST('/malls/me/substores/:id/restore', ({ id }) => {
  const s = mySubstore(id);
  if (!s) return notFound('Store');
  s.status = 'ACTIVE';
  return ok(asSubstore(s));
});
GET('/malls/me/substores/:id', ({ id }) => {
  const s = mySubstore(id);
  return s ? ok(asSubstore(s)) : notFound('Store');
});
PATCH('/malls/me/substores/:id', ({ id }, _q, body) => {
  const s = mySubstore(id);
  if (!s) return notFound('Store');
  const { regenerateSlug, ...fields } = body;
  Object.assign(s, fields);
  if (regenerateSlug) s.slug = slugify(s.name, s.slug);
  return ok(asSubstore(s));
});
// An empty substore is deleted outright. One with listings is archived, which
// the client reads as status DRAFT: hidden from buyers, slot freed.
DELETE('/malls/me/substores/:id', ({ id }) => {
  const s = mySubstore(id);
  if (!s) return notFound('Store');
  const hasHistory = db.vendorListings.some((l) => l.storeId === s.id);
  if (hasHistory) s.status = 'DRAFT';
  else db.stores = db.stores.filter((x) => x.id !== s.id);
  return ok({ deleted: !hasHistory });
});

GET('/malls/me', () => ok(myMall()));
PATCH('/malls/me', (_p, _q, body) => {
  const m = mallById(MY_MALL_ID);
  const { regenerateSlug, ...fields } = body;
  Object.assign(m, fields);
  if (regenerateSlug) m.slug = slugify(m.name, m.slug);
  return ok(myMall());
});
// The seeded user already owns a mall, so this only echoes what registration
// would create; it does not add a second one.
POST('/malls', (_p, _q, body) => ({
  status: 201,
  body: ok({
    ...body, id: 'mall-new', slug: slugify(body.name, 'new-mall'),
    status: 'DRAFT', isPubliclyVisible: false, substoreCount: 0, featuredListingIds: [], subscription: null,
  }),
}));

// --- Malls: public ---

const publicMall = ({ featuredListingIds, email, ...m }) => ({
  ...m,
  substoreCount: substoresOf(m.id).filter((s) => s.status !== 'DRAFT').length,
});

GET('/malls/:slug', ({ slug }) => {
  const m = db.malls.find((x) => x.slug === slug);
  if (!m) return notFound('Mall');
  const live = db.listings.filter((l) => l.status === 'PUBLISHED');
  return ok({
    ...publicMall(m),
    substores: substoresOf(m.id).filter((s) => s.status !== 'DRAFT').map(publicStore),
    // In the order the owner picked them; ids that were since unpublished drop out.
    featuredListings: m.featuredListingIds
      .map((id) => live.find((l) => l.id === id))
      .filter(Boolean)
      .map(withStoreName),
  });
});
GET('/malls', (_p, q) => {
  const { slice, pagination } = paginate(byPlace(db.malls, q), q);
  return { success: true, data: slice.map(publicMall), pagination };
});

// --- Chat ---

// A conversation belongs to its buyer. Everyone signed in also runs the demo
// shop (MY_STORE_ID), so its conversations show under Selling for every
// account except the buyer who started them.
const roleIn = (c, uid) => (c.buyerId === uid ? 'BUYER' : c.storeId === MY_STORE_ID ? 'VENDOR' : null);
const sideOf = (c, side, uid) => roleIn(c, uid) === (side === 'selling' ? 'VENDOR' : 'BUYER');
const unreadIn = (c, uid) => (roleIn(c, uid) === 'VENDOR' ? c.vendorUnread : c.buyerUnread);
const buyerOf = (c) => ({ id: c.buyerId, name: nameOf(c.buyerId) ?? c.buyer?.name ?? 'Buyer' });
const noConversation = { status: 404, body: { success: false, message: 'Conversation not found' } };
const mine = (id, uid) => {
  const c = db.conversations.find((x) => x.id === id);
  return c && roleIn(c, uid) ? c : null;
};

GET('/conversations/unread', (_p, _q, _b, { uid }) => {
  const total = (side) => db.conversations.filter((c) => sideOf(c, side, uid)).reduce((n, c) => n + unreadIn(c, uid), 0);
  const buying = total('buying');
  const selling = total('selling');
  return ok({ buying, selling, total: buying + selling });
});

GET('/conversations', (_p, q, _b, { uid }) => {
  const side = q.side === 'selling' ? 'selling' : 'buying';
  let rows = db.conversations.filter((c) => sideOf(c, side, uid));
  if (q.status) rows = rows.filter((c) => c.status === q.status);
  const shaped = rows.map(({ messages, ...c }) => ({
    ...c,
    unread: unreadIn(c, uid),
    buyer: side === 'selling' ? buyerOf(c) : null,
  }));
  const { slice, pagination } = paginate(shaped, q, 20);
  return {
    success: true,
    data: slice,
    meta: { unreadTotal: shaped.reduce((n, c) => n + c.unread, 0) },
    pagination,
  };
});

GET('/conversations/:id', ({ id }, _q, _b, { uid }) => {
  const c = mine(id, uid);
  if (!c) return noConversation;
  return ok({ ...c, buyer: buyerOf(c), myRole: roleIn(c, uid), unread: unreadIn(c, uid) });
});

POST('/conversations/:id/messages', ({ id }, _q, body, { uid }) => {
  const c = mine(id, uid);
  if (!c) return noConversation;
  const senderRole = roleIn(c, uid);
  const msg = {
    id: `msg-${id}-${c.messages.length + 1}`,
    conversationId: id,
    senderId: uid,
    senderRole,
    body: body.body ?? '',
    readAt: null,
    createdAt: iso(0),
  };
  c.messages.push(msg);
  c.lastMessage = msg;
  c.lastMessageAt = msg.createdAt;
  if (senderRole === 'VENDOR') {
    c.buyerUnread += 1;
    c.vendorFirstReplyAt ??= msg.createdAt;
  } else {
    c.vendorUnread += 1;
  }
  return { status: 201, body: ok(msg) };
});

POST('/conversations/:id/read', ({ id }, _q, _b, { uid }) => {
  const c = mine(id, uid);
  if (!c) return noConversation;
  const vendor = roleIn(c, uid) === 'VENDOR';
  const n = unreadIn(c, uid);
  if (vendor) c.vendorUnread = 0; else c.buyerUnread = 0;
  c.messages.forEach((m) => {
    if (m.senderRole !== (vendor ? 'VENDOR' : 'BUYER')) m.readAt ??= iso(0);
  });
  return ok({ markedRead: n });
});

POST('/conversations/:id/archive', ({ id }, _q, _b, { uid }) => {
  const c = mine(id, uid);
  if (!c) return noConversation;
  c.status = 'ARCHIVED';
  const { messages, ...rest } = c;
  return ok(rest);
});

POST('/conversations', (_p, _q, body, { uid }) => {
  const l = findListing(body.listingId);
  const s = storeById(l?.storeId);
  const id = `conv-${db.conversations.length + 1}`;
  const msg = {
    id: `msg-${id}-1`, conversationId: id, senderId: uid, senderRole: 'BUYER',
    body: body.message ?? '', readAt: null, createdAt: iso(0),
  };
  const conv = {
    id, listingId: l?.id ?? null, storeId: s?.id ?? MY_STORE_ID, buyerId: uid,
    status: 'OPEN', lastMessageAt: msg.createdAt, buyerUnread: 0, vendorUnread: 1,
    vendorFirstReplyAt: null, buyer: { id: uid, name: nameOf(uid) ?? 'Buyer' }, lastMessage: msg,
    listing: l ? { id: l.id, name: l.name, slug: l.slug, images: l.images, basePrice: l.basePrice, priceType: l.priceType } : null,
    store: s ? { id: s.id, name: s.name, slug: s.slug, logo: s.logo, verificationTier: s.verificationTier } : null,
    messages: [msg],
  };
  db.conversations.unshift(conv);
  return { status: 201, body: ok({ ...conv, myRole: 'BUYER', unread: 0 }) };
});

// --- Reviews (vendor replies) ---

POST('/reviews/:id/reply', ({ id }, _q, body) => {
  const r = db.reviews.find((x) => x.id === id);
  if (!r) return { status: 404, body: { success: false, message: 'Review not found' } };
  r.vendorReply = body.reply ?? '';
  r.vendorRepliedAt = iso(0);
  return ok(r);
});
DELETE('/reviews/:id/reply', ({ id }) => {
  const r = db.reviews.find((x) => x.id === id);
  if (!r) return { status: 404, body: { success: false, message: 'Review not found' } };
  r.vendorReply = null;
  r.vendorRepliedAt = null;
  return ok(r);
});
PATCH('/reviews/:id', ({ id }, _q, body) => {
  const r = db.reviews.find((x) => x.id === id);
  if (!r) return { status: 404, body: { success: false, message: 'Review not found' } };
  Object.assign(r, body, { updatedAt: iso(0) });
  return ok(r);
});
DELETE('/reviews/:id', ({ id }) => {
  db.reviews = db.reviews.filter((x) => x.id !== id);
  return ok(null);
});

// --- Reports ---

POST('/reports', (_p, _q, body) => ({ status: 201, body: ok({ id: `rep-${Date.now()}`, ...body, status: 'PENDING', createdAt: iso(0) }) }));
GET('/reports/mine', (_p, q) => {
  const { slice, pagination } = paginate([], q);
  return { success: true, data: slice, pagination };
});

// --- Profile / auth ---

GET('/profile', (_p, _q, _b, { uid }) => ok(profileOf(uid)));
PATCH('/profile', (_p, _q, body, { uid }) => {
  Object.assign(profileOf(uid), body, { id: `profile-${uid}`, userId: uid, updatedAt: iso(0) });
  return ok(profileOf(uid));
});
const currentUser = () => ({
  id: db.profile.userId, email: db.profile.email || 'owen@worldstreet.test',
  firstName: db.profile.firstName || 'Owen', lastName: db.profile.lastName || 'Tester',
  phone: db.profile.phone, avatar: db.profile.avatar, role: 'ADMIN',
  isVerified: true, isVendor: true, vendorStatus: 'ACTIVE',
  storeName: db.profile.storeName, storeSlug: db.profile.storeSlug,
  storeDescription: db.profile.storeDescription, vendorSince: iso(300),
  createdAt: db.profile.createdAt, updatedAt: db.profile.updatedAt,
});

GET('/auth/me', () => ok(currentUser()));
PATCH('/auth/me', (_p, _q, body) => {
  Object.assign(db.profile, body, { updatedAt: iso(0) });
  return ok(currentUser());
});

// The three password-link endpoints only acknowledge. No mail is sent and no
// token is checked, so any link-shaped URL completes the flow.
POST('/auth/forgot-password', () => ok({ message: 'If that address has an account, a link is on its way.' }));
POST('/auth/reset-password', () => ok({ message: 'Password updated. You can sign in now.' }));
POST('/auth/setup-password', () => ok({ message: 'Password set. You can sign in now.' }));

// The admin console. Starts signed out so the login page is reachable, and
// takes any non-empty email and password.
POST('/auth/admin/login', (_p, _q, body) => {
  if (!body.email || !body.password) {
    return { status: 400, body: { success: false, message: 'Email and password are required' } };
  }
  db.adminSignedIn = true;
  return ok({ user: currentUser() });
});
GET('/auth/admin/me', () => (db.adminSignedIn
  ? ok({ user: currentUser() })
  : { status: 401, body: { success: false, message: 'Not signed in to the admin console' } }));
POST('/auth/admin/logout', () => {
  db.adminSignedIn = false;
  return ok(null);
});

// --- Admin ---

// --- Admin billing (plans + revenue) ---
// Mirrors worldshop-server's /admin/billing/*. Plans are the same records the
// public /stores/plans and /malls/plans serve, so an edit here shows up on the
// vendor side straight away, as it does against the real API. Revenue figures
// are invented for the mock only.

const adminPlans = () => [
  ...plans.map((p) => ({ kind: 'STORE', substoreLimit: null, ...p })),
  ...mallPlans.map((p) => ({ kind: 'MALL', ...p })),
].map((p, i) => ({
  graceDays: 7,
  isActive: true,
  sortOrder: i,
  updatedAt: new Date().toISOString(),
  ...p,
  isDefault: p.code === 'BASIC' || p.code === 'MALL_STARTER',
  subscribers: p.code === 'BASIC'
    ? { active: 1, grace: 0, pending: 0, other: 0 }
    : p.code === 'MALL_STARTER'
      ? { active: 1, grace: 0, pending: 0, other: 0 }
      : { active: 0, grace: 0, pending: 0, other: 0 },
}));

const planList = (kind) => (kind === 'MALL' ? mallPlans : plans);

GET('/admin/billing/plans', () => ok(adminPlans()));
POST('/admin/billing/plans', (_p, _q, body) => {
  if (adminPlans().some((p) => p.code === body.code)) {
    return { status: 409, body: { success: false, message: `A plan with the code "${body.code}" already exists` } };
  }
  const plan = { id: `plan-${Date.now()}`, currency: 'USD', ...body };
  planList(body.kind).push(plan);
  return ok(adminPlans().find((p) => p.id === plan.id));
});
PATCH('/admin/billing/plans/:id', ({ id }, _q, body) => {
  for (const list of [plans, mallPlans]) {
    const plan = list.find((p) => p.id === id);
    if (!plan) continue;
    if (body.isActive === false && adminPlans().find((p) => p.id === id)?.isDefault) {
      return { status: 409, body: { success: false, message: 'This is the default plan new vendors are put on. Deactivating it would block every new signup.' } };
    }
    Object.assign(plan, body);
    return ok(adminPlans().find((p) => p.id === id));
  }
  return { status: 404, body: { success: false, message: 'Plan not found' } };
});

GET('/admin/billing/revenue', (_p, q) => {
  const months = Math.min(Math.max(Number(q.months) || 12, 1), 24);
  const now = new Date();
  const series = [];
  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1));
    // A slow ramp from launch three months ago; nothing before it.
    const age = 3 - i;
    const stores = age < 0 ? 0 : 2 + age * 2;
    const malls = age < 1 ? 0 : 1;
    series.push({
      month: d.toISOString().slice(0, 7),
      storeMinor: stores * 500,
      mallMinor: malls * 2500,
      walletMinor: stores * 500 + malls * 2500 - (age === 0 ? 500 : 0),
      creditMinor: age === 0 ? 500 : 0,
      payments: stores + malls,
    });
  }
  const sum = (k) => series.reduce((n, r) => n + r[k], 0);
  const last = series[series.length - 1];
  const prev = series[series.length - 2];
  const at = (daysAgo) => new Date(Date.now() - daysAgo * 86_400_000).toISOString();
  return ok({
    currency: 'USD',
    totals: {
      allTimeMinor: sum('storeMinor') + sum('mallMinor'),
      allTimeWalletMinor: sum('walletMinor'),
      allTimeCreditMinor: sum('creditMinor'),
      allTimePayments: sum('payments'),
      thisMonthMinor: last.storeMinor + last.mallMinor,
      lastMonthMinor: prev ? prev.storeMinor + prev.mallMinor : 0,
      monthlyRecurringMinor: 8 * 500 + 2500,
      failedLast30Days: 2,
    },
    subscriptions: {
      stores: { ACTIVE: 8, GRACE: 1, PENDING_PAYMENT: 3, CANCELLED: 1, LAPSED: 2 },
      malls: { ACTIVE: 1, PENDING_PAYMENT: 1 },
    },
    series,
    recent: [
      { id: 'c1', kind: 'STORE', name: 'Lagos Tech Hub', slug: 'lagos-tech-hub', plan: 'Basic', amountMinor: 500, walletMinor: 500, creditMinor: 0, status: 'PAID', failureCode: null, attempts: 0, periodStart: at(2), periodEnd: at(-28), at: at(2) },
      { id: 'c2', kind: 'MALL', name: 'Computer Village Arcade', slug: 'computer-village-arcade', plan: 'Starter', amountMinor: 2500, walletMinor: 2500, creditMinor: 0, status: 'PAID', failureCode: null, attempts: 0, periodStart: at(5), periodEnd: at(-25), at: at(5) },
      { id: 'c3', kind: 'STORE', name: 'Abuja Home Goods', slug: null, plan: 'Basic', amountMinor: 500, walletMinor: 0, creditMinor: 0, status: 'FAILED', failureCode: 'INSUFFICIENT_BALANCE', attempts: 3, periodStart: at(4), periodEnd: at(-26), at: at(1) },
      { id: 'c4', kind: 'STORE', name: 'Ikeja Phones', slug: null, plan: 'Basic', amountMinor: 500, walletMinor: 300, creditMinor: 200, status: 'PAID', failureCode: null, attempts: 1, periodStart: at(9), periodEnd: at(-21), at: at(8) },
    ],
  });
});

GET('/admin/dashboard/stats', () => ok(adminStats));
GET('/admin/categories', () => ok(db.categories.map((c) => ({
  ...c,
  parent: c.parentId ? (() => { const p = db.categories.find((x) => x.id === c.parentId); return p ? { id: p.id, name: p.name, slug: p.slug } : null; })() : null,
  children: db.categories.filter((x) => x.parentId === c.id).map((x) => ({ id: x.id, name: x.name, slug: x.slug, isActive: x.isActive })),
}))));
POST('/admin/categories', (_p, _q, body) => {
  const created = {
    id: `cat-new-${db.categories.length + 1}`,
    name: body.name ?? 'New category',
    slug: body.slug ?? String(body.name ?? 'new').toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    description: body.description ?? null, parentId: body.parentId ?? undefined,
    productCount: 0, isActive: body.isActive ?? true, sortOrder: body.sortOrder ?? 99,
    createdAt: iso(0), updatedAt: iso(0),
  };
  db.categories.push(created);
  return { status: 201, body: ok(created) };
});
GET('/admin/categories/:id', ({ id }) => ok(db.categories.find((c) => c.id === id) ?? null));
PUT('/admin/categories/:id', ({ id }, _q, body) => {
  const c = db.categories.find((x) => x.id === id);
  if (!c) return { status: 404, body: { success: false, message: 'Category not found' } };
  Object.assign(c, body, { updatedAt: iso(0) });
  return ok(c);
});
DELETE('/admin/categories/:id', ({ id }) => {
  db.categories = db.categories.filter((c) => c.id !== id);
  return ok(null);
});

// An admin who has never followed their setup link cannot sign in yet, and the
// users page tells the two apart.
const asAdminUser = (u) => ({
  ...u,
  adminStatus: u.role === 'ADMIN' ? (u.adminStatus ?? 'ACTIVE') : null,
  inviteExpiresAt: u.role === 'ADMIN' ? (u.inviteExpiresAt ?? null) : null,
});

GET('/admin/users', (_p, q) => {
  let rows = db.users.map(asAdminUser);
  if (q.role) rows = rows.filter((u) => u.role === q.role);
  if (q.vendor === 'true' || q.vendor === 'false') rows = rows.filter((u) => u.isVendor === (q.vendor === 'true'));
  if (q.search) {
    const needle = String(q.search).toLowerCase();
    rows = rows.filter((u) => `${u.firstName} ${u.lastName} ${u.email}`.toLowerCase().includes(needle));
  }
  const { slice, pagination } = paginate(rows, q, 20);
  return { success: true, data: slice, pagination };
});
PATCH('/admin/users/:id/role', ({ id }, _q, body) => {
  const u = db.users.find((x) => x.id === id || x.userId === id);
  if (!u) return notFound('User');
  const promoted = body.role === 'ADMIN' && u.role !== 'ADMIN';
  u.role = body.role;
  if (promoted) {
    u.adminStatus = 'AWAITING_SETUP';
    u.inviteExpiresAt = iso(-2);
  }
  return ok({ ...asAdminUser(u), ...(promoted ? { setupEmailSent: true } : {}) });
});
POST('/admin/users/:id/resend-setup', ({ id }) => {
  const u = db.users.find((x) => x.id === id || x.userId === id);
  if (!u) return notFound('User');
  u.adminStatus = 'AWAITING_SETUP';
  u.inviteExpiresAt = iso(-2);
  return ok({ sent: true, expiresAt: u.inviteExpiresAt });
});

POST('/admin/upload/images', () => ok([
  {
    signedUrl: `${ORIGIN}/img/admin-upload-1.svg?label=Uploaded`, key: 'mock/admin-upload-1',
    originalName: 'upload.jpg', size: 184_320, mimeType: 'image/jpeg',
  },
]));
DELETE('/admin/upload/images', () => ok(null));

// --- Admin: home hero slider ---
// Starts empty, as a new database does, so the home page shows only its
// built-in slides. A slide an admin adds plays ahead of them. Kept in memory
// until restart.

const HERO_MAX = 10;
const heroSlides = [];
const heroInOrder = () => [...heroSlides].sort((a, b) => a.sortOrder - b.sortOrder);
const heroHrefOk = (v) => /^\/(?!\/)/.test(v) || /^https:\/\/[^\s/]+/i.test(v);
const heroInvalid = (errors) => ({ status: 400, body: { success: false, message: 'Validation failed', errors } });

GET('/hero-slides', () => ok(
  heroInOrder()
    .filter((s) => s.isActive)
    .map(({ sortOrder: _o, isActive: _a, createdAt: _c, updatedAt: _u, ...slide }) => slide),
));
GET('/admin/hero-slides', () => ok(heroInOrder(), { meta: { max: HERO_MAX } }));
POST('/admin/hero-slides', (_p, _q, body) => {
  if (heroSlides.length >= HERO_MAX) {
    return { status: 400, body: { success: false, message: `You can add up to ${HERO_MAX} slides. Remove one before adding another.` } };
  }
  const errors = {};
  if (!body.title?.trim()) errors.title = 'Add a title';
  if (!body.actionLabel?.trim()) errors.actionLabel = 'Add the button text';
  if (!heroHrefOk(body.actionHref ?? '')) errors.actionHref = 'Use a page on this site, like /search, or a full https:// address';
  if (!body.image) errors.image = 'Upload a picture';
  if (Object.keys(errors).length) return heroInvalid(errors);
  const now = new Date().toISOString();
  const slide = {
    id: `hero-${Date.now().toString(36)}`,
    title: body.title.trim(),
    eyebrow: body.eyebrow?.trim() || null,
    body: body.body?.trim() || null,
    actionLabel: body.actionLabel.trim(),
    actionHref: body.actionHref.trim(),
    image: body.image,
    imageAlt: body.imageAlt?.trim() ?? '',
    imageFocus: body.imageFocus ?? 'center',
    sortOrder: heroSlides.length ? Math.max(...heroSlides.map((s) => s.sortOrder)) + 10 : 0,
    isActive: body.isActive ?? true,
    createdAt: now,
    updatedAt: now,
  };
  heroSlides.push(slide);
  return { status: 201, body: ok(slide) };
});
PUT('/admin/hero-slides/order', (_p, _q, body) => {
  const ids = body.orderedIds ?? [];
  const complete = ids.length === heroSlides.length && heroSlides.every((s) => ids.includes(s.id));
  if (!complete) {
    return { status: 400, body: { success: false, message: 'The order must list every slide exactly once. Reload and try again.' } };
  }
  heroSlides.forEach((s) => { s.sortOrder = ids.indexOf(s.id) * 10; });
  return ok(heroInOrder());
});
PATCH('/admin/hero-slides/:id', ({ id }, _q, body) => {
  const slide = heroSlides.find((s) => s.id === id);
  if (!slide) return notFound('Slide');
  if (body.actionHref !== undefined && !heroHrefOk(body.actionHref)) {
    return heroInvalid({ actionHref: 'Use a page on this site, like /search, or a full https:// address' });
  }
  const fields = ['title', 'eyebrow', 'body', 'actionLabel', 'actionHref', 'image', 'imageAlt', 'imageFocus', 'isActive'];
  for (const field of fields) if (body[field] !== undefined) slide[field] = body[field];
  slide.updatedAt = new Date().toISOString();
  return ok(slide);
});
DELETE('/admin/hero-slides/:id', ({ id }) => {
  const index = heroSlides.findIndex((s) => s.id === id);
  if (index < 0) return notFound('Slide');
  heroSlides.splice(index, 1);
  return ok(null);
});

// --- Admin: reports ---
// Closed entries leave the queue but stay in the tallies, as on the server.

const closedReports = { ACTIONED: 0, DISMISSED: 0 };
const tally = (rows, keyOf) => rows.reduce((acc, r) => {
  for (const k of [].concat(keyOf(r))) acc[k] = (acc[k] ?? 0) + r.reportCount;
  return acc;
}, {});
const closeReport = (reportId, outcome) => {
  const entry = db.reports.find((r) => r.reportIds.includes(reportId));
  if (!entry) return null;
  db.reports = db.reports.filter((r) => r !== entry);
  closedReports[outcome] += entry.reportCount;
  return entry;
};

GET('/admin/reports/stats', () => ok({
  byStatus: { OPEN: db.reports.reduce((n, r) => n + r.reportCount, 0), ...closedReports },
  byTargetType: tally(db.reports, (r) => r.targetType),
  openByReason: tally(db.reports, (r) => r.reasons),
  openTargets: db.reports.length,
  mostReported: [...db.reports]
    .sort((a, b) => b.reportCount - a.reportCount)
    .slice(0, 5)
    .map(({ targetType, targetId, label, reportCount }) => ({ targetType, targetId, label, reportCount })),
}));
GET('/admin/reports/queue', (_p, q) => {
  const rows = q.targetType ? db.reports.filter((r) => r.targetType === q.targetType) : db.reports;
  return { success: true, data: rows, meta: { openTargets: db.reports.length } };
});
POST('/admin/reports/:id/action', ({ id }) => {
  const entry = closeReport(id, 'ACTIONED');
  return entry ? ok({ reportsClosed: entry.reportCount }) : notFound('Report');
});
POST('/admin/reports/:id/dismiss', ({ id }) => {
  const entry = closeReport(id, 'DISMISSED');
  return entry ? ok({ dismissed: entry.reportCount }) : notFound('Report');
});

// ─── Dispatch ───────────────────────────────────────────────────

const matchRoute = (method, pathname) => {
  const parts = pathname.split('/').filter(Boolean);
  for (const r of routes) {
    if (r.method !== method) continue;
    const pat = r.pattern.split('/').filter(Boolean);
    if (pat.length !== parts.length) continue;
    const params = {};
    let hit = true;
    for (let i = 0; i < pat.length; i += 1) {
      if (pat[i].startsWith(':')) params[pat[i].slice(1)] = decodeURIComponent(parts[i]);
      else if (pat[i] !== parts[i]) { hit = false; break; }
    }
    if (hit) return { handler: r.handler, params, pattern: r.pattern };
  }
  return null;
};

const readBody = (req) => new Promise((resolve) => {
  const chunks = [];
  req.on('data', (c) => chunks.push(c));
  req.on('end', () => {
    const raw = Buffer.concat(chunks).toString('utf8');
    if (!raw) return resolve({});
    try { resolve(JSON.parse(raw)); } catch { resolve({ _raw: raw }); }
  });
});

const server = createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);
  const query = Object.fromEntries(url.searchParams.entries());

  // Permissive CORS — this is a local dev stand-in, never a deployed service.
  res.setHeader('Access-Control-Allow-Origin', req.headers.origin ?? '*');
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization,X-Session-ID');

  if (req.method === 'OPTIONS') { res.writeHead(204).end(); return; }

  // Real product photos from mock-api/images/. Served here rather than from
  // Vite's public/ so the whole fixture — data and media — stays in one place.
  if (url.pathname.startsWith('/images/')) {
    const name = path.basename(decodeURIComponent(url.pathname.slice('/images/'.length)));
    const file = path.join(IMAGE_DIR, name);
    // basename() already strips any traversal; this is the belt-and-braces check.
    if (!file.startsWith(IMAGE_DIR) || !/\.(jpe?g|png|webp|svg)$/i.test(name)) {
      res.writeHead(400).end('bad image path');
      return;
    }
    try {
      const buf = await readFile(file);
      const ext = path.extname(name).toLowerCase();
      const type = ext === '.png' ? 'image/png'
        : ext === '.webp' ? 'image/webp'
        : ext === '.svg' ? 'image/svg+xml'
        : 'image/jpeg';
      res.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'public, max-age=86400' });
      res.end(buf);
    } catch {
      console.warn(`  404  GET ${url.pathname}  (no such image)`);
      res.writeHead(404, { 'Content-Type': 'image/svg+xml' });
      res.end(placeholderSvg(name, 'missing image'));
    }
    return;
  }

  // Generated placeholders, for records with no photo of their own.
  if (url.pathname.startsWith('/img/')) {
    const seed = url.pathname.slice(5).replace(/\.svg$/, '');
    res.writeHead(200, { 'Content-Type': 'image/svg+xml', 'Cache-Control': 'public, max-age=3600' });
    res.end(placeholderSvg(seed, query.label));
    return;
  }

  if (url.pathname === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ ok: true, mock: true, routes: routes.length }));
    return;
  }

  const pathname = url.pathname.startsWith(PREFIX) ? url.pathname.slice(PREFIX.length) || '/' : url.pathname;
  const match = matchRoute(req.method, pathname);

  if (LATENCY_MS) await new Promise((r) => setTimeout(r, LATENCY_MS));

  if (!match) {
    console.warn(`  ⚠ unhandled  ${req.method} ${url.pathname}`);
    res.writeHead(200, { 'Content-Type': 'application/json' });
    // An empty, well-formed envelope keeps unknown routes from crashing a page.
    res.end(JSON.stringify({
      success: true, data: [], meta: {},
      pagination: { page: 1, limit: 24, total: 0, totalPages: 1, hasNextPage: false, hasPrevPage: false },
      message: `Mock API has no handler for ${req.method} ${pathname}`,
    }));
    return;
  }

  const body = ['POST', 'PUT', 'PATCH'].includes(req.method) ? await readBody(req) : {};

  try {
    const result = await match.handler(match.params, query, body, { uid: uidOf(req) });
    const status = result && typeof result === 'object' && 'status' in result && 'body' in result ? result.status : 200;
    const payload = status === 200 ? result : result.body;
    console.log(`  ${status}  ${req.method} ${url.pathname}`);
    res.writeHead(status, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(payload));
  } catch (err) {
    console.error(`  500  ${req.method} ${url.pathname}`, err);
    res.writeHead(500, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ success: false, message: err.message }));
  }
});

server.listen(PORT, () => {
  console.log(`\n  WorldShop mock API`);
  console.log(`  ➜  http://localhost:${PORT}${PREFIX}`);
  console.log(`  ➜  health: http://localhost:${PORT}/health`);
  console.log(`  ${routes.length} routes · ${db.listings.length} listings · ${db.stores.length} stores · ${db.malls.length} malls · ${db.conversations.length} conversations\n`);
});
