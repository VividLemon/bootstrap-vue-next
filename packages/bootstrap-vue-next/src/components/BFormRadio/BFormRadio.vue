<template>
  <component
    :is="resolvedProps.button ? 'label' : 'div'"
    :class="resolvedProps.button ? labelClasses : wrapperClasses(!!slots.default)"
  >
    <input
      :id="computedId"
      v-bind="$attrs"
      ref="input"
      v-model="localValue"
      :class="[inputClasses, !resolvedProps.button && colorClasses]"
      type="radio"
      :disabled="isDisabled || parentData?.disabled.value"
      :required="computedRequired || undefined"
      :name="props.name || parentData?.name.value"
      :form="props.form || parentData?.form.value"
      :aria-label="props.ariaLabel"
      :aria-labelledby="props.ariaLabelledby"
      :aria-describedby="
        !resolvedProps.button && (slots.description || props.description)
          ? descriptionId
          : undefined
      "
      :value="props.value"
      :aria-required="computedRequired || undefined"
      :aria-invalid="resolvedProps.button ? undefined : computedAriaInvalid"
    />
    <slot v-if="resolvedProps.button" />
    <!-- Plain mode without a default slot renders no label, but still its description. Slots are
      checked here, not in script, so the check follows a slot added or removed after mount. With a
      description, v6 wraps the label and its `.form-text` in `.form-field-content` -->
    <ConditionalWrapper
      v-else-if="slots.default || !resolvedProps.plain || slots.description || props.description"
      :skip="!(slots.description || props.description)"
      class="form-field-content"
    >
      <label v-if="slots.default || !resolvedProps.plain" :for="computedId">
        <slot />
      </label>
      <div v-if="slots.description || props.description" :id="descriptionId" class="form-text">
        <slot name="description">{{ props.description }}</slot>
      </div>
    </ConditionalWrapper>
  </component>
</template>

<script setup lang="ts">
import { useGroupMerged } from '../../composables/useGroup'
import ConditionalWrapper from '../ConditionalWrapper.vue'
import { useFocus } from '@vueuse/core'
import { computed, inject, useTemplateRef } from 'vue'
import { resolvePartColor, useThemeClasses } from '../../composables/useThemeClasses'
import {
  useFormCheckClasses,
  useFormCheckInputAriaInvalid,
  useFormCheckInputClasses,
  useFormCheckLabelClasses,
} from '../../composables/useFormCheck'
import { useNativeInvalid } from '../../composables/useNativeInvalid'
import { useDefaults } from '../../composables/useDefaults'
import { useId } from '../../composables/useId'
import { radioGroupKey } from '../../utils/keys'
import type { BFormRadioProps, BFormRadioSlots, RadioValue } from '../../types'

defineOptions({
  inheritAttrs: false,
})

const _props = withDefaults(defineProps<Omit<BFormRadioProps, 'modelValue'>>(), {
  ariaLabel: undefined,
  ariaLabelledby: undefined,
  autofocus: false,
  button: undefined,
  buttonVariant: undefined,
  buttonColor: undefined,
  card: false,
  color: undefined,
  description: undefined,
  disabled: false,
  form: undefined,
  id: undefined,
  name: undefined,
  plain: undefined,
  required: false,
  size: undefined,
  state: undefined,
  value: true,
})
const props = useDefaults(_props, 'BFormRadio')
const { disabled: isDisabled } = useGroupMerged(props)
const slots = defineSlots<BFormRadioSlots>()

const modelValue = defineModel<BFormRadioProps['modelValue']>({
  default: undefined,
})

const computedId = useId(() => props.id, 'form-check')
const descriptionId = computed(() => `${computedId.value}-description`)
// v6 radios take a `.theme-*` color
const { classes: colorClasses } = useThemeClasses(() => props.color ?? {})

const parentData = inject(radioGroupKey, null)

const input = useTemplateRef('input')

// A standalone radio carries its native `aria-invalid`. In a BFormRadioGroup the set is one
// constraint and the `radiogroup` carries it (ARIA's `radio` role does not support `aria-invalid`)
const { ariaInvalid: computedAriaInvalid } = useFormCheckInputAriaInvalid(
  computed(() => ({
    state: props.state ?? parentData?.state.value ?? null,
    inGroup: parentData !== null,
    groupOwnsValidity: parentData !== null,
  })),
  useNativeInvalid(input),
)

const { focused } = useFocus(input, {
  initialValue: props.autofocus,
})

// True default values for props that are undefined to support inheritance
const propDefaults = {
  plain: false,
  button: false,
  size: undefined,
  buttonVariant: 'solid' as const,
  buttonColor: { theme: 'secondary' as const },
  state: null,
}

// Single source of truth for resolved prop values with parent inheritance and defaults
const resolvedProps = computed(() => ({
  plain: props.plain ?? parentData?.plain.value ?? propDefaults.plain,
  button: props.button ?? parentData?.buttons.value ?? propDefaults.button,
  state: props.state ?? parentData?.state.value ?? propDefaults.state,
  size: props.size ?? parentData?.size.value ?? propDefaults.size,
  // Only an unset variant falls back; `null` clears it
  buttonVariant:
    props.buttonVariant !== undefined
      ? props.buttonVariant
      : parentData
        ? parentData.buttonVariant.value
        : propDefaults.buttonVariant,
  buttonColor: resolvePartColor(
    props.buttonColor,
    parentData?.buttonColor.value ?? propDefaults.buttonColor,
  ),
}))

const localValue = computed({
  get: () => (parentData ? parentData.modelValue.value : modelValue.value),
  set: (newValue) => {
    if (newValue === undefined) return
    if (parentData !== null) {
      parentData.modelValue.value = newValue as RadioValue
      return
    }
    modelValue.value = newValue as RadioValue
  },
})

const computedRequired = computed(
  () => !!(props.name ?? parentData?.name.value) && (props.required || parentData?.required.value),
)

const classesObject = computed(() => ({
  ...resolvedProps.value,
  type: 'radio' as const,
  card: props.card,
}))
const { classes: wrapperClasses } = useFormCheckClasses(classesObject)
const { classes: labelClasses } = useFormCheckLabelClasses(classesObject)
const { classes: inputClasses } = useFormCheckInputClasses(classesObject)

defineExpose({
  blur: () => {
    focused.value = false
  },
  element: input,
  focus: () => {
    focused.value = true
  },
})
</script>
