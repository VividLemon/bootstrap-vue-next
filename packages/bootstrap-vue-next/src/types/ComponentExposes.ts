import { type ComputedRef, type ShallowRef } from 'vue'

export interface blurFocusExposes {
  blur: () => void
  focus: () => void
}

export type BFormCheckboxGroupExposes = blurFocusExposes

export type BFormRadioGroupExposes = blurFocusExposes

export interface BFormSelectExposes extends blurFocusExposes {
  element: Readonly<
    | ShallowRef<HTMLSelectElement | null, HTMLSelectElement | null>
    | ComputedRef<HTMLSelectElement | null>
  >
}

/** Positional control of BTabs. Each returns `false` when no tab moved */
export interface BTabsExposes {
  /** Activates the next enabled tab */
  next: () => boolean
  /** Activates the previous enabled tab */
  prev: () => boolean
  /** Activates the first enabled tab */
  first: () => boolean
  /** Activates the last enabled tab */
  last: () => boolean
}
