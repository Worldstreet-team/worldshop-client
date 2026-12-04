# Observations for the design system: dividers on detail pages

For the design system agent. Source: the redesign of the product details page
(`/listing/:slug`) in the shop, tried at 1024px, 1280px and 390px, light theme only.
Nothing in `worldstreet/` was changed. References from the product owner: the Etsy and
Airbnb product pages.

## The problem

A detail page is one long read of unrelated blocks: seller, item facts, description,
delivery, protection, safety, reviews. With space as the only separator, where one block
ends was a guess, and a collapsible list read as part of its neighbour.

## What did not work

- **Gray surfaces:** the blocks hold gray controls (quantity field, tonal buttons, chips),
  which fade into a gray fill, and a page of filled boxes is heavy.
- **Outlined cards in two columns:** tried and rejected by the product owner. Boxing the
  same blocks left the weak layout as it was.

## Current direction: two columns parted by hairlines, after Etsy

| Element | Treatment |
|---|---|
| Layout, from `lg` | 7 of 12: photos, seller, reviews. 5 of 12: buying, then everything about the item and the sale |
| Content column | sections parted by `border-line` rules, `py-stack-xl` each |
| Section title | `type-heading-3` |
| Rows of a collapsible list | `border-t border-line` |
| Buying column | no box; one main button, one line of reassurance under it, then collapsible sections parted by rules. It scrolls with the page |
| Actions | one filled button. Save and share sit on the photo, report under it, messaging beside the seller's name as a link |
| Full-width product rails | one rule above the first; none between cards |
| Photos | no edge |
| Phones | one column in reading order, same rules; the bottom bar keeps the main action |

## Proposed rule

A horizontal divider is allowed between **sections of a detail page** when all hold:

1. The page is read top to bottom about one object (listing, property, job, profile).
2. Neighbouring sections hold different kinds of content.
3. The sections have headings, or are a clearly distinct unit such as the seller.

Not allowed: between items of a list or grid, between fields of a form, around a block
(a divider never becomes a box), or where one section follows another of the same kind.

## Rules in DESIGN.md this goes against

- "The only edges allowed: ..." has no section divider.
- "Never divide a list with lines": the collapsible rows are divided.
- The table row "Content, lists, sections ...: None: space separates".
- "Use the weakest signal that works" already ranks divider above enclosure, so the
  change is to say when a divider is the weakest signal that works.

## What the system would need

1. **A divided section stack** (a pattern or a `separator` rule) so spacing and line
   colour are not repeated by hand.
2. **A detail page layout** pattern: a media and content column plus a buying and details column.
3. **`accordion`:** a divided variant, and a larger trigger for use as page sections (its
   `type-label` cannot be replaced through `className`).
4. **`seller-card-01`:** a flat row variant. The block is a gray card, so the page uses its
   own row built from `avatar` and `button`.
5. **`buy-box-01`:** not used. It assumes a cart: one numeric price and "Add to cart". A
   marketplace needs price ranges, "price on request", offers and contacting the seller.
6. **Line colour:** `line` (zinc-200) is used, about 1.3:1 on white. `line-subtle` was
   too faint to part sections.
7. **A rule for action hierarchy** on detail pages: filled, tonal and ghost buttons of the
   same full width read as equal choices.

## Open

- Dark theme, forced colors and increased contrast: not checked.
- Whether the rule covers other detail pages (seller, mall, offer) or the shop only.
