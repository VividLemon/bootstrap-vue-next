import {BvCarouselEvent, BvEvent, BvTriggerableEvent} from '../utils'
import type {
  BTableProviderContext,
  BTableSortBy,
  TableHeadClickedEventObject,
  TableRowEvent,
} from './TableTypes'
import type {AcceptableValue, DateValue, TimeValue} from 'reka-ui'
import type {PasswordStrengthChange} from './PasswordStrength'

export interface showHideEmits {
  'hide': [value: BvTriggerableEvent]
  'hide-prevented': [value: BvTriggerableEvent]
  'hidden': [value: BvTriggerableEvent]
  'show': [value: BvTriggerableEvent]
  'show-prevented': [value: BvTriggerableEvent]
  'shown': [value: BvTriggerableEvent]
  'toggle': [value: BvTriggerableEvent]
  'toggle-prevented': [value: BvTriggerableEvent]
}

export type BCollapseEmits = showHideEmits

export interface BAutocompleteEmits {
  blur: [event: FocusEvent]
  change: [value: AcceptableValue | AcceptableValue[] | undefined]
  clear: []
  focus: [event: FocusEvent]
}

export interface BDropdownEmits extends showHideEmits {
  'split-click': [value: MouseEvent]
}
export interface BDialogEmits extends showHideEmits {
  /** Escape or another close request, before `hide`. Cancelable */
  cancel: [value: BvTriggerableEvent]
  /** `ok()` was called, before `hide`. Cancelable */
  ok: [value: BvTriggerableEvent]
}

export interface BOffcanvasEmits extends showHideEmits {
  close: [value: BvTriggerableEvent]
  esc: [value: BvTriggerableEvent]
  backdrop: [value: BvTriggerableEvent]
  breakpoint: [value: BvTriggerableEvent, opened: boolean]
}

export interface BPopoverEmits extends showHideEmits {
  'click': [value: BvTriggerableEvent]
  'pointerleave': [value: BvTriggerableEvent]
  'blur': [value: BvTriggerableEvent]
  'click-outside': [value: BvTriggerableEvent]
  'close-on-hide': [value: BvTriggerableEvent]
}

export interface BToastEmits extends showHideEmits {
  'close': [value: BvTriggerableEvent]
  'close-countdown': [value: number]
}

export interface BTableEmits<Item> extends BTableLiteEmits<Item> {
  'filtered': [value: readonly Item[]]
  'row-selected': [value: unknown]
  'row-unselected': [value: unknown]
  'sorted': [value: BTableSortBy]
  'change': [value: readonly Item[]]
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

export type BAlertEmits = BToastEmits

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
  'slide': [value: BvCarouselEvent]
  'slid': [value: BvCarouselEvent]
  'prev-click': [value: MouseEvent]
  'next-click': [value: MouseEvent]
}

export type BDropdownItemEmits = {
  click: [value: MouseEvent]
}

export type BDropdownItemButtonEmits = {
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
  remove: [value: string, event: MouseEvent]
}

export type BFormChipsEmits = {
  add: [value: string, event: BvEvent]
  remove: [value: string, event: BvEvent]
  select: [values: string[]]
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

export type BTabsEmits = {
  'activate-tab': [
    obj: {
      newTabId: string
      prevTabId: string
      newTabIndex: number
      prevTabIndex: number
      event: BvEvent
    },
  ]
}

export type BTooltipEmits = BPopoverEmits

export type BTimeFieldEmits = {
  'update:placeholder': [value: TimeValue]
}

export type BDateFieldEmits = {
  'update:placeholder': [value: DateValue]
}

export type BDateRangeFieldEmits = {
  'update:placeholder': [value: DateValue]
}

export type BTimeRangeFieldEmits = {
  'update:placeholder': [value: TimeValue]
}

export type BDatePickerEmits = {
  'update:placeholder': [value: DateValue]
}

export type BDateRangePickerEmits = {
  'update:placeholder': [value: DateValue]
  'update:startValue': [value: DateValue | undefined]
}
