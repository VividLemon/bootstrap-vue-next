<template>
  <option
    :key="hasValue ? 'value' : 'text'"
    :disabled="props.disabled"
    :selected="isSelected()"
    v-bind="hasValue ? { value: props.value, ...$attrs } : $attrs"
  >
    <slot />
  </option>
</template>

<script setup lang="ts" generic="T">
import type { BFormSelectOptionProps, BFormSelectOptionSlots } from '../../types'
import { Comment, computed, inject, isVNode } from 'vue'
import { useDefaults } from '../../composables/useDefaults'
import { formSelectKey } from '../../utils/keys'

const _props = withDefaults(defineProps<BFormSelectOptionProps<T>>(), {
  disabled: false,
  value: undefined,
})
const props = useDefaults<BFormSelectOptionProps<T>>(_props, 'BFormSelectOption')
const slots = defineSlots<BFormSelectOptionSlots>()

// Without a `value`, the attribute is left off, so the browser uses the text as the value. Vue stores a
// bound `undefined` as the value, and clears it to `null` when the binding goes away: hence the
// condition in the template, and the key that renders a new element when it changes
const hasValue = computed(() => props.value !== undefined)

// Inject the form select context to determine if this option is selected
const formSelectContext = inject(formSelectKey, null)

/** The text of the default slot, collapsed as `HTMLOptionElement.value` does it */
const slotText = () => {
  const toText = (nodes: unknown): string => {
    if (typeof nodes === 'string') return nodes
    if (Array.isArray(nodes)) return nodes.map(toText).join('')
    return isVNode(nodes) && nodes.type !== Comment ? toText(nodes.children) : ''
  }
  return toText(slots.default?.({}))
    .replace(/[\t\n\f\r ]+/g, ' ')
    .replace(/^ | $/g, '')
}

// A function, not a computed: it can call the slot, which must happen while rendering
const isSelected = () => {
  if (!formSelectContext) return false
  const model = formSelectContext.modelValue.value
  if (hasValue.value) return model === props.value
  return typeof model === 'string' && model === slotText()
}
</script>
