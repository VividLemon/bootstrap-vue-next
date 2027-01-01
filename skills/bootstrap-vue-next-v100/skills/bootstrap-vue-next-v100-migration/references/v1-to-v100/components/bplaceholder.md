# v100: BPlaceholder

## Summary

What changes for `BPlaceholder` and its related components.

## BPlaceholder

| Change                                       | v1                                  | v100                                | Migration |
| -------------------------------------------- | ----------------------------------- | ----------------------------------- | --------- |
| Color prop becomes object (only `bg` / `fg`) | `variant="primary"` (`.bg-primary`) | `:color="{bg: 'primary'}"`          | Rewrite   |
| Skeleton hidden from assistive technology    | no ARIA                             | `aria-hidden="true"` on the wrapper | Behavior  |

## BPlaceholderButton

| Change                                                   | v1                                   | v100                                                                      | Migration |
| -------------------------------------------------------- | ------------------------------------ | ------------------------------------------------------------------------- | --------- |
| Color prop becomes object (default `{theme: 'primary'}`) | `variant="success"` (`.btn-success`) | `:color="{theme: 'success'}"` (`.btn-solid.theme-success`)                | Rewrite   |
| Skeleton button semantics                                | no ARIA                              | `aria-hidden="true"` on the wrapper, `aria-disabled="true"` on the `.btn` | Behavior  |

## BPlaceholderCard

| Change                                         | v1               | v100                                                      | Migration |
| ---------------------------------------------- | ---------------- | --------------------------------------------------------- | --------- |
| Body color                                     | `variant`        | `color` (`theme` maps to placeholder `bg`)                | Rewrite   |
| Header color                                   | `header-variant` | `header-color` (object)                                   | Rewrite   |
| Footer color                                   | `footer-variant` | `footer-color` (object; button gets `.btn-solid.theme-*`) | Rewrite   |
| Skeleton card hidden from assistive technology | no ARIA          | `aria-hidden="true"` on the `.card`                       | Behavior  |

## BPlaceholderTable

| Change                                                            | v1               | v100                                       | Migration |
| ----------------------------------------------------------------- | ---------------- | ------------------------------------------ | --------- |
| Body cell color                                                   | `variant`        | `color` (`theme` maps to placeholder `bg`) | Rewrite   |
| Header cell color                                                 | `header-variant` | `header-color` (object)                    | Rewrite   |
| Footer cell color                                                 | `footer-variant` | `footer-color` (object)                    | Rewrite   |
| Inherits BTableSimple markup changes (`theme-*` classes, wrapper) | `.table-*`       | `.theme-*`                                 | Behavior  |
| Skeleton table hidden from assistive technology                   | no ARIA          | `aria-hidden="true"` on the table          | Behavior  |
