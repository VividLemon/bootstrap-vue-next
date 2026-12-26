import type { BDrawerEmits, BDrawerProps, BDrawerSlots } from 'bootstrap-vue-next'
import type {
  ComponentReference,
  EmitRecord,
  ExposedRecord,
  PropRecord,
  SlotRecord,
  SlotScopeReference,
} from '../../types'
import { pick } from '../../utils/objectUtils'
import { buildCommonProps } from '../../utils/commonProps'
import {
  closeWrapperPropsScope,
  headerTitlePropsScope,
  showHideEmits,
  showHideProps,
} from '../../utils/showHideData'

const sharedSlots: SlotScopeReference = {
  active: {
    type: 'boolean',
    description: '`true` from the start of a show until the drawer is hidden',
  },
  close: {
    type: '() => void',
    description: "Hides the drawer with `trigger = 'close'`",
  },
  hide: {
    type: '(trigger?: string) => Promise<boolean | string>',
    description:
      "Hides the drawer. `trigger` is passed to the `hide` and `hidden` events. Resolves with the trigger (or `''`) once hidden, `'hide-prevented'` when prevented, or `false` when interrupted by a newer show/hide",
  },
  id: {
    type: 'string',
    description: 'The id of the drawer element',
  },
  inline: {
    type: 'boolean',
    description:
      '`true` while the drawer renders in the page instead of sliding in: a `responsive` drawer at or above its breakpoint, or a drawer in an expanded navbar. `false` on the server and until mounted',
  },
  placement: {
    type: 'DrawerPlacement',
    description: 'The `placement` prop',
  },
  show: {
    type: '() => Promise<boolean | string>',
    description:
      "Shows the drawer. Resolves `true` once shown, `'show-prevented'` when prevented, or `false` when interrupted by a newer show/hide. Takes no arguments",
  },
  toggle: {
    type: '() => Promise<boolean | string>',
    description: 'Shows or hides the drawer. Resolves like `show` / `hide`. Takes no arguments',
  },
  visible: {
    type: 'boolean',
    description: '`true` while the drawer is shown or showing',
  },
} as const

export default {
  load: (): ComponentReference => ({
    BDrawer: {
      props: {
        ...showHideProps,
        ...pick(buildCommonProps(), ['bodyAttrs', 'id', 'noHeader', 'noHeaderClose', 'title']),
        backdrop: {
          type: "boolean | 'static'",
          default: true,
          description:
            "What a click on the backdrop does: `true` hides the drawer (trigger `'backdrop'`), `'static'` refuses with a short bounce and emits `hide-prevented`, `false` ignores the click. With `scroll`, `false` also opens the drawer non-modal (no backdrop, the page stays usable)",
        },
        focus: {
          type: "'close'",
          default: undefined,
          description:
            'Puts `autofocus` on the header close button. For anything else, set `autofocus` on an element in the content',
        },
        footerAttrs: {
          type: 'AttrsValue',
          default: undefined,
          description:
            'Attributes for the `.drawer-footer` element. `class` and `style` are merged',
        },
        headerAttrs: {
          type: 'AttrsValue',
          default: undefined,
          description:
            'Attributes for the `.drawer-header` element. `class` and `style` are merged',
        },
        headerClose: {
          type: '{ label?: string; attrs?: AttrsValue }',
          default: undefined,
          description:
            "Options for the header close button: `label` is its `aria-label` (default `'Close'`), `attrs` are bound to the button. With content in the `header-close` slot, the button has no default label and `attrs` also takes `BButton` props. To replace the button, use the `header-close-wrapper` slot",
        },
        keyboard: {
          type: 'boolean',
          default: true,
          description:
            "Whether <kbd>Esc</kbd> hides the drawer (trigger `'esc'`). When `false`, the drawer refuses with a short bounce and emits `hide-prevented`. While open, the native `closedby` is `closerequest` on a modal drawer that <kbd>Esc</kbd> closes and `none` otherwise; a `closedby` attribute of your own is restored on close",
        },
        modelValue: {
          type: 'boolean',
          default: false,
          description:
            'Controls the visibility of the drawer. Stays `false` while a responsive drawer renders inline',
        },
        placement: {
          type: 'DrawerPlacement',
          default: 'start',
          description:
            "The edge the drawer slides in from: `'start'`, `'end'`, `'top'`, `'bottom'`, or `'fullscreen'` (covers the viewport). Renders `.drawer-<placement>`",
        },
        responsive: {
          type: 'Breakpoint',
          default: undefined,
          description:
            "Below this breakpoint the component is a drawer; at and above it, its body renders inline and the header is hidden. Renders `<breakpoint>:drawer` (for example `'lg'` renders `lg:drawer`) instead of `.drawer`. Pure CSS, so it renders the same on the server",
        },
        scroll: {
          type: 'boolean',
          default: false,
          description:
            'Keeps the page scrollable while the drawer is open. Together with `backdrop: false`, the drawer opens non-modal',
        },
        sheet: {
          type: 'boolean',
          default: false,
          description:
            'Renders the drawer flush to the edge, without inset or rounded corners (`.drawer-sheet`)',
        },
        titleAttrs: {
          type: 'AttrsValue',
          default: undefined,
          description: 'Attributes for the `.drawer-title` element. `class` and `style` are merged',
        },
        translucent: {
          type: 'boolean',
          default: false,
          description: 'Gives the drawer a translucent, blurred background (`.drawer-translucent`)',
        },
      } satisfies PropRecord<keyof BDrawerProps>,
      emits: {
        ...showHideEmits,
        'update:model-value': {
          description: 'Emitted when the drawer visibility changes',
          args: {
            value: {
              type: 'boolean',
              description: 'The new visibility of the drawer',
            },
          },
        },
      } satisfies EmitRecord<keyof BDrawerEmits | 'update:model-value'>,
      slots: {
        default: {
          description: 'Content for the drawer body',
          scope: sharedSlots,
        },
        footer: {
          description:
            'Content for the drawer footer. The footer is only rendered when this slot is used',
          scope: sharedSlots,
        },
        header: {
          description:
            'Replaces the content of the header, including the title and close button. Bind `props` to your title',
          scope: { ...sharedSlots, ...headerTitlePropsScope },
        },
        'header-close': {
          description:
            "Fills the header close button, which then renders as a `BButton`. Do not put a button in it. Not used when the 'header' slot is used",
          scope: sharedSlots,
        },
        'header-close-wrapper': {
          description:
            "Replaces the header close button. Bind `props` to your element. Wins over `header-close`. Not used when the 'header' slot is used",
          scope: { ...sharedSlots, ...closeWrapperPropsScope },
        },
        title: {
          description: "Content for the drawer title. Not used when the 'header' slot is used",
          scope: sharedSlots,
        },
      } satisfies SlotRecord<keyof BDrawerSlots>,
      exposed: {
        show: {
          type: '() => Promise<boolean | string>',
          description: 'Shows the drawer',
        },
        hide: {
          type: '(trigger?: string) => Promise<boolean | string>',
          description: 'Hides the drawer. `trigger` is included in the `hide` and `hidden` events',
        },
        toggle: {
          type: '() => Promise<boolean | string>',
          description: 'Toggles the visibility of the drawer',
        },
        id: {
          type: 'string',
          description: 'The id of the drawer element',
        },
        visible: {
          type: 'boolean',
          description: '`true` while the drawer is shown or showing',
        },
      } satisfies ExposedRecord,
    },
  }),
}
