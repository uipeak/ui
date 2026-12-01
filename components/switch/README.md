# Switch

An on/off setting that takes effect straight away, with a liquid thumb you can drag.

## Add it

```bash
npx github:uipeak/ui add switch
```

## React

```tsx
import { Switch } from "@/components/ux/switch/Switch";

<Switch checked={updates} onChange={setUpdates}>Email me product updates</Switch>
```

## Plain HTML

See `example.html` in this folder. Link `tokens.css` and `switch.css`, then import `switch.js`.

## Options

| Name | Default | What it does |
|---|---|---|
| checked, onChange | required | The current state and what to do when it flips. |
| `children` | required | The words beside the switch. |
| `variant` | `filled` | `filled` or `bordered`. |
| `size` | `md` | `sm`, `md` or `lg`. |
| `shape` | `pill` | `pill` or `rounded`. |
| `block` | off | Label left, switch right, filling the width. |
| `disabled` | off | Shown faded and cannot be flipped. |
| `liquid` | `true` | The liquid thumb and dragging. `false` for the plain CSS switch; `{ stretch, attract }` tunes it. |

Colours, corners, height and speed come from `tokens.css`. The library site has sliders for every option and writes the code for you.
