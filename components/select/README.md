# Dropdown Select

Pick one option from a list. The list unfolds out of the field around your current choice, a liquid marker follows the pointer, and picking folds the list back into the field. It is a real `<select>` underneath, so it submits with a form and works before any script runs.

## Add it

```bash
npx github:uipeak/ui add select
```

## React

```tsx
import { Select } from "@/components/ux/select/Select";

<Select
  label="Country"
  options={[
    { value: "in", label: "India", hint: "+91" },
    { value: "us", label: "United States", hint: "+1" },
  ]}
  value={country}
  onChange={setCountry}
/>
```

## Plain HTML

See `example.html`. Put a normal `<select>` inside `<div class="ui-select">` and call `createSelect()` on it.

## Options

| Name | Default | What it does |
|---|---|---|
| `data-variant` | `bordered` (React) | `filled`: a white field that floats. `bordered`: drawn with a 1px line. |
| `data-size` | `md` | `sm`, `md` or `lg`. |
| `data-shape` | `pill` | `pill` or `rounded`. |
| `data-block` | off | Fills the width of its container. |
| `data-hint` | none | On an option: a short note on the right, such as a code or a price. |
| `unfold` | `1` | How liquid the opening is, from 0 (a plain fade) to 1.5. |
| `attract` | `0.25` | How far the marker reaches towards the cursor. |
| `maxHeight` | `320` | Tallest the list gets before it scrolls, in pixels. |
| `onChange` | none | Called with the new value. The select also fires a normal `change` event. |

Keyboard: Enter, Space or the arrow keys open it; arrows, Home, End and typing letters move; Enter or Space picks; Esc closes without changing anything. Groups (`<optgroup>`) and unavailable options (`disabled`) work as in a normal select. People who ask for reduced motion get a plain fade.
