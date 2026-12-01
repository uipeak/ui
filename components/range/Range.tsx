"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { liquidRange, type LiquidRangeOptions } from "./range";
import "../tokens.css";
import "./range.css";

type Props = {
  /** The words above the slider. */
  label: ReactNode;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  /** Turns the number into the text shown, for example (v) => "$" + v. */
  format?: (value: number) => string;
  name?: string;
  disabled?: boolean;
  /** Motion settings: rise, trail, attract. Read when the slider mounts. */
  options?: Pick<LiquidRangeOptions, "rise" | "trail" | "attract">;
  variant?: "filled" | "bordered";
  size?: "sm" | "md" | "lg";
  block?: boolean;
  className?: string;
};

export function Range({
  label,
  value,
  onChange,
  min = 0,
  max = 100,
  step = 1,
  format,
  name,
  disabled = false,
  options,
  variant = "filled",
  size = "md",
  block = false,
  className = "",
}: Props) {
  const id = useId();
  const ref = useRef<HTMLDivElement>(null);
  const api = useRef<ReturnType<typeof liquidRange> | null>(null);
  const shown = useRef(format);
  useEffect(() => { shown.current = format; });

  useEffect(() => {
    if (!ref.current) return;
    api.current = liquidRange(ref.current, { ...options, format: (v) => (shown.current ? shown.current(v) : String(v)) });
    return () => { api.current?.destroy(); api.current = null; };
    // Motion settings are read once, when the slider mounts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keep the drawing in step when the value changes from outside.
  useEffect(() => { api.current?.set(value); }, [value, min, max]);

  return (
    <div ref={ref} className={`ui-range ${className}`} data-variant={variant} data-size={size} data-block={block ? "" : undefined}>
      <div className="ui-range__top">
        <label className="ui-range__label" htmlFor={id}>{label}</label>
        <output className="ui-range__value" htmlFor={id} />
      </div>
      <div className="ui-range__box">
        <input
          className="ui-range__input"
          id={id}
          type="range"
          name={name}
          min={min}
          max={max}
          step={step}
          value={value}
          disabled={disabled}
          onChange={(event) => onChange(+event.target.value)}
        />
      </div>
    </div>
  );
}
