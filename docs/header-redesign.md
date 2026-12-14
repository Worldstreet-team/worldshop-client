# Header redesign: yellow and black (14 Dec 2026)

The marketplace header, navigation and search, rebuilt as small components in
`src/features/shell/header/`, with the palette in `src/theme/worldstore-header.css`.

## Components

| File | What it is |
| --- | --- |
| `Header.tsx` | The sticky shell: rows, compact state, `--shop-header-h` for sticky bars below it |
| `SearchBar.tsx` | The combobox: typing, debounced and aborted requests, keyboard, submit |
| `SearchSuggestions.tsx` | The popup: grouped listbox, bold matches, loading / no results / error |
| `LocationSelector.tsx` | "Shopping near Lagos": use my location, or search and pick an area |
| `AnnouncementBar.tsx` | The yellow strip above the bar: message, Help links, language; on phones the Sell link and currency |
| `LocaleControls.tsx` | `CurrencyControl` ("$ USD" pill) and `LanguageControl`, on the design system's switchers |
| `HeaderIcons.tsx` | Saved, Inbox, Notifications, platforms, account, with counts and tooltips |
| `NavMenu.tsx` | Second row: All categories mega-menu, the browse links (Home, Near you, Deals, …), and the yellow "Sell on WorldStore" button |
| `MobileDrawer.tsx` | The phone's slide-out menu: categories, places with counts, language and currency |
| `parts.tsx`, `model.tsx` | Shared tooltip and badge; non-component helpers (kept apart for Fast Refresh) |
| `useCompactHeader.ts` | IntersectionObserver sentinel for the compact state |

`Notifications.tsx` and `AccountMenu.tsx` stay in `src/features/shell/` and are used by
`HeaderIcons`.

## Design decisions

- **Black header, yellow accents, built from tokens.** The design system's `data-tone="brand"`
  makes a gold bar; this adds `data-tone="ink"` the same way: inside the bar it re-points the
  semantic tokens (`--ws-text-primary` → white, `--ws-brand-text` → yellow, the hover surfaces
  → dark greys, the focus ring → yellow). Components keep using `text-fg`, `bg-brand-solid` and
  the rest, with no colour of their own. The search field and the mega-menu panel are "light
  islands" that return to the page's colours.
- **Exact brand values.** Yellow `#FFD332` (the WorldStore mark, already `--ws-brand-solid`),
  hover `#F5C400`, black `#0A0A0A`, a raised black `#171717` for the second row, grey
  `#A3A3A3` for secondary text on black, and a soft tint `#FFF6D1`. These replace the
  brief's examples (`#FFC107`, `#111111`, …).
- **Contrast.** White on black 19.8:1 (labels, icons); grey on black 8.0:1 (secondary text);
  grey on the hover surface 6.0:1; yellow on black 13.9:1 (accents, active icons, underline,
  pin); black on yellow 14.0:1 (search button, badges, selected rows). The lowest
  is grey on the hover surface, 6.0:1. Yellow never carries text or icons on white: on the white
  popovers, menus and the drawer a selected row is a yellow fill with black text, and icons
  stay black. The only yellow text is on black (13.9:1).
- **Icons.** `@worldstreet/icons` throughout, not Lucide: the design system allows only that
  set (`AGENTS.md`), and it is already consistent in stroke and size. Sizes are the system's
  `size-icon-*` roles.
- **No cart, no orders.** WorldStore is a marketplace: nothing is bought on it. The cart badge
  became **Inbox** (unread messages from sellers), and the profile menu has Offers and Seller
  Hub instead of Orders.
- **"Listings", not "products"**, in the suggestion groups, matching the rest of the app.
- **Bold = what matched.** The old box bolded the part *not* typed (Google's style); the brief
  asked for the match in bold, so the rows now bold the matched words.
- **Debounce 250 ms** (was 150 in `rules.search.debounceMs`), as the brief asked.
- **Location is a cookie, not localStorage.** The area was already kept for a year in the
  `ws-area` cookie, which the home feed, search and the listing page read. A second copy in
  localStorage could drift from it. The selector changes only the area: search keeps its
  own distance filter in the URL. "Use my current location" maps the position to the nearest
  named area and never sends it; denied permission and "too far from any area" each have their
  own message.
- **Currency has its own control (homepage brief, 14 Dec 2026).** New visitors see US dollars;
  the "$ USD" pill sits beside the search from 1024px and in the yellow strip below that, and
  the choice is remembered. Language is a separate control in the strip. Each applies at once
  and reloads the page so every string and price is redrawn. This replaces the combined
  "EN · ₦ NGN" panel with one Apply.
- **Sell is always in reach.** The yellow "Sell on WorldStore" button ends the second row; when
  the bar goes compact and that row folds, a short "Sell" button appears in the top row. Phones
  have the link in the yellow strip, the menu drawer and the dock.
- **Compact header.** After about 64px of scroll the bar tightens its padding, casts a shadow,
  and folds the second row (categories on desktop, the location line on phones). Search never
  folds. A page with little to scroll does not compact, so the bar can't flick between sizes.
  Under `prefers-reduced-motion` the change is instant. The bar sits in a sticky wrapper that
  keeps the full height reserved in the page, so folding never changes the page's length or the
  scroll position (without it the bar flicked between sizes near the top of the page).
- **Responsive.** Phone: menu, logo, bell and account on top; search full width; location under
  it. Tablet (768–1023px): the platforms button and the location's words give way, and the
  search button shows its magnifier only. Desktop: everything, with seven browse links from
  1280px, five from 1024px and three below.
- **React 19.** `useDeferredValue` feeds the suggestion list and the area filter, and
  suggestion results land in `startTransition`, so typing never waits for the list.
  `useOptimistic` clears the notification badge at once on "Mark all read" while
  conversations are marked read on the server; if that fails, the refetched count comes back.
  `ref` is passed as a plain prop throughout; nothing uses `forwardRef`.

## Left to wire up

- **Search suggestions** come from `/api/suggest`, answered in the browser by
  `src/ws/compat/localApi.ts` over the loaded catalogue. A real suggest endpoint only needs to
  return the same `{ items: Suggestion[] }` shape.
- **Trending searches** come from `repos.search.trending()` (mock data).
- **Location** knows 19 named Nigerian areas (`src/ws/lib/areas.ts`). The IP guess is
  hard-coded to Lagos until an IP lookup exists. A city search beyond these areas needs a
  places API.
- **Saved count** is device-local (`ws:saved` in localStorage) until saved listings move to
  the account.
- **Wishlist `useOptimistic`.** Saving is synchronous today (localStorage), so there is
  nothing to be optimistic about. When saving becomes a server call, the heart on
  `features/marketplace/ListingTile.tsx` and the listing page (both call `applySave` in
  `ws/features/saved/apply.ts`) should use `useOptimistic` the way `Notifications.tsx` does.
- **Touch size of the search button.** It is 52×40px inside the 48px field. Raising it to
  44px means a taller field on phones; worth a decision with design.
- **Copy for translation.** New strings (for example "Shopping near", "Search products,
  brands and sellers…", the location and suggestion messages) are not in `fr` `es` `pt` `ar`
  yet, so they show in English.
