# v100: BImg

## Summary

What changes for `BImg`.

## Changes

| Change                        | v1                                                              | v100                                         | Migration |
| ----------------------------- | --------------------------------------------------------------- | -------------------------------------------- | --------- |
| Per-side radius props grouped | `rounded-top`, `rounded-bottom`, `rounded-start`, `rounded-end` | `:rounded-sides="{top, bottom, start, end}"` | Rewrite   |

## Notes

The `rounded` values `sm`, `md` and `lg` are removed. See [Corner radius](../patterns/global.md#corner-radius).
