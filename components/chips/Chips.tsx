"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { mergingChips, type MergingChipsOptions } from "./chips";
import "../tokens.css";
import "./chips.css";

type Option<T extends string> = { value: T; label: ReactNode; disabled?: boolean };

type Props<T extends string> = {
  /** Read out by screen readers, and shown above the chips unless hideLabel is set. */
  label: string;
  hideLabel?: boolean;
  name: string;
  options: Option<T>[];
  value: T[];
  onChange: (value: T[]) => void;
  /** The liquid joining. Pass false for plain chips, or settings for the motion. */
  liquid?: boolean | Pick<MergingChipsOptions, "speed" | "join" | "attract">;
  variant?: "filled" | "bordered";
  size?: "sm" | "md" | "lg";
  shape?: "pill" | "rounded";
  className?: string;
};

export function Chips<T extends string>({
  label,
  hideLabel = false,
  name,
  options,
  value,
  onChange,
  liquid = true,
  variant = "filled",
  size = "md",
  shape,
  className = "",
}: Props<T>) {
  const ref = useRef<HTMLFieldSetElement>(null);

  // Motion settings are read once per list of options.
  useEffect(() => {
    if (!ref.current || !liquid) return;
    return mergingChips(ref.current, liquid === true ? undefined : liquid);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [options.length]);

  // The script redraws when a checkbox changes, so tell it when the value changes from outside.
  useEffect(() => {
    ref.current?.dispatchEvent(new Event("change"));
  }, [value]);

  const toggle = (item: T, on: boolean) => onChange(on ? [...value, item] : value.filter((v) => v !== item));

  return (
    <fieldset ref={ref} className={`ui-chips ${className}`} data-variant={variant} data-size={size} data-shape={shape}>
      <legend className={hideLabel ? "ui-sr" : undefined}>{label}</legend>
      {options.map((option) => (
        <label className="ui-chip" key={option.value}>
          <input
            type="checkbox"
            name={name}
            value={option.value}
            checked={value.includes(option.value)}
            disabled={option.disabled}
            onChange={(event) => toggle(option.value, event.target.checked)}
          />
          <span className="ui-chip__tick" aria-hidden="true">
            <svg viewBox="0 0 14 14"><path d="M2.5 7.5l3 3 6-7" /></svg>
          </span>
          {option.label}
        </label>
      ))}
    </fieldset>
  );
}
