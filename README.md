# MyClinicalNeed

Next.js App Router and TypeScript power the company website, demo enquiry form and private staff workspace. The Next.js server connects to Neon PostgreSQL using the node-postgres driver. The project is designed for sales enquiries from organisations.

## Run locally

1. Install Node.js 22 or 24 and run `npm ci`.
2. Copy `.env.example` to `.env.local`.
3. In Neon, create or select a development branch. Copy its pooled PostgreSQL connection string from **Connect** into `DATABASE_URL`. Keep the TLS options from the Neon connection string.
4. Set `STAFF_PASSWORD` and `SESSION_SECRET` to two distinct random values. Generate each separately with `node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"`. Store the staff password in your password manager.
5. Run `npm run db:migrate` to create the inquiry table.
6. Run `npm run dev` and open [the website](http://localhost:3000). Use [the workspace](http://localhost:3000/workspace) to sign in and review enquiries.

The migration is safe to rerun for this initial schema. Committing `.env.local` would expose secrets, so Git ignores it.

## Verify and deploy

Run `npm run build`. Test a demo request, confirm it appears in the staff workspace, and update its status. The request is stored in PostgreSQL when the form confirms success. Staff reply using their own mailbox.

Use a Node.js host such as Vercel. Add the same environment variables for the target environment, apply the migration to its Neon branch, and run the build. Use HTTPS and configure request rate limits on public form submissions and staff sign-in at the host. Staff access currently uses one owner password and short-lived signed sessions. Individual accounts, roles and an audit trail would require a dedicated authentication setup.

The public contact information comes from the company’s HMS brochure. Confirm it alongside the display name before publishing. LabFlow LIS, HMS and middleware are described as products on the website. The workspace handles enquiry follow-up.

## Customer conversion preview

Set `LOCAL_DATABASE=1` in `.env.local` for an embedded PostgreSQL database in `.local-db/` when `DATABASE_URL` is empty. Run only one server against that local database. With Neon, run `npm run db:migrate` before starting the updated app. Migration 002 adds conversion fields and indexes and preserves existing enquiries.

Set `SITE_URL` to the public site origin to enable the canonical URL and sitemap. Set `WHATSAPP_ENQUIRY_NUMBER` to a verified company WhatsApp number in international digits, without a plus sign. Configure existing staff credentials to publish approved testimonials from the staff workspace.

See [implementation status](IMPLEMENTATION_STATUS.md) for scope, test commands, and remaining work.

## Local admin and storage

Run `npm run local` to start a loopback-only preview on port 3000 with the embedded database and local attachment storage. To run the built preview, use `npm run build` followed by `npm run local -- start`. Sign in at `/login` with `admin` / `admin123` in this local preview. The launcher generates a new session signing key on restart. For hosted instances, use `STAFF_USERNAME` (default `admin`), a `STAFF_PASSWORD` of at least 24 characters and a `SESSION_SECRET` of at least 32 characters. Apply `npm run db:migrate` before starting.

Under **Integrations**, staff can edit the Resend sending domain and WhatsApp phone-number ID and API version, and run connection checks. Supply provider keys through server environment variables. The Resend check needs an API key authorized to list domains. WhatsApp needs an access token authorized to read the configured number. These checks are read-only. The inbox links open the staff member’s email or WhatsApp client to follow up manually.

For private S3-compatible storage, set `ATTACHMENT_BUCKET` and `ATTACHMENT_REGION` plus the provider endpoint and path-style option when required. AWS credentials use the standard SDK credential chain. Grant read/write access to the `software-attachments/` prefix and bucket access for the connection check. Local uploads stay under `.local-attachments/`. Files are staff-only downloads and are limited to 25 MiB per file. Your hosting platform may impose a smaller request limit.
