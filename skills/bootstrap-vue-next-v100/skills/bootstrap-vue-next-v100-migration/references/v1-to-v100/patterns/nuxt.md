# v100: Nuxt module

## Summary

Changes in `@bootstrap-vue-next/nuxt`.

## Changes

| Change                                                                                                          | v1                                                                                                                  | v100                                                                                                                     | Migration                                                                                            |
| --------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------- |
| Module source/options unchanged; BLink now uses NuxtLink in `custom` mode (one `<a>` per link, no leaked props) | `<NuxtLink>` rendered as BLink's root                                                                               | `<NuxtLink custom>` + BLink's `<a>`; see [BLink](../components/blink.md)                            | Behavior                                                                                             |
| Replacement / stub `NuxtLink` components (e.g. in tests) must implement the `custom` slot                       | stub received `to`/`href` and rendered itself                                                                       | stub must render the default slot with `{href, navigate, isActive, isExactActive, prefetch, shouldPrefetch, prefetched}` | Manual                                                                                               |
| `directives` module option removed                                                                              | `bootstrapVueNext: {directives: true \| {vBTooltip: true, ...}}` registered the directives through a runtime plugin | — (removed, with the `useDirectives` plugin)                                                                             | Removed: drop the option; see [Directives](../directives/removed-directives.md) |
| Teleport defaults for `BOffcanvas`                                                                              | the plugin set `components.BOffcanvas.teleportTo: '#teleports'`                                                     | — (removed with `BOffcanvas`; `BDrawer` renders in place)                                                                | Removed: a `components.BOffcanvas` option has no effect; drop it                                     |

## Related Migrations

- [v100: BLink and link props](../components/blink.md)
- [v100: Removed directives](../directives/removed-directives.md)
