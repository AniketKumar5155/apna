# Employer Premium setup

Employer Premium uses Stripe Checkout in subscription mode. The server validates the checkout session, and a signed Stripe webhook keeps subscription status current. Candidate discovery and profile resume downloads are checked on the server against an active subscription and seeker consent.

## Configure Stripe test mode

Add these values to the backend `.env` (never commit secret keys):

```env
STRIPE_MODE=test
STRIPE_SECRET_KEY=sk_test_your_secret_key
STRIPE_PREMIUM_PRICE_ID=price_your_recurring_test_price
STRIPE_WEBHOOK_SECRET=whsec_your_test_webhook_secret
```

Create a recurring test price in Stripe and use its `price_...` ID. Set the public frontend origin through the existing `FRONTEND_ORIGIN` setting. Stripe Checkout displays the configured currency, price, renewal cadence, and payment terms before purchase.

Register `POST /api/billing/stripe/webhook` as a Stripe webhook endpoint and subscribe to:

- `customer.subscription.created`
- `customer.subscription.updated`
- `customer.subscription.deleted`

The webhook signing secret must match the Stripe endpoint. Do not use a publishable key as `STRIPE_SECRET_KEY`.

## Database

Run `src/database_log/employer_premium.sql` against the application database before starting the updated backend. The migration is idempotent.

To enable live billing later, set `STRIPE_MODE=live` and replace the secret key, recurring price ID, and webhook signing secret with their live-mode values.
