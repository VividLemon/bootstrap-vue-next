import type {Boundary, Placement, RootBoundary} from '@floating-ui/vue'
export {autoUpdate} from '@floating-ui/vue'

export const resolveBootstrapPlacement = (placement: Placement): string => {
  const [_placement] = placement.split('-')
  switch (_placement) {
    case 'left':
      return 'start'
    case 'right':
      return 'end'
    default:
      return _placement || 'start'
  }
}
export const isBoundary = (input: unknown): input is Boundary =>
  input === 'clippingAncestors' || input instanceof Element || Array.isArray(input)

export const isRootBoundary = (input: Boundary | RootBoundary): input is RootBoundary =>
  !isBoundary(input)

/**
 * Bootstrap v6 `menu.ts` flip fallbacks per placement
 */
const menuFallbackPlacements: Record<string, Placement[]> = {
  'bottom': ['top', 'bottom-start', 'bottom-end', 'top-start', 'top-end'],
  'bottom-start': ['top-start', 'bottom-end', 'top-end'],
  'bottom-end': ['top-end', 'bottom-start', 'top-start'],
  'top': ['bottom', 'top-start', 'top-end', 'bottom-start', 'bottom-end'],
  'top-start': ['bottom-start', 'top-end', 'bottom-end'],
  'top-end': ['bottom-end', 'top-start', 'bottom-start'],
  'right': ['left', 'right-start', 'right-end', 'left-start', 'left-end'],
  'right-start': ['left-start', 'right-end', 'left-end', 'top-start', 'bottom-start'],
  'right-end': ['left-end', 'right-start', 'left-start', 'top-end', 'bottom-end'],
  'left': ['right', 'left-start', 'left-end', 'right-start', 'right-end'],
  'left-start': ['right-start', 'left-end', 'right-end', 'top-start', 'bottom-start'],
  'left-end': ['right-end', 'left-start', 'right-start', 'top-end', 'bottom-end'],
}

/**
 * The `fallbackPlacements` Bootstrap v6 gives `flip` for a menu placement
 */
export const getMenuFallbackPlacements = (placement: Placement): Placement[] =>
  menuFallbackPlacements[placement] ?? ['top', 'bottom', 'right', 'left']
