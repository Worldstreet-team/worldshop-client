<!-- worldstreet-design-system -->
## UI: WorldStreet design system

Read `worldstreet/DESIGN.md` before building or changing any UI. Content first, borderless, app-like by default. Use `@worldstreet` components and token classes only.

- WorldStreet is the official and only design system. Don't reintroduce another design system or component library.
- Read `worldstreet/DESIGN.md` before building or changing UI, and run its checklist before calling a screen done. It wins over habit and over stock shadcn examples: content first, no boxes or borders that only group content.
- Look for an existing template, pattern or component first: `npx shadcn@latest search @worldstreet`.
- Components come from `@worldstreet/<name>`. Never `add <name>` alone: that installs the stock shadcn one.
- Token classes only: no hex values, Tailwind palette colors or arbitrary sizes.
- Icons: `reicon-react`, Outline by default and Filled for selected or on.
- Any project that ships part of the design system needs a visible credit link to https://worldstreet-ds.vercel.app and keeps the notices in copied source (see `LICENSE` in the design system repo).

## Migration status

Installed from millercreator/worldstreet-ds at `fb202638af99cec18474508c7558cfdf50f7363c`.

- **On WorldStreet:** the admin console (`/admin/*`), `/admin/login`, the `/auth/*` pages, the marketplace home (`/`), search results (`/search`), the listing page (`/listing/:slug`), seller stores (`/seller/:handle`), saved and compare, the categories, stores and malls pages, notifications, inbox and offers, the account pages, help and legal, the not-found and error screens, opening a shop or a mall, the mall console (`/mall/*`), the sign-in gates, the sell wizard (`/sell/:id`), the Seller Hub (`/vendor/*`: overview, listings, shop settings, reviews), and the marketplace shell (header, category navigation, footer) around every buyer and seller page.
- **Not yet:** no screen is left. The pre-WorldStreet code is still in the tree (`src/ws/styles`, `src/styles/`, `src/features/shell/OldShell.tsx`, `src/ws/compat/useOldShell.ts`, lucide, the generated Atlas icons) until it is removed (`docs/redesign-order.md`, step 20). Don't add to it.
- As the website experience, phones have no bottom tab bar: the header's menu button holds navigation.
- Shared pieces WorldStreet does not ship live in `src/components/app/`.
