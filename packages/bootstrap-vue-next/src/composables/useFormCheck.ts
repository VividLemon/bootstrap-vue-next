import type { AriaInvalid } from '../types/AriaInvalid'
import { computed, type MaybeRef, type MaybeRefOrGetter, readonly, toRef, toValue } from 'vue'
import { useAriaInvalid } from './useAriaInvalid'
import { useStateClass } from './useStateClass'
import type { Size } from '../types/Size'
import type { ButtonVariant, ColorExtendables } from '../types/ColorTypes'
import { useButtonThemeClasses } from './useThemeClasses'
import type { ValidationState } from '../types/CommonTypes'

interface ClassesItemsInput {
  plain?: boolean
  button?: boolean
  card?: boolean
}

/**
 * Classes for the `.form-field` wrapper that lays out a check/radio/switch next to its label.
 * Button mode has no wrapper (the `<label class="btn btn-check">` is the root).
 *
 * The wrapper also depends on whether the default slot was passed. Slots are not reactive, so
 * `classes` is a function the template calls during render with `!!slots.default`: the slot check
 * then runs on every render and follows a slot that appears or disappears after mount.
 */
const useFormCheckClasses = (items: MaybeRef<ClassesItemsInput>) => {
  const canBeField = computed(() => {
    const resolvedItems = toValue(items)
    return !resolvedItems.plain && !resolvedItems.button
  })
  const card = computed(() => !!toValue(items).card)

  const classes = (hasDefaultSlot: boolean) => {
    const field = canBeField.value && hasDefaultSlot
    return {
      'form-field': field,
      'form-field-card': field && card.value,
    }
  }

  return { classes }
}

interface InputClassesItemsInput {
  type: 'check' | 'radio'
  plain?: boolean
  button?: boolean
  switch?: boolean
  size?: Size
  state?: ValidationState
}

/**
 * Classes for the `<input>`: `.check` / `.radio` (+ `check-sm` / `radio-lg`) live on the input itself.
 * A switch input carries no class: the visuals are on its `.switch` wrapper.
 */
const useFormCheckInputClasses = (items: MaybeRef<InputClassesItemsInput>) => {
  const resolvedItems = readonly(toRef(items))

  const { stateClass } = useStateClass(() => resolvedItems.value.state ?? null)

  const classes = computed(() => {
    const { type, plain, button, switch: isSwitch, size } = resolvedItems.value
    const styled = !plain && !button && !isSwitch
    return [
      stateClass.value,
      {
        [type]: styled,
        [`${type}-${size}`]: styled && size !== undefined,
      },
    ]
  })

  return { classes }
}

interface SwitchClassesItemsInput {
  size?: Size
}

/**
 * Classes for the `<div class="switch">` that wraps a switch input
 */
const useFormCheckSwitchClasses = (items: MaybeRef<SwitchClassesItemsInput>) => {
  const classes = computed(() => {
    const resolvedItems = toValue(items)
    return ['switch', { [`switch-${resolvedItems.size}`]: resolvedItems.size !== undefined }]
  })

  return { classes }
}

interface LabelClasesItemsInput {
  button?: boolean
  buttonVariant?: ButtonVariant | null
  buttonColor?: ColorExtendables
  size?: Size
}

/**
 * Classes for the button-mode `<label class="btn btn-check …">` that wraps the input.
 * Non-button labels carry no class in Bootstrap v6.
 */
const useFormCheckLabelClasses = (items: MaybeRef<LabelClasesItemsInput>) => {
  const { classes: buttonThemeClasses } = useButtonThemeClasses(
    computed(() => {
      const resolvedItems = toValue(items)
      return {
        variant: resolvedItems.buttonVariant,
        theme: resolvedItems.buttonColor?.theme,
        bg: resolvedItems.buttonColor?.bg,
        fg: resolvedItems.buttonColor?.fg,
      }
    }),
  )

  const classes = computed(() => {
    const resolvedItems = toValue(items)
    if (resolvedItems.button !== true) return []
    return [
      'btn',
      'btn-check',
      buttonThemeClasses.value,
      { [`btn-${resolvedItems.size}`]: resolvedItems.size !== undefined },
    ]
  })

  return { classes }
}

interface GroupAttrItemsInput {
  required?: boolean
  ariaInvalid?: AriaInvalid
  state?: ValidationState
}

/**
 * `aria-invalid` / `aria-required` for a check or radio group. `nativeInvalid` is passed by
 * BFormRadioGroup only: a required radio set is invalid as a whole, so the `radiogroup` carries it
 */
const useFormCheckGroupAttr = (
  items: MaybeRef<GroupAttrItemsInput>,
  nativeInvalid?: MaybeRefOrGetter<boolean | undefined>,
) => {
  const resolvedItems = readonly(toRef(items))
  const { ariaInvalid: computedAriaInvalid } = useAriaInvalid(
    () => resolvedItems.value.ariaInvalid,
    () => resolvedItems.value.state,
    nativeInvalid,
  )
  const attrs = computed(() => ({
    'aria-invalid': computedAriaInvalid.value as Exclude<AriaInvalid, ''> | undefined,
    'aria-required': resolvedItems.value.required === true ? true : undefined,
  }))

  return { attrs }
}

/**
 * `aria-invalid` for a single checkbox or radio input, from its own `state` and (inside a `BForm`
 * with `validate`) its native validity. In a group, a non-null state (its own or the group's)
 * suppresses the native value: the group's `state` / `ariaInvalid` render on the group.
 * `inGroupOwnsValidity`: a radio in a BFormRadioGroup never carries it (the `radiogroup` does)
 */
const useFormCheckInputAriaInvalid = (
  items: MaybeRef<{
    state: ValidationState | undefined
    inGroup: boolean
    groupOwnsValidity: boolean
  }>,
  nativeInvalid: MaybeRefOrGetter<boolean | undefined>,
) => {
  const resolvedItems = readonly(toRef(items))
  // In a group, a group-level `state: false` already marks the group, not each input
  const computedState = computed(() =>
    resolvedItems.value.inGroup && resolvedItems.value.state === false
      ? true
      : resolvedItems.value.state,
  )
  const computedNativeInvalid = computed(() =>
    resolvedItems.value.groupOwnsValidity ? undefined : toValue(nativeInvalid),
  )
  const { ariaInvalid } = useAriaInvalid(undefined, computedState, computedNativeInvalid)
  return { ariaInvalid }
}

interface GroupClassesItemsInput {
  buttons?: boolean
  stacked?: boolean
  size?: Size
}

/**
 * Group root classes. Bootstrap v6 has no inline check modifier, so a non-stacked group of
 * `.form-field`s is laid out with flex utilities instead.
 */
const useFormCheckGroupClasses = (items: MaybeRef<GroupClassesItemsInput>) => {
  const classes = computed(() => {
    const resolvedItems = toValue(items)
    const buttons = resolvedItems.buttons === true
    const stacked = resolvedItems.stacked === true
    return {
      'btn-group': buttons && !stacked,
      'btn-group-vertical': buttons && stacked,
      [`btn-group-${resolvedItems.size}`]: resolvedItems.size !== undefined,
      'd-flex flex-wrap column-gap-5': !buttons && !stacked,
    }
  })

  return { classes }
}

export {
  useFormCheckInputAriaInvalid,
  useFormCheckClasses,
  useFormCheckInputClasses,
  useFormCheckSwitchClasses,
  useFormCheckLabelClasses,
  useFormCheckGroupAttr,
  useFormCheckGroupClasses,
}
