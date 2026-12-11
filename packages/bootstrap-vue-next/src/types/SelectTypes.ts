export type SelectValue =
  | string
  | boolean
  | readonly unknown[]
  | Readonly<Record<string, unknown>>
  | number
  | null

export interface SelectOption<T = unknown> {
  value: T
  text?: string
  disabled?: boolean
  [key: string]: unknown
}

/** A `BCombobox` option, normalized from its `options` (or a custom value from `allowCustom`) */
export interface ComboboxOption<T = unknown> {
  value: T
  text: string
  disabled: boolean
  /** Secondary text, from the option's `description` key (`.menu-item-description`) */
  description?: string
  /** The label of the option group the option is in */
  group?: string
  /** A value entered with `allowCustom` that matches no option */
  custom: boolean
}

export type SelectOptionRaw<T = unknown> = string | SelectOption<T>

export type ComplexSelectOption<T = unknown> = Readonly<{
  label: string
  options: readonly SelectOption<T>[]
}>

export type ComplexSelectOptionRaw<T = unknown> = Readonly<{
  label: string
  options: readonly SelectOptionRaw<T>[]
}>
