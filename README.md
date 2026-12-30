# Private Business Diary

A private, developer-controlled business diary to manage companies, workers, official correspondence, personal notes, documents, and relationship history.

## Foundation preview

This repository contains the responsive Next.js UI foundation. The current public deployment is a **non-functional demo preview** with illustrative sample entries only. It does not contain real user data, authentication, database writes, file uploads, or privileged developer operations.

## Stack
- Next.js 14 / React 18 / TypeScript
- Tailwind CSS
- Supabase (planned: Auth, PostgreSQL, private Storage)
- Vercel deployment

## Local development

```bash
npm install
npm run dev
```

## Security roadmap

Before entering real company or personal information, configure Supabase Auth, enforce server-side authorization and PostgreSQL RLS, use private Storage buckets with short-lived signed URLs, and set up independent encrypted backups. Developer access must be separate from owner access. Never commit secrets or production data to this public repository.
