# v100: BInputGroup

## Summary

What changes for `BInputGroup`.

## Changes

| Change                                                                                                              | v1                                                                    | v100                                      | Migration                                                                         |
| ------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- | ----------------------------------------- | --------------------------------------------------------------------------------- |
| Library CSS overrides for `.input-group > .form-floating` (margin / border-radius fixes) removed from `styles.scss` | library added radius/margin fixes for floating labels in input groups | relies on Bootstrap v6 input-group styles | Behavior: verify input groups containing BFormFloatingLabel / floating BFormGroup |
