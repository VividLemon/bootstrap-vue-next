---
title: v100 Migration Guide
description: >
  What changes when you move a BootstrapVueNext v1 app to v100, the Bootstrap 6 release.
---

# v100 Migration Guide

<BAlert :model-value="true" class="mb-3">
  Looking for bootstrap-vue to bootstrap-vue-next v1?
  <BLink :href="withBase('/docs/migration-guide/v1/')" class="alert-link">Go to the v1 guide</BLink>.
</BAlert>

This guide covers moving a BootstrapVueNext v1 app to v100, which uses Bootstrap 6. Start with [Changes across components](/docs/migration-guide/v100/patterns/global), then read the page of each component you use.

<BAlert :model-value="true" :color="{ theme: 'warning' }" class="mb-3">
  v100 is not released yet. This guide can still change before the release.
</BAlert>

## Minor breaking versions

A minor breaking version, such as v100 → v101, never gets its own guide. Its changes are added to this guide, the guide of the major version they belong to. So there is a v100 guide, but there will never be a v101 guide.

Each item starts with the version that made the change. To move from v1 to v100, follow the `v100` items. To move from v100 to v101, follow only the `v101` items. To move from v1 to v101, follow both, `v100` first.

There are no `v101` items yet.

## How to read the tables

| Migration | What to do                                                                  |
| --------- | --------------------------------------------------------------------------- |
| Rename    | Replace the old name with the new one.                                      |
| Rewrite   | Change the code to the new form. The result is the same.                    |
| Manual    | Look at each use and decide. There is no one-to-one replacement.            |
| Removed   | The feature is gone. The row names an alternative if there is one.          |
| Behavior  | Your code still compiles, but the result, the markup or the timing differs. |

## Patterns

- [v100: Changes across components](/docs/migration-guide/v100/patterns/global) — `v100-global`
- [v100: Show and hide](/docs/migration-guide/v100/patterns/show-hide) — `v100-show-hide`
- [v100: Types](/docs/migration-guide/v100/patterns/types) — `v100-types`
- [v100: Nuxt module](/docs/migration-guide/v100/patterns/nuxt) — `v100-nuxt`

## Components

- [v100: BAccordion](/docs/migration-guide/v100/components/baccordion) — `v100-baccordion`
- [v100: BAlert](/docs/migration-guide/v100/components/balert) — `v100-balert`
- [v100: BApp](/docs/migration-guide/v100/components/bapp) — `v100-bapp`
- [v100: BAspect](/docs/migration-guide/v100/components/baspect) — `v100-baspect`
- [v100: BAutocomplete → BCombobox](/docs/migration-guide/v100/components/bautocomplete) — `v100-bautocomplete`
- [v100: BAvatar](/docs/migration-guide/v100/components/bavatar) — `v100-bavatar`
- [v100: BBadge](/docs/migration-guide/v100/components/bbadge) — `v100-bbadge`
- [v100: BBreadcrumb](/docs/migration-guide/v100/components/bbreadcrumb) — `v100-bbreadcrumb`
- [v100: BButton](/docs/migration-guide/v100/components/bbutton) — `v100-bbutton`
- [v100: BCard](/docs/migration-guide/v100/components/bcard) — `v100-bcard`
- [v100: BCarousel](/docs/migration-guide/v100/components/bcarousel) — `v100-bcarousel`
- [v100: BCollapse](/docs/migration-guide/v100/components/bcollapse) — `v100-bcollapse`
- [v100: BContainer, BRow and BCol](/docs/migration-guide/v100/components/bgrid) — `v100-bgrid`
- [v100: BDatePicker and date/time fields → BDatepicker](/docs/migration-guide/v100/components/bdatepicker) — `v100-bdatepicker`
- [v100: BDropdown → BMenu](/docs/migration-guide/v100/components/bdropdown) — `v100-bdropdown`
- [v100: BForm](/docs/migration-guide/v100/components/bform) — `v100-bform`
- [v100: BFormCheckbox](/docs/migration-guide/v100/components/bformcheckbox) — `v100-bformcheckbox`
- [v100: BFormDatalist](/docs/migration-guide/v100/components/bformdatalist) — `v100-bformdatalist`
- [v100: BFormFile](/docs/migration-guide/v100/components/bformfile) — `v100-bformfile`
- [v100: BFormGroup → BFormField](/docs/migration-guide/v100/components/bformgroup) — `v100-bformgroup`
- [v100: BFormInput](/docs/migration-guide/v100/components/bforminput) — `v100-bforminput`
- [v100: BFormOtp](/docs/migration-guide/v100/components/bformotp) — `v100-bformotp`
- [v100: BFormRadio](/docs/migration-guide/v100/components/bformradio) — `v100-bformradio`
- [v100: BFormRating](/docs/migration-guide/v100/components/bformrating) — `v100-bformrating`
- [v100: BFormSelect](/docs/migration-guide/v100/components/bformselect) — `v100-bformselect`
- [v100: BFormSpinbutton](/docs/migration-guide/v100/components/bformspinbutton) — `v100-bformspinbutton`
- [v100: BFormTags → BCombobox](/docs/migration-guide/v100/components/bformtags) — `v100-bformtags`
- [v100: BImg](/docs/migration-guide/v100/components/bimg) — `v100-bimg`
- [v100: BInputGroup](/docs/migration-guide/v100/components/binputgroup) — `v100-binputgroup`
- [v100: BLink and link props](/docs/migration-guide/v100/components/blink) — `v100-blink`
- [v100: BListGroup](/docs/migration-guide/v100/components/blistgroup) — `v100-blistgroup`
- [v100: BModal → BDialog](/docs/migration-guide/v100/components/bmodal) — `v100-bmodal`
- [v100: BNav](/docs/migration-guide/v100/components/bnav) — `v100-bnav`
- [v100: BNavbar](/docs/migration-guide/v100/components/bnavbar) — `v100-bnavbar`
- [v100: BNavItemDropdown → BNavItemMenu](/docs/migration-guide/v100/components/bnavitemdropdown) — `v100-bnavitemdropdown`
- [v100: BOffcanvas → BDrawer](/docs/migration-guide/v100/components/boffcanvas) — `v100-boffcanvas`
- [v100: BOverlay](/docs/migration-guide/v100/components/boverlay) — `v100-boverlay`
- [v100: BPagination](/docs/migration-guide/v100/components/bpagination) — `v100-bpagination`
- [v100: BPlaceholder](/docs/migration-guide/v100/components/bplaceholder) — `v100-bplaceholder`
- [v100: BPopover and BTooltip](/docs/migration-guide/v100/components/bpopover) — `v100-bpopover`
- [v100: BProgress](/docs/migration-guide/v100/components/bprogress) — `v100-bprogress`
- [v100: BSpinner](/docs/migration-guide/v100/components/bspinner) — `v100-bspinner`
- [v100: BTable](/docs/migration-guide/v100/components/btable) — `v100-btable`
- [v100: BTableLite](/docs/migration-guide/v100/components/btablelite) — `v100-btablelite`
- [v100: BTableSimple and table elements](/docs/migration-guide/v100/components/btablesimple) — `v100-btablesimple`
- [v100: BTabs](/docs/migration-guide/v100/components/btabs) — `v100-btabs`
- [v100: BToast](/docs/migration-guide/v100/components/btoast) — `v100-btoast`

## Directives

- [v100: Removed directives](/docs/migration-guide/v100/directives/removed-directives) — `v100-removed-directives`
- [v100: v-b-toggle](/docs/migration-guide/v100/directives/v-b-toggle) — `v100-v-b-toggle`
- [v100: v-b-tooltip](/docs/migration-guide/v100/directives/v-b-tooltip) — `v100-v-b-tooltip`
- [v100: v-b-popover](/docs/migration-guide/v100/directives/v-b-popover) — `v100-v-b-popover`
- [v100: v-b-modal](/docs/migration-guide/v100/directives/v-b-modal) — `v100-v-b-modal`

## Composables

- [v100: Renamed composables](/docs/migration-guide/v100/composables/renamed-composables) — `v100-renamed-composables`
- [v100: useModal → useDialog](/docs/migration-guide/v100/composables/use-dialog) — `v100-use-dialog`
- [v100: useDialog, useToast and usePopover](/docs/migration-guide/v100/composables/orchestrators) — `v100-orchestrators`
- [v100: useScrollspy](/docs/migration-guide/v100/composables/use-scrollspy) — `v100-use-scrollspy`

<script setup lang="ts">
import { withBase } from 'vitepress'
</script>
