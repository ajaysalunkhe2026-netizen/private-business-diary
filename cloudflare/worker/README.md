# Private Business Diary Worker API

This Worker is the private API foundation for the Next.js diary application.

## Bindings and configuration

Create a D1 binding named `DB` pointing to the Private Business Diary database. Configure these Worker variables:

- `ACCESS_TEAM_DOMAIN`: Cloudflare Access team hostname, without `https://`.
- `ACCESS_AUD`: the Access application's AUD tag.
- `ALLOWED_ORIGIN`: the exact HTTPS origin of the diary frontend.

The Worker expects Cloudflare Access JWTs in the `CF_Authorization` cookie or an Authorization Bearer header. JWT signature, issuer and audience are verified against the Access JWKS. Do not deploy with missing Access settings; requests other than the public health check fail closed.

## Endpoints

- `GET /health`: public, non-sensitive service check.
- `GET /companies?q=...`: authenticated company search/list (up to 100).
- `POST /companies`: authenticated company creation.
- `GET /workers?q=...`: authenticated worker search/list (up to 100).
- `POST /workers`: authenticated worker creation with company validation.

All SQL values use bound parameters. Responses are marked `no-store`. CORS only permits the exact configured frontend origin.

## Before deployment

1. Configure Cloudflare Access and its application audience.
2. Add the D1 binding `DB` for database `private-business-diary` (ID: `752e3460-b632-47d4-9abf-1ff98b54c0e4`).
3. Set the three environment variables above.
4. Install dependencies and run `npm run typecheck`.
5. Deploy to a dedicated Worker name for this project and verify unauthenticated requests return 401 and authenticated owner requests work.

R2 is not yet enabled in the Cloudflare account. File upload endpoints are intentionally not implemented until private R2 storage is enabled and configured. Do not store real data until Access, the API and private storage are fully verified.
