export type PopoverReason = "trigger" | "api" | "outside" | "escape";
export type PopoverOptions = {
  /** The button. Default: the element with popovertarget pointing at this popover. */
  trigger?: HTMLElement;
  /** "bottom" (default) or "top". It flips when there is not enough room. */
  side?: "bottom" | "top";
  /** Line the panel up with the button's "center" (default), "start" or "end". */
  align?: "center" | "start" | "end";
  /** Gap between button and panel, in pixels. Default 12. */
  offset?: number;
  /** How liquid the opening is, from 0 (no neck) to 1.5. Default 1. */
  neck?: number;
  /** Called before it opens or closes, with why. cancel() stops it opening. */
  onOpenChange?: (open: boolean, details: { reason: PopoverReason; event?: Event; cancel: () => void }) => void;
};
export type PopoverControl = { open: () => void; close: () => void; destroy: () => void };
export function createPopover(popover: HTMLElement, options?: PopoverOptions): PopoverControl;
