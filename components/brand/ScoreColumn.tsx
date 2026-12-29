import { cx } from "@/lib/cx";
import { PassLine } from "./PassLine";

type ScoreColumnProps = {
  /** 0 to 100 */
  score: number;
  passMark: number;
  /** Pixels for each point: 3.2 on a quiz result, 2.1 on the grading screen */
  scale?: number;
  className?: string;
};

/** One score against its pass mark. Put it on kola, and say the result in words beside it. */
export function ScoreColumn({ score, passMark, scale = 3.2, className }: ScoreColumnProps) {
  const passed = score >= passMark;
  return (
    <div
      role="img"
      aria-label={`${score} out of 100. The pass mark is ${passMark}.`}
      className={cx("relative flex w-[170px] items-end", className)}
      style={{ height: 100 * scale + 10 }}
    >
      <div
        aria-hidden="true"
        style={{ height: Math.max(score * scale, 60) }}
        className={cx(
          "flex w-full items-end p-3.5 text-[58px] leading-[0.9] font-bold tracking-[-0.04em] text-kola tabular-nums",
          passed ? "bg-petal" : "bg-short",
        )}
      >
        {score}
      </div>
      {/* Runs past both sides. The panel around it clips the ends */}
      <PassLine passMark={passMark} scale={scale} className="-left-20 w-[1200px]" />
    </div>
  );
}
