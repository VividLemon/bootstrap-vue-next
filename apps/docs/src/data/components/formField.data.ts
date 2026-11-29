import type {
  BFormFieldProps,
  BFormFieldSlots,
  BFormGroupProps,
  BFormGroupSlots,
} from 'bootstrap-vue-next'
import {type ComponentReference, type PropRecord, type SlotRecord, StyleKind} from '../../types'
import {pick} from '../../utils/objectUtils'
import {buildCommonProps} from '../../utils/commonProps'

export default {
  load: (): ComponentReference => ({
    BFormField: {
      styleSpec: {kind: StyleKind.OverrideClass, value: '.form-field'},
      props: {
        ...pick(
          buildCommonProps({
            state: {
              description:
                "Shows the matching feedback, and adds it to the control's `aria-describedby`. The control keeps its own `state`",
            },
            tooltip: {
              description: 'Renders the feedback as a static tooltip',
            },
          }),
          ['state', 'tooltip']
        ),
        description: {
          type: 'string',
          default: undefined,
          description: 'Help text, rendered as `.form-text` after the control',
        },
        feedbackAriaLive: {
          type: 'string',
          default: 'assertive',
          description: 'Value of the `aria-live` attribute on the feedback',
        },
        invalidFeedback: {
          type: 'string',
          default: undefined,
          description: 'Text of the invalid feedback',
        },
        label: {
          type: 'string',
          default: undefined,
          description: 'Text of the `label.form-label`',
        },
        labelAttrs: {
          type: 'Readonly<AttrsValue>',
          default: undefined,
          description: 'Attributes for the label. Its `class` merges with `form-label`',
        },
        labelFor: {
          type: 'string',
          default: undefined,
          description:
            "The control's id. The label's `for` points to it, and the default slot's `props` carry it. Generated when not set",
        },
        labelVisuallyHidden: {
          type: 'boolean',
          default: false,
          description: 'Hides the label visually, keeping it for screen readers',
        },
        validFeedback: {
          type: 'string',
          default: undefined,
          description: 'Text of the valid feedback',
        },
      } satisfies PropRecord<keyof BFormFieldProps>,
      slots: {
        'default': {
          description: 'The control. Bind `props` on it: `<BFormInput v-bind="props" />`',
          scope: {
            props: {
              type: 'FormFieldControlProps',
              description:
                'Bind with `v-bind="props"` on the control: `id` (the label points to it) and `aria-describedby` (the description and the feedback that applies)',
            },
            labelId: {
              type: 'string',
              description:
                'The id of the label, for a custom control labelled with `aria-labelledby`',
            },
          },
        },
        'description': {
          description: 'Help text. Overrides the `description` prop',
        },
        'invalid-feedback': {
          description: 'Invalid feedback. Overrides the `invalid-feedback` prop',
        },
        'label': {
          description:
            'Replaces the label. Bind `props` on your label element (`<label v-bind="props">`) to keep it linked to the control',
          scope: {
            props: {
              type: 'FormFieldLabelProps',
              description:
                "The label's `id`, `for` the control, its classes (`form-label`, `visually-hidden`) and `label-attrs`",
            },
          },
        },
        'valid-feedback': {
          description: 'Valid feedback. Overrides the `valid-feedback` prop',
        },
      } satisfies SlotRecord<keyof BFormFieldSlots>,
    },
    BFormGroup: {
      styleSpec: {kind: StyleKind.OverrideClass, value: '.form-group'},
      props: {
        description: {
          type: 'string',
          default: undefined,
          description:
            'Help text for the group, rendered as `.form-text` and set as its `aria-describedby`',
        },
        disabled: {
          type: 'boolean',
          default: false,
          description:
            'Disables the fieldset and every form control inside it, nested groups included',
        },
        label: {
          type: 'string',
          default: undefined,
          description: "Text of the group's `legend.form-label`",
        },
        labelAttrs: {
          type: 'Readonly<AttrsValue>',
          default: undefined,
          description: 'Attributes for the legend. Its `class` merges with `form-label`',
        },
      } satisfies PropRecord<keyof BFormGroupProps>,
      slots: {
        default: {
          description: 'The fields or controls of the group',
        },
        description: {
          description: 'Help text. Overrides the `description` prop',
        },
        label: {
          description: 'Label content. Overrides the `label` prop',
        },
      } satisfies SlotRecord<keyof BFormGroupSlots>,
    },
  }),
}
