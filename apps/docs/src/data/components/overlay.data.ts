import type { BOverlayEmits, BOverlayProps, BOverlaySlots } from 'bootstrap-vue-next'
import {
  type ComponentReference,
  type EmitRecord,
  type PropRecord,
  type SlotRecord,
  StyleKind,
} from '../../types'
import { buildCommonProps } from '../../utils/commonProps'

import { pick } from '../../utils/objectUtils'

export default {
  load: (): ComponentReference => ({
    BOverlay: {
      styleSpec: { kind: StyleKind.BsvnClass },
      props: {
        bgCss: {
          type: 'string',
          default: undefined,
          description:
            'CSS color to use as the opaque overlay backdrop color. If set, overrides `color.bg`',
        },
        blur: {
          type: 'string | null',
          default: '2px',
          description:
            'Value for the CSS blur backdrop-filter. Be sure to include the CSS units. Not supported in IE 11. Set to null or an empty string to disable blurring',
        },
        fixed: {
          type: 'boolean',
          default: false,
          description:
            'When prop `no-wrap` is set, will use fixed positioning instead of absolute positioning. Handy if you want to obscure the entire application page',
        },
        noCenter: {
          type: 'boolean',
          default: false,
          description:
            'When set, disables the vertical and horizontal centering of the overlay content',
        },
        noTransition: {
          type: 'boolean',
          default: false,
          description:
            'Disables the fade transition of the overlay: the `fade` class is left off, so it shows and hides at once',
        },
        noSpinner: {
          type: 'boolean',
          default: false,
          description: 'If set, will not show the spinner',
        },
        noWrap: {
          type: 'boolean',
          default: false,
          description:
            'Disabled generating the wrapper element, and ignored the default slot. Requires that `<BOverlay>` be placed in an element with position relative set',
        },
        opacity: {
          type: 'Numberish',
          default: 0.85,
          description: 'Opacity of the overlay backdrop. Valid range is `0` to `1`',
        },
        overlayTag: {
          type: 'string',
          default: 'div',
          description: 'Element tag to use as for the overlay element',
        },
        show: {
          type: 'boolean',
          default: false,
          description:
            'When set, shows the overlay. Initially `true` renders it at once (also on the server); later changes fade it in and out',
        },
        spinner: {
          type: 'OverlaySpinnerOptions',
          default: undefined,
          description:
            "The default spinner: `type` ('border', the default, or 'grow'), `small` (renders a smaller spinner) and `color` (a color object: `theme` takes a theme color only, plus `bg` and `fg`). See [Prefixed color objects](/docs/reference/color-variants#prefixed-color-objects)",
        },
        color: {
          type: "Pick<ColorExtendables, 'bg'> | null",
          default: { bg: 'body' },
          description:
            'Colors the overlay backdrop: `bg` renders a `bg-*` class. Set `bg` to `null` to apply no background class',
        },
        wrapTag: {
          type: 'string',
          default: 'div',
          description:
            'Element tag to use for the overall wrapper element. Has no effect if prop `no-wrap` is set',
        },
        zIndex: {
          type: 'Numberish',
          default: 10,
          description:
            'Z-index value to apply to the overlay. You may need to increase this value to suit your content or placement',
        },
        ...pick(buildCommonProps(), ['rounded', 'roundedSides']),
      } satisfies PropRecord<keyof BOverlayProps>,
      emits: {
        click: {
          description: 'Emitted when overlay is clicked',
          args: {
            click: {
              description: 'The native click event',
              type: 'MouseEvent',
            },
          },
        },
        hidden: {
          description:
            'Emitted when the overlay has been hidden, after its fade-out transition ended and it was removed. Not emitted when a show interrupts the fade-out',
          args: {},
        },
        shown: {
          description:
            'Emitted when the overlay has been shown, after its fade-in transition ended. Also emitted after mount when `show` is initially `true`. Not emitted when a hide interrupts the fade-in',
          args: {},
        },
      } satisfies EmitRecord<keyof BOverlayEmits>,
      slots: {
        default: {
          description:
            'The content to be overlayed. The default slot is ignored if the prop `no-wrap` is set',
          scope: {},
        },
        overlay: {
          description: 'Custom content to replace the default overlay spinner',
          scope: {
            type: {
              type: 'SpinnerType',
            },
            color: {
              type: "BSpinnerProps['color']",
              description: 'The `color` of the `spinner` prop',
            },
            small: {
              type: 'boolean',
            },
          },
        },
      } satisfies SlotRecord<keyof BOverlaySlots>,
    },
  }),
}
