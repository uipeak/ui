"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { quantityStepper, type QuantityOptions } from "./quantity";
import "../tokens.css";
import "./quantity.css";

type Props = {
  value: number;
  onChange: (value: number) => void;
  /** The wording at zero, for example "Add to bag". */
  children?: ReactNode;
  max?: number;
  /** Sent with a form. */
  name?: string;
  /** Motion settings: gap, speed, attract. Read when it mounts. */
  options?: Pick<QuantityOptions, "gap" | "speed" | "attract">;
  variant?: "filled" | "bordered";
  size?: "sm" | "md" | "lg";
  shape?: "pill" | "rounded";
  block?: boolean;
  className?: string;
};

export function Quantity({
  value,
  onChange,
  children = "Add",
  max = 99,
  name,
  options,
  variant = "filled",
  size = "md",
  shape,
  block = false,
  className = "",
}: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const api = useRef<ReturnType<typeof quantityStepper> | null>(null);
  const changed = useRef(onChange);
  useEffect(() => { changed.current = onChange; });

  useEffect(() => {
    if (!ref.current) return;
    api.current = quantityStepper(ref.current, { ...options, max, value, onChange: (next) => changed.current(next) });
    return () => { api.current?.destroy(); api.current = null; };
    // Motion settings are read once, when it mounts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [max]);

  // Keep it in step when the value changes from outside.
  useEffect(() => { api.current?.set(value); }, [value]);

  return (
    <div ref={ref} className={`ui-qty ${className}`} role="group" aria-label="Quantity" data-variant={variant} data-size={size} data-shape={shape} data-block={block ? "" : undefined}>
      <button className="ui-qty__add" type="button">{children}</button>
      <button className="ui-qty__step" type="button" aria-label="Remove one">
        <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8h9" /></svg>
      </button>
      <span className="ui-qty__count" suppressHydrationWarning />
      <button className="ui-qty__step" type="button" aria-label="Add one">
        <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8h9M8 3.5v9" /></svg>
      </button>
      <input type="hidden" name={name} defaultValue={value} />
    </div>
  );
}
