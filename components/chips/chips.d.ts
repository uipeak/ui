export type MergingChipsOptions = {
  /** How quickly chips fill and join. Higher is faster. Default 12. */
  speed?: number;
  /** Chosen neighbours join into one shape. Default true. */
  join?: boolean;
  /** How far a chosen chip swells towards the cursor, in pixels. 0 turns it off. Default 3. */
  attract?: number;
  /** Called with the list of chosen values. */
  onChange?: (values: string[]) => void;
};
export function mergingChips(root: HTMLElement, options?: MergingChipsOptions): () => void;
