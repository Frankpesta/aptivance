"use client";
import { Fragment, useEffect, useRef, useState } from "react";
import { cx } from "@/lib/cx";
import { PassLine } from "./PassLine";

// The same six states as convex/lib/progression.ts
export type ModuleColumnState =
  "passed" | "locked" | "awaiting_grade" | "retry" | "in_progress" | "open";

export type ModuleColumn = {
  id: string;
  name: string;
  state: ModuleColumnState;
  /** Best score when passed, latest score when trying again */
  score?: number;
  passMark: number;
  /** One sentence: "2 of 4 lessons done", "Opens when you pass Teams" */
  note: string;
};

const SCALE = 2.8;
const LOCKED_HEIGHT = 62;
const OPEN_HEIGHT = 130;
const SCROLLS_AFTER = 12;

function height({ state, score }: ModuleColumn): number {
  if (score !== undefined) return Math.max(score * SCALE, LOCKED_HEIGHT);
  return state === "locked" ? LOCKED_HEIGHT : OPEN_HEIGHT;
}

function colour({ state }: ModuleColumn, index: number): string {
  if (state === "passed") return cx("text-kola", index % 2 ? "bg-blush" : "bg-petal");
  if (state === "retry") return "bg-short text-kola";
  if (state === "locked") return "bg-kola-soft text-white";
  return "bg-rose text-white";
}

type ModuleColumnsProps = { label: string; modules: ModuleColumn[]; currentId: string };

/** Every module in a course against the pass line. Sits on kola, inside a panel that clips. */
export function ModuleColumns({ label, modules, currentId }: ModuleColumnsProps) {
  const [chosenId, setChosenId] = useState(currentId);
  const scroller = useRef<HTMLUListElement>(null);
  const scrolls = modules.length > SCROLLS_AFTER;

  // Bring the current module into view. Moves only this list, never the page
  useEffect(() => {
    const list = scroller.current;
    const column = list?.querySelector<HTMLElement>("[data-current]");
    if (!list || !column) return;
    list.scrollLeft = column.offsetLeft - (list.clientWidth - column.offsetWidth) / 2;
  }, [currentId]);

  const chosen = modules.find((m) => m.id === chosenId) ?? modules[0];
  if (!chosen) return null;

  const marks = new Set(modules.map((m) => m.passMark));
  const sharedMark = marks.size === 1 ? chosen.passMark : null;

  return (
    <div className="flex flex-col gap-[30px]">
      {/* The line sits outside the list, so it stays put while the columns scroll under it */}
      <div className="relative">
        <ul
          ref={scroller}
          role="list"
          aria-label={label}
          className={cx(
            "relative flex h-[300px] items-end gap-[clamp(4px,0.7vw,10px)]",
            scrolls && "[scrollbar-width:none] overflow-x-auto",
          )}
        >
          {modules.map((module, i) => (
            <li
              key={module.id}
              data-current={module.id === currentId || undefined}
              className={cx(
                "relative flex h-full flex-1 items-end",
                scrolls ? "min-w-[84px]" : "min-w-0",
              )}
            >
              <button
                type="button"
                aria-pressed={module.id === chosen.id}
                onClick={() => setChosenId(module.id)}
                style={{ height: height(module) }}
                className={cx(
                  "flex w-full flex-col justify-end overflow-hidden px-[clamp(3px,0.8vw,12px)] py-2.5 text-left leading-[1.2] outline-offset-2",
                  colour(module, i),
                  module.id === chosen.id && "shadow-[inset_0_-6px_0_var(--color-marigold)]",
                )}
              >
                {module.score !== undefined && (
                  <strong className="text-[clamp(16px,1.9vw,26px)] tabular-nums">
                    {module.score}
                  </strong>
                )}
                {/* On a phone the name is too narrow to read, so only screen readers get it here */}
                <span className="truncate text-[clamp(15px,1.1vw,16px)] font-medium max-sm:sr-only">
                  {module.name}
                </span>
                <span className="sr-only">, {module.note}</span>
              </button>
              {sharedMark === null && (
                <Fragment>
                  <PassLine passMark={module.passMark} scale={SCALE} className="inset-x-0" />
                  <span
                    aria-hidden="true"
                    style={{ bottom: module.passMark * SCALE + 6 }}
                    className={cx(
                      "pointer-events-none absolute right-1 text-[15px] font-semibold tabular-nums",
                      height(module) > module.passMark * SCALE + 6 ? "text-kola" : "text-marigold",
                    )}
                  >
                    {module.passMark}
                  </span>
                </Fragment>
              )}
            </li>
          ))}
        </ul>
        {sharedMark !== null && (
          <PassLine
            passMark={sharedMark}
            scale={SCALE}
            label={`Pass mark ${sharedMark}`}
            className="-inset-x-[60px]"
          />
        )}
      </div>
      <p aria-live="polite" className="text-[18px]">
        <strong>{chosen.name}.</strong>{" "}
        <span className="text-petal">
          {chosen.note}.{sharedMark === null && ` Pass mark ${chosen.passMark}.`}
        </span>
      </p>
    </div>
  );
}
