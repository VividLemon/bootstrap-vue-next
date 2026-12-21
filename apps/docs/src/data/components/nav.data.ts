import type {
  BNavFormEmits,
  BNavFormProps,
  BNavFormSlots,
  BNavItemEmits,
  BNavItemMenuProps,
  BNavItemMenuSlots,
  BNavItemProps,
  BNavItemSlots,
  BNavOverflowEmits,
  BNavOverflowProps,
  BNavOverflowSlots,
  BNavProps,
  BNavSlots,
  BNavTextProps,
  BNavTextSlots,
} from 'bootstrap-vue-next'
import {
  type ComponentReference,
  defaultPropSectionSymbol,
  type EmitRecord,
  type PropRecord,
  type SlotRecord,
  StyleKind,
} from '../../types'
import { linkProps, linkTo } from '../../utils/linkProps'
import { buildCommonProps } from '../../utils/commonProps'
import { omit, pick } from '../../utils/objectUtils'
import { menuEmits, menuExposed, menuProps, menuSlots } from '../../utils/menuCommon'

export default {
  load: (): ComponentReference => ({
    BNav: {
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
          description: 'Aligns the nav items to any value of AlignmentJustifyContent',
        },
        cardHeader: {
          type: 'boolean',
          default: false, // TODO item not in string format
          description:
            'Indicates the nav is placed inside a card header. Adds `card-header-tabs` to tabs; has no effect on pills or vertical navs',
        },
        fill: {
          type: 'boolean',
          default: false, // TODO item not in string format
          description:
            'Fills all horizontal space with nav items proportionally, with varying widths',
        },
        justified: {
          type: 'boolean',
          default: false, // TODO item not in string format
          description: 'Fills all horizontal space with nav items, each having equal width',
        },
        pills: {
          type: 'boolean',
          default: false, // TODO item not in string format
          description: 'Styles nav items as pill buttons',
        },
        small: {
          type: 'boolean',
          default: false, // TODO item not in string format
          description: 'Reduces the nav size',
        },
        tabs: {
          type: 'boolean',
          default: false, // TODO item not in string format
          description: 'Styles nav items as tabs',
        },
        underline: {
          type: 'boolean',
          default: false, // TODO item not in string format
          description: 'Underlines the active nav item',
        },
        vertical: {
          type: 'boolean',
          default: false, // TODO item not in string format
          description:
            'Stacks nav items vertically (`flex-column`). Pills use `nav-pills-vertical`, which also stretches each item to the full width',
        },
      } satisfies PropRecord<keyof BNavProps>,
      emits: {},
      slots: {
        default: {
          description: 'Content for the nav',
          scope: {},
        },
      } satisfies SlotRecord<keyof BNavSlots>,
    },
    BNavForm: {
      styleSpec: { kind: StyleKind.Tag, value: 'li > form' },
      props: {
        ...pick(buildCommonProps(), [
          'floating',
          'id',
          'novalidate',
          'role',
          'validate',
          'wrapperAttrs',
        ]),
        formAttrs: {
          type: 'Readonly<AttrsValue>',
          default: undefined,
          description:
            "Attributes to apply to the form element. `class` and `style` merge with the component's own; other keys win over the matching props (`id`, `role`, …)",
        },
      } satisfies PropRecord<keyof BNavFormProps>,
      emits: {
        submit: {
          description: 'Emitted when the form is submitted',
          args: {
            submit: {
              type: 'Event',
              description: 'Native submit event',
            },
          },
        },
      } satisfies EmitRecord<keyof BNavFormEmits>,
      slots: {
        default: {
          description: 'Content for the nav form',
          scope: {},
        },
      } satisfies SlotRecord<keyof BNavFormSlots>,
    },
    BNavItem: {
      props: {
        [defaultPropSectionSymbol]: {
          keep: {
            type: 'boolean',
            default: false,
            description:
              'Inside `BNavOverflow`: the item never moves to the More menu (adds `.nav-overflow-keep`)',
          },
          linkAttrs: {
            type: 'Readonly<AttrsValue>',
            default: undefined,
            description:
              "Additional attributes for the nested link element. `class` and `style` merge with the component's own",
          },
        } satisfies PropRecord<Exclude<keyof BNavItemProps, keyof typeof linkProps>>,
        'BLink props': {
          _opts: {
            linkTo,
          },
          _data: linkProps,
        },
      },
      emits: {
        click: {
          description: 'Emitted when a non-disabled nav item is clicked',
          args: {
            click: {
              type: 'MouseEvent',
              description: 'Click event details',
            },
          },
        },
      } satisfies EmitRecord<keyof BNavItemEmits>,
      slots: {
        after: {
          description: 'Content placed after the nav item link (useful for nested navs)',
          scope: {},
        },
        default: {
          description: 'Content for the nav item',
          scope: {},
        },
      } satisfies SlotRecord<keyof BNavItemSlots>,
    },
    BNavItemMenu: {
      styleSpec: { kind: StyleKind.OverrideClass, value: '.nav-item' },
      props: {
        ...omit(menuProps, ['color', 'size', 'variant']),
        keep: {
          type: 'boolean',
          default: false,
          description:
            'Inside `BNavOverflow`: the item never moves to the More menu (adds `.nav-overflow-keep`)',
        },
        text: {
          type: 'string',
          default: undefined,
          description: 'Content of the `.nav-link` toggle',
        },
        toggleAttrs: {
          type: 'Readonly<AttrsValue>',
          default: undefined,
          description:
            "Attributes for the toggle `button.nav-link` (`class` and `style` merge with the component's own). Fallthrough attributes go to the `li.nav-item`",
        },
      } satisfies PropRecord<keyof BNavItemMenuProps>,
      emits: menuEmits,
      slots: {
        default: menuSlots.default,
        'button-content': {
          description: 'Content of the `.nav-link` toggle. Replaces `text`',
        },
      } satisfies SlotRecord<keyof BNavItemMenuSlots>,
      exposed: menuExposed,
    },
    BNavOverflow: {
      styleSpec: { kind: StyleKind.OverrideClass, value: '.nav-overflow' },
      props: {
        collapseBelow: {
          type: 'number | Breakpoint',
          default: 0,
          description:
            'Below this wrapper width, every item except `keep` ones moves to the More menu: pixels, or a breakpoint name (`sm`, `md`, ...). `0` turns it off',
        },
        iconPlacement: {
          type: "'start' | 'end'",
          default: 'start',
          description: 'Position of the icon in the More toggle, before or after `more-text`',
        },
        menuAttrs: {
          type: 'Readonly<AttrsValue>',
          default: undefined,
          description: 'Attributes for the More menu (`.nav-overflow-menu.menu`)',
        },
        menuPlacement: {
          type: 'Placement',
          default: 'bottom-end',
          description: 'Placement of the More menu (Floating UI placement)',
        },
        menuStrategy: {
          type: "'absolute' | 'fixed'",
          default: 'absolute',
          description:
            "Positioning strategy of the More menu. Use `'fixed'` when an ancestor with `overflow` clips it",
        },
        moreText: {
          type: 'string',
          default: 'More',
          description:
            'Text of the More toggle. `\'\'` renders the icon only, named with `aria-label="More"`',
        },
        threshold: {
          type: 'number',
          default: 0,
          description: 'Least number of items kept visible before items overflow',
        },
        toggleAttrs: {
          type: 'Readonly<AttrsValue>',
          default: undefined,
          description:
            'Attributes for the More toggle (`button.nav-link.nav-overflow-toggle`), for example an `aria-label`',
        },
      } satisfies PropRecord<keyof BNavOverflowProps>,
      emits: {
        overflow: {
          description:
            'Emitted after every measurement (each resize of the wrapper) that leaves items in the More menu. Not emitted when nothing overflows',
          args: {
            value: {
              type: '{overflowCount: number, visibleCount: number}',
              description: 'How many items are in the More menu, and how many are visible',
            },
          },
        },
      } satisfies EmitRecord<keyof BNavOverflowEmits>,
      slots: {
        default: {
          description: 'The `BNav` (or `BNavbarNav`) whose items overflow',
          scope: {},
        },
        'button-content': {
          description: 'Content of the More toggle. Replaces the icon and `more-text`',
          scope: {
            overflowCount: {
              type: 'number',
              description: 'How many items are in the More menu',
            },
          },
        },
        'more-icon': {
          description: 'Icon of the More toggle. Default: three dots',
          scope: {},
        },
      } satisfies SlotRecord<keyof BNavOverflowSlots>,
      exposed: {
        update: {
          type: '() => void',
          description:
            'Measures again. Resizing the wrapper and adding or removing items already do; call it after an item changed width (its text, a web font loading)',
        },
      },
    },
    BNavText: {
      styleSpec: { kind: StyleKind.OverrideClass, value: '.navbar-text' },
      props: {
        text: {
          type: 'string',
          default: undefined,
          description: 'Plain text to display in the nav',
        },
      } satisfies PropRecord<keyof BNavTextProps>,
      emits: {},
      slots: {
        default: {
          description: 'Content to display in the nav',
          scope: {},
        },
      } satisfies SlotRecord<keyof BNavTextSlots>,
    },
  }),
}
