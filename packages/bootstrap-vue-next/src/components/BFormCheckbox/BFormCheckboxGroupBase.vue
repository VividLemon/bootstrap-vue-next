<template>
  <div
    v-bind="attrs"
    :id="computedId"
    ref="element"
    role="group"
    :class="classes"
    class="bv-no-focus-ring"
    tabindex="-1"
  >
    <slot name="first" />
    <!-- Only these two are bound: other fields of the option are for the slot, not for the input -->
    <BFormCheckbox
      v-for="(option, index) in normalizedOptions"
      :key="index"
      :value="option.value"
      :disabled="option.disabled"
    >
      <slot name="option" :option="option" :index="index">
        {{ option.text }}
      </slot>
    </BFormCheckbox>
    <slot />
  </div>
</template>

<script setup lang="ts">
import { computed, provide, toRef, useTemplateRef } from 'vue'
import { resolvePartColor } from '../../composables/useThemeClasses'
import type {
  BFormCheckboxGroupExposes,
  BFormCheckboxGroupBaseProps,
  BFormCheckboxGroupSlots,
  CheckboxValue,
} from '../../types'
import BFormCheckbox from './BFormCheckbox.vue'
import { checkboxGroupKey } from '../../utils/keys'
import { useFormCheckGroupAttr, useFormCheckGroupClasses } from '../../composables/useFormCheck'
import { useFocus } from '@vueuse/core'
import { useId } from '../../composables/useId'
import { useDefaults } from '../../composables/useDefaults'

const _props = withDefaults(defineProps<Omit<BFormCheckboxGroupBaseProps, 'modelValue'>>(), {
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
  switches: false,
})
const props = useDefaults(_props, 'BFormCheckboxGroup')
defineSlots<BFormCheckboxGroupSlots>()

const modelValue = defineModel<CheckboxValue[]>({
  default: () => [],
})

const computedId = useId(() => props.id, 'checkbox')
const computedName = useId(() => props.name, 'checkbox')
const element = useTemplateRef('element')

const { focused } = useFocus(element, {
  initialValue: props.autofocus,
})

// Provide context to child checkboxes
provide(checkboxGroupKey, {
  modelValue: modelValue as import('vue').Ref<
    readonly import('../../types/CheckboxTypes').CheckboxValue[]
  >,
  switch: toRef(() => props.switches),
  buttonVariant: toRef(() => props.buttonVariant),
  buttonColor: computed(() => resolvePartColor(props.buttonColor, { theme: 'secondary' })),
  form: toRef(() => props.form),
  name: computedName,
  state: toRef(() => props.state),
  plain: toRef(() => props.plain),
  size: toRef(() => props.size),
  required: toRef(() => props.required),
  buttons: toRef(() => props.buttons),
  disabled: toRef(() => props.disabled),
})

// Normalize options to always be objects with text/value fields
const normalizedOptions = computed<
  Array<{ text: string; value: CheckboxValue; disabled: boolean }>
>(() =>
  props.options.map((option) => {
    if (typeof option === 'object' && option !== null) {
      // Ensure text and disabled are defined, with group disabled taking precedence
      return {
        ...option,
        text: option.text ?? String(option.value ?? ''),
        value: option.value ?? null,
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

const classesObject = computed(() => ({
  required: props.required,
  ariaInvalid: props.ariaInvalid,
  state: props.state,
  buttons: props.buttons,
  stacked: props.stacked,
  size: props.size,
}))
const { attrs } = useFormCheckGroupAttr(classesObject)
const { classes } = useFormCheckGroupClasses(classesObject)

defineExpose({
  blur: () => {
    focused.value = false
  },
  focus: () => {
    focused.value = true
  },
} satisfies BFormCheckboxGroupExposes)
</script>
