import { pluralize } from "@/lib/formatter";

import Checkbox from "./Checkbox";
import { Trash2 } from "lucide-react";

interface Props {
  visible: number;
  selected: number;
  allSelected: boolean;
  onToggle: () => void;
  onDelete: () => void;
  onClear: () => void;
}

const SelectionBar = ({ visible, selected, allSelected, onToggle, onDelete, onClear }: Props) => {
  const active = selected > 0;

  return (
    <div
      role="toolbar"
      className={`-mb-2.5 flex min-h-11 flex-wrap items-center gap-2.5 rounded-xl py-1 pr-1.5 pl-2.5 ${active ? "bg-accent/8" : ""}`}
    >
      <label className="flex cursor-pointer items-center gap-2.5 text-[13px]">
        <Checkbox
          checked={allSelected}
          indeterminate={active && !allSelected}
          label="Select all"
          onToggle={onToggle}
        />
        Select all
      </label>

      <span className="text-muted text-[13px]">
        {active ? (
          <>
            <span className="text-accent-ink font-semibold">{selected}</span> of {visible} selected
          </>
        ) : (
          <>
            {visible} {pluralize(visible, "bookmark")}
          </>
        )}
      </span>

      {active && (
        <>
          <div className="ml-auto flex items-center gap-1">
            <button
              type="button"
              onClick={onDelete}
              className="flex h-8 items-center gap-1.5 rounded-lg bg-red-500/12 px-3 text-[13px] font-medium text-red-600 hover:bg-red-500/20 dark:text-red-400"
            >
              <Trash2 size={13} />
              Delete
            </button>

            <button
              type="button"
              onClick={onClear}
              className="text-ink-2 hover:bg-hover h-8 rounded-lg px-3 text-[13px]"
            >
              Clear
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default SelectionBar;
