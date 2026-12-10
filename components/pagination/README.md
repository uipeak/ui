# Pagination

Page numbers with one marker that flows from the old page to the new one like a drop of liquid: its front edge leaves first and its back edge catches up. The row always keeps the same number of slots, so the arrows never move under the pointer.

## Add it

```bash
npx github:uipeak/ui add pagination
```

## React

```tsx
import { Pagination } from "@/components/ux/pagination/Pagination";

<Pagination total={12} page={page} onChange={setPage} />
```

## Plain HTML

See `example.html`. An empty `nav.ui-pages` with `data-total`; the script draws the rest.

## Options

| Name | Default | What it does |
|---|---|---|
| `data-variant` | `filled` | `filled` for a floating bar with a solid marker, `bordered` for bare numbers with a ring. |
| `data-size` | `md` | `sm`, `md` or `lg`. |
| `total` | `10` | Number of pages. Also `data-total`. |
| `page` | `1` | The page shown first. Also `data-page`. |
| `siblings` | `1` | Numbers kept on each side of the current page. |
| `href` | none | Return a URL to render real links instead of buttons. |
| `onChange` | none | Called with the new page. |

The current page is marked with `aria-current="page"`. People who ask for reduced motion get a marker that jumps.
