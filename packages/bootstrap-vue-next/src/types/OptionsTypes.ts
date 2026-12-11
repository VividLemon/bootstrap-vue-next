/**
 * Shared type utilities for Options array generics.
 * Used by BFormSelect, BFormRadioGroup, and BFormCheckboxGroup
 * to extract typed values from options arrays.
 */

/**
 * Extracts the value type from a single option item.
 * - Primitives (string/number/boolean): returns the type as-is
 * - Objects with `value` key: infers and returns the type of `value`
 * - Other objects: falls back to `unknown`
 *
 * NOTE: This type statically assumes the value key is `"value"`. When a custom
 * `valueField` prop is used at runtime (e.g., `value-field="id"`), TypeScript
 * cannot track the dynamic key — `modelValue` falls back to `unknown`.
 * Making `valueField` generic would add prohibitive complexity for minimal
 * real-world benefit; users can type their `ref<T>()` explicitly instead.
 */
export type ExtractItemValue<T> = T extends string | number | boolean
  ? T
  : T extends { value: infer V }
    ? V
    : unknown

/**
 * Extracts the union of all possible values from a readonly options array.
 * Maps over each item in the tuple/array using ExtractItemValue.
 */
export type OptionsValues<T extends readonly unknown[]> = T extends readonly (infer Item)[]
  ? ExtractItemValue<Item>
  : unknown

/**
 * The `BCombobox` model value: a value of `options`, widened by `string` when `allowCustom` may be
 * `true` (custom entries are the typed text)
 */
export type ComboboxValue<T extends readonly unknown[], AllowCustom extends boolean> =
  // No `options` given (`T` is still the default wide array): free entry alone yields strings
  readonly (object | string | number | boolean)[] extends T
    ? [AllowCustom] extends [true]
      ? string
      : unknown
    : OptionsValues<T> | (AllowCustom extends false ? never : string)

/** Which keys of each option object hold its text, value and disabled flag */
export interface OptionFields {
  text?: string
  value?: string
  disabled?: string
}

/** `OptionFields` plus the keys of an option group's label and nested options */
export interface GroupedOptionFields extends OptionFields {
  label?: string
  options?: string
}
