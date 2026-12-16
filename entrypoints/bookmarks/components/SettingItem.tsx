import type { ReactNode } from "react";

interface Props {
  title: string;
  description: string;
  children: ReactNode;
}

const SettingItem = ({ title, description, children }: Props) => {
  return (
    <div className="flex items-center gap-4 py-4 shadow-[inset_0_-1px_0_var(--line)]">
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium">{title}</p>
        <p className="text-muted mt-0.5 text-[12.5px]">{description}</p>
      </div>
      {children}
    </div>
  );
};

export default SettingItem;
