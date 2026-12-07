# Fomenta landing

The public landing page, split out of the platform monorepo (`apps/landing`) so it can be hosted on
Vercel on its own. The shared `@fomenta/i18n` code it used is now in `lib/i18n/`.

```sh
pnpm install
pnpm dev        # http://localhost:3003
pnpm build
```

## Vercel

Import the repository; the defaults (Next.js, pnpm) are correct. Set one environment variable:

- `WAITLIST_WEBHOOK_URL`: where waitlist sign-ups are POSTed as JSON (a sheet, a CRM, a Slack
  workflow). Without it, sign-ups are only written to the function logs.

Routes: `/` (main, landing 3), `/landing1` (previous main), `/landing2`, `/landing3` (redirects to `/`), `/api/waitlist`.
