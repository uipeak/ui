"use client";

import { useEffect, useRef } from "react";
import { pagination, type PaginationControl } from "./pagination";
import "../tokens.css";
import "./pagination.css";

type Props = {
  total: number;
  /** The current page. Leave it out to let the component keep its own. */
  page?: number;
  defaultPage?: number;
  onChange?: (page: number) => void;
  siblings?: number;
  /** Return a URL to render real links, for example (p) => `/blog?page=${p}`. */
  href?: (page: number) => string;
  label?: string;
  variant?: "filled" | "bordered";
  size?: "sm" | "md" | "lg";
  shape?: "pill" | "rounded";
  className?: string;
};

export function Pagination({ total, page, defaultPage = 1, onChange, siblings = 1, href, label = "Pages", variant = "filled", size, shape, className = "" }: Props) {
  const box = useRef<HTMLElement>(null), ctl = useRef<PaginationControl | null>(null), cb = useRef(onChange);
  cb.current = onChange;
  useEffect(() => {
    if (!box.current) return;
    ctl.current = pagination(box.current, { total, page: page ?? defaultPage, siblings, href, onChange: (p) => cb.current?.(p) });
    return () => ctl.current?.destroy();
  }, [total, siblings]);
  useEffect(() => { if (page !== undefined && ctl.current && ctl.current.page !== page) ctl.current.set({ page }); }, [page]);
  return <nav ref={box} className={`ui-pages ${className}`} aria-label={label} data-variant={variant} data-size={size} data-shape={shape} />;
}
