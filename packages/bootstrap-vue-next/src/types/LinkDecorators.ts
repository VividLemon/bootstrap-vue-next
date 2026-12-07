import type { ColorOpacity, ThemeColor } from './ColorTypes'
import type { HoverState } from './HoverState'

export type LinkOpacity = ColorOpacity
export type UnderlineOpacity = ColorOpacity
type UnderlineOffsetNumber = 1 | 2 | 3
export type UnderlineOffset = UnderlineOffsetNumber | `${UnderlineOffsetNumber}`
type UnderlineThicknessNumber = 1 | 2 | 3 | 4 | 5
export type UnderlineThickness = UnderlineThicknessNumber | `${UnderlineThicknessNumber}`

/** A link's underline: its color (`.underline-<theme>`), offset, opacity and thickness */
export interface LinkUnderline {
  color?: ThemeColor | null
  offset?: HoverState<UnderlineOffset>
  opacity?: HoverState<UnderlineOpacity>
  thickness?: HoverState<UnderlineThickness>
}
