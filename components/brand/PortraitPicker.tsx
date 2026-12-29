import { cx } from "@/lib/cx";
import { Portrait } from "./Portrait";
import { PORTRAITS, type PortraitKey } from "./portraits";

export type PickerPerson = { course: PortraitKey; label: string };

type PortraitPickerProps = {
  people: PickerPerson[];
  chosen: number;
  onChoose: (index: number) => void;
};

/** Home hero panels. The page owns the choice, because the headline changes with it. */
export function PortraitPicker({ people, chosen, onChoose }: PortraitPickerProps) {
  return (
    <div
      role="group"
      aria-label="Pick who you want to be"
      className="flex h-[clamp(440px,54vw,780px)] min-w-0 overflow-hidden"
    >
      {people.map((person, i) => (
        <button
          key={person.course}
          type="button"
          data-pane=""
          aria-pressed={i === chosen}
          aria-label={person.label}
          onClick={() => onChoose(i)}
          className={cx(
            "h-full min-w-0 basis-0 overflow-hidden -outline-offset-4",
            i === chosen ? "grow-[4.2]" : "grow",
            PORTRAITS[person.course].ground,
          )}
        >
          <Portrait course={person.course} className="size-full" eager />
        </button>
      ))}
    </div>
  );
}
