<template>
  <component :is="props.tag" class="navbar" :class="computedClasses" :role="computedRole">
    <div v-if="props.container !== false" :class="containerClass">
      <slot />
    </div>
    <slot v-else />
  </component>
</template>

<script setup lang="ts">
import { resolvePartColor, useThemeClasses } from '../../composables/useThemeClasses'
import { computed, provide, type Ref, shallowRef, toRef } from 'vue'
import { useDefaults } from '../../composables/useDefaults'
import { useId } from '../../composables/useId'
import { useContainerClasses } from '../../composables/useContainerClasses'
import { navbarInjectionKey } from '../../utils/keys'
import type { BNavbarProps, BNavbarSlots } from '../../types'

const _props = withDefaults(defineProps<BNavbarProps>(), {
  container: 'fluid',
  expand: true,
  fixed: undefined,
  sticky: undefined,
  tag: 'nav',
  translucent: false,
  color: undefined,
})
const props = useDefaults(_props, 'BNavbar')
const computedColor = computed(() => resolvePartColor(props.color, {}))
defineSlots<BNavbarSlots>()

const computedRole = computed(() => (props.tag === 'nav' ? undefined : 'navigation'))

const { classes: containerClass } = useContainerClasses(() => props.container)

const { classes: colorClasses } = useThemeClasses(
  computed(() => ({
    theme: computedColor.value.theme,
    bg: computedColor.value.bg,
    fg: computedColor.value.fg,
  })),
)
const computedClasses = computed(() => [
  colorClasses.value,
  {
    [`sticky-${props.sticky}`]: props.sticky !== undefined,
    [`fixed-${props.fixed}`]: props.fixed !== undefined,
    // `expand` is a container query on the navbar's own width (`container-type: inline-size`),
    // not a viewport media query. `false` renders no class: always collapsed
    'navbar-expand': props.expand === true,
    [`${props.expand}:navbar-expand`]: typeof props.expand === 'string',
    'navbar-translucent': props.translucent,
  },
])

// The drawer inside the navbar (`BNavbarDrawer`, or a `BDrawer`) registers here, so a
// `BNavbarToggle` without `target` opens it. A drawer without `id` takes `defaultDrawerId`, which
// is known before the toggle renders: the server renders its `aria-controls` too
const defaultDrawerId = useId(undefined, 'navbar-drawer')
const drawers = shallowRef<readonly Readonly<Ref<string>>[]>([])
const drawerId = computed(() => drawers.value.at(-1)?.value ?? defaultDrawerId.value)
const registerDrawer = (id: Readonly<Ref<string>>) => {
  drawers.value = [...drawers.value, id]
}
const unregisterDrawer = (id: Readonly<Ref<string>>) => {
  drawers.value = drawers.value.filter((entry) => entry !== id)
}

provide(navbarInjectionKey, {
  tag: toRef(() => props.tag),
  drawerId,
  defaultDrawerId,
  registerDrawer,
  unregisterDrawer,
})
</script>
