# v100: BSpinner

## Summary

What changes for `BSpinner`.

## Changes

| Change                                                         | v1                                                                  | v100                                                                | Migration                   |
| -------------------------------------------------------------- | ------------------------------------------------------------------- | ------------------------------------------------------------------- | --------------------------- |
| Color prop becomes object (`theme` takes a single theme color) | `variant="primary"` (`.text-primary`)                               | `:color="{theme: 'primary'}"` (`.theme-primary.fg-primary`)         | Rewrite                     |
| `small` class                                                  | `.spinner-border-sm` / `.spinner-grow-sm`                           | `.spinner-sm`                                                       | Behavior: update custom CSS |
| Empty passed `label` slot still labels                         | an empty `label` slot left the spinner `aria-hidden` without `role` | `role` and the visually hidden label render when the slot is passed | Behavior                    |
