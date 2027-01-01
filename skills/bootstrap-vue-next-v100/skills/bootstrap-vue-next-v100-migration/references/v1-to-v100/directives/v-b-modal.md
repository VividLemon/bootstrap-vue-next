# v100: v-b-modal

## Summary

`v-b-modal` is removed. Use `useComponentToggle`.

## Changes

| Change                                                                                          | v1                                                                                       | v100                                                                                                                                 | Migration                                                                                       |
| ----------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------- |
| Directive removed                                                                               | `v-b-modal` / `vBModal` (`bootstrap-vue-next/directives/BModal`, an alias of `vBToggle`) | — (removed): `useComponentToggle('id')` with its `props` bound on the trigger; `v-b-toggle` was the replacement untilremoved it too) | Rewrite: `v-b-modal.my-modal` → `const t = useComponentToggle('my-modal')` + `v-bind="t.props"` |
| Directive option keys (`DirectiveType`, Nuxt `directives` option, `directivesWithExternalPath`) | `vBModal`                                                                                | — (removed)                                                                                                                          | Removed                                                                                         |

## Related Migrations

- [v100: v-b-toggle](v-b-toggle.md)
- [v100: BModal → BDialog](../components/bmodal.md)
