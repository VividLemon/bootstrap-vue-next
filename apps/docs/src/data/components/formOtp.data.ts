import type { BFormOtpProps } from 'bootstrap-vue-next'
import {
  type ComponentReference,
  type EmitRecord,
  type ExposedRecord,
  type PropRecord,
  StyleKind,
} from '../../types'
import { pick } from '../../utils/objectUtils'
import { buildCommonProps } from '../../utils/commonProps'

export default {
  load: (): ComponentReference => ({
    BFormOtp: {
      styleSpec: { kind: StyleKind.BootstrapClass, value: '.otp' },
      props: {
        ...pick(buildCommonProps(), [
          'ariaInvalid',
          'ariaLabel',
          'autofocus',
          'disabled',
          'form',
          'id',
          'name',
          'readonly',
          'required',
          'size',
          'state',
        ]),
        placeholder: {
          type: 'string',
          default: undefined,
          description: 'Draws one character in each empty slot while the field is empty',
        },
        minlength: {
          type: 'Numberish',
          default: undefined,
          description:
            'The `minlength` of the input. Also raises the minimum of the default `pattern`',
        },
        badgeSpace: {
          type: 'boolean',
          default: false,
          description:
            'Leaves room inside the input for a password manager badge (`.otp-badge-space`)',
        },
        connected: {
          type: 'boolean',
          default: false,
          description: 'Merges the slot borders into a single connected control (`.otp-connected`)',
        },
        groups: {
          type: 'readonly number[]',
          default: undefined,
          description:
            'Group sizes used to split the slots, with a separator rendered between groups. The last size repeats until `length` is filled',
        },
        length: {
          type: 'Numberish',
          default: 6,
          description:
            'The number of slots to render. Must be a positive integer. Defaults to 6 if not specified or invalid',
        },
        mask: {
          type: 'boolean',
          default: false,
          description:
            'Renders `•` in filled slots instead of the character. Visual only; the value is unchanged',
        },
        modelValue: {
          type: 'string | null',
          default: "''",
          description: 'The current code as a single string',
        },
        pasteTransformer: {
          type: '(text: string) => string',
          default: undefined,
          description:
            'Rewrites pasted text before it is sanitized for `type` and limited to `length`, for example to uppercase it. Runs on paste only',
        },
        separator: {
          type: 'string',
          default: '·',
          description: 'Text rendered between groups defined by `groups`',
        },
        type: {
          type: "'numeric' | 'alphanumeric' | 'alpha'",
          default: 'numeric',
          description:
            'Restricts accepted characters and sets the default `inputmode` and `pattern` of the input. `minlength` raises the pattern minimum; `inputmode`, `pattern` and `spellcheck` attributes override the defaults',
        },
        wrapperAttrs: {
          type: 'Readonly<AttrsValue>',
          default: undefined,
          description:
            'Attributes for the `.otp` wrapper, merged with `class` and `style`, which go there too. Other attributes go to the input, so `autocomplete` can be overridden',
        },
      } satisfies PropRecord<keyof BFormOtpProps>,
      emits: {
        complete: {
          description: 'Emitted when the code reaches `length`',
          args: {
            value: {
              type: 'string',
              description: 'The completed code',
            },
          },
        },
        'update:model-value': {
          description: 'Emitted when the OTP value changes',
          args: {
            value: {
              type: 'string | null',
              description: 'The current code',
            },
          },
        },
      } satisfies EmitRecord,
      exposed: {
        blur: {
          type: '() => void',
          description: 'Removes focus from the input',
        },
        clear: {
          type: '() => void',
          description: 'Clears the value and focuses the input',
        },
        element: {
          type: 'HTMLInputElement',
          description: 'Reference to the underlying input element',
        },
        focus: {
          type: '() => void',
          description: 'Focuses the input and selects the first empty slot',
        },
      } satisfies ExposedRecord,
    },
  }),
}
