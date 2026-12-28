<template>
  <div class="form-floating" :class="{ 'form-floating-always': props.alwaysFloat }">
    <label :for="controlId">
      <slot name="label">
        {{ props.label }}
      </slot>
    </label>
    <slot :props="{ id: controlId }" />
  </div>
</template>

<script setup lang="ts">
import type { BFormFloatingLabelProps, BFormFloatingLabelSlots } from '../../types'
import { useDefaults } from '../../composables/useDefaults'
import { useId } from '../../composables/useId'

const _props = withDefaults(defineProps<BFormFloatingLabelProps>(), {
  alwaysFloat: false,
  label: undefined,
  labelFor: undefined,
})
const props = useDefaults(_props, 'BFormFloatingLabel')
defineSlots<BFormFloatingLabelSlots>()

// `labelFor` when given, else generated. The label's `for` points to it, and the default slot hands
// it to the control through `props`
const controlId = useId(() => props.labelFor, 'floating-control')
</script>
