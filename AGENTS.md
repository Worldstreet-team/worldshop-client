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

- **On WorldStreet:** the admin console (`/admin/*`), `/admin/login` and the `/auth/*` pages.
- **Not yet:** everything else. Those screens still run on the pre-WorldStreet CSS (`src/ws/`, `src/styles/`), lucide and generated Atlas icons, and the old dark theme, switched on at runtime by `src/ws/compat/useOldShell.ts`. Don't add to that code: when you build or rework a screen, move it to WorldStreet and delete the old styles it leaves unused.
- Shared pieces WorldStreet does not ship live in `src/components/app/`.
