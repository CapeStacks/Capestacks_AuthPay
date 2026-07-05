# CapeStacks Billing & Website Suspension System

An internal web app that manages CapeStacks client hosting subscriptions: it
tracks invoices, sends payment reminders, records Yoco payments via webhooks,
and suspends/restores client websites based on payment status — reducing the
manual chasing of payments.

> ⚠️ **Safe by default.** Automatic suspension is **OFF** until an admin enables
> it *and* real infrastructure automation is connected. Suspension never deletes
> client files and is always reversible. A manual override always exists.

## Tech stack

- **Next.js 14** (App Router) + **React** — frontend & API routes
- **Node.js** backend via Next.js route handlers
- **PostgreSQL** + **Prisma** ORM
- **Docker** ready (multi-stage build + `docker-compose`)
- Secrets via environment variables
- Yoco / Cloudflare / Nginx / WhatsApp / Email integrations are **placeholders**

## Project layout

```
capestacks/
  prisma/
    schema.prisma        # Client, Website, Invoice, Payment, ReminderLog, SystemSetting
    seed.ts              # default settings + a demo client
    run-reminders.ts     # cron entry point for the daily scheduler
  src/
    lib/
      prisma.ts          # Prisma client singleton
      auth.ts            # admin auth placeholder (TODO: real provider)
      settings.ts        # safety controls (grace_period_days, warning_day, auto_suspend_enabled)
    middleware.ts        # protects /admin pages
    services/
      yoco.ts            # createYocoCheckout / verifyYocoWebhookSignature / handleYocoWebhook
      suspension.ts      # suspendWebsite / restoreWebsite (nginx/cloudflare/container/manual)
      reminders.ts       # daily scheduler (runReminders)
      invoices.ts        # markInvoicePaid + invoice numbering
      email.ts           # sendEmailReminder placeholder
      whatsapp.ts        # sendWhatsAppReminder placeholder
    app/
      suspended/         # public "temporarily unavailable" page
      login/             # placeholder admin login
      admin/             # dashboard, clients, websites, invoices, settings
      api/               # REST endpoints (see below)
```

## Getting started (local)

Requires Node 20+ and a PostgreSQL instance.

```bash
cd capestacks
cp .env.example .env          # then edit DATABASE_URL and secrets
npm install

# Generate the client + create the database schema
npx prisma migrate dev --name init
npm run db:seed               # optional: demo data + default settings

npm run dev                   # http://localhost:3000
```

Open <http://localhost:3000> → redirects to `/admin/dashboard`.
If `ADMIN_API_TOKEN` is set you'll be sent to `/login`; enter that token.

### With Docker

```bash
cd capestacks
docker compose up --build
# app on http://localhost:3000, postgres on :5432
# migrations are applied automatically on container start
```

## Admin authentication

Authentication is a **placeholder**. A shared `ADMIN_API_TOKEN` is checked by:

- `src/middleware.ts` — protects all `/admin/*` pages (cookie `cs_admin_token`)
- `src/lib/auth.ts` (`requireAuth`) — protects all `/api/*` routes (Bearer or cookie)

In development, if `ADMIN_API_TOKEN` is unset, access is open so the app is
usable out of the box. **TODO: replace with a real auth provider.**

The Yoco webhook (`/api/webhooks/yoco`) is intentionally *not* behind admin auth
— it is secured by signature verification instead.

## API routes

| Method | Path | Description |
|--------|------|-------------|
| GET/POST | `/api/clients` | List / create clients |
| GET/PUT | `/api/clients/:id` | Get / update a client |
| GET/POST | `/api/websites` | List / create websites |
| PUT | `/api/websites/:id` | Update a website |
| POST | `/api/websites/:id/suspend` | Manual suspend |
| POST | `/api/websites/:id/restore` | Manual restore |
| GET/POST | `/api/invoices` | List / create invoices |
| POST | `/api/invoices/:id/send` | Mark draft as sent (+ payment link) |
| POST | `/api/invoices/:id/mark-paid` | Manually mark paid (restores website) |
| POST | `/api/invoices/:id/create-payment-link` | Create Yoco checkout (placeholder) |
| POST | `/api/reminders/run` | Run the daily scheduler |
| POST | `/api/webhooks/yoco` | Yoco payment webhook |
| GET/PUT | `/api/settings` | Read / update safety settings |

## Payment reminder & suspension scheduler

`runReminders()` (in `src/services/reminders.ts`) runs daily and:

- sends reminders for invoices due in **7 days**, **3 days**, and **today**
- sends an overdue reminder + **suspension warning** at **3 days overdue** (`warning_day`)
- sends an overdue reminder at **7 days overdue** (`grace_period_days`) and —
  **only if auto-suspend is enabled** — suspends the linked website and marks
  the client suspended
- logs **every** reminder/action in the `ReminderLog` table

Trigger it three ways:

1. **Cron (HTTP):** `curl -X POST http://localhost:3000/api/reminders/run -H "x-cron-secret: $REMINDERS_CRON_SECRET"`
2. **Cron (script):** `npm run reminders:run`
3. **Manual:** the *Run reminders now* button on the Invoices page

## Yoco integration (placeholder)

`src/services/yoco.ts` reads config from env (never hardcoded) and exposes:

- `createYocoCheckout(invoice)` — creates a placeholder checkout id + payment
  link and saves them on the invoice
- `verifyYocoWebhookSignature(rawBody, signature)` — placeholder verification
- `handleYocoWebhook(event)` — normalises a webhook payload

Each contains a clear `TODO` marking where the real Yoco API calls go.

On a successful payment webhook the system records a `Payment`, marks the
invoice **paid**, restores the website if it was suspended, and sets the client
back to **active** when no overdue invoices remain.

## Website suspension (placeholder strategies)

`src/services/suspension.ts` supports four strategies, each with `TODO`s:

- **nginx** — repoint domain to the suspended page + reload
- **cloudflare** — add/remove a redirect rule via the Cloudflare API
- **container** — stop/start the client container
- **manual** (default) — database state only, no infra side effects

Suspension **never deletes** websites or files and is always reversible via
`restoreWebsite()` or the admin UI.

## Safety controls

Stored in `SystemSetting` (defaults in `src/lib/settings.ts`):

| Setting | Default | Meaning |
|---------|---------|---------|
| `grace_period_days` | `7` | Days overdue before suspension |
| `warning_day` | `3` | Days overdue to send the suspension warning |
| `auto_suspend_enabled` | `false` | Master switch — **off by default** |

The `AUTO_SUSPEND_ENABLED=false` env var is a hard kill switch: while it is
`false`, auto-suspension stays off regardless of the DB setting.

## Environment variables

See [`.env.example`](./.env.example). Never commit a real `.env`.

## Integration TODOs

Search the codebase for `TODO:` — the real integrations to plug in are:
**Yoco** (`services/yoco.ts`), **Cloudflare** & **Nginx** & **Container**
(`services/suspension.ts`), **Email** (`services/email.ts`), **WhatsApp**
(`services/whatsapp.ts`), and **auth** (`lib/auth.ts`, `middleware.ts`).
