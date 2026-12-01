"use client";

import { useEffect, useRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { holdConfirm, type HoldConfirmOptions } from "./hold-confirm";
import "../tokens.css";
import "./hold-confirm.css";

type Props = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onClick" | "children"> & {
  /** Runs once, when the button has been held until full. */
  onConfirm: () => unknown | Promise<unknown>;
  /** The wording at rest. Say what holding does, for example "Hold to delete". */
  children: ReactNode;
  /** Shown after a quick tap. */
  hintLabel?: ReactNode;
  /** Shown once it is done. */
  doneLabel?: ReactNode;
  /** Shown to screen-reader and switch users, who press twice instead of holding. */
  againLabel?: ReactNode;
  /** Timings and wave size. Read once, when the button mounts. */
  options?: HoldConfirmOptions;
  variant?: "filled" | "bordered";
  size?: "sm" | "md" | "lg";
  shape?: "pill" | "rounded";
  block?: boolean;
};

export function HoldConfirm({
  onConfirm,
  children,
  hintLabel = "Keep holding",
  doneLabel = "Done",
  againLabel = "Press again to confirm",
  options,
  variant = "filled",
  size = "md",
  shape,
  block = false,
  className = "",
  ...rest
}: Props) {
  const ref = useRef<HTMLButtonElement>(null);
  const confirm = useRef(onConfirm);
  useEffect(() => { confirm.current = onConfirm; });

  useEffect(() => {
    if (!ref.current) return;
    return holdConfirm(ref.current, () => confirm.current(), options);
    // Timings are read once, when the button mounts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <button
      ref={ref}
      type="button"
      className={`ui-hold ${className}`}
      data-variant={variant}
      data-size={size}
      data-shape={shape}
      data-block={block ? "" : undefined}
      data-state="idle"
      {...rest}
    >
      <span className="ui-hold__face" data-face="idle">{children}</span>
      <span className="ui-hold__face" data-face="hint">{hintLabel}</span>
      <span className="ui-hold__face" data-face="again">{againLabel}</span>
      <span className="ui-hold__face" data-face="done">
        <svg className="ui-hold__icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7" /></svg>
        {doneLabel}
      </span>
    </button>
  );
}
