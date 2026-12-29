# Start here

This pack turns the Aptivance PRD (Draft v1, 26 December 2026) into documents Claude Code can build from.

## Set up

1. Create an empty repository and copy everything in this pack into its root.
2. Open the repository in Claude Code. `CLAUDE.md` loads by itself.
3. Run `/phase 0`. Review the result, commit, then run `/phase 1`, and so on.

Each phase in `16-build-plan.md` ends with checks. Do not move on until they pass.

## What is in the pack

| File | Purpose |
|---|---|
| `CLAUDE.md` | Standing rules for Claude Code |
| `.claude/commands/phase.md` | The `/phase` command |
| `.claude/commands/audit.md` | The `/audit` command, a read-only review against the spec |
| `design/` | The 27 screens as screenshots and source files, and the portraits. Start with `design/README.md` |
| `docs/01-product-spec.md` | Every requirement with its ID, source and status |
| `docs/02-decisions.md` | Open questions, the default used for each, and who confirms it |
| `docs/03-architecture.md` | System shape, folders, routes, environment variables |
| `docs/04-data-model.md` | Full Convex schema |
| `docs/05-auth.md` | Custom authentication |
| `docs/06-backend-functions.md` | Every Convex function and who may call it |
| `docs/07-learning-rules.md` | Unlocking, quizzes, grading, certificates |
| `docs/08-payments.md` | Paystack |
| `docs/09-emails.md` | Resend and React Email |
| `docs/10-design-system.md` | Colour, type, spacing, components |
| `docs/11-screens.md` | Every screen, its data and its states |
| `docs/12-motion.md` | GSAP |
| `docs/13-media.md` | Video and files |
| `docs/14-analytics-seo.md` | Traffic, dashboard numbers, SEO, speed budgets |
| `docs/15-quality.md` | Tests, security, accessibility |
| `docs/16-build-plan.md` | Phases, tasks and exit checks |
| `docs/17-launch-handover.md` | Launch, ownership transfer, training, support |
| `docs/18-courses.md` | The six courses, with draft copy for each page |
| `docs/reference/PRD.md` | The original PRD, unchanged |

## Which document wins

1. A written agreement with Florence
2. `02-decisions.md`
3. `01-product-spec.md`
4. The other docs
5. The design files

The six course titles are real. Everything else in the design (what each course teaches, people, prices, dates) is a draft or a sample. Seed them in development only.
