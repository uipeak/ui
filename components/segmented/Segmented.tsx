"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { fluidSegmented, type FluidSegmentedOptions } from "./segmented";
import "../tokens.css";
import "./segmented.css";

type Option<T extends string> = {
  value: T;
  label: ReactNode;
  disabled?: boolean;
};

type Props<T extends string> = {
  /** Read out by screen readers, for example "View". */
  label: string;
  /** Shared by the radio buttons. Must be unique on the page. */
  name: string;
  /** Two to five options. */
  options: Option<T>[];
  value: T;
  onChange: (value: T) => void;
  variant?: "filled" | "bordered";
  size?: "sm" | "md" | "lg";
  shape?: "pill" | "rounded";
  block?: boolean;
  /** The liquid marker and drag to pick. Pass false for the plain CSS marker, or settings for the motion. */
  fluid?: boolean | FluidSegmentedOptions;
  className?: string;
};

export function Segmented<T extends string>({
  label,
  name,
  options,
  value,
  onChange,
  variant = "filled",
  size = "md",
  shape,
  block = false,
  fluid = true,
  className = "",
}: Props<T>) {
  const ref = useRef<HTMLDivElement>(null);
  // Motion settings are read once, when the control mounts.
  useEffect(() => {
    if (!ref.current || !fluid) return;
    return fluidSegmented(ref.current, fluid === true ? undefined : fluid);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      ref={ref}
      className={`ui-seg ${className}`}
      role="radiogroup"
      aria-label={label}
      data-variant={variant}
      data-size={size}
      data-shape={shape}
      data-block={block ? "" : undefined}
    >
      {options.map((option) => (
        <label key={option.value}>
          <input
            type="radio"
            name={name}
            value={option.value}
            checked={option.value === value}
            disabled={option.disabled}
            onChange={() => onChange(option.value)}
          />
          <span>{option.label}</span>
        </label>
      ))}
    </div>
  );
}

// Use
// const [view, setView] = useState<"list" | "board">("list");
// <Segmented label="View" name="view" value={view} onChange={setView}
//   options={[{ value: "list", label: "List" }, { value: "board", label: "Board" }]} />
