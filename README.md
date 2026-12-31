# Cabo Hosted

Packages for a stay in Los Cabos. Next.js 15 (App Router), TypeScript and Tailwind, deployed on Vercel. English lives at `/`, Spanish at `/es`.

## Run
```bash
npm install
cp .env.example .env.local
npm run dev
npm test        # approved totals, rules and reserved search terms
npm run lint    # types
```

## Edit content
| What | Where |
|---|---|
| Packages, contents, sizes, prices, drop-off fee and rules | `src/data/packages.ts` |
| Hotels, villas and zones in the picker | `src/data/places.json` |
| Interface text in both languages | `src/i18n/dict.ts` |
| WhatsApp, email, sister sites | `src/config/site.ts` |
| Paths in both languages | `src/lib/routes.ts` |

This repository is public. Never commit product costs, packing costs or margins.

`tests/packages.test.mjs` holds the totals the owner approved. If a price changes with approval, change it in both files.

## Request form
`POST /api/request` checks the order again, works out the total and emails it through Resend. It needs `RESEND_API_KEY`, `REQUEST_TO_EMAIL` and `REQUEST_FROM_EMAIL`. Without them the guest is told that the form could not send it, and can pass the same request on by WhatsApp.

## Card payment
Runs on the group's central system (`pharmacy-inventory-core`, `/api/v1/packages`), the same payment the stores use. This site holds no payment keys. The form asks whether payment is on and only then shows the card button. The amount is **held**, not charged: the team gets an email, confirms with the guest, and charges or cancels it in Stripe within 7 days. Extras are priced by a person, so an order with extras goes as a request.

The approved prices also live in `src/lib/store/packages.ts` there. If the two totals differ, no payment opens, so change both together.

## Launch
Production shows `public/coming-soon.html`; previews and local runs show the real site. To launch, with the owner's approval:
1. Remove `rewrites` from `next.config.mjs`.
2. Set `INDEXABLE` to `true` in `src/config/site.ts`. This also fills the sitemap.
3. In `next.config.mjs`, change the redirects of the previous site to `permanent: true`.
4. Check that a request email arrives, and publish the cancellation and refund policy before taking payments.
5. In the central system, add `cabohosted` to `LIVE_STORES` to turn card payment on.

The files in `public/photos/` belong to the previous site and no page uses them. Some are generated images, so do not present them as real places or products.
