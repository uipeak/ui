"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { createPopover, type PopoverControl, type PopoverOptions, type PopoverReason } from "./popover";
import "../tokens.css";
import "./popover.css";

type Props = {
  /** What is on the button. */
  label: ReactNode;
  /** What is in the panel. */
  children: ReactNode;
  /** Open state, if you want to control it. Leave it out and the button opens and closes it. */
  open?: boolean;
  onOpenChange?: (open: boolean, details: { reason: PopoverReason; cancel: () => void }) => void;
  variant?: "filled" | "bordered";
  size?: "sm" | "md" | "lg";
  shape?: "pill" | "rounded";
  side?: PopoverOptions["side"];
  align?: PopoverOptions["align"];
  /** How liquid the opening is (0 to 1.5) and the gap to the button in pixels. */
  motion?: { neck?: number; offset?: number };
  /** Accessible name for the button, when the label is only an icon. */
  ariaLabel?: string;
  className?: string;
  buttonClassName?: string;
};

export function Popover({
  label,
  children,
  open,
  onOpenChange,
  variant = "bordered",
  size = "md",
  shape,
  side,
  align,
  motion,
  ariaLabel,
  className = "",
  buttonClassName = "",
}: Props) {
  const id = useId().replace(/:/g, "");
  const button = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const control = useRef<PopoverControl | null>(null);
  const handler = useRef(onOpenChange);
  handler.current = onOpenChange;

  useEffect(() => {
    if (!panel.current || !button.current) return;
    control.current = createPopover(panel.current, {
      trigger: button.current,
      side,
      align,
      ...motion,
      onOpenChange: (next, details) => handler.current?.(next, details),
    });
    return () => control.current?.destroy();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (open === undefined || !panel.current) return;
    const isOpen = panel.current.matches(":popover-open");
    if (open && !isOpen) control.current?.open();
    if (!open && isOpen) control.current?.close();
  }, [open]);

  return (
    <>
      <button
        ref={button}
        type="button"
        className={`ui-popover-button ${buttonClassName}`}
        data-variant={variant}
        data-size={size}
        data-shape={shape}
        aria-label={ariaLabel}
        popoverTarget={`pop-${id}`}
      >
        {label}
      </button>
      <div ref={panel} id={`pop-${id}`} className={`ui-popover ${className}`} popover="auto" data-variant={variant} data-size={size} data-shape={shape}>
        {children}
      </div>
    </>
  );
}
