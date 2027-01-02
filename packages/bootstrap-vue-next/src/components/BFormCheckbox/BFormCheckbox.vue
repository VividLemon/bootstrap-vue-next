<template>
  <component
    :is="resolvedProps.button ? 'label' : 'div'"
    v-bind="props.wrapperAttrs"
    :class="[
      resolvedProps.button ? labelClasses : wrapperClasses(!!slots.default),
      processedAttrs.wrapperClass,
    ]"
  >
    <ConditionalWrapper :skip="!isSwitch" :class="[switchClasses, isSwitch && colorClasses]">
      <input
        :id="computedId"
        ref="input"
        v-model="localValue"
        :class="[inputClasses, !isSwitch && !resolvedProps.button && colorClasses]"
        type="checkbox"
        :role="isSwitch ? 'switch' : undefined"
        :switch="isSwitch ? '' : undefined"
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
        :aria-required="computedRequired || undefined"
        :aria-invalid="resolvedProps.button ? undefined : computedAriaInvalid"
        :value="props.value"
        :true-value="props.value"
        :false-value="props.uncheckedValue"
        :indeterminate="indeterminate || undefined"
        v-bind="processedAttrs.inputAttrs"
      />
    </ConditionalWrapper>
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
import { useFocus } from '@vueuse/core'
import { computed, inject, useAttrs, useTemplateRef } from 'vue'
import { resolvePartColor, useThemeClasses } from '../../composables/useThemeClasses'
import {
  useFormCheckClasses,
  useFormCheckInputAriaInvalid,
  useFormCheckInputClasses,
  useFormCheckLabelClasses,
  useFormCheckSwitchClasses,
} from '../../composables/useFormCheck'
import { checkboxGroupKey } from '../../utils/keys'
import ConditionalWrapper from '../ConditionalWrapper.vue'
import { useNativeInvalid } from '../../composables/useNativeInvalid'
import { useDefaults } from '../../composables/useDefaults'
import { useId } from '../../composables/useId'
import type { BFormCheckboxProps, BFormCheckboxSlots, CheckboxValue } from '../../types'

defineOptions({
  inheritAttrs: false,
})

const _props = withDefaults(
  defineProps<Omit<BFormCheckboxProps, 'modelValue' | 'indeterminate'>>(),
  {
    wrapperAttrs: undefined,
    inputAttrs: undefined,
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
    switch: undefined,
    uncheckedValue: undefined,
    value: true,
  },
)
const props = useDefaults(_props, 'BFormCheckbox')
const { disabled: isDisabled } = useGroupMerged(props)
const slots = defineSlots<BFormCheckboxSlots>()
const attrs = useAttrs()

const modelValue = defineModel<BFormCheckboxProps['modelValue']>({
  default: undefined,
})
const indeterminate = defineModel<Exclude<BFormCheckboxProps['indeterminate'], undefined>>(
  'indeterminate',
  {
    default: false,
  },
)

const processedAttrs = computed(() => {
  const { class: wrapperClass, ...restAttrs } = attrs
  // Fallthrough attrs (except class) and `inputAttrs` go to the input; `class` merges
  return { wrapperClass, inputAttrs: { ...restAttrs, ...props.inputAttrs } }
})

const computedId = useId(() => props.id, 'form-check')
const descriptionId = computed(() => `${computedId.value}-description`)
// v6 checks and switches take a `.theme-*` color
const { classes: colorClasses } = useThemeClasses(() => props.color ?? {})

const parentData = inject(checkboxGroupKey, null)

const input = useTemplateRef('input')

// Each checkbox is its own constraint (`required` means it must be checked), so the input carries
// its native `aria-invalid`, also inside a group
const { ariaInvalid: computedAriaInvalid } = useFormCheckInputAriaInvalid(
  computed(() => ({
    state: props.state ?? parentData?.state.value ?? null,
    inGroup: parentData !== null,
    groupOwnsValidity: false,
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
  switch: false,
  size: undefined,
  buttonVariant: 'solid' as const,
  buttonColor: { theme: 'secondary' as const },
  state: null,
}

// Single source of truth for resolved prop values with parent inheritance and defaults
const resolvedProps = computed(() => ({
  plain: props.plain ?? parentData?.plain.value ?? propDefaults.plain,
  button: props.button ?? parentData?.buttons.value ?? propDefaults.button,
  switch: props.switch ?? parentData?.switch.value ?? propDefaults.switch,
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
  set: (newVal) => {
    // Indeterminate is implicitly cleared when the checked state is changed to any value
    //  by the user.  We reflect that here by setting our indetermiate model to false
    //  which will emit the indeterminate event to the parent
    indeterminate.value = false
    if (parentData !== null && Array.isArray(newVal)) {
      // The type cast isn't perfect. Array.isArray detects CheckboxValue.unknown[],
      // but since it's parentData, it should always be CheckboxValue[]
      // It doesn't quite work when props.value is an [], but this is more of a Vue issue
      parentData.modelValue.value = newVal as CheckboxValue[]
      return
    }
    modelValue.value = newVal as CheckboxValue
  },
})

const computedRequired = computed(
  () => !!(props.name ?? parentData?.name.value) && (props.required || parentData?.required.value),
)

// A switch renders its input inside `<div class="switch">`; button mode takes precedence
const isSwitch = computed(
  () => resolvedProps.value.switch && !resolvedProps.value.button && !resolvedProps.value.plain,
)

const classesObject = computed(() => ({
  ...resolvedProps.value,
  type: 'check' as const,
  card: props.card,
}))
const { classes: wrapperClasses } = useFormCheckClasses(classesObject)
const { classes: labelClasses } = useFormCheckLabelClasses(classesObject)
const { classes: inputClasses } = useFormCheckInputClasses(classesObject)
const { classes: switchClasses } = useFormCheckSwitchClasses(classesObject)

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
