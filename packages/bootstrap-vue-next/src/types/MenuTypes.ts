/**
 * `offset` of `BMenu`: the distance from the reference in px (a number or numeric string), or
 * Floating UI's axes object
 */
export type MenuOffset =
  number | string | Readonly<{mainAxis?: number; crossAxis?: number; alignmentAxis?: number | null}>

/**
 * Which clicks close an open menu (Bootstrap v6 `autoClose`). Escape always closes it
 */
export type MenuAutoClose = boolean | 'inside' | 'outside'
