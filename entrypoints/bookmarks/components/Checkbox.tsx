import { Check, Minus } from "lucide-react";

interface Props {
  checked: boolean;
  indeterminate?: boolean;
  label: string;
  onToggle: () => void;
  className?: string;
  variant?: "plain" | "overlay";
}

const Checkbox = ({
  checked,
  indeterminate,
  label,
  onToggle,
  className = "",
  variant = "plain",
}: Props) => {
  const isActive = checked || indeterminate;

  return (
    <button
      type="button"
      role="checkbox"
      aria-label={label}
      onClick={(e) => {
        e.stopPropagation();
        onToggle();
      }}
      className={`inline-flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[5px] ${
        isActive
          ? "bg-accent text-[#04131c]"
          : variant === "overlay"
            ? "bg-black/45 shadow-[inset_0_0_0_1.5px_rgb(255_255_255/0.45)] backdrop-blur-sm"
            : "shadow-[inset_0_0_0_1.5px_var(--muted)] hover:shadow-[inset_0_0_0_1.5px_var(--ink-2)]"
      } ${className}`}
    >
      {indeterminate ? (
        <Minus size={12} strokeWidth={3.5} />
      ) : checked ? (
        <Check size={12} strokeWidth={3.5} />
      ) : null}
    </button>
  );
};

export default Checkbox;
