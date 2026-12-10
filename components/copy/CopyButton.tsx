"use client";

import { useEffect, useRef } from "react";
import { copyButton } from "./copy";
import "../tokens.css";
import "./copy.css";

type Props = {
  /** The text to copy. */
  text: string;
  /** The label. Default "Copy". */
  children?: string;
  /** What it says after copying. Default "Copied". */
  copied?: string;
  /** A round button with only the icon. Give it a label for screen readers. */
  iconOnly?: boolean;
  label?: string;
  reset?: number;
  onCopy?: (text: string) => void;
  variant?: "filled" | "bordered";
  size?: "sm" | "md" | "lg";
  shape?: "pill" | "rounded";
  className?: string;
};

export function CopyButton({ text, children = "Copy", copied = "Copied", iconOnly, label, reset, onCopy, variant = "filled", size, shape, className = "" }: Props) {
  const btn = useRef<HTMLButtonElement>(null), latest = useRef({ text, onCopy });
  latest.current = { text, onCopy };
  useEffect(() => {
    if (!btn.current) return;
    const c = copyButton(btn.current, { text: () => latest.current.text, reset, onCopy: (t) => latest.current.onCopy?.(t) });
    return () => c.destroy();
  }, [reset]);
  return (
    <button ref={btn} type="button" className={`ui-copy ${className}`} data-variant={variant} data-size={size} data-shape={shape}
      data-icon-only={iconOnly ? "" : undefined} data-copied={copied} aria-label={iconOnly ? label || children : undefined}>
      {!iconOnly && <span className="ui-copy__label"><span>{children}</span></span>}
    </button>
  );
}
