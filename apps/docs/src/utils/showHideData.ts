import type { showHide } from 'bootstrap-vue-next'
import type { PropRecord, SlotScopeReference } from '../types'
import { omit } from './objectUtils'

/**
 * Shared argument definition for BvTriggerableEvent event args.
 * Use this constant wherever an emit arg has type 'BvTriggerableEvent' to ensure consistency.
 */
export const bvTriggerableEventArg = {
  type: 'BvTriggerableEvent',
  description:
    'The BvTriggerableEvent object. Includes event details and cancellation support via `preventDefault()`',
} as const

export const showHideEmits = {
  hide: {
    description:
      "Always emits just before the component has hidden. Cancelable (as long as component wasn't forcibly hidden). `event.trigger` says what asked for it",
    args: {
      value: bvTriggerableEventArg,
    },
  },
  'hide-prevented': {
    args: {
      value: bvTriggerableEventArg,
    },
    description:
      'Emitted when the component tried to close, but was prevented from closing.  This occurs when preventDefault() is called on the event, the user clicks escape and no-close-onbackdrop is set to true, or the user clicks on the backdrop and no-close-onbackdrop is set to true.',
  },
  hidden: {
    args: {
      value: bvTriggerableEventArg,
    },
    description: 'Always emits after the component is hidden and its hide transition has finished',
  },
  show: {
    args: {
      value: bvTriggerableEventArg,
    },
    description: 'Always emits just before the component is shown. Cancelable',
  },
  'show-prevented': {
    args: {
      value: bvTriggerableEventArg,
    },
    description:
      'Emitted when the component tried to open, but was prevented from opening. This occurs when preventDefault() is called on the event',
  },
  shown: {
    args: {
      value: bvTriggerableEventArg,
    },
    description: 'Always emits after the component is shown and its show transition has finished',
  },
  toggle: {
    description:
      "Always emits just before the component is toggled via the exposed 'toggle()' function or useComponentToggle composable . Cancelable (as long as component wasn't forcibly hidden)",
    args: {
      value: bvTriggerableEventArg,
    },
  },
  'toggle-prevented': {
    args: {
      value: bvTriggerableEventArg,
    },
    description:
      'Emitted when the component tried to toggle, but was prevented from doing so.  This occurs when preventDefault() is called on the event, the user clicks escape and no-close-onbackdrop is set to true, or the user clicks on the backdrop and no-close-onbackdrop is set to true.',
  },
} as const

export const showHideProps = {
  initialAnimation: {
    type: 'boolean',
    default: false,
    description: 'When set, enables the initial animation on mount',
  },
  lazy: {
    type: 'boolean',
    default: false,
    description: 'When set, the content will not be mounted until opened',
  },
  modelValue: {
    type: 'boolean',
    default: false,
    description: 'Controls the visibility of the component',
  },
  noTransition: {
    type: 'boolean',
    default: false,
    description:
      "When set, the component shows and hides without a transition. On components that use Bootstrap's native transitions this adds the component's `-instant` class (`transition-none` for `BCollapse`, which has no instant class). Duration and easing are customised with the component's `--bs-*-transition-*` CSS variables instead",
  },
  show: {
    type: 'boolean',
    default: false,
    description:
      "When set, and prop 'visible' is false on mount, will animate from closed to open on initial mount. Mainly to help with template show. Use model-value for reactive show/hide",
  },
  unmountLazy: {
    type: 'boolean',
    default: false,
    description: 'When set and `lazy` is true, the content will be unmounted when closed',
  },
  visible: {
    type: 'boolean',
    default: false,
    description: "When 'true', open without animation",
  },
} as const satisfies PropRecord<keyof showHide | 'modelValue'>

export const showHideSlotsData = {
  id: {
    type: 'string',
    description: 'Unique ID for the component',
  },
  show: {
    type: '() => Promise<boolean | string>',
    description:
      "Shows the component. Resolves `true` once shown, `'show-prevented'` when prevented, or `false` when interrupted by a newer show/hide.",
  },
  hide: {
    type: '(trigger?: string, noTriggerEmit?: boolean) => Promise<boolean | string>',
    description:
      "Hides the component. `trigger` is the trigger that caused the hide; `noTriggerEmit` prevents the emit of the trigger event. Resolves with the trigger (or `''`) once hidden, `'hide-prevented'` when prevented, or `false` when interrupted by a newer show/hide.",
  },
  toggle: {
    type: '() => Promise<boolean | string>',
    description: 'Shows or hides the component. Resolves like `show` / `hide`.',
  },
  active: {
    type: 'boolean',
    description:
      'Indicates if the component is active: `true` from the start of a show until the hide transition has finished',
  },
  visible: {
    type: 'boolean',
    description: 'Indicates if the component is visible (shown)',
  },
} as const satisfies SlotScopeReference

/** `toggle` of the components whose own toggle emits it on click (BMenu and what builds on it) */
export const clickToggleEmit = {
  ...showHideEmits.toggle,
  description:
    "Emitted once just before the component is toggled by a click on its toggle, the exposed 'toggle()' function or the useComponentToggle composable. Cancelable: preventing it leaves the component as it is. Not emitted while `disabled`",
} as const

/** Slot scope of the dismissible components (BAlert and BToast) */
export const dismissibleSlotsData = {
  ...omit(showHideSlotsData, ['active']),
  countdownActive: {
    type: 'boolean',
    description: 'Whether the auto-dismiss countdown is running. `false` while it is paused',
  },
} as const satisfies SlotScopeReference

/** The `props` of a slot that replaces a built-in close button (`CloseWrapperProps`) */
export const headerTitlePropsScope = {
  props: {
    type: 'HeaderTitleProps',
    description:
      'Bind with `v-bind="props"` on your title. Its `id` is what the `aria-labelledby` of the dialog element points to',
  },
} as const satisfies SlotScopeReference

export const closeWrapperPropsScope = {
  props: {
    type: 'CloseWrapperProps',
    description:
      'Bind with `v-bind="props"` on your element: `onClick` (closes with trigger `\'close\'`), `type`, the `class` that puts it where the built-in button was, `aria-label` (only when the button\'s `label` option is set) and `autofocus` (with `focus="close"`)',
  },
} as const satisfies SlotScopeReference

/**
 * Builds common emits for dismissible components with close and countdown functionality
 * (currently used by BAlert and BToast)
 */
export const buildDismissibleEmits = () =>
  ({
    ...showHideEmits,
    'update:model-value': {
      description: 'Emitted when the component visibility changes.',
      args: {
        value: {
          type: 'Boolean',
          description: 'The new visibility state of the component.',
        },
      },
    },
    close: {
      description: 'Emitted when the close button is clicked.',
      args: {
        value: bvTriggerableEventArg,
      },
    },
    'close-countdown': {
      description: 'Emitted during the countdown to auto-dismiss.',
      args: {
        value: {
          type: 'number',
          description: 'The remaining time in milliseconds before auto-dismissal.',
        },
      },
    },
  }) as const
