<template>
  <option
    :disabled="props.disabled"
    :selected="isSelected"
    v-bind="props.value === undefined ? $attrs : { value: props.value, ...$attrs }"
  >
    <slot />
  </option>
</template>

<script setup lang="ts" generic="T">
import type { BFormSelectOptionProps, BFormSelectOptionSlots } from '../../types'
import { computed, inject } from 'vue'
import { useDefaults } from '../../composables/useDefaults'
import { formSelectKey } from '../../utils/keys'

const _props = withDefaults(defineProps<BFormSelectOptionProps<T>>(), {
  disabled: false,
  value: undefined,
})
const props = useDefaults<BFormSelectOptionProps<T>>(_props, 'BFormSelectOption')
defineSlots<BFormSelectOptionSlots>()

// Inject the form select context to determine if this option is selected
const formSelectContext = inject(formSelectKey, null)

// Without a `value`, none is bound (a bound `undefined` would be the value): the browser then uses the
// option's text, and `v-model` on the select reads it from there
const isSelected = computed(() => {
  if (!formSelectContext || props.value === undefined) return false
  const model = formSelectContext.modelValue.value
  return formSelectContext.multiple.value
    ? Array.isArray(model) && model.includes(props.value)
    : model === props.value
})
</script>
