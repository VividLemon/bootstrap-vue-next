import { computed, type MaybeRef, type MaybeRefOrGetter, toValue, unref } from 'vue'
import { get, omit } from '../utils/object'
import type {
  ComplexSelectOptionRaw,
  FormOption,
  GroupedOptionFields,
  SelectOption,
} from '../types'

/** Resolves a `fields` prop against the default option keys, key by key */
export const resolveOptionFields = (fields: Readonly<GroupedOptionFields> | null | undefined) => ({
  valueField: fields?.value ?? 'value',
  textField: fields?.text ?? 'text',
  disabledField: fields?.disabled ?? 'disabled',
  labelField: fields?.label ?? 'label',
  optionsField: fields?.options ?? 'options',
})

/**
 * What a normalized option binds on its `<option>`: everything but its content and the keys of option
 * groups. Bound as an attribute, `text` would set the DOM `text` property and replace the `option`
 * slot's content, and `label` would be shown instead of the content
 */
export const toOptionAttrs = (
  option: Readonly<FormOption>,
  fields?: { labelField?: string; optionsField?: string },
) => ({
  ...omit(option as Record<string, unknown>, [
    'text',
    'label',
    'options',
    fields?.labelField ?? 'label',
    fields?.optionsField ?? 'options',
  ]),
  // Last, in case `fields` reads the group's label from one of these keys
  value: option.value,
  disabled: option.disabled,
})

/**
 * Completes a normalized option for the `option` slot, where `text` and `disabled` are always set.
 * Without a `value`, the text is the value. It is set here, not left to the browser, which would use
 * the content of the `option` slot
 */
export const toFormOption = (option: SelectOption): FormOption => {
  const text = option.text ?? ''
  return {
    ...option,
    value: option.value === undefined ? text : option.value,
    text,
    disabled: option.disabled ?? false,
  }
}

export const useFormSelect = (
  options: MaybeRefOrGetter<ReadonlyArray<unknown>>,
  props: MaybeRef<{
    valueField: string
    textField: string
    disabledField: string
    optionsField?: string
    labelField?: string
  }>,
) => {
  const isComplex = (option: unknown): option is ComplexSelectOptionRaw =>
    typeof option === 'object' &&
    option !== null &&
    'options' in option &&
    Array.isArray((option as Record<string, unknown>).options)

  const normalizeOption = (option: unknown): ComplexSelectOptionRaw | SelectOption => {
    const propsValue = unref(props)

    if (typeof option === 'string') {
      return { value: option, text: option } satisfies SelectOption
    }
    if (typeof option === 'number' || typeof option === 'boolean') {
      return { value: option, text: `${option}` } satisfies SelectOption
    }
    if (option instanceof Date) {
      return { value: option, text: option.toLocaleString() } satisfies SelectOption
    }

    const value: unknown = get(option, propsValue.valueField)
    const text: string = get(option, propsValue.textField)
    const disabled: boolean = get(option, propsValue.disabledField)

    const opts: undefined | unknown[] = propsValue.optionsField
      ? get(option, propsValue.optionsField)
      : undefined
    const label: string | undefined =
      (propsValue.labelField ? get(option, propsValue.labelField) : undefined) || text

    if (opts !== undefined && Array.isArray(opts)) {
      return {
        label,
        options: opts,
      } as ComplexSelectOptionRaw
    }

    const simpleOption =
      typeof option === 'object'
        ? { ...(option as Record<string, unknown>) }
        : ({} as Record<string, unknown>)

    // `isComplex` recognizes option groups by this key
    delete simpleOption.options

    return {
      ...simpleOption,
      value,
      text,
      disabled,
    } satisfies SelectOption
  }

  const normalizeOptions = (
    opts: ReadonlyArray<unknown>,
  ): (ComplexSelectOptionRaw | SelectOption)[] => opts.map((option) => normalizeOption(option))

  const normalizedOptions = computed(() => normalizeOptions(toValue(options)))

  return { normalizedOptions, isComplex }
}
