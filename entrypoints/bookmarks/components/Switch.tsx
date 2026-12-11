interface Props {
  checked: boolean;
  label: string;
  onChange: (checked: boolean) => void;
}

const Switch = ({ checked, label, onChange }: Props) => {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative h-6 w-10 shrink-0 rounded-full transition-colors ${checked ? "bg-accent" : "bg-line"}`}
    >
      <span
        className={`absolute top-[3px] h-[18px] w-[18px] rounded-full bg-white shadow transition-[left] ${checked ? "left-[19px]" : "left-[3px]"}`}
      />
    </button>
  );
};

export default Switch;
