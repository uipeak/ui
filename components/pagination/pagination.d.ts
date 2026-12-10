export type PaginationOptions = {
  /** Number of pages. Default 10, or data-total on the element. */
  total?: number;
  /** The page shown first. Default 1, or data-page on the element. */
  page?: number;
  /** Numbers kept on each side of the current page. Default 1. */
  siblings?: number;
  /** Return a URL to render real links instead of buttons. */
  href?: ((page: number) => string) | null;
  onChange?: ((page: number) => void) | null;
};
export type PaginationControl = {
  readonly page: number;
  go: (page: number) => void;
  next: () => void;
  prev: () => void;
  /** Change the total, the page or any option. */
  set: (options: PaginationOptions) => void;
  destroy: () => void;
};
export const PAGINATION_DEFAULTS: Required<PaginationOptions>;
/** The numbers and gaps shown for a page, for example [1, "gap", 4, 5, 6, "gap", 12]. */
export function pageList(total: number, page: number, siblings?: number): (number | "gap")[];
/** Call on a nav.ui-pages. It draws the numbers and arrows inside. */
export function pagination(el: HTMLElement, options?: PaginationOptions): PaginationControl;
