import type {OffsetOptions} from '@floating-ui/vue'

/**
 * `offset` of `BMenu`: Floating UI's `offset` options, or the distance in px as a numeric string
 */
export type MenuOffset = OffsetOptions | string

/**
 * Which clicks close an open menu (Bootstrap v6 `autoClose`). Escape always closes it
 */
export type MenuAutoClose = boolean | 'inside' | 'outside'

/**
 * What opens a `BSubmenu`: hovering its trigger, clicking it, or both (Bootstrap v6 `submenuTrigger`)
 */
export type MenuSubmenuTrigger = 'click' | 'hover' | 'both'
