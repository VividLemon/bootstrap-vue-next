<template>
  <div ref="content" class="tab-content" v-bind="props.contentAttrs">
    <slot />
    <EmptyPane />
  </div>
</template>

<script setup lang="ts">
import { h, useTemplateRef } from 'vue'
import { useMutationObserver } from '@vueuse/core'
import type { AttrsValue } from '../types/AnyValuedAttributes'

const props = defineProps<{
  contentAttrs: Readonly<AttrsValue> | undefined
  /** Read in the empty pane's own render, after the tabs before it registered */
  isEmpty: () => boolean
  card: boolean
}>()

const emit = defineEmits<{
  /** Panes were added, removed or moved in the DOM */
  'panes-moved': []
}>()

// Vue has no hook for a keyed `BTab` that only moves, and when a wrapper component renders the `BTab`s
// neither BTabs nor this component updates. Panes are direct children (Bootstrap's
// `.tab-content > .tab-pane`), so changes inside a pane are not observed. Runs before the next paint
const content = useTemplateRef<HTMLElement>('content')
useMutationObserver(content, () => emit('panes-moved'), { childList: true })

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
