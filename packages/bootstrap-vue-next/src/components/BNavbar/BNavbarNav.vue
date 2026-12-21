<template>
  <component
    :is="props.tag"
    ref="element"
    class="navbar-nav"
    :class="[computedClasses, { nav: overflow }]"
  >
    <slot />
    <BNavOverflowMore v-if="overflow" :overflow="overflow" />
  </component>
</template>

<script setup lang="ts">
import { computed, useTemplateRef } from 'vue'
import BNavOverflowMore from '../BNav/BNavOverflowMore.vue'
import { useNavOverflowNav } from '../../composables/useNavOverflowNav'
import { useAlignment } from '../../composables/useAlignment'
import { useDefaults } from '../../composables/useDefaults'
import type { BNavbarNavProps, BNavbarNavSlots } from '../../types'

const _props = withDefaults(defineProps<BNavbarNavProps>(), {
  align: undefined,
  fill: false,
  justified: false,
  small: false,
  tag: 'ul',
})
const props = useDefaults(_props, 'BNavbarNav')
defineSlots<BNavbarNavSlots>()

// Inside `BNavOverflow`: items that don't fit move to a More menu rendered at the end
const element = useTemplateRef<HTMLElement>('element')
const overflow = useNavOverflowNav(element)

const { alignment } = useAlignment(() => props.align)

const computedClasses = computed(() => ({
  'nav-fill': props.fill,
  'nav-justified': props.justified,
  [alignment.value]: props.align !== undefined,
  small: props.small,
}))
</script>
