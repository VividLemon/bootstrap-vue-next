---
id: v100-removed-directives
title: 'v100: Removed directives'
description: 'All directives are removed. Each one has a composable or a component that replaces it. The plugin, the resolver and the Nuxt module no longer register directives.'
category: directives
components: []
match:
  - 'vBToggle'
  - 'vBTooltip'
  - 'vBPopover'
  - 'vBColorMode'
  - 'vBScrollspy'
  - 'v-b-color-mode'
  - 'v-b-scrollspy'
  - 'bootstrap-vue-next/directives'
tags:
  - migration
  - directives
  - bootstrap-6
safeRewrite: false
migrationType: version-upgrade
introducedIn: v100
manualReviewRequired: true
related:
  - 'v100-v-b-toggle'
  - 'v100-v-b-modal'
  - 'v100-v-b-popover'
  - 'v100-v-b-tooltip'
confidence: high
---

# v100: Removed directives

## Summary

All directives are removed. Each one has a composable or a component that replaces it. The plugin, the resolver and the Nuxt module no longer register directives.

## Changes

| Change                    | v1                                                                                                                                                                                                          | v100                                                                                                                                                                                                                                                       | Migration                                                                                                                                                                                                                                                                                                                                                                           |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `v-b-toggle` removed      | `v-b-toggle.my-collapse`, `v-b-toggle="'a b'"`, `v-b-toggle="['a', 'b']"`, `vBToggle` (`bootstrap-vue-next/directives/BToggle`)                                                                             | `const t = useComponentToggle('my-collapse')` (or `['a', 'b']` / `'a b'`) and `v-bind="t.props"` on the trigger. `props` registers the element (clicks, `aria-expanded`, the Dialog swap) and sets `aria-controls`; several triggers can share one `props` | Rewrite: one `useComponentToggle` call per target id list, `v-bind` its `props` where the directive was. `href="#id"` targets: pass the id                                                                                                                                                                                                                                          |
| `v-b-tooltip` removed     | `<BButton v-b-tooltip.hover.top="'Text'">`, `vBTooltip`                                                                                                                                                     | `<BTooltip title="Text" placement="top" triggers="hover">` with the trigger in `#activator="{ props }"` and `v-bind="props"`; or `<BTooltip :activator="el">` / `usePopover().tooltip({activator})` for elements you don't render                          | Manual: modifiers and value keys become props (`.top` → `placement="top"`, `.click` → `triggers="click"`, `.manual` → `:triggers="null"` + `v-model`, `.body` → `teleport-to="body"`, `.inline` → `inline`, `.realtime` → `realtime`, `title`/value → `title`, `delay` → `delay`); the template structure changes. `usePopover()` needs an orchestrator (`BApp` or `BOrchestrator`) |
| `v-b-popover` removed     | `<BButton v-b-popover.click.top="{title, body}">`, `vBPopover`                                                                                                                                              | `<BPopover title="…" body="…" placement="top" triggers="click">` with the trigger in `#activator="{ props }"`; or `:activator` / `usePopover().popover({activator})`                                                                                       | Manual: as for `v-b-tooltip` (value string / `body` key → `body`)                                                                                                                                                                                                                                                                                                                   |
| `v-b-color-mode` removed  | `v-b-color-mode="'dark'"`, `vBColorMode`                                                                                                                                                                    | `data-bs-theme="dark"` (`:data-bs-theme` when reactive), or `useBootstrapColorMode({selector})` for a persisted, switchable mode                                                                                                                           | Rewrite: `v-b-color-mode="'x'"` → `data-bs-theme="x"`                                                                                                                                                                                                                                                                                                                               |
| `v-b-scrollspy` removed   | `v-b-scrollspy` on the nav, `vBScrollspy`                                                                                                                                                                   | `useScrollspy(content, target)` (see [useScrollspy](/docs/migration-guide/v100/composables/use-scrollspy))                                                                                                                                                 | Manual                                                                                                                                                                                                                                                                                                                                                                              |
| Directive exports         | `vBToggle`, `vBTooltip`, `vBPopover`, `vBColorMode`, `vBScrollspy` and the `Directives` namespace from `bootstrap-vue-next`; `bootstrap-vue-next/directives` and `bootstrap-vue-next/directives/*` subpaths | — (removed)                                                                                                                                                                                                                                                | Removed: imports of these fail                                                                                                                                                                                                                                                                                                                                                      |
| Directive option metadata | `directiveNames`, `directivesWithExternalPath`, `DirectiveType` (exported from `bootstrap-vue-next` / `bootstrap-vue-next/types`)                                                                           | — (removed)                                                                                                                                                                                                                                                | Removed                                                                                                                                                                                                                                                                                                                                                                             |
| Resolver directives       | `BootstrapVueNextResolver({directives})` resolved `v-b-*` directives; `__usedDirectives`                                                                                                                    | — (removed: the `directives` option and `__usedDirectives`)                                                                                                                                                                                                | Removed: drop the option                                                                                                                                                                                                                                                                                                                                                            |

## Related Migrations

- [v100: v-b-toggle](/docs/migration-guide/v100/directives/v-b-toggle)
- [v100: v-b-modal](/docs/migration-guide/v100/directives/v-b-modal)
- [v100: v-b-popover](/docs/migration-guide/v100/directives/v-b-popover)
- [v100: v-b-tooltip](/docs/migration-guide/v100/directives/v-b-tooltip)
