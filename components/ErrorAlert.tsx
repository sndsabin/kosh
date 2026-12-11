import { useEffect, useState } from "react";
import { CircleAlert, X } from "lucide-react";

interface Props {
  message: string;
  className?: string;
  onDismiss?: () => void;
}

const TIME_DELAY = 5000; // 5s

const ErrorAlert = ({ message, className = "", onDismiss }: Props) => {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    setIsVisible(true);

    const timer = setTimeout(() => {
      setIsVisible(false);
      onDismiss?.();
    }, TIME_DELAY);

    return () => clearTimeout(timer);
  }, [message]);

  if (!isVisible) {
    return null;
  }

  return (
    <div
      role="alert"
      className={`flex items-center gap-3 rounded-xl bg-red-500/10 py-2 pr-2 pl-3.5 text-[13px] text-red-700 dark:text-red-300 ${className}`}
    >
      <CircleAlert size={16} className="shrink-0" />
      <p className="min-w-0 flex-1 leading-5">{message}</p>
      <button
        type="button"
        aria-label="Dismiss error"
        onClick={() => {
          setIsVisible(false);
          onDismiss?.();
        }}
        className="rounded-md p-1.5 hover:bg-red-500/10"
      >
        <X size={14} />
      </button>
    </div>
  );
};

export default ErrorAlert;
