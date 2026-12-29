"use client";
import { useEffect, useId, useRef, type ReactNode } from "react";
import { Button } from "./Button";

type DialogProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
};

/** The browser's own modal dialog, which traps focus, closes on Escape and gives focus back. */
export function Dialog({ open, onClose, title, children, footer }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(event) => {
        // Only the overlay is the dialog element itself. Everything inside is a child
        if (event.target === ref.current) onClose();
      }}
      className="m-auto w-[min(560px,calc(100vw-40px))] bg-white p-0 text-ink backdrop:bg-kola-deep/70 motion-safe:open:animate-[dialog-in_180ms_ease-out]"
    >
      <div className="flex flex-col gap-5 p-[clamp(22px,4vw,34px)]">
        <h2 id={titleId} className="text-[25px] leading-[1.15] font-bold tracking-[-0.02em]">
          {title}
        </h2>
        <div>{children}</div>
        {footer && <div className="flex flex-wrap justify-end gap-2.5">{footer}</div>}
      </div>
    </dialog>
  );
}

type ConfirmDialogProps = {
  open: boolean;
  onCancel: () => void;
  onConfirm: () => void;
  /** Names the thing: "Unpublish CRM Management?" */
  title: string;
  /** Says what will happen: "It leaves the catalogue. 71 enrolled students keep access." */
  effect: string;
  /** Repeats the verb: "Unpublish" */
  confirmText: string;
  cancelText?: string;
  danger?: boolean;
  busy?: boolean;
};

export function ConfirmDialog({
  open,
  onCancel,
  onConfirm,
  title,
  effect,
  confirmText,
  cancelText = "Cancel",
  danger = false,
  busy = false,
}: ConfirmDialogProps) {
  return (
    <Dialog
      open={open}
      onClose={onCancel}
      title={title}
      footer={
        <>
          <Button variant="outline" onClick={onCancel}>
            {cancelText}
          </Button>
          <Button variant={danger ? "danger" : "primary"} busy={busy} onClick={onConfirm}>
            {confirmText}
          </Button>
        </>
      }
    >
      <p>{effect}</p>
    </Dialog>
  );
}
