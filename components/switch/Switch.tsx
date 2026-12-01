"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { liquidSwitch, type LiquidSwitchOptions } from "./switch";
import "../tokens.css";
import "./switch.css";

type Props = {
  /** The words beside the switch. Always give one: a switch on its own means nothing. */
  children: ReactNode;
  checked: boolean;
  onChange: (checked: boolean) => void;
  name?: string;
  disabled?: boolean;
  variant?: "filled" | "bordered";
  size?: "sm" | "md" | "lg";
  shape?: "pill" | "rounded";
  /** Label on the left, switch on the right, filling the width. For settings lists. */
  block?: boolean;
  /** The liquid thumb and dragging. Pass false for the plain CSS switch, or settings for the motion. */
  liquid?: boolean | Pick<LiquidSwitchOptions, "stretch" | "attract">;
  className?: string;
};

export function Switch({
  children,
  checked,
  onChange,
  name,
  disabled = false,
  variant = "filled",
  size = "md",
  shape,
  block = false,
  liquid = true,
  className = "",
}: Props) {
  const ref = useRef<HTMLLabelElement>(null);

  // Motion settings are read once, when the switch mounts.
  useEffect(() => {
    if (!ref.current || !liquid) return;
    return liquidSwitch(ref.current, liquid === true ? undefined : liquid);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // The script moves the thumb when the input changes, so tell it when the value changes from outside.
  useEffect(() => {
    ref.current?.querySelector("input")?.dispatchEvent(new Event("ui-sync"));
  }, [checked]);

  return (
    <label
      ref={ref}
      className={`ui-switch ${className}`}
      data-variant={variant}
      data-size={size}
      data-shape={shape}
      data-block={block ? "" : undefined}
    >
      <input
        className="ui-switch__input"
        type="checkbox"
        role="switch"
        name={name}
        checked={checked}
        disabled={disabled}
        onChange={(event) => onChange(event.target.checked)}
      />
      <span className="ui-switch__track"><span className="ui-switch__thumb" /></span>
      <span className="ui-switch__label">{children}</span>
    </label>
  );
}
