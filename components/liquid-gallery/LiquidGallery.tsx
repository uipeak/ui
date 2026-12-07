"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { liquidGallery, type LiquidGalleryOptions } from "./liquid-gallery";
import "./liquid-gallery.css";

export type GalleryPicture = { src: string; title?: string; text?: string; alt?: string };

type Props = {
  pictures: GalleryPicture[];
  /** Shape of the frame, such as "1 / 1", "4 / 5" or "16 / 10". */
  ratio?: string;
  /** Corner radius, in pixels. */
  radius?: number;
  options?: LiquidGalleryOptions;
  label?: string;
  className?: string;
  style?: CSSProperties;
};

export function LiquidGallery({ pictures, ratio, radius, options, label = "Gallery", className = "", style }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const opts = JSON.stringify({ ...options, onChange: undefined });
  useEffect(() => {
    if (!ref.current) return;
    const gallery = liquidGallery(ref.current, options);
    return () => gallery.stop();
    // Rebuild when the pictures or settings change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pictures.map((p) => p.src).join("|"), opts]);
  const vars = { ...(ratio ? { "--ui-lg-ratio": ratio } : {}), ...(radius != null ? { "--ui-lg-r": radius + "px" } : {}), ...style } as CSSProperties;
  return (
    <div ref={ref} className={`ui-lg ${className}`} aria-label={label} style={vars}>
      <div className="ui-lg__track">
        {pictures.map((p) => (
          <figure className="ui-lg__slide" key={p.src}>
            <img src={p.src} alt={p.alt ?? p.title ?? ""} />
            {(p.title || p.text) && (
              <figcaption>
                {p.title && <b>{p.title}</b>}
                {p.text && <span>{p.text}</span>}
              </figcaption>
            )}
          </figure>
        ))}
      </div>
    </div>
  );
}
