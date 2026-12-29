# Aptivance LMS

Single-creator learning platform: Next.js 16, React 19, Tailwind 4 and Convex. Start with `CLAUDE.md` and `docs/00-start-here.md`.

## Run it

You need Node 22 or newer, and pnpm.

1. `pnpm install`
2. `pnpm exec convex dev --once`: sign in, then create or choose the project. The first time, it stops and says `SITE_URL` is not set. That is expected.
3. `node scripts/generate-auth-keys.mjs --dev`: makes the sign-in keys for your deployment. Once only.
4. `pnpm exec convex dev --once` again: this time it finishes with "Convex functions ready!".
5. `pnpm exec convex run dev/seed:run`: adds the six sample courses, plans and students. Development only.
6. `pnpm dev`: starts Convex and Next.js together at http://localhost:3000

## Sign in while developing

The sample people have no passwords until you give them one:

```bash
pnpm exec convex run dev/accounts:setPassword '{"email":"owner@example.com","password":"choose your own"}'
```

No email is sent outside production. Read them, with their links, like this:

```bash
pnpm exec convex run dev/outbox:latest '{"to":"you@example.com"}'
```

In Windows PowerShell, write `\"` for each `"` inside the braces. Git Bash needs no change.

Shared components and their states: http://localhost:3000/dev/ui (development only).

## Check it

```bash
pnpm typecheck && pnpm lint && pnpm test
pnpm exec playwright install chromium   # once
pnpm test:e2e
```

The browser tests make accounts at `e2e-...@example.com` on your dev deployment and remove them afterwards. Without a deployment, the sign-in tests skip themselves.

## Settings

`.env.example` lists every name. Next.js values go in `.env.local`. Convex values are set with `pnpm exec convex env set NAME value`. Never commit a real value.

`convex/_generated` is committed on purpose, so types and CI work without a deployment.
