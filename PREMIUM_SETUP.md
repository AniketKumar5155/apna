# Employer Premium setup

Employer Premium uses Stripe Checkout in subscription mode. The server validates the checkout session, and a signed Stripe webhook keeps subscription status current. Candidate discovery and profile resume downloads are checked on the server against an active subscription and seeker consent.

## Configure Stripe test mode

Add these values to the backend `.env` (never commit secret keys):

```env
STRIPE_MODE=test
STRIPE_SECRET_KEY=sk_test_your_secret_key
STRIPE_PREMIUM_MONTHLY_PRICE_ID=price_your_monthly_recurring_test_price
STRIPE_PREMIUM_YEARLY_PRICE_ID=price_your_yearly_recurring_test_price
STRIPE_PREMIUM_MONTHLY_DISPLAY=$29 / month
STRIPE_PREMIUM_YEARLY_DISPLAY=$290 / year
STRIPE_WEBHOOK_SECRET=whsec_your_test_webhook_secret
```

Create monthly and yearly recurring test prices in Stripe and use their `price_...` IDs. The display values are optional labels for the plan cards; keep them consistent with the corresponding Stripe prices. `STRIPE_PREMIUM_PRICE_ID` remains supported as a legacy monthly price variable. Set the public frontend origin through the existing `FRONTEND_ORIGIN` setting. Stripe Checkout displays the configured currency, price, renewal cadence, and payment terms before purchase.

Register `POST /api/billing/stripe/webhook` as a Stripe webhook endpoint and subscribe to:

- `customer.subscription.created`
- `customer.subscription.updated`
- `customer.subscription.deleted`

The webhook signing secret must match the Stripe endpoint. Do not use a publishable key as `STRIPE_SECRET_KEY`.

## Database

Run `npm run db:migrate` before starting the updated backend. It applies the ordered SQL files, including the employer Premium table, superadmin lifecycle columns, authentication attempt counters, and Stripe webhook event ledger, then records each migration in `schema_migrations`.

New deployments should use `npm run db:migrate` to apply the ordered schema files and record them in `schema_migrations`. Existing deployments should take a database backup before the first migration run.

## Private resume storage

Development defaults to local storage. Production defaults to S3 and requires `AWS_REGION` and `RESUME_S3_BUCKET`; the runtime uses the AWS SDK default credential chain. Keep the bucket private, enable Block Public Access, and grant the application role only the needed read, write, and delete permissions. The application serves resumes through its authenticated endpoints as PDF attachments with `nosniff` and private no-store cache headers.

The authentication rate limiter keeps counters in process memory. For a multi-instance or multi-worker production deployment, attach a shared rate-limit store before scaling beyond one backend process. Set `TRUST_PROXY_HOPS` to the exact number of trusted reverse proxies so the IP limits use the client address safely.

Before switching an existing installation from local disk to S3, configure the S3 variables and run `node scripts/migrate-resumes-to-s3.mjs` once while `UPLOAD_DIR` still points to the current resume files. Back up the database and local upload directory first.

Use `scripts/package-source.ps1` from the backend project to create a source archive from the tracked Git trees only. Local `.env` files, uploaded resumes, and ignored build artifacts are not included.

To enable live billing later, set `STRIPE_MODE=live` and replace the secret key, both recurring price IDs, and webhook signing secret with their live-mode values.
