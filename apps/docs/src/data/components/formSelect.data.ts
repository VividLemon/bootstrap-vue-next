import type {
  BFormSelectOptionGroupProps,
  BFormSelectOptionGroupSlots,
  BFormSelectOptionProps,
  BFormSelectOptionSlots,
  BFormSelectProps,
  BFormSelectSlots,
} from 'bootstrap-vue-next'
import {
  type ComponentReference,
  type ExposedRecord,
  type PropRecord,
  type SlotRecord,
  StyleKind,
} from '../../types'
import { pick } from '../../utils/objectUtils'
import { buildCommonProps } from '../../utils/commonProps'

const optionSlot = {
  option: {
    description:
      'Use this slot to have finer control over the content rendered inside each select item',
    scope: {
      value: {
        type: 'any (T)',
        description: 'The value of the option',
      },
      text: {
        type: 'string',
        description: 'The text of the option',
      },
      disabled: {
        type: 'boolean',
        description: 'Is the option disabled',
      },
    },
  },
} as const satisfies SlotRecord

export default {
  load: (): ComponentReference => ({
    BFormSelect: {
      styleSpec: { kind: StyleKind.Tag, value: 'select' },
      props: {
        ...pick(
          buildCommonProps({
            options: { type: 'unknown[] | Record<string, unknown>' },
          }),
          [
            'ariaInvalid',
            'autofocus',
            'disabled',
            'fields',
            'form',
            'id',
            'name',
            'options',
            'required',
            'size',
            'state',
          ],
        ),
        fields: {
          type: 'GroupedOptionFields',
          default: undefined,
          description:
            "Which keys of each option object to read: `text` (default 'text'), `value` (default 'value'), `disabled` (default 'disabled'), and for option groups `label` (default 'label') and `options` (default 'options'). Keys left out keep their default",
        },
        modelValue: {
          type: `SelectValue`,
          default: '',
          description: 'The value of the select control',
        },
        multiple: {
          type: 'boolean',
          default: false, // TODO item not in string format
          description: 'When set, allows multiple options to be selected (multi-select)',
        },
        selectSize: {
          type: 'Numberish',
          default: 0, // TODO item not in string format
          description:
            'When set to a number larger than 0, will set the number of display option rows. Note not all browser will respect this setting',
        },
      } satisfies PropRecord<keyof BFormSelectProps>,
      emits: {
        'update:model-value': {
          description:
            'Emitted when the selected value(s) are changed. Looking for the `input` or `change` event - use `update:model-value` instead.', // TODO similar content to BFormRadioGroup/update:model-value (identical description)
          args: {
            value: {
              description: 'Currently selected value of the select control.',
              type: 'SelectValue',
            },
          },
        },
      },
      slots: {
        option: {
          ...optionSlot.option,
          description:
            'Content of each `<option>` generated from the `options` prop, including the options inside option groups',
        },
        default: {
          description: 'Content to place in the form select',
        },
        first: {
          description:
            "Slot to place options or option groups above options provided via the 'options' prop. Rendered once, not in every option group",
        },
      } satisfies SlotRecord<keyof BFormSelectSlots<unknown>>,
      exposed: {
        blur: {
          type: '() => void',
          description: 'Removes focus from the select element',
        },
        focus: {
          type: '() => void',
          description: 'Sets focus on the select element',
        },
        element: {
          type: 'HTMLSelectElement',
          description: 'Reference to the underlying select element',
        },
      } satisfies ExposedRecord,
    },
    BFormSelectOption: {
      styleSpec: { kind: StyleKind.Tag, value: 'option' },
      props: {
        value: {
          type: 'any',
          default: undefined,
          description: 'The value of the option',
        },
        disabled: {
          type: 'boolean',
          default: false, // TODO item not in string format
          description: 'The disabled state of the option',
        },
      } satisfies PropRecord<keyof BFormSelectOptionProps<unknown>>,
      slots: {
        default: {
          description: 'Content to place in the form select option',
        },
      } satisfies SlotRecord<keyof BFormSelectOptionSlots>,
    },
    BFormSelectOptionGroup: {
      styleSpec: { kind: StyleKind.Tag, value: 'optgroup' },
      props: {
        ...pick(
          buildCommonProps({
            options: { type: 'readonly (unknown | Record<string, unknown>)[]' },
          }),
          ['fields', 'options'],
        ),
        label: {
          type: 'string',
          default: undefined,
          description: 'The label for the option group',
        },
      } satisfies PropRecord<keyof BFormSelectOptionGroupProps>,
      slots: {
        ...optionSlot,
        first: {
          description: "Slot to place options above options provided via the 'options' prop",
        },
        default: {
          description: "Slot to place options below options provided via the 'options' prop",
        },
      } satisfies SlotRecord<keyof BFormSelectOptionGroupSlots<unknown>>,
    },
  }),
}
