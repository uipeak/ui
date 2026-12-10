# Progress Bar and Steps

Two small pieces. The bar fills on a spring, so it moves like liquid in a tube instead of jumping, and turns into a tick when it is full. The steps show where someone is in a short process: the line fills first, then the next dot lights up. Both read correctly without the script.

## Add it

```bash
npx github:uipeak/ui add progress
```

## React

```tsx
import { Progress, Steps } from "@/components/ux/progress/Progress";

<Progress label="Uploading photos" value={percent} />
<Steps items={["Cart", "Address", "Payment", "Done"]} step={2} />
```

## Plain HTML

See `example.html`.

## Options

| Name | Default | What it does |
|---|---|---|
| `data-variant` | `filled` | `filled` for solid shapes, `bordered` for outlines. |
| `data-size` | `md` | `sm`, `md` or `lg`. |
| `bar.set(value)` | | 0 to 100, or `null` when the length of the wait is not known. |
| `onDone` | none | Called when the bar reaches 100. |
| `flow.set(step)` | | The current step, counted from 1. One more than the number of steps means all done. |
| `onChange` | none | Called with the new step. |

The bar is a real `progressbar` for screen readers, and each step says whether it is done or current. People who ask for reduced motion get changes without the spring.
