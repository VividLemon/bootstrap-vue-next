<template>
  <fieldset
    class="form-group"
    :disabled="isDisabled || undefined"
    :aria-describedby="slots.description || props.description ? descriptionId : undefined"
  >
    <legend v-if="slots.label || props.label" v-bind="props.labelAttrs" class="form-label">
      <slot name="label">{{ props.label }}</slot>
    </legend>
    <slot />
    <BFormText v-if="slots.description || props.description" :id="descriptionId">
      <slot name="description">{{ props.description }}</slot>
    </BFormText>
  </fieldset>
</template>

<script setup lang="ts">
import {provide, reactive, readonly} from 'vue'
import {useDefaults} from '../../composables/useDefaults'
import {useGroupMerged} from '../../composables/useGroup'
import {useId} from '../../composables/useId'
import type {BFormGroupProps, BFormGroupSlots} from '../../types'
import {formGroupKey} from '../../utils/keys'
import BFormText from '../BForm/BFormText.vue'

const _props = withDefaults(defineProps<BFormGroupProps>(), {
  description: undefined,
  disabled: false,
  label: undefined,
  labelAttrs: undefined,
})
const props = useDefaults(_props, 'BFormGroup')
const slots = defineSlots<BFormGroupSlots>()

// A `fieldset` + `legend` names the group of controls natively. `disabled` (or a disabled group
// around this one) reaches every form control inside through `useGroupMerged`
const {disabled: isDisabled} = useGroupMerged(props)
provide(formGroupKey, readonly(reactive({disabled: isDisabled})))

const descriptionId = useId(undefined, 'group-description')
</script>
