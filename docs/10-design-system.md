# Design system

## The idea

Two halves, one family.

**The public site is about people.** It answers one question: who will you be after this course? Its signature is the portraits, six working people, one for each course. Headlines name an ability: "Be the one who runs the project." The learning system stays out of sight.

**The dashboards are about reaching a standard.** Their signature is the pass line: a marigold rule that scores rise to meet and cross. It appears in the student home, quiz result and grading screen, and always means the pass mark. When modules have different pass marks it steps from column to column (T11). It is also in the logo. It does not appear elsewhere on the public site.

Everything around both stays quiet: flat colour, square blocks, one typeface.

## Colour

| Token | Hex | Use |
|---|---|---|
| `kola` | `#46122F` | Main brand colour. Hero, footer, admin sidebar, main buttons, headings on tint |
| `kola-deep` | `#2E0A1F` | Text on marigold, shadow under certificate art |
| `kola-soft` | `#6B2A4C` | Locked modules, panels on kola |
| `berry` | `#8A2C55` | Charts, link hover |
| `rose` | `#B4567D` | The module in progress |
| `blush` | `#F1C6CD` | Second tint, alternate columns |
| `petal` | `#F6E4E6` | Main tint, student sidebar, panels |
| `marigold` | `#FFB81C` | Pass line, main button on kola, one feature panel on a page |
| `lagoon` | `#1D5C63` | Public site only: the cool balance to plum. Section grounds, clothing, chart marks in artwork |
| `mist` | `#CFE3E1` | Public site only: pale partner to lagoon |
| `ink` | `#24121C` | Body text |
| `ink-soft` | `#59414D` | Supporting text |
| `ink-muted` | `#6F5A65` | Labels, dates |
| `line` | `#E9DBE0` | Row rules on white |
| `line-strong` | `#D9A3B0` | Row rules on petal |
| `field` | `#9C7F8B` | Input borders |
| `petal-ink` | `#6F3F55` | Supporting text on petal and blush |
| `rule` | `#EFE0E4` | Faint rules inside drawn work samples |
| `focus` | `#C98200` | Focus ring on light grounds. On kola, use marigold |
| `short` | `#D98AA0` | A score column below the pass mark |
| `track` | `#8E7480` | A switch that is off |
| `disabled` | `#F3EDEF` | Ground of a field that cannot be used |
| `lagoon-deep` | `#134348` | Text on mist |
| `lagoon-soft` | `#2B7078` | Lighter shapes on lagoon, in artwork |

Status colours are kept apart from the brand and always come with a word:

| State | Text | Background |
|---|---|---|
| Good | `#0E4B35` (icon `#17694A`) | `#DDF0E7` |
| Waiting | `#5C3C00` | `#FFE9B8` |
| Problem | `#7E1527` (link `#9B1C31`) | `#F9DDE1` |
| Neutral | `#59414D` | `#EFE6E9` |

**Contrast rules**

- White text goes on `kola`, `kola-soft`, `berry`, `lagoon` and `rose` only.
- Never put white text on marigold. Use `kola` or `kola-deep`.
- Never put marigold text on white or petal. On kola it is fine.
- On petal, supporting text is `petal-ink`.

The site has one light theme. A dark theme is not in scope.

```css
/* app/globals.css */
@import "tailwindcss";

@theme {
  --color-kola: #46122f;
  --color-kola-deep: #2e0a1f;
  --color-kola-soft: #6b2a4c;
  --color-berry: #8a2c55;
  --color-rose: #b4567d;
  --color-blush: #f1c6cd;
  --color-petal: #f6e4e6;
  --color-marigold: #ffb81c;
  --color-lagoon: #1d5c63;
  --color-mist: #cfe3e1;
  --color-ink: #24121c;
  --color-ink-soft: #59414d;
  --color-ink-muted: #6f5a65;
  --color-line: #e9dbe0;
  --color-line-strong: #d9a3b0;
  --color-field: #9c7f8b;
  --color-petal-ink: #6f3f55;
  --color-rule: #efe0e4;
  --color-focus: #c98200;
  --color-short: #d98aa0;
  --color-track: #8e7480;
  --color-disabled: #f3edef;
  --color-lagoon-deep: #134348;
  --color-lagoon-soft: #2b7078;
  --color-good: #0e4b35;
  --color-good-icon: #17694a;
  --color-good-bg: #ddf0e7;
  --color-wait: #5c3c00;
  --color-wait-bg: #ffe9b8;
  --color-bad: #7e1527;
  --color-bad-link: #9b1c31;
  --color-bad-bg: #f9dde1;
  --color-neutral-bg: #efe6e9;

  --font-sans: var(--font-familjen), "Trebuchet MS", sans-serif;

  --text-display: clamp(3.125rem, 6.6vw, 6.125rem);
  --text-display--line-height: 0.95;
  --text-display--letter-spacing: -0.042em;
  --text-title: clamp(2.5rem, 5.4vw, 4.75rem);
  --text-title--line-height: 1;
  --text-title--letter-spacing: -0.035em;
  --text-heading: clamp(2.125rem, 4.4vw, 3.875rem);
  --text-heading--line-height: 1.03;
  --text-heading--letter-spacing: -0.032em;
  --text-app-title: clamp(1.75rem, 3vw, 2.375rem);
  --text-app-title--line-height: 1.1;
  --text-app-title--letter-spacing: -0.025em;

  --radius-control: 4px;
}
```

This replaces Tailwind's default red for errors. Use `bad`, not `red-600`.

## Type

**Familjen Grotesk**, 400, 500, 600 and 700, for everything. Load it with `next/font/google`, `subsets: ["latin", "latin-ext"]` and `variable: "--font-familjen"`.

The `latin-ext` subset is required. The Naira sign `₦` is in that file and not in the basic one. Many popular typefaces do not have it at all and would show a mismatched symbol beside every price. If the brand font ever changes, check for `₦` (U+20A6) first.

| Use | Size | Weight |
|---|---|---|
| Home headline | `display` | 700 |
| Page titles | `title` | 700 |
| Section headings | `heading` | 700 |
| Dashboard page titles | `app-title` | 700 |
| Dashboard section headings | 22 px | 700 |
| Lead text | 19 to 20 px | 400 |
| Body | 17 px, line height 1.5 | 400 |
| Labels and buttons | 16 to 18 px | 600 |
| Smallest text | 15 px | 400 |

Keep body lines under 68 characters. Use `text-wrap: balance` on headings and `pretty` on lead text. Sentence case everywhere. Tables use `font-variant-numeric: tabular-nums` for amounts and scores.

## Space and shape

- Content width 1280 px. Page gutters `max(4vw, 20px)`.
- Section padding `clamp(72px, 9vw, 128px)`.
- Space between related things: 8, 12, 16, 24. Between groups: 32, 44, 56, 80.
- **Corners**: controls 4 px. Panels, columns and images are square. Round corners belong only to switches, the play button and seals.
- **Shadow**: only one, and it is solid. `14px 14px 0 kola` under a certificate or a work sample, because it is a sheet of paper. No blurred shadows anywhere else. Dialogs use a dark overlay.

## Components

| Component | Notes |
|---|---|
| `Button` | `primary` is kola with white text. `accent` is marigold with kola text, on kola only. `outline` is a 1.5 px kola border. `danger` is outline in `#9B1C31`. At least 44 px tall. While working it keeps its width, shows "Saving" and is disabled |
| `Field` | Label above, 600 weight. Hint below. An error replaces the hint, is linked with `aria-describedby`, and says how to fix it |
| `Switch` | A real `role="switch"`. The words beside it change with it: "View only", "Students can download" |
| `Chip` | Status only. Word plus tint, 3 px corners |
| `DataTable` | A real `<table>` with row headers. Scrolls inside its own box on phones. 2 px kola rule under the head, 1 px `line` between rows |
| `PassLine` | Props `passMark`, `label`. Positioned in the same scale as its columns |
| `ScoreColumn` | Props `score`, `state`, `passMark`. Height follows score. The number sits at the foot, clear of the line |
| `ModuleColumns` | The set. Each column is a button that explains itself below. On phones the names hide and the sentence below carries them |
| `Portrait` | One of the drawings in `design/art/`, by course. Props `course`, `crop` |
| `PortraitPicker` | Home hero. Six panels, one wide. Each is a button with `aria-pressed`. Choosing one changes the headline |
| `Frieze` | A full-width row of portraits. Decoration, so hidden from screen readers |
| `WorkSample` | A drawn page that shows what a student makes. One for each course |
| `CourseCover` | The uploaded cover, or the portrait for its course |
| `CertificateSheet` | Shared by the home page and results page. The PDF repeats its layout |
| `EmptyState` | One sentence on what goes here, one button to begin |
| `Toast` | Confirms in the same words as the button: "Publish" gives "Published". Announced with `role="status"` |
| `ConfirmDialog` | Names the thing and the effect: "Unpublish CRM Management? It leaves the catalogue. 71 enrolled students keep access." |

Put these on a `/dev/ui` page that exists only in development.

## Drawing style

Flat shapes, no outlines, light from the left. Each form has one lighter and one darker side. Seven portraits are in `design/art/`: `lead`, `ea`, `crm`, `pm`, `cust` and `prompt`, one for each course, and `tutor`. All are 400 by 640 with the face in the upper third, so a narrow crop still shows it.

- Use the SVG files with `next/image` or inline. Set `object-position: 50% 0` and check that no crop cuts a chin or a headwrap.
- Each portrait keeps its own ground: `lead` blush, `ea` petal, `crm` lagoon, `pm` marigold, `cust` mist, `prompt` berry, `tutor` mist.
- If Florence adds a course, draw a new portrait to match. Until it exists, use the plain field colour, not another course's person.
- They are illustrations, not students. **Never place a quote or a name beside one.**
- Real photographs belong in two places: Florence on the About page, and a real student beside their own quote.

Icons are inline SVG with a 2 to 3 px stroke and square ends. No icon library is needed.

## Words

### On the public site

Write about the reader's working life, not about our platform.

| Write | Not |
|---|---|
| Defend your budget in any meeting | Module 3: Budgeting |
| Leave with work you can put on the table | Includes graded assignments |
| Someone reads your work and writes back | Assignment feedback feature |
| You try again. There is no limit | Unlimited quiz attempts |

- Lead with what changes for the person, then name the course.
- Be specific enough to picture: a meeting, a client, a spreadsheet.
- **Promise ability, not outcomes.** Never promise a job, a salary, a promotion or a time to finish. The FAQ says so openly, and that honesty is part of the pitch.
- Module titles can appear on a course page, but always beside what each one lets you do.

### In the dashboards

| Say | Not |
|---|---|
| Field | Category (in the interface) |
| Module, lesson | Chapter, unit |
| Pass mark | Passing grade, threshold |
| Tries, try again | Attempts, failed |
| Grade, feedback | Evaluation |
| Learn + Live | Premium |
| Check a certificate | Verify credential |

A student who does not pass sees "Not there yet", the score, and what to do. Never the word "failed".
