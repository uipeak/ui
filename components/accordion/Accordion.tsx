"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { accordion, type AccordionOptions } from "./accordion";
import "../tokens.css";
import "./accordion.css";

type Item = { question: ReactNode; answer: ReactNode };

type Props = {
  items: Item[];
  /** Which item starts open. Leave out for all closed. */
  defaultOpen?: number;
  /** Opening one item closes the others. Default true. */
  single?: boolean;
  /** Motion settings: speed, stretch, attract. Read when the list mounts. */
  options?: Pick<AccordionOptions, "speed" | "stretch" | "attract">;
  onToggle?: (index: number, open: boolean) => void;
  variant?: "filled" | "bordered";
  size?: "sm" | "md" | "lg";
  shape?: "pill" | "rounded";
  block?: boolean;
  className?: string;
};

export function Accordion({
  items,
  defaultOpen,
  single = true,
  options,
  onToggle,
  variant = "filled",
  size = "md",
  shape,
  block = false,
  className = "",
}: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const toggled = useRef(onToggle);
  useEffect(() => { toggled.current = onToggle; });

  useEffect(() => {
    if (!ref.current) return;
    return accordion(ref.current, { ...options, single, onToggle: (index, open) => toggled.current?.(index, open) }).destroy;
    // Motion settings are read once per list.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items.length, single]);

  return (
    <div
      ref={ref}
      className={`ui-acc ${className}`}
      data-variant={variant}
      data-size={size}
      data-shape={shape}
      data-block={block ? "" : undefined}
    >
      {items.map((item, i) => (
        // The script opens and closes these itself, so React only sets the starting state.
        <details className="ui-acc__item" key={i} open={i === defaultOpen ? true : undefined} suppressHydrationWarning>
          <summary className="ui-acc__q">
            <span>{item.question}</span>
            <span className="ui-acc__icon" aria-hidden="true" />
          </summary>
          <div className="ui-acc__panel">
            <div className="ui-acc__a">{item.answer}</div>
          </div>
        </details>
      ))}
    </div>
  );
}
