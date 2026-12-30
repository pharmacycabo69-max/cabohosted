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
Off until its variables exist (see `.env.example`). The guest sends a request; the email to the team then carries a signed payment link, and a person sends it to the guest **after** confirming the order. `/pay` shows the order and opens Stripe Checkout, `/pay/done` says "paid" only after asking Stripe, and `POST /api/stripe/webhook` emails the team. The amount always comes from `src/data/packages.ts`.

- The group shares one Stripe account. Every payment carries `metadata.site = cabohosted`, and payments of other sites are ignored.
- A live key does nothing without `STRIPE_ALLOW_LIVE=true`. Only the owner decides that.
- Webhook endpoint: `https://www.cabohosted.com/api/stripe/webhook`, event `checkout.session.completed`.
- Extras are not in the link: a person prices them.
- Paid orders are not sent to QuickTurno yet.

## Launch
Production shows `public/coming-soon.html`; previews and local runs show the real site. To launch, with the owner's approval:
1. Remove `rewrites` from `next.config.mjs`.
2. Set `INDEXABLE` to `true` in `src/config/site.ts`. This also fills the sitemap.
3. In `next.config.mjs`, change the redirects of the previous site to `permanent: true`.
4. Check that a request email arrives, and publish the cancellation and refund policy before taking real payments.

The files in `public/photos/` belong to the previous site and no page uses them. Some are generated images, so do not present them as real places or products.
