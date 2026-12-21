<template>
  <component :is="props.tag" ref="element" class="nav" :class="computedClasses">
    <slot />
    <BNavOverflowMore v-if="overflow" :overflow="overflow" />
  </component>
</template>

<script setup lang="ts">
import { useAlignment } from '../../composables/useAlignment'
import { useDefaults } from '../../composables/useDefaults'
import { computed, useTemplateRef } from 'vue'
import BNavOverflowMore from './BNavOverflowMore.vue'
import { useNavOverflowNav } from '../../composables/useNavOverflowNav'
import type { BNavProps, BNavSlots } from '../../types'

const _props = withDefaults(defineProps<BNavProps>(), {
  align: undefined,
  cardHeader: false,
  fill: false,
  justified: false,
  pills: false,
  small: false,
  tabs: false,
  tag: 'ul',
  underline: false,
  vertical: false,
})
const props = useDefaults(_props, 'BNav')
defineSlots<BNavSlots>()

// Inside `BNavOverflow`: items that don't fit move to a More menu rendered at the end
const element = useTemplateRef<HTMLElement>('element')
const overflow = useNavOverflowNav(element)

const { alignment } = useAlignment(() => props.align)

const computedClasses = computed(() => ({
  'nav-tabs': props.tabs,
  'nav-pills': props.pills && !props.tabs,
  'card-header-tabs': !props.vertical && props.cardHeader && props.tabs,
  'nav-pills-vertical': props.vertical && props.pills && !props.tabs,
  'flex-column': props.vertical && !(props.pills && !props.tabs),
  'nav-fill': !props.vertical && props.fill,
  'nav-justified': !props.vertical && props.justified,
  [alignment.value]: !props.vertical && props.align !== undefined,
  small: props.small,
  'nav-underline': props.underline,
}))
</script>
