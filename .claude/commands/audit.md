---
description: Read-only audit of the codebase against the spec
argument-hint: [area, or "all"]
---

Audit $ARGUMENTS against the docs. Change nothing.

Check, in this order:

1. Every public Convex function has `args`, `returns` and a guard as its first line (`docs/06-backend-functions.md`).
2. The ten rules in `CLAUDE.md`. For each, find the code that enforces it and quote the file and line.
3. Every requirement ID in `docs/01-product-spec.md` for this area: built, partly built, or missing.
4. Each screen in `docs/11-screens.md` for this area has its empty, loading and error states.
5. Queries on growing tables use an index and paginate.

Report findings from most to least serious. For each give the file, the line, what goes wrong and the smallest fix.
