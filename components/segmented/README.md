# Segmented Control

A small set of choices with a liquid marker. Works from the keyboard with CSS alone.

## Add it

```bash
npx github:uipeak/ui add segmented
```

## React

```tsx
import { Segmented } from "@/components/ux/segmented/Segmented";

<Segmented label="View" name="view" value={view} onChange={setView}
  options={[{ value: "list", label: "List" }, { value: "board", label: "Board" }]} />
```

## Plain HTML

See `example.html` in this folder. Link `tokens.css` and `segmented.css`, then import `segmented.js`.

## Options

| Name | Default | What it does |
|---|---|---|
| `variant` | `filled` | `filled` or `bordered`. |
| `size` | `md` | `sm`, `md` or `lg`. |
| `shape` | `pill` | `pill` or `rounded`. |
| `block` | off | Fills the width of its container. |
| `options` | required | Two to five `{ value, label, disabled? }`. |
| value, onChange | required | The current pick and what to do when it changes. |
| `fluid` | `true` | The liquid marker. `false` for the plain CSS marker; `{ lead, follow, stretch, attract, gloss, bud, gpu }` tunes it. |

Colours, corners, height and speed come from `tokens.css`. The library site has sliders for every option and writes the code for you.
