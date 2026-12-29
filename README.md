# Aptivance LMS

Single-creator learning platform: Next.js 16, React 19, Tailwind 4 and Convex. Start with `CLAUDE.md` and `docs/00-start-here.md`.

## Run it

You need Node 22 or newer, and pnpm.

1. `pnpm install`
2. `pnpm exec convex dev --once`: sign in, then create or choose the project. It writes `.env.local` and pushes the schema.
3. `pnpm exec convex run dev/seed:run`: adds the six sample courses, plans and students. Development only.
4. `pnpm dev`: starts Convex and Next.js together at http://localhost:3000

Shared components and their states: http://localhost:3000/dev/ui (development only).

## Check it

```bash
pnpm typecheck && pnpm lint && pnpm test
pnpm exec playwright install chromium   # once
pnpm test:e2e
```

## Settings

`.env.example` lists every name. Next.js values go in `.env.local`. Convex values are set with `pnpm exec convex env set NAME value`. Never commit a real value.

`convex/_generated` is committed on purpose, so types and CI work without a deployment.
