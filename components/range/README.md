# Range Slider

Pick a number by dragging, with a value bubble that rises out of the thumb like liquid.

## Add it

```bash
npx github:uipeak/ui add range
```

## React

```tsx
import { Range } from "@/components/ux/range/Range";

<Range label="Monthly budget" value={budget} onChange={setBudget} min={0} max={500} step={10} format={(v) => "$" + v} />
```

## Plain HTML

See `example.html` in this folder. Link `tokens.css` and `range.css`, then import `range.js`.

## Options

| Name | Default | What it does |
|---|---|---|
| `label` | required | The words above the slider. |
| value, onChange | required | The current number and what to do when it changes. |
| min, max, step | `0`, `100`, `1` | The range and the size of each step. |
| `format` | the number | Turns the number into the text shown. |
| `options.rise` | `30` | How high the bubble rises, in pixels. |
| `options.trail` | `180` | How closely the bubble follows. Lower trails further. |
| `options.attract` | `true` | The thumb swells as the cursor comes near. |
| `variant` | `filled` | `filled` or `bordered`. |
| `size` | `md` | `sm`, `md` or `lg`. |
| `block` | off | Fills the width of its container. |

Colours, corners, height and speed come from `tokens.css`. The library site has sliders for every option and writes the code for you.
