---
name: bootstrap-vue-next-v100-migration
description: Upgrade an app that already uses bootstrap-vue-next from v1 (Bootstrap 5) to v100 (Bootstrap 6), and between later v100 releases such as v100 to v101. Use when a project depends on bootstrap-vue-next 1.x and needs v100 or later, when it breaks after that upgrade, or when asked what changed between these versions. Not for apps that still use bootstrap-vue.
---

# BootstrapVueNext v100 migration

This skill covers every release whose major version is v100: v1 → v100, and later v100 → v101, v101 → v102 and so on.
A minor breaking version such as v101 has no skill of its own. Its changes are a separate step in this one.

## 1. Pick the steps

Find the installed version of `bootstrap-vue-next` (lockfile, or `node_modules/bootstrap-vue-next/package.json`) and the
version the user wants. In a range such as `^1.5.0` or `100.0.0`, only the first number matters here.

| From | To | Read |
|---|---|---|
| v1 | v100 | `references/v1-to-v100/` |

There is no step after v100 yet. When there is one, it has its own row and its own folder:

- v100 → v101: read only `references/v100-to-v101/`. Don't apply `v1-to-v100` again.
- v1 → v101: read `references/v1-to-v100/`, then `references/v100-to-v101/`. **The second folder holds the v101 changes, so
  check those as well.** Some can replace a name that the first step introduced.

Finish one step, with a passing type check and build, before starting the next.

If the project depends on `bootstrap-vue` (Vue 2), stop: use the `bootstrap-vue-next-v1-migration` skill first.

If the user wants a version that has no folder here, say so and read the online guide at
`https://bootstrap-vue-next.github.io/bootstrap-vue-next/docs/migration-guide/v100/`. Don't guess the changes.

## 2. List what the project uses

```bash
grep -rhoE '<(B[A-Z][A-Za-z]+|b-[a-z-]+)' src | sort | uniq -c      # components
grep -rnE 'v-b-(toggle|modal|tooltip|popover|scrollspy|color-mode)' src
grep -rnE "use(Modal|Toast|Popover|Toggle|ColorMode|ScrollLock|Scrollspy)\b|from 'bootstrap-vue-next" src
```

## 3. v1 → v100

1. Read `references/v1-to-v100/patterns/global.md` first: Bootstrap 6, breakpoints, colors, links, transitions, styles.
2. Update the packages and styles. Your own markup must move to the Bootstrap 6 class names too, for example
   `col-md-6` → `md:col-6`.
3. For each component, directive and composable you listed, read its page (`references/v1-to-v100/README.md` is the index)
   and apply the rows that match. Read only the pages you need.
4. Read `patterns/show-hide.md` if the app listens to `show`, `shown`, `hide` or `hidden`, or awaits `show()` or `hide()`.

The **Migration** column says how safe a row is:

| Word | Meaning |
|---|---|
| Rename, Rewrite | Mechanical. Apply it everywhere. |
| Manual | Look at each use. There is no one-to-one replacement. |
| Removed | The feature is gone. Use the named alternative, or ask the user. |
| Behavior | The code still compiles, but the markup, timing or look differs. Check styles, selectors and tests. |

Mistakes to avoid:

- `variant` still exists on `BButton`, `BBadge` and `BAvatar`, but it now picks a style. `variant="primary"` becomes
  `:color="{theme: 'primary'}"`; it does not stay.
- `BFormGroup` exists in both versions with a different meaning. Every v1 `BFormGroup` becomes `BFormField`.
- `BDialog` has no OK and Cancel buttons by default. Add `BDialogActions` in its `footer` slot.
- Per-breakpoint props take an object with `xs`: `cols="6"` becomes `:cols="{xs: 6}"`. A plain value does not work.
- The trigger of a popover or tooltip needs `v-bind="props"` from the `activator` slot, or nothing opens.

## 4. Check

1. Run the type check (`vue-tsc --noEmit`) and the build. Removed props and imports show up here.
2. Search again with the commands from section 2. No removed name may be left.
3. Run the tests and the app. Look at grids, forms, dialogs, menus, toasts and tables, since class names and spacing changed.
4. Tell the user what you changed, every **Manual** or **Removed** row you could not settle, and what you did not check.
