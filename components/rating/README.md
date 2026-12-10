# Star Rating

Stars that fill like liquid. Point along them and the level flows from star to star; choose one and the stars bounce in turn. Underneath it is a group of real radio buttons, so it works in a form, with the arrow keys, and with screen readers.

## Add it

```bash
npx github:uipeak/ui add rating
```

## React

```tsx
import { Rating } from "@/components/ux/rating/Rating";

<Rating label="Rate this recipe" defaultValue={4} onChange={(value) => save(value)} />
```

## Plain HTML

See `example.html`. One radio per star inside a `fieldset.ui-rate`; the script draws the stars.

## Options

| Name | Default | What it does |
|---|---|---|
| `data-variant` | `filled` | `filled` for soft solid stars, `bordered` for line stars. |
| `data-size` | `md` | `sm`, `md` or `lg`. |
| `data-readonly` | off | Shows a rating that cannot be changed. |
| `clearable` | `true` | Pressing the chosen star again clears the rating. |
| `onChange` | none | Called with the new value, or 0 when cleared. |

People who ask for reduced motion get stars that change at once.
