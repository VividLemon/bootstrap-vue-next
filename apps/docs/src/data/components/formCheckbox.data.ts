import { pick } from '../../utils/objectUtils'
import type { ComponentReference, ExposedRecord, PropRecord, SlotRecord } from '../../types'
import type {
  BFormCheckboxGroupProps,
  BFormCheckboxGroupSlots,
  BFormCheckboxProps,
  BFormCheckboxSlots,
} from 'bootstrap-vue-next'
import { buildCommonProps } from '../../utils/commonProps'

export default {
  load: (): ComponentReference => ({
    BFormCheckbox: {
      props: {
        ...pick(buildCommonProps(), [
          'ariaLabel',
          'ariaLabelledby',
          'autofocus',
          'disabled',
          'form',
          'id',
          'name',
          'plain',
          'required',
          'size',
          'state',
          'wrapperAttrs',
        ]),
        button: {
          type: 'boolean',
          default: false, // TODO item not in string format
          description:
            'When set, renders the checkbox as a toggle button: `<label class="btn btn-check …">` wrapping the input, with no wrapper `<div>`',
        },
        buttonColor: {
          type: 'ColorExtendables',
          default: { theme: 'secondary' },
          description:
            'Color object for the button in `button` mode: `theme`, `bg`, `fg` keys. Keys left out (or `undefined`) keep the default; `null` clears it. See [Prefixed color objects](/docs/reference/color-variants#prefixed-color-objects)',
        },
        buttonVariant: {
          type: 'ButtonVariant | null',
          default: 'solid',
          description:
            "Sets the button style ('solid', 'outline', 'subtle', 'text' or 'link') when in `button` mode",
        },
        card: {
          type: 'boolean',
          default: false,
          description:
            'Renders the `.form-field` wrapper as a v6 `.form-field-card`: a padded, bordered card that highlights when checked, with the whole card as the click target',
        },
        color: {
          type: 'ColorExtendables',
          default: undefined,
          description:
            "Color object for the input (the `.switch` wrapper for a switch): `theme` renders v6 `.theme-*` (for example `{ theme: 'success' }`). Not used in `button` mode (see `buttonColor`)",
        },
        description: {
          type: 'string',
          default: undefined,
          description:
            'Help text under the label: the label and a `.form-text` are wrapped in v6 `.form-field-content`, and the input gets `aria-describedby`. The `description` slot takes precedence',
        },
        indeterminate: {
          type: 'boolean',
          default: false, // TODO item not in string format
          description:
            'Set to true to show the checkbox as indeterminate, false to show its normal checked/unchecked.',
        },
        inputAttrs: {
          type: 'Readonly<AttrsValue>',
          default: undefined,
          description:
            'Attributes to apply to the `<input>` element. `class` and `style` merge with the component classes (`check`, `check-{size}`, state classes)',
        },
        modelValue: {
          type: 'CheckboxValue | readonly CheckboxValue[]',
          default: undefined,
          description:
            'The current value of the checkbox(es). Must be an array when there are multiple checkboxes bound to the same v-model.',
        },
        switch: {
          type: 'boolean',
          default: false, // TODO item not in string format
          description:
            'When set, renders the checkbox as a switch: the input (with `role="switch"`) is wrapped in a `<div class="switch">`',
        },
        uncheckedValue: {
          type: 'CheckboxValue',
          default: undefined,
          description:
            'Value returned when this checkbox is unchecked. Note not applicable when multiple checkboxes bound to the same v-model array',
        },
        value: {
          type: 'CheckboxValue',
          default: true, // TODO item not in string format
          description: 'Value returned when this checkbox is checked',
        },
      } satisfies PropRecord<keyof BFormCheckboxProps>,
      emits: {
        'update:model-value': {
          description: 'Emitted when the checked value is changed', // TODO similar content to BAlert/update:model-value (similar purpose)
          args: {
            value: {
              description:
                'Value of the checkbox. Value will be an array for grouped checkboxes or a single value for standalone checkboxes. Looking for the `input` or `change` event - use `update:model-value` instead.',
              type: 'CheckboxValue | readonly CheckboxValue[]',
            },
          },
        },
        'update:indeterminate': {
          description: 'Emitted when the indeterminate state of the checkbox is changed',
          args: {
            value: {
              description:
                'Value of the indeterminate state - true for indeterminate, false for deterministic state.',
              type: 'boolean',
            },
          },
        },
      },
      slots: {
        default: {
          description: 'Content to place in the label of the form checkbox',
        },
        description: {
          description: 'Help text under the label (see the `description` prop)',
        },
      } satisfies SlotRecord<keyof BFormCheckboxSlots>,
      exposed: {
        blur: {
          type: '() => void',
          description: 'Removes focus from the checkbox',
        },
        focus: {
          type: '() => void',
          description: 'Sets focus on the checkbox',
        },
        element: {
          type: 'HTMLInputElement',
          description: 'Reference to the underlying input element',
        },
      } satisfies ExposedRecord,
    },
    BFormCheckboxGroup: {
      props: {
        ...pick(buildCommonProps(), [
          'ariaInvalid',
          'autofocus',
          'disabled',
          'fields',
          'form',
          'id',
          'name',
          'plain',
          'required',
          'size',
          'state',
        ]),
        buttonColor: {
          type: 'ColorExtendables',
          default: { theme: 'secondary' },
          description:
            'Color object for the button in `button` mode: `theme`, `bg`, `fg` keys. Keys left out (or `undefined`) keep the default; `null` clears it. See [Prefixed color objects](/docs/reference/color-variants#prefixed-color-objects)',
        },
        buttonVariant: {
          type: 'ButtonVariant | null',
          default: 'solid',
          description:
            "Specifies the button style ('solid', 'outline', 'subtle', 'text' or 'link') to apply to the button style checkboxes",
        },
        buttons: {
          type: 'boolean',
          default: false, // TODO item not in string format
          description: 'When set, renders the checkboxes in this group with button styling',
        },
        modelValue: {
          type: 'CheckboxValue[]',
          default: '() => []',
          description: 'The current value of the checkbox group. Must be an array.',
        },
        options: {
          type: 'readonly CheckboxOptionRaw[]',
          default: '() => []',
          // description: 'Array of options to render as checkboxes in the group' // TODO missing description
        },
        stacked: {
          type: 'boolean',
          default: false, // TODO item not in string format
          description:
            'When set, renders the checkbox group in stacked mode. When not set, the checkboxes are laid out inline using the `d-flex flex-wrap column-gap-5` utilities (or as a `btn-group` in `buttons` mode)',
        },
        switches: {
          type: 'boolean',
          default: false, // TODO item not in string format
          description: 'When set, renders the checkboxes in the group with switch styling',
        },
      } satisfies PropRecord<keyof BFormCheckboxGroupProps>,
      emits: {
        'update:model-value': {
          description:
            'Emitted when the selected value(s) are changed. Looking for the `input` or `change` event - use `update:model-value` instead.', // TODO similar content to BAlert/update:model-value (similar purpose)
          args: {
            value: {
              type: 'CheckboxValue[]',
              description: 'Value of the checkboxes. Value will be an array.',
            },
          },
        },
      },
      slots: {
        default: {
          description: 'Content (form checkboxes) to place in the form checkbox group',
        },
        first: {
          description:
            'Slot to place for checkboxes so that they appear before checks generated from options prop',
        },
        option: {
          description:
            'Use this slot to have finer control over the content rendered inside each checkbox button.',
          scope: {
            value: {
              type: 'string | number | undefined',
              description: 'The value of the checkbox button',
            },
            disabled: {
              type: 'boolean | undefined',
              description: 'Whether the checkbox button is disabled',
            },
            text: {
              type: 'string | undefined',
              description: 'The text to display for the checkbox button',
            },
          },
        },
      } satisfies SlotRecord<keyof BFormCheckboxGroupSlots>,
      exposed: {
        blur: {
          type: '() => void',
          description: 'Removes focus from the checkbox group',
        },
        focus: {
          type: '() => void',
          description: 'Sets focus on the first checkbox in the group',
        },
      } satisfies ExposedRecord,
    },
  }),
}
