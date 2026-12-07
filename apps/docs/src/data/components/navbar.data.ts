import type {
  BNavbarBrandProps,
  BNavbarBrandSlots,
  BNavbarNavProps,
  BNavbarNavSlots,
  BNavbarProps,
  BNavbarSlots,
  BNavbarToggleEmits,
  BNavbarToggleProps,
  BNavbarToggleSlots,
} from 'bootstrap-vue-next'
import {
  type ComponentReference,
  defaultPropSectionSymbol,
  type EmitRecord,
  type PropRecord,
  type SlotRecord,
} from '../../types'
import { pick } from '../../utils/objectUtils'
import { buildCommonProps } from '../../utils/commonProps'
import { linkProps, linkTo } from '../../utils/linkProps'

export default {
  load: (): ComponentReference => ({
    BNavbar: {
      props: {
        ...pick(
          buildCommonProps({
            tag: {
              default: 'nav',
            },
          }),
          ['color', 'tag'],
        ),
        container: {
          type: "boolean | 'fluid' | Breakpoint",
          default: 'fluid',
          description:
            'Use the container option to change the layout of the navbar. By default, the navbar is a fluid container. Use \'fluid\' for a full width navbar (`container-fluid`), `true` for a fixed-width container (`container`), or a breakpoint for a navbar that is full width until that breakpoint (`container="md"` renders `md:container`).',
        },
        expand: {
          type: 'boolean | Breakpoint',
          default: true,
          description:
            "When the navbar shows its content in a row (and hides `BNavbarToggle`). `true` renders `navbar-expand` (always expanded), a breakpoint renders `{bp}:navbar-expand` (for example `md:navbar-expand`), and `false` renders no class (always collapsed). The breakpoint is a container query on the navbar's own width, not the viewport",
        },
        fixed: {
          type: "'top' | 'bottom'",
          default: undefined,
          description:
            "Set to 'top' for fixed to the top of the viewport, or 'bottom' for fixed to the bottom of the viewport",
        },
        sticky: {
          type: "'top' | 'bottom'",
          default: undefined,
          description:
            "Set to 'top' or 'bottom' to make the navbar stick to the top or bottom of the viewport (or of its scrolling parent) when scrolled",
        },
        translucent: {
          type: 'boolean',
          default: false,
          description:
            'Renders `navbar-translucent`: an 80% opaque background with a backdrop blur, for navbars placed over content (with `fixed` or `sticky`)',
        },
      } satisfies PropRecord<keyof BNavbarProps>,
      slots: {
        default: {
          description: 'Content to place in the navbar',
        },
      } satisfies SlotRecord<keyof BNavbarSlots>,
    },
    BNavbarBrand: {
      props: {
        [defaultPropSectionSymbol]: pick(
          buildCommonProps({
            tag: {
              default: 'div',
            },
          }),
          ['tag'],
        ) satisfies PropRecord<Exclude<keyof BNavbarBrandProps, keyof typeof linkProps>>,
        'BLink props': {
          _opts: {
            linkTo,
          },
          _data: linkProps,
        },
      },
      slots: {
        default: {
          description: 'Content to place in the navbar brand',
        },
      } satisfies SlotRecord<keyof BNavbarBrandSlots>,
    },
    BNavbarNav: {
      props: {
        ...pick(
          buildCommonProps({
            tag: {
              default: 'ul',
            },
          }),
          ['tag'],
        ),
        align: {
          type: 'AlignmentJustifyContent',
          default: undefined,
          description:
            "Align the nav items in the nav: 'start', 'end', 'center', 'between', 'around', or 'evenly'",
        },
        fill: {
          type: 'boolean',
          default: false, // TODO item not in string format
          description:
            'Proportionately fills all horizontal space with nav items. All horizontal space is occupied, but not every nav item has the same width',
        },
        justified: {
          type: 'boolean',
          default: false, // TODO item not in string format
          description:
            "Fills all horizontal space with nav items, but unlike 'fill', every nav item will be the same width",
        },
        small: {
          type: 'boolean',
          default: false, // TODO item not in string format
          description: 'Makes the nav smaller',
        },
      } satisfies PropRecord<keyof BNavbarNavProps>,
      slots: {
        default: {
          description: 'Content to place in the navbar nav',
        },
      } satisfies SlotRecord<keyof BNavbarNavSlots>,
    },
    BNavbarToggle: {
      props: {
        ...pick(
          buildCommonProps({
            tag: {
              default: 'ul',
            },
          }),
          ['disabled'],
        ),
        label: {
          type: 'string',
          default: 'Toggle navigation',
          description: "String to place in the toggle's 'aria-label' attribute",
        },
        target: {
          type: 'string',
          default: undefined,
          description:
            'ID of the show/hide component (collapse, drawer, ...) that the toggle opens and closes. Rendered as `aria-controls`; `aria-expanded` follows its state',
        },
      } satisfies PropRecord<keyof BNavbarToggleProps>,
      emits: {
        click: {
          description: 'Emitted when the toggle is clicked',
          args: {
            click: {
              description: 'Native mouse event object',
              type: 'MouseEvent',
            },
          },
        },
      } satisfies EmitRecord<keyof BNavbarToggleEmits>,
      slots: {
        default: {
          description: 'Alternate content to replace the default `.navbar-toggler-icon` hamburger',
          scope: {
            expanded: {
              type: 'boolean',
              description: '`true` if the `target` is shown, `false` otherwise',
            },
          },
        },
      } satisfies SlotRecord<keyof BNavbarToggleSlots>,
    },
  }),
}
