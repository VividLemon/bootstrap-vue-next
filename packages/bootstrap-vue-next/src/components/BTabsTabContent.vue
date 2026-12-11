<template>
  <div class="tab-content" v-bind="props.contentAttrs">
    <slot />
    <EmptyPane />
  </div>
</template>

<script setup lang="ts">
import { h } from 'vue'
import type { AttrsValue } from '../types/AnyValuedAttributes'

const props = defineProps<{
  contentAttrs: Readonly<AttrsValue> | undefined
  /** Read in the empty pane's own render, after the tabs before it registered */
  isEmpty: () => boolean
  card: boolean
}>()

/* eslint-disable @typescript-eslint/no-explicit-any */
const slots = defineSlots<{
  default?: (props: Record<string, never>) => any
  empty?: (props: Record<string, never>) => any
}>()
/* eslint-enable @typescript-eslint/no-explicit-any */

// Its own component, so it renders after the panes: on the server and in the first client render
// the tabs have registered by then
const EmptyPane = () =>
  props.isEmpty()
    ? h(
        'div',
        { key: 'bv-empty-tab', class: ['tab-pane', 'active', { 'card-body': props.card }] },
        slots.empty?.({}),
      )
    : null
</script>
