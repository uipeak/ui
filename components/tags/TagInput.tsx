"use client";

import { useEffect, useRef } from "react";
import { tagInput } from "./tags";
import "../tokens.css";
import "./tags.css";

type Props = {
  /** The tags to start with. */
  defaultValue?: string[];
  onChange?: (values: string[]) => void;
  /** The form field name. The form receives the tags joined by commas. */
  name?: string;
  /** Names the field for screen readers. Or point a <label htmlFor> at id. */
  label?: string;
  id?: string;
  placeholder?: string;
  max?: number;
  unique?: boolean;
  variant?: "filled" | "bordered";
  size?: "sm" | "md" | "lg";
  shape?: "pill" | "rounded";
  className?: string;
};

export function TagInput({ defaultValue = [], onChange, name, label, id, placeholder = "Add a tag", max = 0, unique = true, variant = "filled", size, shape, className = "" }: Props) {
  const box = useRef<HTMLDivElement>(null), cb = useRef(onChange);
  cb.current = onChange;
  useEffect(() => {
    if (!box.current) return;
    const t = tagInput(box.current, { max, unique, onChange: (v) => cb.current?.(v) });
    return () => t?.destroy();
  }, [max, unique]);
  return (
    <div ref={box} className={`ui-tags ${className}`} data-variant={variant} data-size={size} data-shape={shape}>
      <input type="text" id={id} name={name} aria-label={label} placeholder={placeholder} defaultValue={defaultValue.join(", ")} autoComplete="off" enterKeyHint="done" />
    </div>
  );
}
