export type TagsOptions = {
  /** The most tags allowed. 0 (default) means no limit. */
  max?: number;
  /** The same tag twice is not added; the existing one bounces. Default true. */
  unique?: boolean;
  onChange?: ((values: string[]) => void) | null;
};
export type TagsControl = {
  readonly values: string[];
  /** Returns false when it was empty, a repeat, or over the limit. */
  add: (text: string) => boolean;
  remove: (text: string) => void;
  clear: () => void;
  destroy: () => void;
};
export const TAGS_DEFAULTS: Required<TagsOptions>;
/** Call on a .ui-tags box that holds one text input. */
export function tagInput(el: HTMLElement, options?: TagsOptions): TagsControl | null;
