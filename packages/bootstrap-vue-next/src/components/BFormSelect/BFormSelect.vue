<template>
  <BFormSelectBase
    ref="base"
    v-bind="forwardedProps"
    v-model="modelValue as any"
    :options="normalizedOptions as any"
  >
    <!-- Forward all slots -->
    <template #first>
      <slot name="first" />
    </template>

    <template #option="slotProps">
      <slot name="option" v-bind="slotProps as FormOptionSlotScope<FlatOptions<Options>>" />
    </template>

    <slot />
  </BFormSelectBase>
</template>

<script
  setup
  lang="ts"
  generic="
    Options extends readonly (object | string | number | boolean)[] = readonly (
      | object
      | string
      | number
      | boolean
    )[]
  "
>
import { useDefaults } from '../../composables/useDefaults'
import { resolveOptionFields } from '../../composables/useFormSelect'
import { getField, omit } from '../../utils/object'
import { computed, useTemplateRef } from 'vue'
import BFormSelectBase from './BFormSelectBase.vue'
import type {
  BFormSelectExposes,
  BFormSelectProps,
  BFormSelectSlots,
  ComplexSelectOptionRaw,
  FlatOptions,
  FormOptionSlotScope,
  OptionsValues,
  SelectOption,
} from '../../types'

/**
 * Type-safe wrapper component for BFormSelect.
 * Provides generic type safety for options array and strongly-typed modelValue.
 * Uses Options array generic to extract union of all possible values.
 * Normalizes typed options and forwards to BFormSelectBase for rendering.
 * Supports both complex objects and simple scalar types (string, number).
 *
 * For strongly-typed modelValue:
 * - Primitive arrays: modelValue is union of those values (or array if multiple)
 * - Object arrays with 'value' field: modelValue is union of value field types
 * - Use 'as const' on options for literal type inference
 */
const _props = withDefaults(defineProps<Omit<BFormSelectProps<Options>, 'modelValue'>>(), {
  fields: undefined,
  ariaInvalid: undefined,
  autofocus: false,
  disabled: false,
  form: undefined,
  id: undefined,
  multiple: false,
  name: undefined,
  options: () => [] as unknown as Options,
  required: false,
  selectSize: 0,
  size: undefined,
  state: undefined,
})
const props = useDefaults(_props, 'BFormSelect')
const optionFields = computed(() => resolveOptionFields(props.fields))
defineSlots<BFormSelectSlots<FlatOptions<Options>>>()

// Type-safe model value - single value or array depending on multiple prop.
// NOTE: OptionsValues assumes a static "value" key; custom valueField is not
// reflected in the type — modelValue falls back to unknown in that case.
const modelValue = defineModel<OptionsValues<Options> | OptionsValues<Options>[] | null>({
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  default: '' as any,
})

// Normalize a single simple option using custom field names. Its own `options` key is left out: the
// base would read it as a group
const normalizeSimpleOption = (el: object): SelectOption =>
  ({
    ...omit(el as Record<string, unknown>, ['options']),
    value: getField(el, optionFields.value.valueField),
    text: (getField(el, optionFields.value.textField) as string | undefined) ?? '',
    disabled: (getField(el, optionFields.value.disabledField) as boolean | undefined) ?? false,
  }) as SelectOption

const normalizePrimitive = (el: string | number | boolean): SelectOption =>
  ({ value: el, text: String(el), disabled: false }) as SelectOption

// Type-safe normalization of options (supports both simple and complex/grouped)
const normalizedOptions = computed(() => {
  const optionsArray = props.options ?? []
  const hasComplexOptions = optionsArray.some(
    (el) =>
      typeof el !== 'string' &&
      typeof el !== 'number' &&
      typeof el !== 'boolean' &&
      getField(el as object, optionFields.value.optionsField) !== undefined,
  )

  if (hasComplexOptions) {
    return optionsArray.map((el) => {
      if (typeof el === 'string' || typeof el === 'number' || typeof el === 'boolean') {
        return normalizePrimitive(el)
      }

      // Check if this is a complex (grouped) option
      const optionsField = getField(el as object, optionFields.value.optionsField)
      if (optionsField !== undefined && Array.isArray(optionsField)) {
        // Complex option with nested options
        const label =
          (getField(el as object, optionFields.value.labelField) as string | undefined) ??
          (getField(el, optionFields.value.textField) as string | undefined) ??
          ''
        return {
          label,
          options: optionsField.map((subOpt: unknown) => {
            if (
              typeof subOpt === 'string' ||
              typeof subOpt === 'number' ||
              typeof subOpt === 'boolean'
            ) {
              return normalizePrimitive(subOpt)
            }
            return normalizeSimpleOption(subOpt as object)
          }),
        } as ComplexSelectOptionRaw
      }

      // Simple option - spread all properties from the original object to preserve class, data-*, etc.
      return normalizeSimpleOption(el as object)
    })
  }

  return optionsArray.map((el) => {
    if (typeof el === 'string' || typeof el === 'number' || typeof el === 'boolean') {
      return normalizePrimitive(el)
    }
    // Spread all properties from the original object to preserve class, data-*, etc.
    return normalizeSimpleOption(el as object)
  })
})

// Forward all props except options (which we normalize) and modelValue (handled separately).
// The options are normalized here, so `fields` is empty: unset, the base would read the field names
// of the global defaults a second time
const forwardedProps = computed(() => ({
  ariaInvalid: props.ariaInvalid,
  autofocus: props.autofocus,
  disabled: props.disabled,
  fields: {},
  form: props.form,
  id: props.id,
  multiple: props.multiple,
  name: props.name,
  required: props.required,
  selectSize: props.selectSize,
  size: props.size,
  state: props.state,
}))

const base = useTemplateRef('base')
defineExpose({
  blur: () => {
    base?.value?.blur()
  },
  element: computed(() => base?.value?.element ?? null),
  focus: () => {
    base?.value?.focus()
  },
} satisfies BFormSelectExposes)
</script>
