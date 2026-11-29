<template>
  <div class="form-field">
    <slot name="label" :props="labelProps()">
      <label v-if="props.label" v-bind="labelProps()">{{ props.label }}</label>
    </slot>
    <slot :props="controlProps()" :label-id="labelId" />
    <BFormInvalidFeedback
      v-if="slots['invalid-feedback'] || props.invalidFeedback"
      :id="invalidFeedbackId"
      :aria-live="props.feedbackAriaLive"
      :state="props.state"
      :tooltip="props.tooltip"
    >
      <slot name="invalid-feedback">{{ props.invalidFeedback }}</slot>
    </BFormInvalidFeedback>
    <BFormValidFeedback
      v-if="slots['valid-feedback'] || props.validFeedback"
      :id="validFeedbackId"
      :aria-live="props.feedbackAriaLive"
      :state="props.state"
      :tooltip="props.tooltip"
    >
      <slot name="valid-feedback">{{ props.validFeedback }}</slot>
    </BFormValidFeedback>
    <BFormText v-if="slots.description || props.description" :id="descriptionId">
      <slot name="description">{{ props.description }}</slot>
    </BFormText>
  </div>
</template>

<script setup lang="ts">
import {useDefaults} from '../../composables/useDefaults'
import {useId} from '../../composables/useId'
import type {
  BFormFieldProps,
  BFormFieldSlots,
  FormFieldControlProps,
  FormFieldLabelProps,
} from '../../types'
import BFormInvalidFeedback from '../BForm/BFormInvalidFeedback.vue'
import BFormText from '../BForm/BFormText.vue'
import BFormValidFeedback from '../BForm/BFormValidFeedback.vue'

const _props = withDefaults(defineProps<BFormFieldProps>(), {
  description: undefined,
  feedbackAriaLive: 'assertive',
  invalidFeedback: undefined,
  label: undefined,
  labelAttrs: undefined,
  labelFor: undefined,
  labelVisuallyHidden: false,
  state: null,
  tooltip: false,
  validFeedback: undefined,
})
const props = useDefaults(_props, 'BFormField')
const slots = defineSlots<BFormFieldSlots>()

// The control's id: `labelFor` when given, else generated. The label's `for` points to it, and the
// default slot hands it to the control through `props`
const controlId = useId(() => props.labelFor, 'field-control')
const labelId = useId(undefined, 'field-label')
const descriptionId = useId(undefined, 'field-description')
const invalidFeedbackId = useId(undefined, 'field-invalid')
const validFeedbackId = useId(undefined, 'field-valid')

// The description, and the feedback that applies to `state`. A control is not described by
// feedback it doesn't show. Plain functions, called from the template: they read `slots`, which a
// computed would not track
const ariaDescribedby = (): string | undefined => {
  const ids: string[] = []
  if (slots.description || props.description) ids.push(descriptionId.value)
  if (props.state === false && (slots['invalid-feedback'] || props.invalidFeedback)) {
    ids.push(invalidFeedbackId.value)
  }
  if (props.state === true && (slots['valid-feedback'] || props.validFeedback)) {
    ids.push(validFeedbackId.value)
  }
  return ids.length > 0 ? ids.join(' ') : undefined
}

// The label's attributes: `labelAttrs`, its id, `for` the control, and its classes. The `label`
// slot gets them to bind on its own label element
const labelProps = (): FormFieldLabelProps => ({
  ...props.labelAttrs,
  id: labelId.value,
  for: controlId.value,
  class: ['form-label', {'visually-hidden': props.labelVisuallyHidden}, props.labelAttrs?.class],
})

const controlProps = (): FormFieldControlProps => ({
  'id': controlId.value,
  'aria-describedby': ariaDescribedby(),
})
</script>
