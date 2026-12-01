# Action Button

A button that shows the wait, stops double submits and confirms the result in place.

## Add it

```bash
npx github:uipeak/ui add action-button
```

## React

```tsx
import { ActionButton } from "@/components/ux/action-button/ActionButton";

<ActionButton variant="filled" onAction={() => saveProfile()}>Save changes</ActionButton>
```

## Plain HTML

See `example.html` in this folder. Link `tokens.css` and `action-button.css`, then import `action-button.js`.

## Options

| Name | Default | What it does |
|---|---|---|
| `variant` | `filled` | `filled` or `bordered`. |
| `size` | `md` | `sm`, `md` or `lg`. |
| `shape` | `pill` | `pill` or `rounded`. |
| `block` | off | Fills the width of its container. |
| `onAction` | required | Your async work. Throw to show the retry state. |
| loadingLabel, successLabel, errorLabel | Saving, Saved, Try again | The words for each state. |
| `options.spinnerDelay` | `150` | Milliseconds before loading shows. |
| `options.minBusy` | `500` | Loading stays at least this long. |
| `options.hold` | `1600` | How long success shows. |
| `live` | `true` | Rolling letters, progress fill and echo. `false` turns them off; `{ estimate, light }` tunes them. |

Colours, corners, height and speed come from `tokens.css`. The library site has sliders for every option and writes the code for you.
