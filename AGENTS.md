<!-- worldstreet-design-system -->
## UI: WorldStreet design system

Read `worldstreet/DESIGN.md` before building or changing any UI. Content first, borderless, app-like by default. Use `@worldstreet` components and token classes only.

- WorldStreet is the official and only design system. Don't reintroduce another design system or component library.
- Read `worldstreet/DESIGN.md` before building or changing UI, and run its checklist before calling a screen done. It wins over habit and over stock shadcn examples: content first, no boxes or borders that only group content.
- Look for an existing template, pattern or component first: `npx shadcn@latest search @worldstreet`.
- Components come from `@worldstreet/<name>`. Never `add <name>` alone: that installs the stock shadcn one.
- Token classes only: no hex values, Tailwind palette colors or arbitrary sizes.
- Icons: `@worldstreet/icons`, Duotone by default and `data-filled` for selected or on (never on an icon with a mark inside, such as `BadgeCheckIcon`). Never set `tone`, `weight` or `strokeWidth`.
- In this app icons are line-only: `src/theme/worldstore-icons.css` draws the soft grey shape behind the line as an outline instead of a fill (owner's direction, 14 Dec 2026). It is outlined, not hidden, because some icons keep part of their drawing only in that shape (the head of `UserIcon`, the circle of `ClockIcon`). `data-filled` still fills an icon for selected or on. Don't remove that file to bring the duotone look back.
- Any project that ships part of the design system needs a visible credit link to https://worldstreet-ds.vercel.app and keeps the notices in copied source (see `LICENSE` in the design system repo).
- The marketplace footer has no credit link (owner's direction); the one in `AuthLayout` remains. Don't add it back to the footer.

## Migration status

Synced with millercreator/worldstreet-ds `main` (changelog entry 2026-12-08): the foundation, the language, currency, location and region switchers, and `hero-banner-01` (the home banner, with local translation and right-to-left edits; its sample data file is deleted). Other `components/ui` are from `894c093` (2026-12-05), so they are not on liquid glass yet. `carousel`, `search-input` and the switchers carry local translation and right-to-left edits: re-apply them after an update. The patterns in `components/patterns` are our own edited copies from `fb20263` — only their icons were migrated. Don't overwrite them from the registry. Platform switcher and rail are not installed. `worldstreet/CHANGELOG.md` records what was last synced.

- **On WorldStreet:** the admin console (`/admin/*`), `/admin/login`, the `/auth/*` pages, the marketplace home (`/`), search results (`/search`), the listing page (`/listing/:slug`), seller stores (`/seller/:handle`), saved and compare, the categories, stores and malls pages, notifications, inbox and offers, the account pages, help and legal, the not-found and error screens, opening a shop or a mall, the mall console (`/mall/*`), the sign-in gates, the sell wizard (`/sell/:id`), the Seller Hub (`/vendor/*`: overview, listings, shop settings, reviews), and the marketplace shell (header, category navigation, footer) around every buyer and seller page.
- **The old design system is gone.** `src/styles/`, `src/ws/styles/`, the Atlas icons, lucide and Sass were removed. Don't bring back `ws-*` or `cx-*` classes. `src/ws/` is still the code of several screens (data, rules, page loaders), not a style layer.
- The marketplace header is light: a yellow announcement strip (`data-tone="brand"`) above a white bar with dark text and yellow actions (search button, "Sell on WorldStore"). The black `data-tone="ink"` header was retired on 14 Dec 2026 (owner asked for fewer dark colours); `src/theme/worldstore-header.css` now holds only its compact and fold behaviour. Keep large black fills out of the page: see `docs/header-redesign.md`.
- As the website experience, phones have no bottom tab bar: the header's menu button holds navigation.
- Shared pieces WorldStreet does not ship live in `src/components/app/`.
