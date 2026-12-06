"use client";

import { useEffect, useId, useRef } from "react";
import { createSelect, type SelectControl, type SelectOptions } from "./select";
import "../tokens.css";
import "./select.css";

export type SelectOption = { value: string; label: string; hint?: string; disabled?: boolean };

type Props = {
  label?: string;
  options: SelectOption[];
  /** The picked value, if you want to control it. */
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  name?: string;
  disabled?: boolean;
  variant?: "filled" | "bordered";
  size?: "sm" | "md" | "lg";
  shape?: "pill" | "rounded";
  /** Fill the width of the container. */
  block?: boolean;
  /** How liquid the opening is (0 to 1.5) and how far the marker reaches to the cursor (0 to 1). */
  motion?: Pick<SelectOptions, "unfold" | "attract" | "maxHeight">;
  className?: string;
};

export function Select({
  label,
  options,
  value,
  defaultValue,
  onChange,
  name,
  disabled,
  variant = "bordered",
  size = "md",
  shape,
  block,
  motion,
  className = "",
}: Props) {
  const id = useId().replace(/:/g, "");
  const select = useRef<HTMLSelectElement>(null);
  const control = useRef<SelectControl | null>(null);
  const handler = useRef(onChange);
  handler.current = onChange;

  useEffect(() => {
    if (!select.current) return;
    control.current = createSelect(select.current, { ...motion, onChange: (v) => handler.current?.(v) });
    return () => control.current?.destroy();
    // Rebuild when the list of options changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [options.map((o) => o.value + o.label).join("|")]);

  useEffect(() => {
    if (value !== undefined) control.current?.set(value);
  }, [value]);

  return (
    <div className={`ui-select ${className}`} data-variant={variant} data-size={size} data-shape={shape} data-block={block ? "" : undefined}>
      {label && <label className="ui-select__label" htmlFor={`sel-${id}`}>{label}</label>}
      <select
        ref={select}
        id={`sel-${id}`}
        className="ui-select__native"
        name={name}
        disabled={disabled}
        defaultValue={value ?? defaultValue}
        onChange={(e) => handler.current?.(e.target.value)}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value} data-hint={o.hint} disabled={o.disabled}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}
