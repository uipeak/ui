"use client";

import { useEffect, useId, useRef } from "react";
import { rating, type RatingControl } from "./rating";
import "../tokens.css";
import "./rating.css";

type Props = {
  /** The chosen number of stars. Leave it out to let the component keep its own value. */
  value?: number;
  defaultValue?: number;
  onChange?: (value: number) => void;
  /** How many stars. Default 5. */
  max?: number;
  /** What is being rated, read out by screen readers. */
  label?: string;
  /** The form field name. */
  name?: string;
  clearable?: boolean;
  variant?: "filled" | "bordered";
  size?: "sm" | "md" | "lg";
  className?: string;
};

export function Rating({ value, defaultValue = 0, onChange, max = 5, label = "Rating", name, clearable = true, variant = "filled", size, className = "" }: Props) {
  const box = useRef<HTMLFieldSetElement>(null), ctl = useRef<RatingControl | null>(null), auto = useId(), cb = useRef(onChange);
  cb.current = onChange;
  useEffect(() => {
    if (!box.current) return;
    ctl.current = rating(box.current, { clearable, onChange: (v) => cb.current?.(v) });
    return () => ctl.current?.destroy();
  }, [clearable, max]);
  useEffect(() => { if (value !== undefined) ctl.current?.set(value); }, [value]);
  return (
    <fieldset ref={box} className={`ui-rate ${className}`} data-variant={variant} data-size={size}>
      <legend className="ui-sr">{label}</legend>
      {Array.from({ length: max }, (_, i) => (
        <label key={i}>
          <input type="radio" name={name || auto} value={i + 1} defaultChecked={(value ?? defaultValue) === i + 1} />
          <span className="ui-sr">{i + 1} {i ? "stars" : "star"}</span>
        </label>
      ))}
    </fieldset>
  );
}
