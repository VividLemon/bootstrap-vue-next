# v100: BListGroup

## Summary

What changes for `BListGroup` and `BListGroupItem`.

## BListGroup

| Change                        | v1                                             | v100                                                                                                              | Migration       |
| ----------------------------- | ---------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- | --------------- |
| Breakpoint `horizontal` class | `horizontal="md"` → `list-group-horizontal-md` | `md:list-group-horizontal`; v6 uses container queries, needs a query-container ancestor (e.g. `.contains-inline`) | Behavior/manual |
| `xxl` → `2xl`                 | `horizontal="xxl"`                             | `horizontal="2xl"`                                                                                                | Rename          |

## BListGroupItem

| Change                    | v1                                         | v100                                                     | Migration |
| ------------------------- | ------------------------------------------ | -------------------------------------------------------- | --------- |
| `variant` → `color.theme` | `variant="primary"`                        | `:color="{theme: 'primary'}"`                            | Rewrite   |
| Rendered class            | `list-group-item-primary`                  | `theme-primary`                                          | Behavior  |
| Link props                | `opacityHover`, `underline*`, `noPrefetch` | see [BLink](blink.md) | Rewrite   |

## Related Migrations

- [v100: BLink and link props](blink.md)
