<template>
  <div class="form-floating" :class="{ 'form-floating-always': props.alwaysFloat }">
    <label :for="props.labelFor">
      <slot name="label">
        {{ props.label }}
      </slot>
    </label>
    <slot />
  </div>
</template>

<script setup lang="ts">
import type { BFormFloatingLabelProps, BFormFloatingLabelSlots } from '../../types'
import { useDefaults } from '../../composables/useDefaults'

const _props = withDefaults(defineProps<BFormFloatingLabelProps>(), {
  alwaysFloat: false,
  label: undefined,
  labelFor: undefined,
})
const props = useDefaults(_props, 'BFormFloatingLabel')
defineSlots<BFormFloatingLabelSlots>()
</script>
