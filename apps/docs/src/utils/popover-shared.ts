import type { BPopoverEmits, BPopoverProps } from 'bootstrap-vue-next'
import { type EmitRecord, type EmitReference, type PropRecord, type PropReference } from '../types'
import { buildCommonProps } from './commonProps'
import { pick } from './objectUtils'
import { bvTriggerableEventArg, showHideEmits, showHideProps } from './showHideData'

export const popoverSharedProps = (type: string): PropRecord<keyof BPopoverProps> => {
  const clone = structuredClone(sharedProps) as Record<string, PropReference>
  for (const key in clone) {
    if (clone[key]?.description && typeof clone[key].description === 'string') {
      clone[key].description = clone[key].description.replace(/\{component\}/g, type)
    }
  }
  // Bootstrap's defaults: popovers open on click to the right, tooltips on hover / focus on top
  const isTooltip = type === 'tooltip'
  if (clone.triggers) clone.triggers.default = isTooltip ? "['hover', 'focus']" : "'click'"
  if (clone.placement) clone.placement.default = isTooltip ? 'top' : 'right'
  return clone as PropRecord<keyof BPopoverProps>
}

const sharedProps = {
  activator: {
    type: 'string | ComponentPublicInstance | HTMLElement | null',
    default: null,
    description:
      'The element that opens the {component}, for elements you do not render in the `activator` slot (prefer the slot). Also the element the {component} is anchored to, unless `reference` is defined.',
  },
  boundary: {
    type: 'Boundary | RootBoundary',
    default: 'clippingAncestors',
    description:
      'The boundary constraint of the {component}: members of `Boundary` and `RootBoundary`.',
  },
  boundaryPadding: {
    type: 'Padding',
    default: undefined,
    description:
      'The {component} will try and stay away from the edge of the boundary element by the number of pixels specified',
  },
  body: {
    type: 'string',
    default: undefined,
    description: 'Text to place in the body of the {component}',
  },
  delay: {
    type: 'TriggerDelay',
    default: 0,
    description:
      'Value for the show and hide delay. Applies to both show and hide when specified as a number or string. Use object form to set show and hide delays individually',
  },
  floatingMiddleware: {
    type: 'Middleware[]',
    default: undefined,
    description: 'Directly set the floating-ui middleware behavior. See above for details.',
  },
  hideMargin: {
    type: 'number',
    default: 0,
    description:
      'The margin to apply when hiding the {component} on pointer leave (how far the pointer can move off the target before hiding the {component})',
  },
  inline: {
    type: 'boolean',
    default: false,
    description:
      'Improves positioning for inline reference elements that span over multiple lines (from floating-ui).',
  },
  noAutoClose: {
    type: 'boolean',
    default: false,
    description:
      'Disables automatic closing on click outside, scroll out of view or the Esc key. Overrides `close-on-hide`',
  },
  noFlip: {
    type: 'boolean',
    default: false,
    description: 'Disables the automatic flipping of the {component} when it goes out of view.',
  },
  noHide: {
    type: 'boolean',
    default: false,
    description:
      'Overrides the default behavior of hiding the {component} based on boundary & rootBoundary.',
  },
  noShift: {
    type: 'boolean',
    default: false,
    description: 'Disables the automatic shifting of the {component} to keep it in view.',
  },
  noSize: {
    type: 'boolean',
    default: false,
    description: 'Disables the automatic sizing of the {component} to fit the clipping region.',
  },
  noninteractive: {
    type: 'boolean',
    default: false,
    description:
      'Make {component} noninteractive. Interactive {component} can be hovered/focused without it closing.',
  },
  offset: {
    type: 'Numberish | null',
    default: null,
    description: `Offset of the {component}, how many pixels away from the target the {component} is. If null it's translated to the size of the arrow in bootstrap css.`,
  },
  realtime: {
    type: 'boolean',
    default: false,
    description:
      'Whether to update the position of the floating element on every animation frame if required. Very cpu intensive, the default is to listen to browser events.',
  },
  reference: {
    type: 'string | ComponentPublicInstance | HTMLElement | null',
    default: null,
    description:
      'The reference element to which the {component} is anchored. If not specified, the {component} is positioned relative to the activator.',
  },
  strategy: {
    type: 'Strategy',
    default: 'absolute',
  },
  teleportDisabled: {
    type: 'boolean',
    default: false,
    description: 'Renders the {component} in the exact place it was defined',
  },
  teleportTo: {
    type: 'string | RendererElement | null | undefined',
    default: undefined,
    description: 'Overrides the default teleport location',
  },
  tooltip: {
    type: 'boolean',
    default: false,
    description: 'The {component} is rendered as a tooltip (used internally by BTooltip)',
  },
  triggers: {
    type: 'Triggers',
    default: "['hover', 'focus']",
    description:
      "What opens the {component}: `'click'`, `'hover'`, `'focus'`, or a list of them. `null` (or `[]`) opens it only programmatically and turns off its automatic closing (click outside, <kbd>Esc</kbd>, `close-on-hide`). See [Triggers](#triggers)",
  },
  closeOnHide: {
    type: 'boolean',
    default: false,
    description:
      'When `noAutoClose` is set, this prop will close the {component} when the target is hidden',
  },
  ...showHideProps,
  ...pick(
    buildCommonProps({
      placement: {
        type: 'PopoverPlacement',
        default: 'top',
      },
    }),
    ['bodyAttrs', 'id', 'placement', 'title'],
  ),
  titleAttrs: {
    type: 'Readonly<AttrsValue>',
    default: undefined,
    description:
      'Attributes to be applied to the title of the {component}. `class` and `style` are merged',
  },
} satisfies PropRecord<keyof BPopoverProps>

export const popoverSharedEmits = (
  type: string,
): EmitRecord<keyof BPopoverEmits | 'update:model-value'> => {
  const clone = structuredClone(sharedEmits) as Record<string, EmitReference>
  for (const key in clone) {
    if (clone[key]?.description && typeof clone[key].description === 'string') {
      clone[key].description = clone[key].description.replace(/\{component\}/g, type)
    }
    if (clone[key]?.args && typeof clone[key].args === 'object') {
      for (const argKey in clone[key].args) {
        if (
          clone[key].args[argKey]?.description &&
          typeof clone[key].args[argKey].description === 'string'
        ) {
          clone[key].args[argKey].description = clone[key].args[argKey].description.replace(
            /\{component\}/g,
            type,
          )
        }
      }
    }
  }
  return clone as EmitRecord<keyof BPopoverEmits | 'update:model-value'>
}

const sharedEmits = {
  ...showHideEmits,
  blur: {
    description:
      "Emitted when the {component} is hidden because its activator lost focus (trigger `'focus'`), before `hide`. Cancelable",
    args: {
      value: bvTriggerableEventArg,
    },
  },
  click: {
    description:
      "Emitted when the {component} is hidden by a click on its activator (trigger `'toggle'`), before `hide`. Cancelable",
    args: {
      value: bvTriggerableEventArg,
    },
  },
  'click-outside': {
    description: 'Emitted when the mouse is clicked outside the {component}.',
    args: {
      value: bvTriggerableEventArg,
    },
  },
  'close-on-hide': {
    description: 'Emitted when the {component} is closed due to being clipped.',
    args: {
      value: bvTriggerableEventArg,
    },
  },
  pointerleave: {
    description:
      "Emitted when the {component} is hidden because the pointer left its activator (trigger `'hover'`), before `hide`. Cancelable",
    args: {
      value: bvTriggerableEventArg,
    },
  },
  'update:model-value': {
    description: 'Emitted when the visibility of the {component} changes.', // TODO similar content to BAlert/update:model-value (similar purpose)
    args: {
      value: {
        type: 'boolean',
        description: 'New visibility state of the {component}.',
      },
    },
  },
} satisfies EmitRecord<keyof BPopoverEmits | 'update:model-value'>
