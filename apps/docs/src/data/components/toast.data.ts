import type { BToastEmits, BToastProps, BToastSlots } from 'bootstrap-vue-next'
import {
  type ComponentReference,
  defaultPropSectionSymbol,
  type EmitRecord,
  type ExposedRecord,
  type PropRecord,
  type SlotRecord,
} from '../../types'
import { omit, pick } from '../../utils/objectUtils'
import { buildCommonProps } from '../../utils/commonProps'
import { linkedBLinkSection, type linkProps } from '../../utils/linkProps'
import {
  buildDismissibleEmits,
  closeWrapperPropsScope,
  dismissibleSlotsData,
  showHideProps,
} from '../../utils/showHideData'

export default {
  load: (): ComponentReference => ({
    BToast: {
      props: {
        [defaultPropSectionSymbol]: {
          ...omit(showHideProps, ['modelValue']),
          ...pick(buildCommonProps(), [
            'color',
            'body',
            'bodyAttrs',
            'headerTag',
            'id',
            'interval',
            'isStatus',
            'noHoverPause',
            'noResumeOnHoverLeave',
            'progress',
            'title',
          ]),

          close: {
            type: 'CloseButtonOptions',

            default: undefined,

            description:
              "The close button: `content` (text that turns it into a styled button), `label` (accessible label, default 'Close'), `variant` (button style when it has content, default 'solid'), `color` (color object, default `{ theme: 'secondary' }`; keys left out keep the default) and `attrs` (attributes for the button)",
          },
          headerAttrs: {
            type: 'Readonly<AttrsValue>',
            default: undefined,
            description: 'Attributes to be applied to the toast header (rendered for `title`)',
          },
          modelValue: {
            type: 'boolean | number',
            default: false,
            description:
              'Controls toast visibility (`boolean`) or sets the auto-dismiss duration in milliseconds (`number`).',
          },
          noCloseButton: {
            type: 'boolean',
            default: false,
            description: 'Hides the close button in the toast header.',
          },
          toastAttrs: {
            type: 'Readonly<AttrsValue>',
            default: undefined,
            description:
              "Attributes to be applied to the toast element. `class` and `style` are merged with the component's own",
          },
          translucent: {
            type: 'boolean',
            default: false,
            description:
              'Adds `.toast-translucent`: a backdrop blur and saturation filter for stronger translucency',
          },
        } satisfies PropRecord<Exclude<keyof BToastProps, keyof typeof linkProps>>,
        'BLink props': linkedBLinkSection,
      },
      emits: {
        ...buildDismissibleEmits(),
        'update:model-value': {
          description: 'Emitted when the toast visibility or countdown duration changes.',
          args: {
            value: {
              type: 'boolean | number',
              description:
                'The new visibility state (boolean) or countdown duration in milliseconds (number). When boolean: true = visible, false = hidden. When number: > 0 = countdown duration, 0 = countdown finished.',
            },
          },
        },
      } satisfies EmitRecord<keyof BToastEmits | 'update:model-value'>,
      slots: {
        default: {
          description: 'Content to place in the toast body',
          scope: dismissibleSlotsData,
        },
        title: {
          description: 'Content to place in the toast header as title',
          scope: dismissibleSlotsData,
        },
        close: {
          description:
            'Fills the close button, which then renders as a `BButton`. Do not put a button in it',
          scope: dismissibleSlotsData,
        },
        'close-wrapper': {
          description: 'Replaces the close button. Bind `props` to your element. Wins over `close`',
          scope: { ...dismissibleSlotsData, ...closeWrapperPropsScope },
        },
      } satisfies SlotRecord<keyof BToastSlots>,
      exposed: {
        show: {
          type: '() => void',
          description: 'Shows the toast',
        },
        hide: {
          type: '() => void',
          description: 'Hides the toast',
        },
        toggle: {
          type: '() => void',
          description: 'Toggles the visibility of the toast',
        },
        pause: {
          type: '() => void',
          description: 'Pauses the countdown timer',
        },
        resume: {
          type: '() => void',
          description: 'Resumes the countdown timer',
        },
        restart: {
          type: '() => void',
          description: 'Restarts the countdown timer',
        },
        stop: {
          type: '() => void',
          description: 'Stops the countdown timer',
        },
      } satisfies ExposedRecord,
    },
  }),
}
