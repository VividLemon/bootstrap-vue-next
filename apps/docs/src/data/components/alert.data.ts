import type { BAlertEmits, BAlertProps, BAlertSlots } from 'bootstrap-vue-next'
import {
  type ComponentReference,
  defaultPropSectionSymbol,
  type EmitRecord,
  type ExposedRecord,
  type PropRecord,
  type SlotRecord,
} from '../../types'
import { linkedBLinkSection, type linkProps } from '../../utils/linkProps'
import {
  buildDismissibleEmits,
  closeWrapperPropsScope,
  dismissibleSlotsData,
  showHideProps,
} from '../../utils/showHideData'
import { buildCommonProps } from '../../utils/commonProps'
import { omit, pick } from '../../utils/objectUtils'

export default {
  load: (): ComponentReference => ({
    BAlert: {
      props: {
        [defaultPropSectionSymbol]: {
          ...omit(showHideProps, ['modelValue']),
          ...pick(
            buildCommonProps({
              color: {
                default: { theme: 'info' },
              },
            }),
            [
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
            ],
          ),
          alertAttrs: {
            type: 'Readonly<AttrsValue>',
            default: undefined,
            description:
              "Attributes to be applied to the alert element. `class` and `style` are merged with the component's own",
          },
          close: {
            type: 'CloseButtonOptions',
            default: undefined,
            description:
              "The close button: `content` (text that turns it into a styled button), `label` (accessible label, default 'Close'), `variant` (button style when it has content, default 'solid'), `color` (color object, default `{ theme: 'secondary' }`; keys left out keep the default) and `attrs` (attributes for the button)",
          },
          dismissible: {
            type: 'boolean',
            default: false,
            description: 'When set, enables the close button',
          },
          headerAttrs: {
            type: 'Readonly<AttrsValue>',
            default: undefined,
            description: 'Attributes to be applied to the alert heading (rendered for `title`)',
          },
          modelValue: {
            type: 'boolean | number',
            default: false,
            description:
              'Controls the visibility of the alert. A `boolean` value directly controls the visibility. A number starts the countdown timer',
          },
        } satisfies PropRecord<Exclude<keyof BAlertProps, keyof typeof linkProps>>,
        'BLink props': linkedBLinkSection,
      },
      slots: {
        default: {
          description: 'Content to place in the Alert',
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
        title: {
          description:
            'Custom heading content for the alert. When provided, overrides the `title` prop.',
          scope: dismissibleSlotsData,
        },
      } satisfies SlotRecord<keyof BAlertSlots>,
      emits: {
        ...buildDismissibleEmits(),
        'close-countdown': {
          description: 'Emitted during the countdown with the time remaining',
          args: {
            closeCountdown: {
              description: 'Time remaining on the timer',
              type: 'number',
            },
          },
        },
        'update:model-value': {
          description: 'Standard event to update the v-model',
          args: {
            'update:model-value': {
              description: 'modelValue',
              type: 'boolean | number',
            },
          },
        },
      } satisfies EmitRecord<keyof BAlertEmits | 'update:model-value'>,
      exposed: {
        show: {
          type: '() => void',
          description: 'Shows the alert',
        },
        hide: {
          type: '() => void',
          description: 'Hides the alert',
        },
        toggle: {
          type: '() => void',
          description: 'Toggles the visibility of the alert',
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
