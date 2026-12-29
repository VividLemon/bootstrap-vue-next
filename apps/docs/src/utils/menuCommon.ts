import type { BMenuEmits, BMenuProps, BMenuSlots } from 'bootstrap-vue-next'
import type { EmitRecord, ExposedRecord, PropRecord, SlotRecord } from '../types'
import { buildCommonProps } from './commonProps'
import { pick } from './objectUtils'
import { clickToggleEmit, showHideEmits, showHideProps, showHideSlotsData } from './showHideData'

export const menuProps = {
  autoClose: {
    type: "boolean | 'inside' | 'outside'",
    default: true,
    description:
      "Which clicks close the open menu: `true` any click (except on the toggle and on form controls in the menu), `'inside'` only clicks inside the menu, `'outside'` only clicks outside it, `false` none. Escape always closes it",
  },
  boundary: {
    type: 'Boundary | RootBoundary',
    default: 'clippingAncestors',
    description:
      'The area the menu flips and shifts to stay inside of (Floating UI `boundary` or `rootBoundary`)',
  },
  boundaryPadding: {
    type: 'Padding',
    default: undefined,
    description: 'Space in px the menu keeps from the edges of the boundary',
  },
  display: {
    type: "'dynamic' | 'static'",
    default: 'dynamic',
    description:
      "`'static'` turns positioning off (no Floating UI); use it for menus laid out by their container, such as menus in an expanded navbar drawer",
  },
  floatingMiddleware: {
    type: 'Middleware[]',
    default: undefined,
    description:
      "Replaces the default Floating UI middleware (`offset`, `flip` with Bootstrap's fallback order, `shift`, `size`) with your own list",
  },
  menuAttrs: {
    type: 'Readonly<AttrsValue>',
    default: undefined,
    description:
      "Attributes for the `.menu` element (`class` and `style` merge with the component's own). `{role: 'menu'}` opts into ARIA menu semantics: the toggle gets `aria-haspopup`, the items menu item roles and the submenus `role=\"menu\"`",
  },
  noFlip: {
    type: 'boolean',
    default: false,
    description: 'Turns off flipping the menu to another side when it does not fit',
  },
  noShift: {
    type: 'boolean',
    default: false,
    description: 'Turns off shifting the menu to stay inside the boundary',
  },
  noSize: {
    type: 'boolean',
    default: false,
    description:
      'Turns off sizing the menu to the space left in the boundary (`--bs-menu-available-width` / `--bs-menu-available-height`), which wraps long labels and scrolls a menu that does not fit',
  },
  offset: {
    type: 'OffsetOptions | string',
    default: 2,
    description:
      "Floating UI's `offset` options (px, an axes object or a function), or the distance in px as a numeric string",
  },
  placement: {
    type: 'Placement',
    default: 'bottom-start',
    description:
      'Where the menu opens (a Floating UI placement): `top`, `bottom`, `left` or `right`, optionally with `-start` / `-end`. The menu flips when there is no room',
  },
  reference: {
    type: 'string | ComponentPublicInstance | HTMLElement | null | (() => string | ComponentPublicInstance | HTMLElement | null)',
    default: undefined,
    description:
      'The element the menu is positioned against instead of the toggle: an id, a selector, an element or a component',
  },
  responsivePlacement: {
    type: 'Readonly<Responsive<Placement>>',
    default: undefined,
    description: "Overrides `placement` from a breakpoint up, for example `{ md: 'bottom-end' }`",
  },
  scrollable: {
    type: 'boolean',
    default: false,
    description:
      'Limits the menu height to `80dvh` (`.menu-scrollable`, or `--bs-menu-max-height`) and makes it scroll, which also stacks its submenus',
  },
  strategy: {
    type: "'absolute' | 'fixed'",
    default: 'absolute',
    description:
      "Floating UI positioning strategy. `'fixed'` escapes `overflow: hidden` ancestors without teleporting",
  },
  submenuDelay: {
    type: 'TriggerDelay',
    default: '{show: 0, hide: 100}',
    description:
      'Milliseconds before a hovered submenu (`BSubmenu`) opens, and before it closes once the pointer leaves it. A number sets both. Each `BSubmenu` can override it with `delay`',
  },
  submenuTriggers: {
    type: "Triggers<'click' | 'hover'>",
    default: "['click', 'hover']",
    description:
      "What opens the submenus (`BSubmenu`): `'click'`, `'hover'`, or both as a list. `null` (or `[]`) opens them only from the keyboard or `show()`. Each `BSubmenu` can override it with `triggers`. Same shape as `BPopover`'s `triggers`",
  },
  teleportTo: {
    type: 'string | HTMLElement',
    default: undefined,
    description:
      'Moves the menu to this element. By default the menu renders in place, next to its toggle. A teleported menu renders below an open native dialog (`BDialog`, drawers)',
  },
  text: {
    type: 'string',
    default: undefined,
    description: 'Content of the toggle',
  },
  translucent: {
    type: 'boolean',
    default: false,
    description: 'Gives the menu a translucent background (`.menu-translucent`)',
  },
  ...showHideProps,
  ...pick(
    buildCommonProps({
      variant: {
        default: 'solid',
      },
      color: {
        default: { theme: 'secondary' },
      },
      disabled: {
        description:
          'Disables the toggle. A disabled menu cannot be opened (also not by `show()`, `toggle()` or `v-model`), renders closed, and always closes when it becomes disabled',
      },
      id: {
        description: 'ID of the toggle. The menu gets `${id}-menu`',
      },
    }),
    ['color', 'disabled', 'id', 'size', 'variant'],
  ),
} as const satisfies PropRecord<keyof BMenuProps>

export const menuEmits = {
  ...showHideEmits,
  toggle: clickToggleEmit,
} as const satisfies EmitRecord<keyof BMenuEmits>

export const menuSlots = {
  default: {
    description: 'Content of the menu',
    scope: showHideSlotsData,
  },
  activator: {
    description:
      'Replaces the toggle with your own element, for example the toggle of a split button. Bind `props` to it with `v-bind="props"`',
    scope: {
      ...showHideSlotsData,
      props: {
        type: 'MenuActivatorProps',
        description:
          'Bind with `v-bind="props"` on the opener: `ref`, `id`, `class` (`show`), `aria-expanded`, `aria-controls`, `aria-haspopup` (with `menu-attrs` role `menu`), `onClick` and `onKeydown`',
      },
    },
  },
  'button-content': {
    description: 'Content of the toggle. Replaces `text`',
  },
} as const satisfies SlotRecord<keyof BMenuSlots>

export const menuExposed = {
  show: {
    type: '(resolveOnHide?: boolean) => Promise<boolean | string>',
    description: 'Shows the menu',
  },
  hide: {
    type: '(trigger?: string) => Promise<boolean | string>',
    description: 'Hides the menu',
  },
  toggle: {
    type: '(resolveOnHide?: boolean) => Promise<boolean | string>',
    description: 'Toggles the menu',
  },
  update: {
    type: '() => void',
    description: 'Recomputes the position of the open menu',
  },
} as const satisfies ExposedRecord
