<template>
  <option :value="value()" :disabled="props.disabled" :selected="isSelected()" v-bind="$attrs">
    <slot />
  </option>
</template>

<script setup lang="ts" generic="T">
import type { BFormSelectOptionProps, BFormSelectOptionSlots } from '../../types'
import { Comment, inject, isVNode } from 'vue'
import { useDefaults } from '../../composables/useDefaults'
import { formSelectKey } from '../../utils/keys'

const _props = withDefaults(defineProps<BFormSelectOptionProps<T>>(), {
  disabled: false,
  value: undefined,
})
const props = useDefaults<BFormSelectOptionProps<T>>(_props, 'BFormSelectOption')
const slots = defineSlots<BFormSelectOptionSlots>()

// Inject the form select context to determine if this option is selected
const formSelectContext = inject(formSelectKey, null)

const toText = (nodes: unknown): string => {
  if (typeof nodes === 'string') return nodes
  if (Array.isArray(nodes)) return nodes.map(toText).join('')
  return isVNode(nodes) && nodes.type !== Comment ? toText(nodes.children) : ''
}

// Functions, not computeds: they can call the slot, which must happen while rendering
/** Without a `value`, the text of the slot, with its whitespace collapsed as a native `<option>` does */
const value = () =>
  props.value === undefined
    ? toText(slots.default?.({}))
        .replace(/[\t\n\f\r ]+/g, ' ')
        .replace(/^ | $/g, '')
    : props.value

const isSelected = () => !!formSelectContext && formSelectContext.modelValue.value === value()
</script>
