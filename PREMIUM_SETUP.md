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

Run `src/database_log/employer_premium.sql` and `src/database_log/superadmin_lifecycle.sql` against the application database before starting the updated backend. Both migrations are idempotent.

To enable live billing later, set `STRIPE_MODE=live` and replace the secret key, both recurring price IDs, and webhook signing secret with their live-mode values.
