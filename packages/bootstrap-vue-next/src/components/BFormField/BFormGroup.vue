<template>
  <div
    class="form-group"
    role="group"
    :aria-labelledby="slots.label || props.label ? labelId : undefined"
    :aria-describedby="slots.description || props.description ? descriptionId : undefined"
  >
    <label
      v-if="slots.label || props.label"
      v-bind="props.labelAttrs"
      :id="labelId"
      class="form-label"
    >
      <slot name="label">{{ props.label }}</slot>
    </label>
    <slot />
    <BFormText v-if="slots.description || props.description" :id="descriptionId">
      <slot name="description">{{ props.description }}</slot>
    </BFormText>
  </div>
</template>

<script setup lang="ts">
import {useDefaults} from '../../composables/useDefaults'
import {useId} from '../../composables/useId'
import type {BFormGroupProps, BFormGroupSlots} from '../../types'
import BFormText from '../BForm/BFormText.vue'

const _props = withDefaults(defineProps<BFormGroupProps>(), {
  description: undefined,
  label: undefined,
  labelAttrs: undefined,
})
const props = useDefaults(_props, 'BFormGroup')
const slots = defineSlots<BFormGroupSlots>()

// The group is named by its label and described by its description (`role="group"`), which
// Bootstrap's markup leaves unconnected
const labelId = useId(undefined, 'group-label')
const descriptionId = useId(undefined, 'group-description')
</script>
