# Security operations

## Environment secrets

If a project archive containing `.env` has left the team, treat every value in that file as compromised. Remove the archive from any place where it can still be downloaded, and rotate the database password, `JWT_SECRET`, `OTP_SECRET`, SMTP password, and Stripe secret and webhook keys with their respective providers. Use separate newly generated values for the two signing secrets. Rotating `JWT_SECRET` invalidates existing sessions.

The checked-in `.env.example` contains placeholders only. Keep real values in a local ignored `.env` for development and in the deployment platform's secret store for hosted environments. Use `scripts/package-source.ps1` to produce source archives; it packages tracked Git files and refuses tracked environment or generated files.

## Authentication throttles

Login, signup, OTP verification, and OTP resend have per-IP and per-email limits. OTP guesses and resends also have persistent per-account limits in MySQL. The in-process rate counter is suitable for one backend process; production with multiple workers needs a shared rate-limit store. Configure `TRUST_PROXY_HOPS` only for the exact number of trusted reverse proxies.

## Resume storage

Production defaults to private S3 storage; development defaults to local storage. Configure the bucket, region, and an application role through the AWS credential chain. Keep public access blocked. Existing local resume records need the documented one-time S3 migration before moving the app to multiple servers.

## Signup challenge and testing

Signup has request throttles, a persistent OTP cap, and Cloudflare Turnstile client/server verification. Configure `VITE_TURNSTILE_SITE_KEY` in the frontend and `TURNSTILE_SECRET_KEY` plus the expected `TURNSTILE_HOSTNAME` in the backend before enabling production signup. The backend fails closed in production when the secret is absent; local development can continue without provider keys.

Focused automated tests cover throttling, wildcard escaping, and Turnstile token validation. Full database-backed integration coverage for signup/OTP, refresh-token reuse, and role authorization should run against a dedicated test database before launch.
