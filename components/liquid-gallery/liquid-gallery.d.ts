export type LiquidGalleryOptions = {
  /** How thick and lively the glass edge is, from 0 to 2. Default 1. */
  liquid?: number;
  /** How much fast movement splits the colours, from 0 to 2. Default 1. */
  split?: number;
  /** How much it overshoots when it settles, from 0 (none) to 1. Default 0.35. */
  bounce?: number;
  /** A drop of glass follows the pointer. Default true. */
  lens?: boolean;
  /** Its size, in pixels. Default 150. */
  lensSize?: number;
  /** Seconds between pictures when playing by itself; 0 for off. Default 0. */
  autoplay?: number;
  /** Called with the new picture's position. */
  onChange?: ((index: number) => void) | null;
};
export const GALLERY_DEFAULTS: Required<LiquidGalleryOptions>;
/** Pass the <div class="ui-lg"> that holds the <figure class="ui-lg__slide"> pictures. */
export function liquidGallery(root: HTMLElement, options?: LiquidGalleryOptions): {
  go: (index: number) => void;
  next: () => void;
  prev: () => void;
  set: (options: LiquidGalleryOptions) => void;
  /** Reads a picture again after its src has changed. */
  reload: (index?: number) => void;
  stop: () => void;
};
