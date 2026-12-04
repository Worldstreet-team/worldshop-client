---
name: worldstreet-design-system
description: Use whenever building, redesigning or reviewing any UI in this project. WorldStreet is content first, borderless and app-like by default. Read worldstreet/DESIGN.md before writing UI.
---

# WorldStreet design system

Read `worldstreet/DESIGN.md` before writing or changing UI. It is the source of truth; this file is only the order of work.

## Check the setup once

1. The global stylesheet imports `worldstreet/styles/index.css`. If not, run `node worldstreet/setup.mjs`.
2. `components.json` lists the `@worldstreet` registry:

```json
{
  "registries": {
    "@worldstreet": "https://raw.githubusercontent.com/millercreator/worldstreet-ds/main/public/r/{name}.json"
  }
}
```

## Build

1. Name the flow and each screen's one purpose.
2. Choose the experience: app unless the product should not behave like a mobile app.
3. Look for an existing template, pattern or component before writing one: `npx shadcn@latest search @worldstreet`.
4. Add it with `npx shadcn@latest add @worldstreet/<name>`. Prefer these over hand-written look-alikes.
5. Compose with token classes only.
6. Build pending, failed, empty and offline states with success.

## Before you say it is done

Run the checklist in `worldstreet/DESIGN.md`. Look at the screen at 390px and 1280px, in dark and light.

## Never

- Outline a card, row, panel or field to group content.
- Use raw colors, arbitrary sizes, another icon library or a second `cn` helper.
- Show only the success path for something that can fail.
