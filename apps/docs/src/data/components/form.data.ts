import type {
  BFormDatalistProps,
  BFormDatalistSlots,
  BFormFloatingLabelProps,
  BFormFloatingLabelSlots,
  BFormInvalidFeedbackProps,
  BFormInvalidFeedbackSlots,
  BFormProps,
  BFormRowProps,
  BFormRowSlots,
  BFormSlots,
  BFormTextProps,
  BFormTextSlots,
  BFormValidFeedbackProps,
  BFormValidFeedbackSlots,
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
import { formOptionSlotScope } from '../../utils/optionSlotScope'

export default {
  load: (): ComponentReference => ({
    BForm: {
      styleSpec: { kind: StyleKind.Tag, value: 'form' },
      props: pick(buildCommonProps(), [
        'floating',
        'id',
        'novalidate',
        'validate',
      ]) satisfies PropRecord<keyof BFormProps>,
      emits: {},
      slots: {
        default: {
          description: 'Content to place in the form',
        },
      } satisfies SlotRecord<keyof BFormSlots>,
      exposed: {
        element: {
          type: 'HTMLFormElement',
          description: 'Reference to the underlying form element',
        },
      } satisfies ExposedRecord,
    },
    BFormDatalist: {
      styleSpec: { kind: StyleKind.Tag, value: 'datalist' },
      props: pick(
        buildCommonProps({
          options: {
            type: 'readonly (unknown | Record<string, unknown>)[]',
            description:
              'Array of items to render in the component. Note that BFormDatalist only supports Options, not OptionsGroups',
          },
        }),
        ['disabled', 'fields', 'id', 'options'],
      ) satisfies PropRecord<keyof BFormDatalistProps>,
      emits: {},
      slots: {
        default: {
          description: 'Content to place in the form datalist',
        },
        first: {
          description: "Slot to place options above options provided via the 'options' prop",
        },
        input: {
          description:
            'The input that uses the options, rendered before the `<datalist>`. Bind `props` on it',
          scope: {
            props: {
              type: 'DatalistInputProps',
              description:
                'Bind with `v-bind="props"` on the input: `list`, the `id` of the `<datalist>`',
            },
          },
        },
        option: {
          description:
            'Use this slot to have finer control over the content rendered inside each data item',
          scope: formOptionSlotScope,
        },
      } satisfies SlotRecord<keyof BFormDatalistSlots<unknown>>,
    },
    BFormFloatingLabel: {
      styleSpec: { kind: StyleKind.OverrideClass, value: 'floating-label' },
      props: {
        alwaysFloat: {
          type: 'boolean',
          default: false,
          description:
            'Keeps the label floated and the placeholder visible, even when the control is empty and unfocused (v6 `.form-floating-always`)',
        },
        label: {
          type: 'string',
          default: undefined,
          description: 'The text of the floating label',
        },
        labelFor: {
          type: 'string',
          default: undefined,
          description:
            "The control's id, rendered as the label's `for` and passed to the control through the default slot's `props`. Generated when not set",
        },
      } satisfies PropRecord<keyof BFormFloatingLabelProps>,
      emits: {},
      slots: {
        default: {
          description: 'The control. Bind `props` on it: `<BFormInput v-bind="props" />`',
          scope: {
            props: {
              type: 'FormFloatingLabelControlProps',
              description:
                'Bind with `v-bind="props"` on the control: `id` (the label points to it)',
            },
          },
        },
        label: {
          description: 'The content to display in the floating label',
        },
      } satisfies SlotRecord<keyof BFormFloatingLabelSlots>,
    },
    BFormInvalidFeedback: {
      styleSpec: { kind: StyleKind.OverrideClass, value: 'invalid-feedback, invalid-tooltip' },
      props: {
        ...pick(buildCommonProps(), ['ariaLive', 'id', 'role', 'state', 'tag', 'tooltip']),
        forceShow: {
          type: 'boolean',
          default: false, // TODO item not in string format
          description: "Shows the feedback text, regardless of the value of the 'state' prop",
        },
        text: {
          type: 'string',
          default: undefined,
          description: 'The feedback text to display',
        },
      } satisfies PropRecord<keyof BFormInvalidFeedbackProps>,
      emits: {},
      slots: {
        default: {
          description: 'Content to place in the form invalid feedback',
        },
      } satisfies SlotRecord<keyof BFormInvalidFeedbackSlots>,
    },
    BFormRow: {
      styleSpec: { kind: StyleKind.OverrideClass, value: 'row' },
      props: pick(buildCommonProps(), ['tag']) satisfies PropRecord<keyof BFormRowProps>,
      emits: {},
      slots: {
        default: {
          description: 'Content to place in the form row',
        },
      } satisfies SlotRecord<keyof BFormRowSlots>,
    },
    BFormText: {
      props: {
        ...pick(
          buildCommonProps({
            color: {
              default: { fg: '2' },
            },
          }),
          ['color', 'id', 'tag'],
        ),
        inline: {
          type: 'boolean',
          default: false, // TODO item not in string format
          description:
            'When set, renders the help text as an inline element, rather than a block element',
        },
        text: {
          type: 'string',
          default: undefined,
          description: 'The text to display',
        },
      } satisfies PropRecord<keyof BFormTextProps>,
      emits: {},
      slots: {
        default: {
          description: 'Content to place in the form text',
        },
      } satisfies SlotRecord<keyof BFormTextSlots>,
    },
    BFormValidFeedback: {
      styleSpec: { kind: StyleKind.OverrideClass, value: 'valid-feedback, valid-tooltip' },
      props: {
        ...pick(buildCommonProps(), ['ariaLive', 'id', 'role', 'state', 'tag', 'tooltip']),
        forceShow: {
          type: 'boolean',
          default: false, // TODO item not in string format
          description: "Shows the feedback text, regardless of the value of the 'state' prop",
        },
        text: {
          type: 'string',
          default: undefined,
          description: 'The feedback text to display',
        },
      } satisfies PropRecord<keyof BFormValidFeedbackProps>,
      emits: {},
      slots: {
        default: {
          description: 'Content to place in the form valid feedback',
        },
      } satisfies SlotRecord<keyof BFormValidFeedbackSlots>,
    },
  }),
}
