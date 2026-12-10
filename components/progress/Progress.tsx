"use client";

import { useEffect, useRef } from "react";
import { progress, steps, type ProgressControl, type StepsControl } from "./progress";
import "../tokens.css";
import "./progress.css";

type Look = { variant?: "filled" | "bordered"; size?: "sm" | "md" | "lg"; shape?: "pill" | "rounded"; className?: string };

type ProgressProps = Look & {
  /** 0 to 100, or null when the length of the wait is not known. */
  value: number | null;
  /** What is in progress, read out by screen readers. */
  label: string;
  /** Show the number beside the bar. Default true. */
  showValue?: boolean;
  onDone?: () => void;
};
export function Progress({ value, label, showValue = true, onDone, variant = "filled", size, shape, className = "" }: ProgressProps) {
  const box = useRef<HTMLDivElement>(null), ctl = useRef<ProgressControl | null>(null), done = useRef(onDone);
  done.current = onDone;
  useEffect(() => {
    if (!box.current) return;
    ctl.current = progress(box.current, { value: value ?? 0, onDone: () => done.current?.() });
    return () => ctl.current?.destroy();
  }, []);
  useEffect(() => { ctl.current?.set(value); }, [value]);
  return (
    <div ref={box} className={`ui-progress ${className}`} aria-label={label} data-variant={variant} data-size={size} data-shape={shape}>
      <div className="ui-progress__track"><div className="ui-progress__bar" /></div>
      {showValue && <span className="ui-progress__num" />}
    </div>
  );
}

type StepsProps = Look & {
  /** The step names, in order. */
  items: string[];
  /** Which step is current, counted from 1. One more than the number of steps means all done. */
  step: number;
  label?: string;
};
export function Steps({ items, step, label = "Progress", variant = "filled", size, shape, className = "" }: StepsProps) {
  const box = useRef<HTMLOListElement>(null), ctl = useRef<StepsControl | null>(null);
  useEffect(() => {
    if (!box.current) return;
    ctl.current = steps(box.current, { step });
    return () => ctl.current?.destroy();
  }, [items.join("|")]);
  useEffect(() => { ctl.current?.set(step); }, [step]);
  return (
    <ol ref={box} className={`ui-steps ${className}`} aria-label={label} data-variant={variant} data-size={size} data-shape={shape} key={items.join("|")}>
      {items.map((name) => <li key={name}>{name}</li>)}
    </ol>
  );
}
