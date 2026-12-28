import type { SlotScopeReference } from '../types'

/** The scope of the `option` slot of the form components with an `options` prop */
export const formOptionSlotScope = {
  option: {
    type: 'FormOption<Item>',
    description:
      'The option: its `value`, `text` and `disabled`, plus every other field you put on it, typed from `options`',
  },
  index: {
    type: 'number',
    description:
      "The option's position in its `options` array. For an option inside a group, that is the group's array",
  },
} as const satisfies SlotScopeReference
