# Checkbox and Radio

Tick one or more things, or pick one of a few. They are real checkboxes and radio buttons underneath, so they work, submit with a form and are read out properly before any script runs. With the CSS alone the tick draws itself in. The script adds two things: press on a checkbox and drag across the others to tick them all in one movement, and a radio dot that flows from your old choice to the new one like a drop of liquid.

## Add it

```bash
npx github:uipeak/ui add check
```

## React

```tsx
import { Checkbox, CheckboxList, RadioGroup } from "@/components/ux/check/Check";

<CheckboxList allLabel="All toppings">
  <Checkbox checked={cheese} onChange={setCheese}>Extra cheese</Checkbox>
  <Checkbox checked={olives} onChange={setOlives}>Olives</Checkbox>
</CheckboxList>

<RadioGroup
  legend="Delivery"
  options={[
    { value: "standard", label: "Standard", hint: "3 to 5 days" },
    { value: "express", label: "Express", hint: "Tomorrow" },
  ]}
  value={delivery}
  onChange={setDelivery}
/>
```

## Plain HTML

See `example.html`. Call `checkboxes()` on a list of `<label class="ui-check">` and `radioGroup()` on a `<fieldset class="ui-radio-group">`.

## Options

| Name | Default | What it does |
|---|---|---|
| `data-variant` | `bordered` (React) | `filled`: white boxes that float. `bordered`: boxes drawn with a line. |
| `data-size` | `md` | `sm`, `md` or `lg`. On a label or on the whole group. |
| `data-shape` | `rounded` | `pill` gives checkboxes softer corners. |
| `data-all` | off | On a checkbox label: ticks or unticks all the others in its list, and shows a dash when only some are ticked. |
| `data-row` | off | On a radio group: options side by side. |
| `paint` | `true` | Drag across checkboxes to tick them all. |
| `stretch` | `1` | How far the radio dot stretches as it flows, from 0 to 1.5. |

Keyboard: Space ticks; arrow keys move between radio options. Every row is at least 44px tall. People who ask for reduced motion get no stretch: the dot simply moves.
