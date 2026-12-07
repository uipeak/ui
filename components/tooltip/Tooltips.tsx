"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { tooltips, type TooltipOptions } from "./tooltip";
import "../tokens.css";
import "./tooltip.css";

type Props = TooltipOptions & {
  /** Anything inside with a data-tip attribute gets a tooltip. */
  children: ReactNode;
  variant?: "filled" | "bordered";
  size?: "sm" | "md" | "lg";
  shape?: "pill" | "rounded";
  className?: string;
};

/** Wrap a toolbar, a row of icons or a whole page. Give each element data-tip="Its label". */
export function Tooltips({ children, delay, glide, place, gap, variant = "filled", size, shape, className = "" }: Props) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!box.current) return;
    const t = tooltips(box.current, { delay, glide, place, gap });
    // New buttons added later still get named for screen readers.
    const mo = new MutationObserver(() => t.refresh());
    mo.observe(box.current, { childList: true, subtree: true });
    return () => { mo.disconnect(); t.destroy(); };
  }, [delay, glide, place, gap]);
  return (
    <div ref={box} className={`ui-tips ${className}`} data-variant={variant} data-size={size} data-shape={shape}>
      {children}
    </div>
  );
}
