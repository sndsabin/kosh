import { useEffect, useRef } from "react";
import { useConfirmStore } from "../store/confirmStore";

const ConfirmDialog = () => {
  const open = useConfirmStore((state) => state.open);
  const close = useConfirmStore((state) => state.close);
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (open) {
      ref.current?.showModal();
    } else {
      ref.current?.close();
    }
  }, [open]);

  return (
    <dialog
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        close(false);
      }}
      className="bg-surface text-ink m-auto w-[calc(100%-48px)] max-w-[420px] rounded-[18px] p-[22px] shadow-[0_0_0_1px_var(--line),0_30px_60px_-20px_rgb(0_0_0/0.6)] backdrop:bg-black/55"
    >
      {open && (
        <>
          <h2 className="text-base font-semibold tracking-tight">{open.title}</h2>
          <p className="text-ink-2 mt-1.5 text-[13px] leading-relaxed break-words">{open.body}</p>

          {open.detail && <div className="mt-3">{open.detail}</div>}

          <div className="mt-4 flex justify-end gap-2">
            <button
              type="button"
              autoFocus
              onClick={() => close(false)}
              className="control px-3.5 text-[13px] font-medium"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={() => close(true)}
              className="bg-danger h-9 rounded-[10px] px-3.5 text-[13px] font-semibold text-white"
            >
              {open.actionLabel}
            </button>
          </div>
        </>
      )}
    </dialog>
  );
};

export default ConfirmDialog;
