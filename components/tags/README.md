# Tag Input

Type a word and press Enter or a comma: it becomes a tag that pops into place with a small spring. Backspace in the empty field marks the last tag, and a second press removes it. It starts life as one ordinary text field holding `Design, Motion`, so it works without the script, and your form receives the tags joined by commas.

## Add it

```bash
npx github:uipeak/ui add tags
```

## React

```tsx
import { TagInput } from "@/components/ux/tags/TagInput";

<TagInput label="Skills" name="skills" defaultValue={["Design", "Motion"]} onChange={(values) => save(values)} />
```

## Plain HTML

See `example.html`.

## Options

| Name | Default | What it does |
|---|---|---|
| `data-variant` | `filled` | `filled` for solid tags on a floating field, `bordered` for outlines. |
| `data-size` | `md` | `sm`, `md` or `lg`. |
| `max` | `0` | The most tags allowed. 0 means no limit. |
| `unique` | `true` | A repeat is not added; the existing tag bounces instead. |
| `onChange` | none | Called with the list of tags. |

Pasting `a, b, c` adds three tags. Screen readers hear each tag being added and removed. People who ask for reduced motion get tags that appear at once.
