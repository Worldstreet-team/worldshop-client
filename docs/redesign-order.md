# Redesign page order

Move each screen to the WorldStreet design system, one at a time, in this order.
A screen is done when it runs on `@worldstreet` components and token classes, has its
loading, empty and error states, and works at 390px and 1280px.

| # | Screen | Routes | Status |
|---|---|---|---|
| – | Admin console and sign-in pages | `/admin/*`, `/auth/*` | Done |
| 1 | Marketplace home and shell | `/` | Done |
| 2 | Search results | `/search` | Done |
| 3 | Listing detail | `/listing/:slug` | Done |
| 4 | Seller store | `/seller/:handle` | Done |
| 5 | Saved and compare | `/saved`, `/compare` | Done |
| 6 | Categories | `/categories` | Done |
| 7 | Stores directory | `/stores` | Done |
| 8 | Malls | `/malls`, `/malls/:slug` | Done |
| 9 | Notifications | `/notifications` | Done |
| 10 | Inbox and conversation | `/inbox`, `/inbox/:id`, `/account/messages` | Done |
| 11 | Offers | `/offers` | Done |
| 12 | Account | `/account`, `/account/profile` | Done |
| 13 | Help and legal | `/help/*`, `/terms`, `/privacy`, `/cookies`, `/safety-tips` | Done |
| 14 | Not found and error screens | `*` | Done |
| 15 | Open a store or a mall | `/vendor/register`, `/mall/register` | Done |
| 16 | Sell wizard | `/sell/:id` | Done |
| 17 | Seller Hub | `/vendor`, `/vendor/listings` | Done |
| 18 | Shop settings and reviews | `/vendor/settings`, `/vendor/reviews` | Done |
| 19 | Mall console | `/mall/*` | Done |
| 20 | Remove the old design system | `src/ws` styles and icons, `src/styles`, lucide | Done |

Open question affecting copy on several screens: the pages say WorldStore holds money
until delivery, but there is no checkout or payment. The copy is unchanged until decided.

## Features outside the screen list

Features with working code that no screen showed when the redesign started.

Now on screens (candidates for the component library):

| Piece | File | Where |
|---|---|---|
| Voice assistant button | `src/features/voice/components/VoiceButton.tsx` | shop pages, local development only |
| Follow a shop | `src/features/stores/components/FollowButton.tsx` | shop page, Saved > Sellers |
| Shop phone, WhatsApp and website links | `src/features/stores/components/StoreContacts.tsx` | shop page, About |
| Wallet balance | `src/features/wallet/WalletBalance.tsx` | account menu |

Logic kept, screen code removed (old versions are in git before the step 20 commit):

| Feature | Logic | Old screen code |
|---|---|---|
| Category filters (price, condition, seller rating, free delivery, reduced, verified) | `features/catalog/{categoryFilters,model}.ts` | `catalog/pages/CategoryPage.tsx`, `catalog/components/CategoryFilters.tsx` |
| Photos on reviews | the `photos` field in `features/reviews/api.ts` | `reviews/components/ListingReviews.tsx` |

Not rebuilt: the old header's links to other WorldStreet products (the shop's header and
footer have none), and visual effects (card tilt, reveal on scroll, buttons that lean to
the pointer, the 3D home hero).
