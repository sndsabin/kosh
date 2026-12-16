import type { ButtonHTMLAttributes, ReactNode } from "react";

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  title: string;
  children: ReactNode;
  danger?: boolean;
  size?: "sm" | "md";
}

const IconButton = ({ title, children, danger, size = "md", className = "", ...rest }: Props) => {
  return (
    <button
      type="button"
      aria-label={title}
      title={title}
      className={`inline-flex shrink-0 items-center justify-center rounded-lg ${
        size === "sm" ? "h-[26px] w-[26px]" : "h-8 w-8"
      } ${
        danger
          ? "text-red-500 hover:bg-red-500/10 dark:text-red-400"
          : "text-ink-2 hover:bg-hover hover:text-ink"
      } ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
};

export default IconButton;
