# Private Business Diary

A private, developer-controlled business diary to manage companies, workers, official correspondence, personal notes, documents, and relationship history.

## Current status

The public production deployment is a non-functional foundation preview with illustrative sample entries only. It must not be used for real company or personal data until authentication, server-side authorization, database connectivity, private file storage, and backups have been implemented and tested.

## Stack

- Next.js 14 / React 18 / TypeScript frontend
- Vercel frontend hosting
- Cloudflare Workers API (planned)
- Cloudflare D1 structured records (schema foundation in `cloudflare/migrations`)
- Cloudflare R2 private document storage (requires R2 activation in the Cloudflare account)

## Local development

```bash
npm install
npm run dev
```

## Backend foundation

See [cloudflare/README.md](cloudflare/README.md) for the security and import workflow. The initial D1 schema includes companies, workers, correspondence, diary notes, document metadata, and reviewable PDF import jobs.

## Security rules

- Never commit production records, passwords, API tokens, or other secrets.
- Do not make the R2 bucket public.
- Enforce owner authorization on every server-side API route.
- Keep PDF extraction in a review queue; do not silently create or link records.
- Enable backups and test restoration before real data is entered.
