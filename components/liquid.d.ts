export type LiquidShape = { x: number; y: number; w: number; h: number; r: number };
export type LiquidLook = {
  /** Draw a 1px outline with an inner fill instead of a solid shape. */
  outline?: boolean;
  /** How far apart shapes still join, in pixels. Default 10. */
  blend?: number;
  /** Outline thickness in pixels. Default 1. */
  border?: number;
  /** Strength of the sheen, 0 to 1. Default 0.5. */
  gloss?: number;
  /** Where the cursor is, from the host's top-left corner. */
  light?: [number, number] | null;
  ink?: string;
  inner?: string;
  /** Ripples from rippleSet().list. */
  ripples?: { x: number; y: number; age: number }[];
  rippleReach?: number;
  rippleSwell?: number;
  /** How far across the part-fill has reached, in pixels. null for none. */
  level?: number | null;
  levelWave?: number;
  levelInk?: string;
  time?: number;
  /** Waves along the top and bottom edges. */
  wave?: { top: ArrayLike<number>; bottom: ArrayLike<number>; from: number; to: number; middle: number };
};
export function liquidSurface(
  host: HTMLElement,
  options?: { pad?: number; onLook?: () => void }
): null | { draw: (shapes: LiquidShape[], look?: LiquidLook) => void; remove: () => void };
export function rippleSet(life?: number): { list: { x: number; y: number; age: number }[]; add: (x: number, y: number) => void; step: (dt: number) => boolean };
export function reachShape(pointer: [number, number] | null, host: HTMLElement, strength?: number): LiquidShape | null;

/** A soft light on an ordinary element that follows the cursor. Returns a function that removes it. */
export function cursorLight(el: HTMLElement, options?: { gloss?: number; reach?: number; size?: number }): () => void;
