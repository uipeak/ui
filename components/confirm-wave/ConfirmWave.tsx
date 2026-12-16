"use client";

import { useEffect, useRef } from "react";
import { confirmWave, type ConfirmWaveOptions } from "./confirm-wave";
import "../tokens.css";
import "./confirm-wave.css";

type Props = Omit<ConfirmWaveOptions, "action" | "layer"> & {
  /** Your payment, save or send. The wave fires when it resolves; if it rejects, the card shakes once. */
  action: () => Promise<unknown> | unknown;
  /** The words on the button before it is pressed. */
  label: string;
  /** What goes in the card above the button. */
  children?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
};

export function ConfirmWave({ action, label, children, className = "", style, ...options }: Props) {
  const root = useRef<HTMLDivElement>(null), latest = useRef(action);
  latest.current = action;
  useEffect(() => {
    const wave = confirmWave(root.current!, { ...options, action: () => latest.current() });
    return () => wave?.stop();
    // The options are read once. Remount the component to change them.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <div ref={root} className={`ui-cw ${className}`} style={style}>
      <div className="ui-cw__in">
        {children}
        <button className="ui-cw__go" type="button">{label}</button>
      </div>
    </div>
  );
}
