# Implementation status

## Starting point

The Silver Edition Next.js project already had nine catalog routes, a shared contact and demo request form, an enquiries table, a password-protected staff workspace and a PostgreSQL adapter for Neon or local PGlite. The repo uses parameterized SQL through `pg`; an ORM and per-user roles were absent.

## Implementation plan

1. Ship product discovery and live demo interactions using the existing catalog and theme.
2. Extend enquiry persistence and the staff workspace for booking and quotation leads.
3. Add staff approval for customer quotes and configure public discovery metadata.
4. Validate the core workflows locally before starting sales management.

## Completed in this increment

- Conversion homepage hero, interactive workflow preview, guest demo links and FAQs.
- Six product-specific guest demo sandboxes with seeded fictional values, a guided walkthrough, simulated registration, billing, reporting and inventory, a compact view, reset and 30-minute session expiry.
- Anonymous aggregate demo start counts and a rolling staff workspace total.
- Contact, demo and quotation requests reuse the existing enquiry persistence with structured source and request kind. Demo requests store phone and preferred date. The UUID conflict rule still protects submission retries.
- Testimonial publish and unpublish through the existing authorized staff workspace. Publishing requires staff to confirm they have verified permission.
- Product and demo metadata, configurable canonical URLs, sitemap, robots policy and a custom 404.

## Partially implemented

- Product pages use the existing code-backed catalog. The current pages include overview and conversion links. Dynamic product CMS, approved screenshots, brochures, videos, and full product content remain pending.
- Preferred-date demo requests require staff confirmation. Staff scheduling and availability calendar are pending.
- Lead capture is live with the enquiry inbox. The full CRM pipeline, assignment and follow-ups are pending.
- Testimonials support publishing approved customer quotes. Product-level testimonials, assets and a full homepage CMS remain pending.
- Technical SEO includes core metadata and discovery endpoints. Regional pages, structured data coverage, redirects, attribution and analytics consent work remain pending.

## Requires configuration

- Set `SITE_URL` for public indexing and `WHATSAPP_ENQUIRY_NUMBER` for the floating enquiry link.
- Set `STAFF_PASSWORD` and `SESSION_SECRET` to access staff routes.
- Apply `npm run db:migrate` on Neon. Local embedded PostgreSQL applies the same schema on first use.

## Requires external credentials or content

- Neon production database, verified WhatsApp number and approved customer quotes. No messaging-provider credentials are needed for the optional WhatsApp click-to-chat link.
- Live marketing, messages, payments and provider analytics require separate configuration in later phases.

## Pending

- Brief phases 2–5, including pricing, comparison, trials, sales pipeline, marketing, recommendations, localization, onboarding, training and migration.
- Customer accounts and organization-scoped permissions. Shared staff authentication is unchanged.

## Requirements for testing

- Run `npm run build`, `npm run typecheck` and `node --test tests/conversion-db.test.mjs`. With a local server running, use `python tests/conversion.py` with Python Playwright and Chromium. Set `MCN_TEST_CHROMIUM` to use an installed Chrome or Edge binary.
- Biome lint completed without errors and reported advisory warnings. Hosted Neon, approved WhatsApp destination and deployment SEO settings need environment-specific verification. Positive testimonial publication requires a configured staff account and approved customer content. Tenant isolation tests apply once tenant accounts and storage are implemented.

## Known limitations

- Demo interactions are browser-local simulations. Aggregate demo starts are approximate and may include repeat starts.
- No approved testimonials are seeded. The homepage section appears once staff publish an approved entry.


