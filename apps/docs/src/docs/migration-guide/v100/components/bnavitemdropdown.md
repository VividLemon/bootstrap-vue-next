---
id: v100-bnavitemdropdown
title: 'v100: BNavItemDropdown → BNavItemMenu'
description: '`BNavItemDropdown` is replaced by `BNavItemMenu`, built on `BMenu`.'
category: components
components:
  - 'BNavItemDropdown'
match:
  - 'BNavItemDropdown'
tags:
  - migration
  - components
  - bootstrap-6
safeRewrite: false
migrationType: version-upgrade
introducedIn: v100
manualReviewRequired: true
related:
  - 'v100-bdropdown'
confidence: high
---

# v100: BNavItemDropdown → BNavItemMenu

## Summary

`BNavItemDropdown` is replaced by `BNavItemMenu`, built on `BMenu`.

## Changes

| Change                                      | v1                                                                                                  | v100                                                                                                                                         | Migration                                                 |
| ------------------------------------------- | --------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| Component renamed (no alias)                | `BNavItemDropdown` (`b-nav-item-dropdown`)                                                          | `BNavItemMenu` (`b-nav-item-menu`)                                                                                                           | Rename                                                    |
| Types renamed                               | `BNavItemDropdownSlots`; props typed as `BDropdownProps`                                            | `BNavItemMenuSlots`, `BNavItemMenuProps`, `BNavItemMenuEmits`                                                                                | Rename                                                    |
| `BootstrapVueOptions` / `BApp` defaults key | `BNavItemDropdown`                                                                                  | `BNavItemMenu`                                                                                                                               | Rename                                                    |
| Markup                                      | `li.nav-item.dropdown` > BDropdown (`a`/`button.btn.nav-link.dropdown-toggle` + `ul.dropdown-menu`) | `li.nav-item` (+ `show` while open) > `button.nav-link` (+ `show`, no `btn` classes) + `div.menu` (see `BMenu` for the menu and item markup) | Behavior                                                  |
| Props                                       | `BDropdownProps` (incl. `isNav`, `noCaret`, `variant`, `color`, `size`, `split*`, `*Class`)         | `BNavItemMenuProps`: `BMenuProps` without `variant`, `color` and `size` (the toggle is a `.nav-link`, not a button), plus `toggleAttrs`      | Rewrite as for `BMenu`; drop `variant` / `color` / `size` |
| Part attrs: `toggleClass`                   | `toggle-class`                                                                                      | `toggle-attrs="{class: …}"`                                                                                                                  | Rewrite                                                   |
| `menuClass`                                 | `menu-class`                                                                                        | `menu-attrs="{class: …}"`                                                                                                                    | Rewrite                                                   |
| Slots                                       | `#button-content`, `#toggle-text`, `#default="{hide, show}"`                                        | `#button-content`, `#default` (full show/hide scope); `#toggle-text` removed with split mode                                                 | Rename                                                    |
| Exposed                                     | `show`, `hide`, `toggle`                                                                            | `show`, `hide`, `toggle`, `update` (return promises)                                                                                         | — (additive)                                              |

## Related Migrations

- [v100: BDropdown → BMenu](/docs/migration-guide/v100/components/bdropdown)
