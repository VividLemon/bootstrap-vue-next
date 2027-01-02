import { BvCarouselEvent, BvEvent, BvTriggerableEvent } from '../utils'
import type {
  BTableProviderContext,
  BTableSortBy,
  TableHeadClickedEventObject,
  TableRowEvent,
} from './TableTypes'
import type { DatepickerSelectionMode, DatepickerValue } from './DatepickerTypes'
import type {
  BAlertHideTrigger,
  BDialogHideTrigger,
  BDrawerHideTrigger,
  BMenuHideTrigger,
  BPopoverHideTrigger,
  BToastHideTrigger,
  HideTrigger,
} from './HideTriggers'
import type { PasswordStrengthChange } from './PasswordStrength'
import type { SelectionKey } from './Tab'

/** An event with a hide trigger: the known ones are suggested, and any string is allowed */
type HideEvent<Trigger extends string> = BvTriggerableEvent<Trigger | (string & {})>

export interface showHideEmits<Trigger extends string = HideTrigger> {
  hide: [value: HideEvent<Trigger>]
  'hide-prevented': [value: HideEvent<Trigger>]
  hidden: [value: HideEvent<Trigger>]
  show: [value: BvTriggerableEvent]
  'show-prevented': [value: BvTriggerableEvent]
  shown: [value: BvTriggerableEvent]
  toggle: [value: BvTriggerableEvent]
  'toggle-prevented': [value: BvTriggerableEvent]
}

export type BCollapseEmits = showHideEmits

export interface BComboboxEmits<Value = unknown> extends showHideEmits<BMenuHideTrigger> {
  /** Before a value is added. Cancelable */
  add: [value: Value, event: BvEvent]
  /** After the model changed, with the new model value */
  change: [value: Value | Value[] | null]
  /** Before a value is removed. Cancelable */
  remove: [value: Value, event: BvEvent]
  /** The selected chips changed (`multiple`), with their labels */
  select: [labels: string[]]
}

export type BMenuEmits = showHideEmits<BMenuHideTrigger>
export type BNavItemMenuEmits = BMenuEmits
export interface BDialogEmits extends showHideEmits<BDialogHideTrigger> {
  /** Escape or another close request, before `hide`. Cancelable */
  cancel: [value: BvTriggerableEvent]
  /** `ok()` was called, before `hide`. Cancelable */
  ok: [value: BvTriggerableEvent]
}

export type BDrawerEmits = showHideEmits<BDrawerHideTrigger>

export interface BPopoverEmits extends showHideEmits<BPopoverHideTrigger> {
  click: [value: BvTriggerableEvent]
  pointerleave: [value: BvTriggerableEvent]
  blur: [value: BvTriggerableEvent]
  'click-outside': [value: BvTriggerableEvent]
  'close-on-hide': [value: BvTriggerableEvent]
}

interface DismissibleEmits<Trigger extends string> extends showHideEmits<Trigger> {
  close: [value: BvTriggerableEvent]
  'close-countdown': [value: number]
}

export type BToastEmits = DismissibleEmits<BToastHideTrigger>

export interface BTableEmits<Item> extends BTableLiteEmits<Item> {
  filtered: [value: readonly Item[]]
  'row-selected': [value: unknown]
  'row-unselected': [value: unknown]
  sorted: [value: BTableSortBy]
  change: [value: readonly Item[]]
  'context-changed': [context: Omit<BTableProviderContext, 'signal'>]
}

export interface BTableLiteEmits<Item> {
  'head-clicked': [
    object: TableHeadClickedEventObject<Item, Readonly<MouseEvent> | Readonly<KeyboardEvent>>,
  ]
  'row-clicked': TableRowEvent<Item, Readonly<MouseEvent> | Readonly<KeyboardEvent>>
  'row-dblclicked': TableRowEvent<Item>
  'row-contextmenu': TableRowEvent<Item>
  'row-hovered': TableRowEvent<Item>
  'row-unhovered': TableRowEvent<Item>
  'row-middle-clicked': TableRowEvent<Item>
}

export type BAlertEmits = DismissibleEmits<BAlertHideTrigger>

export type BAccordionItemEmits = {
  toggle: [value: ToggleEvent]
}

export type BStepperItemEmits = {
  click: [value: MouseEvent]
}

export type BAvatarEmits = {
  'img-error': [value: Event]
}

export type BBreadcrumbItemEmits = {
  click: [value: MouseEvent]
}

export type BButtonEmits = {
  click: [value: MouseEvent]
}

export type BCloseButtonEmits = {
  click: [value: MouseEvent]
}

export type BCarouselEmits = {
  slide: [value: BvCarouselEvent]
  slid: [value: BvCarouselEvent]
}

export type BMenuItemEmits = {
  click: [value: MouseEvent]
}

export type BFormRangeEmits = {
  change: [value: number]
}

export type BFormOtpEmits = {
  complete: [value: string]
}

export type BFormStrengthEmits = {
  change: [value: PasswordStrengthChange]
}

export type BFormSpinbuttonEmits = {
  change: [value: number | null]
}

export type BChipEmits = {
  /** The dismiss button was clicked, with the `value` prop (`undefined` without one) */
  remove: [value: string | undefined, event: MouseEvent]
}

export type BLinkEmits = {
  click: [value: MouseEvent]
}

export type BNavFormEmits = {
  submit: [value: Event]
}

export type BNavItemEmits = {
  click: [value: MouseEvent]
}

export type BNavOverflowEmits = {
  /** Items are in the More menu after a measurement (none: not emitted) */
  overflow: [value: { overflowCount: number; visibleCount: number }]
}

export type BNavbarDrawerEmits = BDrawerEmits

export type BNavbarToggleEmits = {
  click: [value: MouseEvent]
}

export type BOverlayEmits = {
  click: [value: MouseEvent]
  hidden: []
  shown: []
}

export type BPaginationEmits = {
  'page-click': [event: BvEvent, pageNumber: number]
}

export type BTabEmits = {
  /** The tab's button was clicked. `preventDefault()` keeps the tab from being activated */
  click: [value: MouseEvent]
}

export type BTabsEmits = {
  'activate-tab': [
    obj: {
      newValue: SelectionKey
      prevValue: SelectionKey | null
      event: BvEvent
    },
  ]
}

export type BTooltipEmits = BPopoverEmits

export interface BDatepickerEmits<
  Mode extends DatepickerSelectionMode = DatepickerSelectionMode,
> extends showHideEmits<BMenuHideTrigger> {
  /** The user picked dates: one date, or both ends of a range (v6 `change.bs.datepicker`) */
  change: [value: DatepickerValue<Mode>]
}
