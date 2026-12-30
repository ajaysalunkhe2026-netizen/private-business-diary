# Private Business Diary — backend foundation

This project is the Private Business Diary only. The current Next.js frontend remains on Vercel while the private data API is planned for Cloudflare Workers.

## Data services
- D1: structured company, worker, correspondence, diary, document metadata and import-review records.
- R2: private PDF and attachment objects. Do not expose the bucket publicly.
- Worker API: authenticated server-side operations and short-lived upload/download authorization.
- Authentication: must be enforced server-side before any real data is entered. Do not rely on hidden UI or client-side checks.

## Initial schema
Apply `migrations/0001_initial.sql` to a newly created D1 database only after reviewing the target account/database. The schema deliberately stores extracted PDF rows as reviewable drafts; imports must not silently create or link records before owner confirmation.

## Import safety
1. Upload file to private object storage.
2. Extract selectable PDF text; use OCR only for scanned pages.
3. Store extraction output in an import job.
4. Normalize names/phone numbers and suggest company/worker matches.
5. Show preview and duplicates/uncertain matches.
6. Write accepted records only after explicit owner confirmation.

## Security requirements
- No public R2 bucket or permanent public object URLs.
- Validate file type, size and content; generate object keys server-side.
- Enforce owner authorization on every API route.
- Use parameterized D1 statements.
- Keep secrets in platform secret stores, never in Git.
- Add encrypted backups and a restore test before production use.

## Current account setup blocker
R2 activation was not enabled in the connected Cloudflare account during the initial audit. Enable R2 in the Cloudflare dashboard before creating the private bucket. No paid feature should be enabled without owner approval.
