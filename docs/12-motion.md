# Motion

GSAP with ScrollTrigger, on public pages only. Motion here supports one idea: the change from before to after. If a movement does not show that, or respond to something the visitor did, leave it out.

`design/Main.dc.html` has a working version of these scenes. Press Play on the Home screen to see them.

## Budget

| Rule | Limit |
|---|---|
| Animated properties | `transform` and `opacity` only. Never `width`, `height`, `top`, `filter`, `box-shadow` or `clip-path` on scroll |
| GSAP download | Core, ScrollTrigger and Flip only, loaded after the page is interactive |
| Main thread during scroll | No long task over 50 ms on a mid-range Android phone |
| Layout shift caused by motion | 0 |
| Largest Contentful Paint | The hero headline. It is never animated |
| Pinned sections | None |

## Rules

1. **Everything is visible without JavaScript.** Write finished styles in CSS. GSAP animates *from* another position. Never put `opacity: 0` in the CSS for something GSAP will reveal.
2. **Respect reduced motion.** Wrap every scene in `gsap.matchMedia()` with `(prefers-reduced-motion: no-preference)`. People with it on get the finished page, not a shorter animation.
3. **Never take over scrolling.** No snapping between sections.
4. **Phones get less.** Load animations and simple reveals only. No pinning.
5. **Clean up.** Use `useGSAP` with a `scope`. It reverts everything when the component goes away.
6. **Scrub for anything tied to scrolling**, so it follows the finger both ways. Use `scrub: 0.6`, not `true`, for a little weight.
7. **Do not fade up every section.** Most sections should simply be there.

## Set-up

```ts
// components/motion/gsap.ts
"use client";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export const MOTION_OK = "(prefers-reduced-motion: no-preference)";
export const DESKTOP_MOTION_OK = "(min-width: 900px) and (prefers-reduced-motion: no-preference)";
export { gsap, ScrollTrigger, useGSAP };
```

Sections stay Server Components. A small client component wraps the part that moves and finds its parts by `data-` attribute:

```tsx
// components/motion/HeroMotion.tsx
"use client";
import { useRef, type ReactNode } from "react";
import { gsap, MOTION_OK, useGSAP } from "./gsap";

export function HeroMotion({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap
          .timeline({ defaults: { ease: "power3.out" } })
          .from("[data-pane] img", {
            yPercent: 100,
            duration: 1,
            stagger: 0.09,
            clearProps: "transform",
          });
      });
    },
    { scope: root },
  );

  return <div ref={root}>{children}</div>;
}
```

## Scenes

### 1. Home hero, on load

The six portraits rise into their panels, one after another. Under 1.5 seconds. **This one is CSS, not GSAP**: GSAP loads after the page is interactive, so the finished portraits would show, vanish and rise again. Use `@keyframes` with only a `from` step, inside `prefers-reduced-motion: no-preference`. The `HeroMotion` code above shows the wrapper pattern for the scroll scenes. The headline, text and buttons do not move. Panels keep their ground colour while a picture loads, so nothing flashes or shifts.

### 2. Home hero, on choosing a person

This answers a click, so it matters more than any scroll effect. The chosen panel widens and the others narrow, and the headline ending changes.

The design animates `flex-grow` with CSS. That causes layout work on each frame. In the build, use GSAP's Flip plugin so only transforms move:

```tsx
const state = Flip.getState("[data-pane]");
flushSync(() => setChosen(index));
Flip.from(state, { duration: 0.55, ease: "power3.out", nested: true });
```

Counter-scale the picture inside each panel, or the faces will stretch. If that is not smooth on a mid-range phone, change the panels at once with no movement there. Swap the headline words at once. Do not type them out letter by letter. With reduced motion on, everything changes at once.

Do not rotate through people automatically.

### 3. Same Monday

Each "after" sentence slides in from the right as its row arrives. The "before" sentence stays still. The contrast is the point.

```tsx
gsap.utils.toArray<HTMLElement>("[data-after]").forEach((el) => {
  gsap.from(el, {
    x: 90,
    ease: "none",
    scrollTrigger: { trigger: el, start: "top bottom", end: "top 62%", scrub: 0.6 },
  });
});
```

### 4. Work on the table

The six pages start as a stack and spread out. This is the one scene to spend time on. Desktop only. On phones the pages are a row to swipe.

```tsx
mm.add(DESKTOP_MOTION_OK, () => {
  gsap.utils.toArray<HTMLElement>("[data-sheet]").forEach((el, i) => {
    gsap.from(el, {
      x: (2.5 - i) * 100,
      y: 60,
      rotation: (i - 2.5) * 8,
      ease: "none",
      scrollTrigger: { trigger: "[data-papers]", start: "top 90%", end: "top 35%", scrub: 0.6 },
    });
  });
});
```

It must finish by the time the heading is readable, so pages never cover their own captions.

### 5. Where a skill can take you

The four drawings rise from the foot of their panels. `y: 110` to `0`, scrubbed.

### 6. Certificate

Straightens from 14 degrees to 3 as it reaches the middle. `y: 70` to `0`.

### 7. Course page

The hero portrait rises once on load, in CSS like scene 1. The work sample turns from 12 degrees to 4 as it arrives. Nothing else moves.

### Other pages

The frieze on About rises once on load, in CSS like scene 1. Courses, prices, contact and the certificate check have no scroll motion.

## Dashboards

CSS only.

- Pressing a button, hover, focus: 120 ms.
- A column changing height when a grade arrives: `transform: scaleY`, 400 ms, ease-out.
- **The one celebration**: when a student passes a module, the column rises over the line and the next one unlocks. 700 ms, once, on the result screen only.
- Panels and dialogs open in 180 ms.

## Smooth scrolling

Leave Lenis out at first. Native scrolling is quicker on the phones most students will use. If Franklin wants it on desktop, load it only there and only with motion allowed, drive it from `gsap.ticker`, call `ScrollTrigger.update` on its scroll event, and check that Page Down, the space bar, anchor links and find-in-page still work.

## Before a scene is done

- [ ] Finished page is complete with JavaScript off
- [ ] Finished page is complete with reduced motion on, including when it is switched on while the page is open
- [ ] Scrolling fast to the bottom and back leaves everything in place
- [ ] Reloading half-way down looks right
- [ ] Going to another page and back does not double anything. Check `ScrollTrigger.getAll().length`
- [ ] `ScrollTrigger.refresh()` runs after fonts load (`document.fonts.ready`), if any trigger sits below text
- [ ] Tested with 4x CPU slowdown and on one real Android phone
- [ ] No layout shift in Lighthouse
