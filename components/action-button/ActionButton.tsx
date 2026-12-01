"use client";

import { useEffect, useRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { actionButton, liveButton, type ActionButtonOptions, type LiveButtonOptions } from "./action-button";
import "../tokens.css";
import "./action-button.css";

type Props = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onClick" | "children"> & {
  /** The async work to run. Reject or throw to show the retry state. */
  onAction: () => Promise<unknown>;
  children: ReactNode;
  variant?: "filled" | "bordered";
  size?: "sm" | "md" | "lg";
  shape?: "pill" | "rounded";
  block?: boolean;
  loadingLabel?: ReactNode;
  successLabel?: ReactNode;
  errorLabel?: ReactNode;
  /** Timings: spinnerDelay, minBusy, hold. Read once, when the button mounts. */
  options?: ActionButtonOptions;
  /** Rolling letters, progress fill and echo. Pass false to turn them off, or settings for them. */
  live?: boolean | LiveButtonOptions;
};

export function ActionButton({
  onAction,
  children,
  variant = "filled",
  size = "md",
  shape,
  block = false,
  loadingLabel = "Saving",
  successLabel = "Saved",
  errorLabel = "Try again",
  options,
  live = true,
  className = "",
  ...rest
}: Props) {
  const ref = useRef<HTMLButtonElement>(null);
  const action = useRef(onAction);
  useEffect(() => { action.current = onAction; });

  useEffect(() => {
    if (!ref.current) return;
    const stopAction = actionButton(ref.current, () => action.current(), options);
    const stopLive = live ? liveButton(ref.current, live === true ? undefined : live) : undefined;
    return () => { stopAction(); stopLive?.(); };
    // Timings are read once, when the button mounts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <button
      ref={ref}
      type="button"
      className={`ui-btn ${className}`}
      data-variant={variant}
      data-size={size}
      data-shape={shape}
      data-block={block ? "" : undefined}
      data-state="idle"
      {...rest}
    >
      <span className="ui-btn__face" data-face="idle">{children}</span>
      <span className="ui-btn__face" data-face="loading">
        <span className="ui-btn__spin" />
        {loadingLabel}
      </span>
      <span className="ui-btn__face" data-face="success">
        <svg className="ui-btn__icon ui-btn__icon--check" viewBox="0 0 16 16" aria-hidden="true">
          <path pathLength={1} d="M3.5 8.5l3 3 6-7" />
        </svg>
        {successLabel}
      </span>
      <span className="ui-btn__face" data-face="error">
        <svg className="ui-btn__icon" viewBox="0 0 16 16" aria-hidden="true">
          <path d="M12.6 8a4.6 4.6 0 1 1-1.4-3.3M12.6 2.6v2.6H10" />
        </svg>
        {errorLabel}
      </span>
    </button>
  );
}
