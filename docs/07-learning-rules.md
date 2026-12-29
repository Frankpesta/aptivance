# Learning rules

How modules open, how work is marked, and when a certificate is issued. All of it lives in `convex/lib/progression.ts` as plain functions with unit tests. Queries and mutations load data and call them.

## Module state

The state is worked out, never stored. The only stored fact is a row in `modulePasses`.

Take the course's **published** modules in order. For each:

| State | When |
|---|---|
| `passed` | A `modulePasses` row exists |
| `locked` | Not passed, and any earlier module is not passed |
| `awaiting_grade` | Open, and the latest submission has not been graded |
| `retry` | Open, and the latest attempt or submission did not pass |
| `in_progress` | Open, and at least one lesson is started or done |
| `open` | Open, nothing started |

Check in that order and use the first match. `passed` comes first so that adding or moving a module never locks something a student has already passed.

```ts
export type ModuleState = "passed" | "locked" | "awaiting_grade" | "retry" | "in_progress" | "open";

export type ModuleFacts = {
  moduleId: string;
  passed: boolean;
  awaitingGrade: boolean;
  lastTryFailed: boolean;
  startedAnyLesson: boolean;
};

export function moduleStates(modulesInOrder: ModuleFacts[]): Map<string, ModuleState> {
  const result = new Map<string, ModuleState>();
  let earlierAllPassed = true;
  for (const m of modulesInOrder) {
    let state: ModuleState;
    if (m.passed) state = "passed";
    else if (!earlierAllPassed) state = "locked";
    else if (m.awaitingGrade) state = "awaiting_grade";
    else if (m.lastTryFailed) state = "retry";
    else if (m.startedAnyLesson) state = "in_progress";
    else state = "open";
    result.set(m.moduleId, state);
    if (!m.passed) earlierAllPassed = false;
  }
  return result;
}
```

A locked module shows its title and what opens it. It never shows lesson content, files or questions, and `getLesson` refuses it on the server.

## When a module is passed

| Module has | Passed when |
|---|---|
| A quiz | An attempt scores at or above the pass mark |
| An assignment | A submission is graded at or above the pass mark |
| Neither | Every published lesson is done (`D12`) |

Students can take the quiz before finishing every lesson. The page tells them how many remain. The PRD asks for proof of passing, not proof of watching.

`recordPass(enrollmentId, moduleId, score, via)` is the only code that writes `modulePasses`. It:

1. Returns early if the row exists, updating `bestScore` if the new score is higher.
2. Inserts the row.
3. Adds a notification that the next module is open.
4. If every published module is now passed, sets the enrolment to `completed` and schedules `certificates.issue`.

All of that is one mutation, so a student can never be passed but stuck.

## Quizzes

1. `startAttempt` returns the open attempt or makes one. It copies the questions and pass mark into `snapshot`.
2. The browser receives the snapshot **without** `correctOptionIds` and `explanation`. Shuffle options with a seed from the attempt ID, so a refresh keeps the order.
3. Each answer is saved as it is chosen.
4. `submitAttempt` marks the snapshot. An empty question scores 0. The student is asked to confirm if any are empty.
5. The result shows the score against the pass mark and which questions were right.

**Marking**: a question is right only if the chosen set equals the correct set. There are no part marks. `score = Math.round((points earned / total points) * 100)`. Compare the rounded score with the pass mark, so what the student sees is what decides.

**After a fail**: say which questions were wrong, not what the right answers were. **After a pass**: show the right answers and explanations.

**Question checks when an admin saves**: a prompt, 2 to 8 options, no two options the same, at least 1 point. `single` and `boolean` have exactly one right answer. `multiple` has at least one, and the student sees "Choose all that apply".

If the admin edits a quiz while someone is taking it, that attempt finishes on its own copy.

## Assignments

1. The student writes an answer, attaches files, or both. At least one is needed.
2. `submitAssignment` copies the pass mark and puts the work in the grading queue. While it waits, the student can read it but not change it.
3. The admin enters a score from 0 to 100 and feedback. Feedback is required when the work does not pass.
4. `release` writes the grade, calls `recordPass` if it passed, emails the student, and logs who graded it.
5. If it did not pass, the student can submit again. Earlier tries stay visible to both.

The admin can correct a released grade. Raising it to a pass opens the next module. Lowering it below the pass mark changes the record but does **not** close a module that is already open. The screen says so before saving.

## When a course changes under a student

| Change | What happens |
|---|---|
| New module added before their position | It shows as open. Modules they have passed stay passed. The module they are on locks until they pass the new one, so the admin sees "12 students are part way through" and is offered "add at the end" |
| New module added after they finished | The certificate stays valid. The module opens as extra material |
| Module set to draft | It leaves the outline. If every remaining module is passed, the course completes |
| Pass mark raised | Applies to new attempts only |
| Course unpublished | It leaves the catalogue. Enrolled students keep access |

## Certificates

`certificates.issue(enrollmentId)` runs only when the enrolment is `completed`, its plan includes a certificate, and the student's email is verified. If the email is not verified, it stops. Confirming the email runs it again.

**ID format**: `APT-XXXX-XXXX`, eight characters from `23456789ABCDEFGHJKMNPQRSTUVWXYZ`. There is no 0, O, 1, I or L, because people will type these by hand. That gives about 850 billion combinations. Generate it in an action with `crypto.getRandomValues`, taking care to avoid modulo bias, and check it is unused in the mutation. Try again on a clash.

**PDF**: `@react-pdf/renderer` in a Node action. A4 landscape, Familjen Grotesk embedded from a local TTF, layout as in `design/Results.dc.html`. It carries the student's name, course title, issue date, ID and a QR code to `/verify/<code>`. Save it to R2 and store the key. Long names shrink to fit one line, down to 24 pt, then wrap to two.

**Checking**: `/verify` normalises what is typed. It trims, upper-cases, and adds missing dashes. It returns the name, course, issue date and whether it is valid, and nothing else. A revoked certificate says "This certificate was withdrawn" with the date and no reason. Verify pages are `noindex`, so names do not end up in search results.

## Tests that must exist

- Every row in the module state table, including a new first module added after a pass.
- A score of 69.5 rounds to 70 and passes a pass mark of 70. The screen also says 70.
- The browser's quiz data contains no `correctOptionIds` at any depth.
- Submitting the same attempt twice marks it once.
- Passing the last module issues one certificate, even when two submissions land together.
- `getLesson`, `playbackToken` and `materialUrl` all refuse a locked module.
