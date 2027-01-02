<template>
  <div
    v-bind="computedAttrs"
    :id="computedId"
    ref="element"
    role="radiogroup"
    :class="computedClasses"
    class="bv-no-focus-ring"
    tabindex="-1"
  >
    <slot name="first" />
    <!-- Only these two are bound: other fields of the option are for the slot, not for the input -->
    <BFormRadio
      v-for="(option, index) in normalizedOptions"
      :key="index"
      :value="option.value"
      :disabled="option.disabled"
    >
      <slot name="option" :option="option" :index="index">
        {{ option.text }}
      </slot>
    </BFormRadio>
    <slot />
  </div>
</template>

<script setup lang="ts">
import { computed, provide, toRef, useTemplateRef } from 'vue'
import { resolvePartColor } from '../../composables/useThemeClasses'
import { radioGroupKey } from '../../utils/keys'
import BFormRadio from './BFormRadio.vue'
import { useFormCheckGroupAttr, useFormCheckGroupClasses } from '../../composables/useFormCheck'
import { useNativeInvalid } from '../../composables/useNativeInvalid'
import { useFocus } from '@vueuse/core'
import { useDefaults } from '../../composables/useDefaults'
import { useId } from '../../composables/useId'
import type {
  BFormRadioGroupExposes,
  BFormRadioGroupBaseProps,
  BFormRadioGroupSlots,
} from '../../types'

/**
 * Internal base component for BFormRadioGroup.
 * This component is non-generic and uses useDefaults for complete default support.
 * Users should use BFormRadioGroup (the type-safe wrapper) instead.
 * @internal
 */
const _props = withDefaults(defineProps<Omit<BFormRadioGroupBaseProps, 'modelValue'>>(), {
  ariaInvalid: undefined,
  autofocus: false,
  buttonVariant: 'solid',
  buttonColor: undefined,
  buttons: false,
  disabled: false,
  form: undefined,
  id: undefined,
  name: undefined,
  options: () => [],
  plain: false,
  required: false,
  size: undefined,
  stacked: false,
  state: undefined,
})
const props = useDefaults(_props, 'BFormRadioGroup')
defineSlots<BFormRadioGroupSlots>()

const modelValue = defineModel<BFormRadioGroupBaseProps['modelValue']>({
  default: null,
})

const computedId = useId(() => props.id, 'radio')
const computedName = useId(() => props.name, 'radio')

const element = useTemplateRef('element')

const { focused } = useFocus(element, {
  initialValue: props.autofocus,
})

// Normalize options to always be objects with text/value fields
const normalizedOptions = computed(() =>
  props.options.map((option) => {
    if (typeof option === 'object' && option !== null) {
      // Ensure disabled respects group-level disabled taking precedence
      return {
        ...option,
        disabled: props.disabled ? true : (option.disabled ?? false),
      }
    }
    // Primitive value - normalize to {text, value}, with group disabled taking precedence
    return {
      text: String(option),
      value: option,
      disabled: props.disabled,
    }
  }),
)

provide(radioGroupKey, {
  modelValue: modelValue as import('vue').Ref<import('../../types/RadioTypes').RadioValue>,
  buttonVariant: toRef(() => props.buttonVariant),
  buttonColor: computed(() => resolvePartColor(props.buttonColor, { theme: 'secondary' })),
  form: toRef(() => props.form),
  name: computedName,
  buttons: toRef(() => props.buttons),
  state: toRef(() => props.state),
  plain: toRef(() => props.plain),
  size: toRef(() => props.size),
  required: toRef(() => props.required),
  disabled: toRef(() => props.disabled),
})

const classesObject = computed(() => ({
  required: props.required,
  ariaInvalid: props.ariaInvalid,
  state: props.state,
  buttons: props.buttons,
  stacked: props.stacked,
  size: props.size,
}))
// A required radio set is one constraint: the `radiogroup` carries its native `aria-invalid`
const { attrs: computedAttrs } = useFormCheckGroupAttr(
  classesObject,
  useNativeInvalid(element, { container: true }),
)
const { classes: computedClasses } = useFormCheckGroupClasses(classesObject)

defineExpose({
  blur: () => {
    focused.value = false
  },
  focus: () => {
    focused.value = true
  },
} satisfies BFormRadioGroupExposes)
</script>
