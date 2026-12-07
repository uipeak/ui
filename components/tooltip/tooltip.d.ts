export type TooltipOptions = {
  /** How long to point before it shows, in milliseconds. Default 450. */
  delay?: number;
  /** Glide between neighbours instead of hiding and showing again. Default true. */
  glide?: boolean;
  /** "top" (default) or "bottom". An element's own data-tip-place wins. */
  place?: "top" | "bottom";
  /** Space between the element and the tooltip, in pixels. Default 8. */
  gap?: number;
};
export type TooltipControl = {
  /** Shows the tooltip for an element with data-tip. */
  show: (el: HTMLElement) => void;
  hide: () => void;
  /** Call after adding elements with data-tip. */
  refresh: () => void;
  destroy: () => void;
};
/** One tooltip for every element with data-tip inside the container. */
export function tooltips(container: HTMLElement, options?: TooltipOptions): TooltipControl;
