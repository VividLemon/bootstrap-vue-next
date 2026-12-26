import type {
  BMenuHeaderProps,
  BMenuHeaderSlots,
  BMenuItemEmits,
  BMenuItemProps,
  BMenuItemSlots,
  BMenuTextProps,
  BMenuTextSlots,
  BSubmenuProps,
  BSubmenuSlots,
} from 'bootstrap-vue-next'
import {
  type ComponentReference,
  defaultPropSectionSymbol,
  type EmitRecord,
  type ExposedRecord,
  type PropRecord,
  type SlotRecord,
} from '../../types'
import { linkProps, linkTo } from '../../utils/linkProps'
import { menuEmits, menuExposed, menuProps, menuSlots } from '../../utils/menuCommon'
import { omit } from '../../utils/objectUtils'

export default {
  load: (): ComponentReference => ({
    BMenu: {
      props: menuProps,
      emits: menuEmits,
      slots: menuSlots,
      exposed: menuExposed,
    },
    BMenuItem: {
      props: {
        [defaultPropSectionSymbol]: {
          color: {
            type: "Pick<ColorExtendables, 'theme'> | null",
            default: undefined,
            description: 'Theme of the item: `{ theme }` renders `theme-*` on `.menu-item`',
          },
          description: {
            type: 'string',
            default: undefined,
            description:
              'Secondary text below the content (`.menu-item-description` in `.menu-item-content`)',
          },
          selected: {
            type: 'boolean',
            default: undefined,
            description:
              '`true` marks the item selected (`.selected`). Any boolean renders the check mark (`.menu-item-check`), which is only visible while selected, and the state for assistive technology: `aria-pressed` on button items, `aria-checked` with a `menuitemcheckbox` / `menuitemradio` role (selectable items in a menu with `menu-attrs` role `menu` get `menuitemcheckbox`), `aria-current` on link items. Leave it unset for items that are never selectable',
          },
          text: {
            type: 'string',
            default: undefined,
            description: 'Content of the item. The default slot takes precedence',
          },
        } satisfies PropRecord<Exclude<keyof BMenuItemProps, keyof typeof linkProps> | 'color'>,
        'BLink props': {
          _opts: {
            linkTo,
          },
          _data: omit(linkProps, ['color']),
        },
      },
      emits: {
        click: {
          description:
            'Emitted when the item is clicked (not when disabled). The menu closes afterwards unless `auto-close` is `false` or `outside`',
          args: {
            value: {
              type: 'MouseEvent',
              description: 'Native click event object',
            },
          },
        },
      } satisfies EmitRecord<keyof BMenuItemEmits>,
      slots: {
        default: {
          description: 'Content of the item',
        },
        description: {
          description: 'Secondary text below the content (`.menu-item-description`)',
        },
        icon: {
          description: 'An icon before the content. Bind `props` on it',
          scope: {
            props: {
              type: 'MenuItemIconProps',
              description:
                'Bind with `v-bind="props"` on the icon for the `.menu-item-icon` class and `aria-hidden`',
            },
          },
        },
      } satisfies SlotRecord<keyof BMenuItemSlots>,
    },
    BMenuHeader: {
      props: {
        tag: {
          type: 'string',
          default: 'h6',
          description: 'The element to render',
        },
        text: {
          type: 'string',
          default: undefined,
          description: 'Content of the header. The default slot takes precedence',
        },
      } satisfies PropRecord<keyof BMenuHeaderProps>,
      emits: {},
      slots: {
        default: {
          description: 'Content of the header',
        },
      } satisfies SlotRecord<keyof BMenuHeaderSlots>,
    },
    BMenuText: {
      props: {
        tag: {
          type: 'string',
          default: 'span',
          description: 'The element to render',
        },
        text: {
          type: 'string',
          default: undefined,
          description: 'Content of the text. The default slot takes precedence',
        },
      } satisfies PropRecord<keyof BMenuTextProps>,
      emits: {},
      slots: {
        default: {
          description: 'Free text in the menu (`.menu-text`)',
        },
      } satisfies SlotRecord<keyof BMenuTextSlots>,
    },
    BMenuDivider: {
      props: {},
      emits: {},
      slots: {},
    },
    BSubmenu: {
      props: {
        backText: {
          type: 'string',
          default: 'Back',
          description:
            'Label of the Back item that closes the submenu when submenus stack (below the `sm` breakpoint, or in a menu that scrolls). The `back-content` slot takes precedence',
        },
        delay: {
          type: 'TriggerDelay',
          default: undefined,
          description: "Overrides the menu's `submenu-delay` for this submenu",
        },
        disabled: {
          type: 'boolean',
          default: false,
          description: 'Disables the trigger, so the submenu cannot be opened',
        },
        id: {
          type: 'string',
          default: undefined,
          description: 'ID of the trigger. The nested menu gets `${id}-menu`',
        },
        menuAttrs: {
          type: 'Readonly<AttrsValue>',
          default: undefined,
          description:
            "Attributes for the nested `.menu` element (`class` and `style` merge with the component's own)",
        },
        text: {
          type: 'string',
          default: undefined,
          description: 'Content of the trigger. The `button-content` slot takes precedence',
        },
        triggers: {
          type: "Triggers<'click' | 'hover'>",
          default: undefined,
          description:
            "Overrides the menu's `submenu-triggers` for this submenu. `null` turns its triggers off; leave it unset to use the menu's",
        },
      } satisfies PropRecord<keyof BSubmenuProps>,
      emits: {},
      slots: {
        'back-content': {
          description: 'Content of the Back item shown when submenus stack. Replaces `back-text`',
        },
        'button-content': {
          description: 'Content of the trigger. Replaces `text`',
        },
        default: {
          description: 'Content of the nested menu',
          scope: {
            visible: {
              type: 'boolean',
              description:
                'Whether the submenu is open. Turns `false` when closing starts, before the fade-out ends',
            },
          },
        },
      } satisfies SlotRecord<keyof BSubmenuSlots>,
      exposed: {
        show: {
          type: '() => void',
          description: 'Opens the submenu and closes its open siblings',
        },
        hide: {
          type: '() => void',
          description: 'Closes the submenu and the submenus nested in it',
        },
      } satisfies ExposedRecord,
    },
  }),
}
