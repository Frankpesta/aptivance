---
description: Build one phase of the Aptivance build plan
argument-hint: [phase number]
---

Build phase $ARGUMENTS from `docs/16-build-plan.md`.

1. Read `docs/02-decisions.md`, the phase itself, and every doc that phase lists under "Read".
2. Check that the previous phase's exit checks still pass. If they do not, stop and report.
3. Write a short task list, then work through it in order. Keep changes inside this phase's scope.
4. For UI work, find the screen in `design/README.md`. Look at its desktop and phone screenshots, then read its source file for exact values. When it is built, take your own screenshots at 1440 and 390 pixels wide, compare them with the design, and fix the differences.
5. Write the tests the phase names. Run `pnpm typecheck && pnpm lint && pnpm test`.
6. Go through the exit checks one at a time. Say how you verified each, and say plainly which you could not verify.
7. Finish with: what was built, any default from `docs/02-decisions.md` that you relied on, and anything Franklin has to do by hand, such as adding a key.

Do not commit, deploy or change production settings unless asked.
