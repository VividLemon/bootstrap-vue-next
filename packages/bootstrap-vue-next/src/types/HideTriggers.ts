/**
 * What hid a show/hide component, as `event.trigger` of `hide`, `hide-prevented` and `hidden`.
 * These are the triggers any of them can report:
 *
 * - `'modelValue'`: `v-model` was set to `false`
 * - `'show-prop'` / `'visible-prop'`: the `show` / `visible` prop was set to `false`
 * - `'toggle-function'`: the exposed `toggle()`, or `useComponentToggle().toggle()`
 * - `'toggle-trigger'`: an element that binds `useComponentToggle().props`
 *
 * The types below list the known triggers of each component. `hide(trigger)` takes any string, so
 * the events are typed with `(string & {})` added (see `showHideEmits`)
 */
export type HideTrigger =
  | 'modelValue'
  | 'show-prop'
  | 'visible-prop'
  | 'toggle-function'
  | 'toggle-trigger'

/**
 * Added by the controllers of `useDialog`, `useToast` and `usePopover`: the `signal` of `show()`
 * was aborted, or the item was destroyed
 */
export type OrchestratorHideTrigger = 'abort' | 'destroy'

/** The triggers `BDialog` and `BDrawer` share */
type DialogBaseHideTrigger =
  | HideTrigger
  | 'backdrop'
  | 'close'
  | 'esc'
  | 'native'
  | 'submit'
  | 'swap'

export type BDialogHideTrigger = DialogBaseHideTrigger | OrchestratorHideTrigger | 'ok' | 'cancel'

export type BDrawerHideTrigger = DialogBaseHideTrigger | 'resize' | 'swipe'

/** Also `BNavItemMenu`, `BCombobox` and `BDatepicker`, which render a `BMenu` */
export type BMenuHideTrigger =
  | HideTrigger
  | 'click-inside'
  | 'click-outside'
  | 'disabled'
  | 'esc'
  | 'item'
  | 'tab'
  | 'toggle'

/**
 * Also `BTooltip`. `'toggle'`: a click on the activator. `'hover'` / `'focus'`: the pointer or the
 * focus left the activator. `'close-on-hide'`: the reference was scrolled out of view
 */
export type BPopoverHideTrigger =
  | HideTrigger
  | OrchestratorHideTrigger
  | 'click-outside'
  | 'close-on-hide'
  | 'esc'
  | 'focus'
  | 'hover'
  | 'toggle'

/** `'timeout'`: the countdown ended. `'link'`: the alert's or toast's own link was clicked */
export type BAlertHideTrigger = HideTrigger | 'close' | 'link' | 'timeout'

export type BToastHideTrigger = BAlertHideTrigger | OrchestratorHideTrigger
