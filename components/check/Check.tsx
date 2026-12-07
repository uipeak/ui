"use client";

import { Children, createContext, useContext, useEffect, useId, useRef, type ReactNode } from "react";
import { checkboxes, radioGroup } from "./check";
import "../tokens.css";
import "./check.css";

type Look = { variant?: "filled" | "bordered"; size?: "sm" | "md" | "lg"; shape?: "pill" | "rounded" };
const LookContext = createContext<Look>({});

function Tick() {
  return (
    <span className="ui-check__box">
      <svg viewBox="0 0 16 16" aria-hidden="true">
        <path className="ui-check__tick" pathLength={1} d="M3.5 8.5l3 3 6-7" />
        <path className="ui-check__dash" d="M4.5 8h7" />
      </svg>
    </span>
  );
}

type CheckboxProps = Look & {
  checked?: boolean;
  defaultChecked?: boolean;
  /** Shows a dash: some of the things this stands for are ticked. */
  indeterminate?: boolean;
  onChange?: (checked: boolean) => void;
  name?: string;
  value?: string;
  disabled?: boolean;
  /** A short line under the label. */
  hint?: ReactNode;
  children: ReactNode;
  className?: string;
};

export function Checkbox({ checked, defaultChecked, indeterminate, onChange, name, value, disabled, hint, children, className = "", ...look }: CheckboxProps) {
  const group = useContext(LookContext);
  const { variant = "bordered", size, shape } = { ...group, ...look };
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => { if (input.current) input.current.indeterminate = !!indeterminate; }, [indeterminate]);
  return (
    <label className={`ui-check ${className}`} data-variant={variant} data-size={size} data-shape={shape}>
      <input
        ref={input}
        className="ui-check__input"
        type="checkbox"
        name={name}
        value={value}
        disabled={disabled}
        checked={checked}
        defaultChecked={defaultChecked}
        onChange={(e) => onChange?.(e.target.checked)}
      />
      <Tick />
      <span className="ui-check__label">
        {children}
        {hint && <span className="ui-check__hint">{hint}</span>}
      </span>
    </label>
  );
}

type ListProps = Look & {
  /** Adds an "All" checkbox at the top that ticks the rest. */
  allLabel?: ReactNode;
  /** Drag across the checkboxes to tick them all. Default true. */
  paint?: boolean;
  children: ReactNode;
  className?: string;
};

/** A list of checkboxes you can drag across to tick. The ticked state stays in your own state. */
export function CheckboxList({ allLabel, paint = true, children, className = "", ...look }: ListProps) {
  const list = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!list.current) return;
    const c = checkboxes(list.current, { paint });
    return () => c.destroy();
  }, [paint, Children.count(children)]);
  const { variant = "bordered", size, shape } = look;
  return (
    <LookContext.Provider value={look}>
      <div ref={list} className={`ui-check-list ${className}`}>
        {allLabel && (
          <label className="ui-check" data-all="" data-variant={variant} data-size={size} data-shape={shape}>
            <input className="ui-check__input" type="checkbox" />
            <Tick />
            <span className="ui-check__label">{allLabel}</span>
          </label>
        )}
        {children}
      </div>
    </LookContext.Provider>
  );
}

export type RadioOption = { value: string; label: ReactNode; hint?: ReactNode; disabled?: boolean };
type RadioProps = Look & {
  legend?: ReactNode;
  name?: string;
  options: RadioOption[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  /** How far the dot stretches as it flows, from 0 to 1.5. */
  stretch?: number;
  /** Options side by side instead of stacked. */
  row?: boolean;
  className?: string;
};

export function RadioGroup({ legend, name, options, value, defaultValue, onChange, stretch, row, className = "", variant = "bordered", size, shape }: RadioProps) {
  const auto = useId().replace(/:/g, "");
  const group = useRef<HTMLFieldSetElement>(null);
  const handler = useRef(onChange);
  handler.current = onChange;
  useEffect(() => {
    if (!group.current) return;
    const g = radioGroup(group.current, { stretch });
    return () => g.destroy();
  }, [stretch, options.length]);
  return (
    <fieldset ref={group} className={`ui-radio-group ${className}`} data-variant={variant} data-size={size} data-shape={shape} data-row={row ? "" : undefined}>
      {legend && <legend>{legend}</legend>}
      {options.map((o) => (
        <label className="ui-radio" key={o.value}>
          <input
            className="ui-radio__input"
            type="radio"
            name={name || `radio-${auto}`}
            value={o.value}
            disabled={o.disabled}
            checked={value === undefined ? undefined : value === o.value}
            defaultChecked={defaultValue === undefined ? undefined : defaultValue === o.value}
            onChange={() => handler.current?.(o.value)}
          />
          <span className="ui-radio__ring" />
          <span className="ui-radio__label">
            {o.label}
            {o.hint && <span className="ui-check__hint">{o.hint}</span>}
          </span>
        </label>
      ))}
    </fieldset>
  );
}
