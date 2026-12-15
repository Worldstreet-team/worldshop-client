# worldshop-client

React + TypeScript + Vite SPA. The **Shop** platform of the WorldStreet ecosystem — a
classifieds-style **marketplace**, not a webshop.

Workspace-level notes (ecosystem map) live in `../CLAUDE.md`. This file covers only what
is specific to this repo. For design, this repo follows WorldStreet (see Styling), not
the workspace token files.

## Commands

```bash
npm run dev       # Vite dev server → http://localhost:5173
npm run mock      # Local mock API  → http://localhost:8787/api/v1  (see "Backend" below)
npm run build     # tsc -b && vite build
npm run lint      # eslint .
npm run preview   # serve the production build
```

There is no test runner and no test files in the repo. `npm run build` (which typechecks
via `tsc -b`) is the only automated gate.

## Running it locally

Two processes. Start the mock first, then Vite:

```bash
npm run mock      # terminal 1
npm run dev       # terminal 2
```

`.env.local` already points `VITE_API_BASE_URL` at the mock. It is gitignored (`*.local`),
so local config never lands in a commit.

## Backend

**The real API is offline.** `shop-api.worldstreetgold.com`, `api.worldstreetgold.com` and
`worldshop-server-3vul.onrender.com` (the URL in `.env`) all return
`503 "This service has been suspended"` (header `x-render-routing: suspend` — the Render
services are suspended, not sleeping). The browser reports that as a CORS error. Nothing in
the client is wrong when every page shows empty state; check the API before debugging.

`mock-api/` stands in for it — zero dependencies, node builtins only. It was retired in
`827c066` and restored on 2026-09-30, extended for what the client gained in between
(countries, malls, the admin console):

- `mock-api/server.mjs` — ~98 routes, matched top-to-bottom so literal segments must be
  registered before `:param` ones (`/stores/plans` and `/stores/me/*` before `/stores/:slug`,
  and the same for `/malls`).
- `mock-api/data.mjs` — seed data. Shapes are copied from the client's own types, so
  anything a page destructures exists.
- There is no real auth, but the mock knows who is asking: it reads the account id from the
  Clerk token the client sends (unverified; `uidOf` in `server.mjs`). Profile, chats and
  unread counts are kept per account, and nothing is seeded, so a new account starts with an
  empty inbox and no notifications. Every account still owns the same store
  (`lagos-tech-hub`) and mall (`computer-village-arcade`): a chat about a Lagos Tech Hub
  listing shows under Buying for the account that started it and under Selling for every
  other account. Clerk still gates `/account`, `/vendor` and `/mall` in the client, so those
  need a real Clerk sign-in. The profile has no name, email or phone: the client fills name,
  email and photo from the Clerk sign-in when the API profile leaves them empty
  (`syncClerkUser`), so you see your own. A request with no token (curl) is the `guest`
  account.
- In the browser, saved listings, saved searches, notifications, price and search alerts and
  unsent message drafts are kept per account (`ws/lib/account-store.ts`:
  `ws:saved:<clerk user id>` and so on). Recent, hidden and compare lists stay per device. The
  first account to sign in on a device takes over what was stored there signed out.
- The admin console is the exception: it starts signed out and `/admin/login` accepts any
  email and password. The session is one in-memory flag, not a cookie.
- Listing management is registered once per base path (`registerListingRoutes`), for
  `/stores/me/listings` and `/malls/me/substores/:id/listings`, mirroring `createListingApi`.
- Unhandled routes log `⚠ unhandled` and return an empty-but-well-formed envelope rather
  than erroring, so a missing handler degrades one section instead of crashing a page.
- Writes (send a message, publish a listing, edit profile) persist in memory until restart.
- `mock-api/images/` holds 26 real CC-licensed product photos (~2.4 MB), served at
  `/images/<file>.jpg`. They came from Wikimedia Commons (branded goods — phones, laptops,
  cars) and Openverse (generic goods — furniture, clothing), and **each one was checked by
  eye against the product it is attached to**. That check matters: a keyword photo service
  returned a shopfront for "iPhone" and a shoe for "JBL speaker".
- Each listing carries exactly one photo. Padding the gallery would mean showing a
  different product under the same title.
- Records with no photo fall back to a generated SVG at `/img/*.svg`, so nothing 404s.
- Categories are the sandbox's taxonomy: 12 departments, 4 to 7 sections each. Only five
  departments hold listings; the rest exist to show structure. Sections that had listings
  kept their old ids. `productCount` is **own listings only**, as the real API reports it:
  the client sums the subtree, so rolling children up in the mock double-counted.
- No category carries an `image`, so the client shows its own pictures
  (`features/shell/sectionArt.ts`, files in `public/categories/`). An admin upload wins.
- To re-point a listing at a different photo, change its `photoFile` in `data.mjs`.
- `MOCK_LATENCY=0 npm run mock` removes the artificial 120ms delay; `PORT=9000` moves it.

When the real backend returns, delete `VITE_API_BASE_URL` from `.env.local`.

## Environment

Vite only exposes `VITE_`-prefixed vars, **and every one is bundled into client JS** — never
put a secret in any of them. `.env.example` documents all of them.

| Var | Notes |
|---|---|
| `VITE_CLERK_PUBLISHABLE_KEY` | **Required** — `src/main.tsx` throws at boot without it |
| `VITE_API_BASE_URL` | Falls back to `http://localhost:3000/api` |
| `VITE_AUTH_SERVICE_URL` / `VITE_LOGIN_URL` / `VITE_REGISTER_URL` | Legacy external-auth redirects |
| `VITE_OPENAI_API_KEY` | Voice agent. `VoiceButton` shows only in `npm run dev` with this set: the browser sends the key to OpenAI, so a build must not carry it |

Note: `.env` is **tracked by git**. Put local values in `.env.local` (gitignored, and Vite
loads it after `.env` so it wins).

## Architecture

```
src/
  router/index.tsx     all routes, lazy-loaded, wrapped in <SuspenseWrapper>
  layouts/             MainLayout · AuthLayout · VendorLayout · AdminLayout
  pages/               marketplace/ account/ vendor/ admin/ auth/
  components/          auth/ chat/ common/ layout/ marketplace/ ui/
  services/            one module per API domain; all go through services/api.ts
  store/               zustand: authStore (persisted) · categoryStore · uiStore
  types/               shared interfaces; mirror the backend Prisma fields directly
  components/ui/       @worldstreet components · components/app/ local ones
  ws/                  marketplace pages written for Next.js, with their data and rules
```

`@/` is aliased to `src/` (`vite.config.ts` + `tsconfig.app.json`).

### It is a marketplace, not a shop

The product pivoted. Buying flows are **gone** — there is no cart, checkout, order, or
payment. The root route `/` renders `Browse`. Sales move off-platform; what the product
provides is discovery plus buyer↔vendor chat.

Legacy ecommerce URLs (`/cart`, `/checkout/*`, `/products/:slug`, `/category/:slug`,
`/search`) redirect to `/listings`; `/store/:slug` → `/stores/:slug`. Removed vendor/admin
pages fall through a `*` route to their dashboard rather than a route error. `/categories`
(plural) is a real page now, not a redirect.

Dead weight still in the tree: cart/order/download types, `userService` wishlist calls, and
the order/inventory/withdrawal half of `adminService`. They are unreferenced by the router.
Do not build on them without checking they are still wanted.

### Auth

Clerk (`@clerk/clerk-react`) is the live path — `ClerkProvider` in `main.tsx`, and
`ClerkTokenProvider` hands Clerk's `getToken` to the axios layer via `setClerkTokenGetter`.
This app is a Clerk **satellite** of `worldstreetgold.com`.

Sign-in and sign-up start at `/auth/login` and `/auth/register`, which only redirect
(`features/auth/hooks/useAuthRedirect.ts`). With a production key (`pk_live`) they go to
`VITE_LOGIN_URL` / `VITE_REGISTER_URL` on worldstreetgold.com. With a development key
(`pk_test`, as in `.env.local`) they go to that Clerk instance's own account portal instead:
a session made on the production hub does not exist on a development instance, so the hub
would send you back signed out. Both pass the page to return to.

`features/auth/legacy/externalAuthService.ts` is the older identity-hub client, still in the
tree but pointing at a suspended service.

Route gates:
- `ProtectedRoute` — signed in.
- `AdminRoute` — **not Clerk**. See "Admin console auth" below.
- `VendorRoute` — **fetches `GET /stores/me`**. Owning a store is what makes someone a
  seller; the legacy `isVendor` profile flag is no longer set for anyone. 404 → redirect to
  `/vendor/register`. `BANNED`/`SUSPENDED` render their own states.

So `/vendor/*` needs a signed-in Clerk user — it is not reachable anonymously.

### Admin console auth

`/admin/*` does **not** use Clerk. Admins hold a second, separate credential: an admin
password, and an httpOnly session cookie issued by the API. Being signed in to Clerk as a
shopper grants no admin access at all, and signing out of the console leaves the Clerk
session alone.

- No admin ever starts with a known password. `UserProfile.passwordHash` is null until the
  person follows a **single-use, expiring link** emailed to them — so there is no shared
  default to try against a list of admin emails. A promotion (`PATCH /admin/users/:id/role`)
  mails that link; so does the first sign-in attempt on a passwordless account, and
  `/auth/forgot-password`, which sends a *setup* link if there is no password and a *reset*
  link if there is.
- `AdminRoute` asks the server (`GET /auth/admin/me`) rather than reading a role. The old
  gate read `user.role` out of `authStore`, which persists to `localStorage` and can be
  edited; `adminAuthStore` is deliberately **not** persisted.
- `apiClient` sets `withCredentials: true` so the cookie travels, and skips its Clerk-token
  401 retry for `/auth/*` — a 401 there is a real answer, not a stale token.
- Pages: `/admin/login` (declared outside the gated `/admin` branch, or the gate would
  bounce admins away from it), `/auth/setup-password`, `/auth/reset-password`,
  `/auth/forgot-password`.
- **The cookie is `SameSite=Lax`, so client and API must share a registrable domain.**
  `shop.worldstreetgold.com` → `shop-api.worldstreetgold.com` is fine, and so is
  `localhost:5173` → `localhost:3000`. Pointing `VITE_API_BASE_URL` at a raw
  `*.onrender.com` host makes the cookie cross-site and admin login silently fails — so
  testing admin login locally means running worldshop-server locally, not against the
  deployed API.

### API layer

Every service calls the shared `api` helper in `services/api.ts`. Two things it does that
callers depend on:

1. **The response interceptor rejects with a flat object, not an axios error.** `err.response`
   never exists on what a `catch` block receives. Always normalize with `toApiError(err, fallback)`
   and read `{ message, statusCode, errors }`. This is the established convention across the
   marketplace, vendor, and admin components — match it.
2. **`FormData` requests get their `Content-Type` deleted.** Axios v1 would otherwise
   serialize the FormData to JSON via `formDataToJSON()` and silently drop the files.

Response envelopes are not uniform — check the service's declared type:
- `ApiResponse<T>` → `{ success, data }`
- lists → `{ success, data: T[], pagination }`
- review/conversation lists add `meta` (`ReviewSummary` / `{ unreadTotal }`)

On a 401 the interceptor retries **once** with a fresh Clerk token before rejecting with
"Session expired."

### Listings

- Price is three-state: `FIXED`, `RANGE`, or `ON_REQUEST`. "Contact for price" is a
  legitimate value, not missing data. Use `priceLabel()` / `firstImage()` from
  `utils/listingFormat.ts` rather than formatting inline.
- `attributes` (admin-defined, controlled vocabulary) drive browse facets.
  `customFields` (vendor-invented free text) are display-only and never filterable.
- WorldStore holds no payment for anyone: buyers pay sellers directly. Escrow, held-payment
  and buyer-protection wording was removed on 15 Dec 2026 (owner's direction), along with the
  unused ledger, the escrow state machine and the `escrow`/`protection` rules; don't bring
  them back. The order and dispute state machines in `ws/lib/machines` are unused too.
- Browse keeps **all filter state in the URL** so a filtered result set survives sharing,
  bookmarking, and the back button. Attribute facets only appear once a *subcategory* is
  selected, since attributes are defined per category.

## Language and currency

`src/shared/i18n/` holds both. English text is the key: `t('Save {title}', { title })`,
`tn(n, '{n} result', '{n} results')`, with `fr` `es` `pt` `ar` in `locales/`. Anything
missing shows in English. Changing either preference reloads the page.

- Translated so far: header, footer, home, search, listing page. Account, inbox, saved,
  compare, directory, seller, mall and admin screens are still English.
- Listing prices are naira. Browsing screens use `formatPrice()` (converted, marked "≈");
  offers, chats and anything typed stay on `formatCurrency()`.
- Arabic is right-to-left: use `ms-`/`pe-`/`start-` classes, and `rtl:-scale-x-100` on arrows.
- The app does not draw until `loadPreferences()` returns. The exchange rates are kept in
  `localStorage` (`ws-rates`, used for up to 7 days and refreshed on every load), so a returning
  visitor starts without waiting. A first visit waits at most 1.5 s, then shows naira for that
  visit. `index.html` carries a static skeleton inside `#root` for the time before React draws.

## Behaviour standard

The shop follows the behaviour of worldstreetgold.com (checked 15 Dec 2026), on WorldStreet's
own motion tokens (the main site's curve and the `ease-standard` token are the same curve).
Design and layout are not part of this.

- **Links never reload the app.** `app/inAppLinks.ts` sends every plain same-origin
  `<a href>` through the router (the patterns in `components/patterns` use plain anchors).
  It skips new-tab, download, file and same-page hash links. Before this, a listing card
  click reloaded the whole SPA.
- **Pages are warm.** `warmShopPages()` (`ws/app/routes.tsx`) loads the buyer page chunks
  when the browser is idle, so a first visit to a page does not flash a skeleton for code.
  It is skipped under Save-Data. Seller pages are not warmed.
- **Back returns you to your place.** `ws/app/ScrollMemory.tsx` retries the scroll position
  on back/forward until the page is tall enough (React Router's own restore runs once,
  before lazy content has its height). It gives up after 3 s or on any input.
- **Every control eases.** `theme/worldstore-motion.css` gives links, buttons and roles a
  `duration-fast` / `ease-standard` transition by default, with no tap flash or tap delay.
  A component's own `transition-*` classes still win.
- **Sheets, dialogs and accordions** use the token timings (`index.css` used to override
  them with stock shadcn curves): in on `ease-standard`, out faster on `ease-exit`.
- **Scroll panels contain their scroll** (`overscroll-contain`): inbox, filters, popovers,
  dialogs. Add it to any new `overflow-y-auto` panel.
- **Inertia scrolling.** `ws/app/SmoothScroll.tsx` runs Lenis 1.3.18 (the main site's
  version, on its defaults) for the mouse wheel on every page under the shop layout; touch
  scrolling stays native. It is off under reduced motion, stops while a modal locks the
  page (`data-scroll-locked`), and drops its inertia on every route change so it cannot
  fight scroll restoration. `allowNestedScroll` leaves panels to scroll natively, and it
  honours `overscroll-contain`, so keep that class on panels. In-page anchors are left to
  the browser: they jump, and land under the header through `scroll-mt-(--shop-header-h)`.
- Not copied from the main site, on purpose: the header that hides on scroll (ours compacts
  instead) and the landing page's intro loader. Page fades
  through view transitions were tried and removed: an interrupted or hidden-tab transition
  logs an uncaught error, and with links in-app there is no page load left to fade.

## Conventions

- App code has no comments (cleared 14 Dec 2026 on request): write code that reads without
  them and put the why in `docs/` or the commit message. What stays: tool directives
  (`eslint-disable`, `@ts-expect-error`), the note inside an otherwise empty `catch`, and the
  upstream comments in design-system source (`components/ui`, `components/patterns`,
  `platform-nav`).
- Conventional Commits (`feat:`, `fix:`, `refactor:`, `style:`, `chore:`).
- Icons are `@worldstreet/icons` (named imports ending in `Icon`; `data-filled` for selected).

## Styling

The platform is on the **WorldStreet design system**, the only one allowed. Rules and
migration status are in `AGENTS.md`, imported here:

@AGENTS.md

- Global stylesheet: `src/index.css` (Tailwind v4 + `worldstreet/styles/`). Never edit
  `worldstreet/`, `src/lib/utils.ts`, `src/lib/motion-tokens.ts` or `src/lib/breakpoints.ts`.
- Light theme only (never the `dark` class), `data-experience="website"` on `<html>`.

## Deploy

Vercel, SPA rewrite in `vercel.json` (`/(.*)` → `/index.html`). `nixpacks.toml` exists for
a Nixpacks builder. `mock-api/` is dev-only — never point a deployed build at it.

## Gotchas

- `src/main.tsx` listens for Vite's `vite:preloadError` and reloads once (guarded by
  `sessionStorage`) so a stale tab after a deploy recovers from a missing lazy chunk.
- `src/data/mockData.json` is old fixture data, unrelated to `mock-api/`.
- `README.md` is stale — it describes the pre-pivot ecommerce app (cart, checkout, orders,
  React Query) and lists dependencies that are not installed. Trust this file over it.
