# Fomenta landing

The public landing page, split out of the platform monorepo (`apps/landing`) so it can be hosted on
Vercel on its own. The shared `@fomenta/i18n` code it used is now in `lib/i18n/`.

```sh
pnpm install
pnpm dev        # http://localhost:3003
pnpm build
```

## Vercel

Import the repository; the defaults (Next.js, pnpm) are correct. Waitlist sign-ups go to the Fomenta
platform API and show up in the Command Center under **Solicitudes**. Set two environment variables
(server-only, never prefixed `NEXT_PUBLIC_`):

- `FOMENTA_API_URL`: the platform's public base URL, without `/v1` (any of its web hostnames; each
  serves the API under `/v1`).
- `WAITLIST_INGEST_TOKEN`: the `WAITLIST_INGEST_TOKEN` key of the cell's `<name>/app` secret in AWS
  Secrets Manager (Terraform generates it).

Without them, sign-ups are only written to the function logs.

Routes: `/` (main, landing 3), `/landing1` (previous main), `/landing2`, `/landing3` (redirects to `/`), `/api/waitlist`.
