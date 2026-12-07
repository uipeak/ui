"use client";

import { forwardRef, useEffect, useId, useImperativeHandle, useRef } from "react";
import { otpInput, type OtpControl } from "./otp";
import "../tokens.css";
import "./otp.css";

export type OtpHandle = Pick<OtpControl, "set" | "clear" | "focus" | "error" | "success" | "reset">;

type Props = {
  label?: string;
  /** A short line under the boxes. */
  note?: string;
  /** How many boxes. Default 6. */
  length?: number;
  chars?: "digits" | "letters";
  /** Put a small gap after this many boxes, as in 123 456. */
  group?: number;
  /** How much the ring stretches as it moves, from 0 to 1.5. */
  stretch?: number;
  name?: string;
  disabled?: boolean;
  autoFocus?: boolean;
  variant?: "filled" | "bordered";
  size?: "sm" | "md" | "lg";
  shape?: "pill" | "rounded";
  onChange?: (code: string) => void;
  onComplete?: (code: string) => void;
  className?: string;
};

export const OtpInput = forwardRef<OtpHandle, Props>(function OtpInput(
  { label, note, length = 6, chars = "digits", group = 0, stretch, name = "code", disabled, autoFocus,
    variant = "bordered", size = "md", shape, onChange, onComplete, className = "" },
  ref,
) {
  const id = useId().replace(/:/g, "");
  const input = useRef<HTMLInputElement>(null);
  const control = useRef<OtpControl | null>(null);
  const handlers = useRef({ onChange, onComplete });
  handlers.current = { onChange, onComplete };

  useEffect(() => {
    if (!input.current) return;
    control.current = otpInput(input.current, {
      length, chars, group, stretch,
      onChange: (v) => handlers.current.onChange?.(v),
      onComplete: (v) => handlers.current.onComplete?.(v),
    });
    return () => control.current?.destroy();
  }, [length, chars, group, stretch]);

  useImperativeHandle(ref, () => ({
    set: (v) => control.current?.set(v),
    clear: () => control.current?.clear(),
    focus: () => control.current?.focus(),
    error: (o) => control.current?.error(o),
    success: () => control.current?.success(),
    reset: () => control.current?.reset(),
  }), []);

  return (
    <div className={`ui-otp ${className}`} data-variant={variant} data-size={size} data-shape={shape} data-disabled={disabled ? "" : undefined}>
      {label && <label className="ui-otp__label" htmlFor={`otp-${id}`}>{label}</label>}
      <input
        ref={input}
        id={`otp-${id}`}
        className="ui-otp__input"
        name={name}
        maxLength={length}
        inputMode={chars === "digits" ? "numeric" : "text"}
        autoComplete="one-time-code"
        disabled={disabled}
        autoFocus={autoFocus}
      />
      {note && <p className="ui-otp__note">{note}</p>}
    </div>
  );
});
