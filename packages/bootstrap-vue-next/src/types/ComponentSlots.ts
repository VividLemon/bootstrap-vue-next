/* eslint-disable @typescript-eslint/no-explicit-any */
import type { AvatarImgProps } from './AvatarTypes'
import type { CheckboxOption } from './CheckboxTypes'
import type { DrawerPlacement } from './DrawerTypes'
import type { CarouselControlsSlotProps } from './CarouselTypes'
import type { LiteralUnion } from './LiteralUnion'
import type { RadioOption } from './RadioTypes'
import type { FormOptionSlotScope } from './OptionsTypes'
import type { ComboboxOption } from './SelectTypes'
import type { SpinnerType } from './SpinnerType'
import type { BSpinnerProps } from './ComponentProps'
import type { TableField } from './TableTypes'
import type { ComponentPublicInstance } from 'vue'

export interface ShowHideSlotsData {
  id: string
  /**
   * Shows the component. Resolves `true` once shown, `'show-prevented'` when prevented, or `false`
   * when interrupted by a newer show / hide. Takes no arguments, so `@click="show"` is safe; use
   * the exposed `show(true)` through a template ref to wait for the next hide
   */
  show: () => Promise<boolean | string>
  /**
   * Hides the component. Resolves with the trigger (or `''`) once hidden, `'hide-prevented'` when
   * prevented, or `false` when interrupted by a newer show / hide
   */
  hide: (trigger?: string, noTriggerEmit?: boolean) => Promise<boolean | string>
  /** Shows or hides the component; resolves like `show` / `hide`. Takes no arguments */
  toggle: () => Promise<boolean | string>
  active: boolean
  visible: boolean
}

export type BAppSlots = {
  default?: (props: Record<string, never>) => any
}

export type BAspectSlots = {
  default?: (props: Record<string, never>) => any
}

/**
 * Props for the element that toggles a `BCollapse`, in its `header` or `footer` slot. Bind them with
 * `v-bind="props"` on that one element
 */
export interface CollapseToggleProps {
  'aria-expanded': 'true' | 'false'
  'aria-controls': string
  onClick: () => void
}

export interface BCollapseSlots {
  default?: (props: ShowHideSlotsData) => any
  /** Bind `props` to the element that toggles the collapse: `<BButton v-bind="props">` */
  footer?: (props: ShowHideSlotsData & { props: CollapseToggleProps }) => any
  /** Bind `props` to the element that toggles the collapse: `<BButton v-bind="props">` */
  header?: (props: ShowHideSlotsData & { props: CollapseToggleProps }) => any
}

/**
 * Props for the element in the `activator` slot of `BMenu`. Bind them with `v-bind="props"` on that
 * one element
 */
export type MenuActivatorProps = {
  ref: (el: Element | ComponentPublicInstance | null) => void
  id: string
  class: { show: boolean }
  'aria-expanded': 'true' | 'false'
  'aria-controls': string
  /** `'menu'` when the menu opts into ARIA menu semantics with `menuAttrs: {role: 'menu'}` */
  'aria-haspopup'?: 'menu'
  onClick: (event: MouseEvent) => void
  onKeydown: (event: KeyboardEvent) => void
}
export interface BMenuActivatorSlotsData extends ShowHideSlotsData {
  /**
   * Bind with `v-bind="props"` on the element that opens the menu. It wires the click and
   * keyboard handlers, `aria-expanded`, `aria-controls` and `.show`
   */
  props: MenuActivatorProps
}
export type BMenuHeaderSlots = {
  default?: (props: Record<string, never>) => any
}
export type BSubmenuSlots = {
  /** Content of the Back item shown when submenus stack. Default: `backText` */
  'back-content'?: (props: Record<string, never>) => any
  /** Content of the trigger. Default: `text` */
  'button-content'?: (props: Record<string, never>) => any
  /**
   * Content of the nested menu. `visible` is `true` while the submenu is open: it turns `false` when
   * closing starts, before the fade-out ends
   */
  default?: (props: { visible: boolean }) => any
}
export type BMenuTextSlots = {
  default?: (props: Record<string, never>) => any
}

export interface BDialogSlotsData extends Omit<ShowHideSlotsData, 'hide'> {
  /** Hides with trigger `'cancel'` */
  cancel: () => void
  /**
   * Hides with the given trigger (`hide('close')` is what the header close button does) and
   * `returnValue`. Resolves like `ShowHideSlotsData['hide']`
   */
  hide: (trigger?: string, value?: unknown) => Promise<boolean | string>
  /** Emits `ok` (cancelable), then hides with trigger `'ok'` */
  ok: (value?: unknown) => void
}

/**
 * Props for the element that replaces a built-in close button (`close-wrapper`,
 * `header-close-wrapper`). Bind them with `v-bind="props"` on that one element: the click closes the
 * component, and `class` puts the element where the built-in button was.
 */
export interface CloseWrapperProps {
  type: 'button'
  class: string
  /** Only set when the close button's `label` option is: your element's own text names it otherwise */
  'aria-label'?: string
  /** Set by `focus="close"` (`BDialog`, `BDrawer`) */
  autofocus?: true
  onClick: (event: MouseEvent) => void
}

/**
 * Props for the title in the `header` slot of `BDialog` and `BDrawer`. Bind them with
 * `v-bind="props"` on the element that names the dialog: its `aria-labelledby` points to this `id`
 */
export interface HeaderTitleProps {
  id: string
}

export interface BDialogSlots {
  default?: (props: BDialogSlotsData) => any
  footer?: (props: BDialogSlotsData) => any
  /** Replaces the title and the close button. Bind `props` to your title: `<h2 v-bind="props">` */
  header?: (props: BDialogSlotsData & { props: HeaderTitleProps }) => any
  /** Fills the header close button */
  'header-close'?: (props: BDialogSlotsData) => any
  /** Replaces the header close button: bind `props` to your element */
  'header-close-wrapper'?: (props: BDialogSlotsData & { props: CloseWrapperProps }) => any
  title?: (props: BDialogSlotsData) => any
}

export interface BDialogActionsSlots {
  cancel?: (props: Record<string, never>) => any
  ok?: (props: Record<string, never>) => any
}

export interface BDrawerSlotsData extends Omit<ShowHideSlotsData, 'hide'> {
  /**
   * Hides with the given trigger (`hide('close')` is what the header close button does). Resolves
   * like `ShowHideSlotsData['hide']`
   */
  hide: (trigger?: string) => Promise<boolean | string>
  /**
   * `true` while the drawer renders in the page instead of sliding in: a `responsive` drawer at or
   * above its breakpoint, or a drawer in an expanded navbar. `false` on the server and until mounted
   */
  inline: boolean
  placement: DrawerPlacement
}

export interface BDrawerSlots {
  default?: (props: BDrawerSlotsData) => any
  footer?: (props: BDrawerSlotsData) => any
  /** Replaces the title and the close button. Bind `props` to your title: `<h2 v-bind="props">` */
  header?: (props: BDrawerSlotsData & { props: HeaderTitleProps }) => any
  /** Fills the header close button */
  'header-close'?: (props: BDrawerSlotsData) => any
  /** Replaces the header close button: bind `props` to your element */
  'header-close-wrapper'?: (props: BDrawerSlotsData & { props: CloseWrapperProps }) => any
  title?: (props: BDrawerSlotsData) => any
}

/**
 * Props for the element in the `activator` slot of `BPopover` and `BTooltip`. Bind them with
 * `v-bind="props"` on that one element: they carry its ref, the trigger listeners and the ARIA
 * attributes.
 */
export interface PopoverActivatorProps {
  ref: (el: Element | ComponentPublicInstance | null) => void
  'aria-describedby'?: string
  onClick?: (event: MouseEvent) => void
  onPointerenter?: (event: PointerEvent) => void
  onPointerleave?: (event: PointerEvent) => void
  onFocus?: (event: FocusEvent) => void
  onBlur?: (event: FocusEvent) => void
}

/** Scope of the `activator` slot of `BPopover` and `BTooltip` */
export interface BPopoverActivatorSlotsData extends ShowHideSlotsData {
  /** Bind with `v-bind="props"` on the element that opens the popover / tooltip */
  props: PopoverActivatorProps
}

export interface BPopoverSlots {
  default?: (props: ShowHideSlotsData) => any
  activator?: (props: BPopoverActivatorSlotsData) => any
  title?: (props: ShowHideSlotsData) => any
}

/** Slot scope of `BAlert` and `BToast` */
export interface DismissibleSlotsData extends Omit<ShowHideSlotsData, 'active'> {
  /** Whether the auto-dismiss countdown is running. `false` while it is paused */
  countdownActive: boolean
}

export interface BToastSlots {
  default?: (props: DismissibleSlotsData) => any
  title?: (props: DismissibleSlotsData) => any
  /** Fills the close button */
  close?: (props: DismissibleSlotsData) => any
  /** Replaces the close button: bind `props` to your element */
  'close-wrapper'?: (props: DismissibleSlotsData & { props: CloseWrapperProps }) => any
}

export type BAlertSlots = BToastSlots

/**
 * Props for the icon in `BAccordionItem`'s `icon` slot. The class sets its size, puts it at the end
 * of the header and turns it over while the item is open
 */
export interface AccordionIconProps {
  class: string
  'aria-hidden': 'true'
}

export type BAccordionItemSlots = {
  default?: (props: Record<string, never>) => any
  /** Replaces the chevron. Bind `props` on the icon: `<svg v-bind="props">` */
  icon?: (props: { visible: boolean; props: AccordionIconProps }) => any
  title?: (props: { visible: boolean }) => any
}

export type BComboboxSlots<Value = unknown> = {
  /** Replaces the dismiss icon of the default chips */
  'dismiss-icon'?: (props: { option: ComboboxOption<Value>; index: number }) => any
  /** A chip of `multiple` (editable). Bind `props` on the chip element: `<BChip v-bind="props">` */
  chip?: (props: {
    option: ComboboxOption<Value>
    index: number
    selected: boolean
    remove: () => boolean
    props: ComboboxChipProps
  }) => any
  /** The caret of the button combobox. Bind `props` on the icon: `<MyIcon v-bind="props" />` */
  caret?: (props: { props: ComboboxCaretProps }) => any
  /** Shown in the menu when no option matches the query */
  'no-results'?: (props: { query: string }) => any
  /** The content of an option: its text, or text and description */
  option?: (props: { option: ComboboxOption<Value>; selected: boolean; active: boolean }) => any
  /** The value text of the button combobox */
  value?: (props: { selected: ComboboxOption<Value>[] }) => any
}

export type BAccordionSlots = {
  default?: (props: Record<string, never>) => any
}

export type BStepperSlots = {
  default?: (props: Record<string, never>) => any
}

export type BStepperItemSlots = {
  default?: (props: Record<string, never>) => any
}

export type BAvatarSlots = {
  /** The text: initials, an icon. Replaces `text`; the image (`img` slot or `src`) wins over it */
  default?: (props: Record<string, never>) => any
  /** A custom image. Bind `props` on it: `<img v-bind="props" src="...">`. Wins over `src` */
  img?: (props: { props: AvatarImgProps }) => any
}
export type BAvatarGroupSlots = {
  default?: (props: Record<string, never>) => any
}

export type BBreadcrumbItemSlots = {
  default?: (props: Record<string, never>) => any
}

export type BBreadcrumbDividerSlots = {
  default?: (props: Record<string, never>) => any
}

export type BBreadcrumbSlots = {
  append?: (props: Record<string, never>) => any

  default?: (props: Record<string, never>) => any

  prepend?: (props: Record<string, never>) => any
  /** Content of the dividers rendered between `items`. Empty renders the default chevron */
  divider?: (props: Record<string, never>) => any
}

export type BBadgeSlots = {
  default?: (props: Record<string, never>) => any
}

/**
 * Props for the spinner in `BButton`'s `loading-spinner` slot: props of `BSpinner`. There is no
 * `label`: the button renders its loading text itself, visually hidden with `loadingFill`
 */
export interface ButtonSpinnerProps {
  small: boolean
}

export type BButtonSlots = {
  default?: (props: Record<string, never>) => any

  loading?: (props: Record<string, never>) => any

  /** Replaces the spinner. Bind `props` on a `BSpinner`: `<BSpinner v-bind="props" type="grow" />` */
  'loading-spinner'?: (props: { props: ButtonSpinnerProps }) => any
}

export type BButtonGroupSlots = {
  default?: (props: Record<string, never>) => any
}

export type BButtonToolbarSlots = {
  default?: (props: Record<string, never>) => any
}

/** Props for the image in the `img` slot of `BCard`: the class for its `imgPlacement` */
export interface CardImgSlotProps {
  class: string
}

export type BCardSlots = {
  default?: (props: Record<string, never>) => any

  footer?: (props: Record<string, never>) => any

  header?: (props: Record<string, never>) => any

  /** Replaces the image. Bind `props` on yours: `<img v-bind="props" src="...">` */
  img?: (props: { props: CardImgSlotProps }) => any
}

export type BCardBodySlots = {
  default?: (props: Record<string, never>) => any

  subtitle?: (props: Record<string, never>) => any

  title?: (props: Record<string, never>) => any
}

export type BCardGroupSlots = {
  default?: (props: Record<string, never>) => any
}

export type BCardSubtitleSlots = {
  default?: (props: Record<string, never>) => any
}

export type BCardTextSlots = {
  default?: (props: Record<string, never>) => any
}
export type BCardTitleSlots = {
  default?: (props: Record<string, never>) => any
}

export type BCarouselSlots = {
  controls?: (props: CarouselControlsSlotProps) => any
  default?: (props: Record<string, never>) => any
}

/** Props for the image in `BCarouselSlide`'s `img` slot: the classes that make it fill the slide */
export interface CarouselSlideImgProps {
  class: string
}

export type BCarouselSlideSlots = {
  default?: (props: Record<string, never>) => any
  /** Replaces the image. Bind `props` on yours: `<img v-bind="props" src="...">` */
  img?: (props: { props: CarouselSlideImgProps }) => any
}

export type BMenuSlots = {
  /** Replaces the toggle with your own element: bind `props` to it */
  activator?: (props: BMenuActivatorSlotsData) => any
  /** Content of the toggle. Default: `text` */
  'button-content'?: (props: Record<string, never>) => any
  default?: (props: ShowHideSlotsData) => any
}

/** Props for the icon in `BMenuItem`'s `icon` slot: the `.menu-item-icon` class */
export interface MenuItemIconProps {
  class: string
  'aria-hidden': 'true'
}

export type BMenuItemSlots = {
  default?: (props: Record<string, never>) => any
  /** Secondary text below the content (`.menu-item-description`) */
  description?: (props: Record<string, never>) => any
  /** An icon before the content. Bind `props` on it: `<svg v-bind="props">` */
  icon?: (props: { props: MenuItemIconProps }) => any
}

export type BFormSlots = {
  default?: (props: Record<string, never>) => any
}
/**
 * Props for the input in `BFormDatalist`'s `input` slot. Bind them with `v-bind="props"` on the
 * input: `list` connects it to the datalist.
 */
export interface DatalistInputProps {
  /** The `id` of the `<datalist>` */
  list: string
}

export type BFormDatalistSlots<Item = unknown, ValueKey extends PropertyKey = 'value'> = {
  default?: (props: Record<string, never>) => any

  first?: (props: Record<string, never>) => any

  /** The input that uses the options, before the `<datalist>`. Bind `props` on it: `<BFormInput v-bind="props" />` */
  input?: (props: { props: DatalistInputProps }) => any

  option?: (props: FormOptionSlotScope<Item, ValueKey>) => any
}
export type BFormFloatingLabelSlots = {
  /** The control. Bind `props` on it: `<BFormInput v-bind="props" />` */
  default?: (props: { props: FormFloatingLabelControlProps }) => any

  label?: (props: Record<string, never>) => any
}
/**
 * Props for the control in `BFormFloatingLabel`'s default slot. Bind them with `v-bind="props"` on
 * the control: `id` links it to the label.
 */
export interface FormFloatingLabelControlProps {
  id: string
}

export type BFormInvalidFeedbackSlots = {
  default?: (props: Record<string, never>) => any
}
export type BFormRowSlots = {
  default?: (props: Record<string, never>) => any
}
export type BFormTextSlots = {
  default?: (props: Record<string, never>) => any
}
export type BFormValidFeedbackSlots = {
  default?: (props: Record<string, never>) => any
}
export type BFormCheckboxSlots = {
  default?: (props: Record<string, never>) => any
  description?: (props: Record<string, never>) => any
}
export type BFormCheckboxGroupSlots<Item = CheckboxOption> = {
  default?: (props: Record<string, never>) => any

  first?: (props: Record<string, never>) => any

  option?: (props: FormOptionSlotScope<Item>) => any
}

export type BFormFileSlots = {
  label?: (props: Record<string, never>) => any
  /** Also shown while no file is selected (`files` is empty), instead of the `placeholder` slot */
  'file-name'?: (props: { files: readonly File[]; names: readonly string[] }) => any
  placeholder?: (props: Record<string, never>) => any
  /** Fills the text of the overlay shown while files are dragged over the control */
  'drop-placeholder'?: (props: Record<string, never>) => any
}

export type BFormFieldSlots = {
  'invalid-feedback'?: (props: Record<string, never>) => any
  'valid-feedback'?: (props: Record<string, never>) => any
  description?: (props: Record<string, never>) => any
  label?: (props: Record<string, never>) => any
  /** The control. Bind `props` on it: `<BFormInput v-bind="props" />` */
  default?: (props: { props: FormFieldControlProps; labelId: string }) => any
}

/**
 * Props for the control in `BFormField`'s default slot. Bind them with `v-bind="props"` on the
 * control: `id` links it to the field's label, and `aria-describedby` names the description and
 * the feedback that applies to the field's `state`.
 */
export interface FormFieldControlProps {
  id: string
  'aria-describedby': string | undefined
}

export type BFormGroupSlots = {
  /** The fields of the group */
  default?: (props: Record<string, never>) => any
  description?: (props: Record<string, never>) => any
  label?: (props: Record<string, never>) => any
}

export type BFormRadioSlots = {
  default?: (props: Record<string, never>) => any
  description?: (props: Record<string, never>) => any
}
export type BFormRadioGroupSlots<Item = RadioOption> = {
  default?: (props: Record<string, never>) => any

  first?: (props: Record<string, never>) => any

  option?: (props: FormOptionSlotScope<Item>) => any
}

/** Props for an icon in `BFormRating`'s default slot: they apply the `size` and `color` props */
export interface RatingIconProps {
  class: string | Record<string, boolean>
  width: string
  height: string
}

/** Props for the icon in `BFormRating`'s `icon-clear` slot */
export interface RatingClearIconProps {
  class: string
  /** The button around the icon has the name (the `clearLabel` prop) */
  'aria-hidden': 'true'
}

export type BFormRatingSlots = {
  /** Replaces the icon in the clear button. Bind `props` on yours: `<svg v-bind="props">` */
  'icon-clear'?: (props: { props: RatingClearIconProps }) => any
  /** Replaces the icon of a rating item. Bind `props` on yours: `<svg v-bind="props">` */
  default?: (props: {
    itemIndex: number
    isFilled: boolean
    isHalf: boolean
    props: RatingIconProps
  }) => any
}

export type BFormSelectSlots<Item = unknown> = {
  default?: (props: Record<string, never>) => any

  first?: (props: Record<string, never>) => any

  option?: (props: FormOptionSlotScope<Item>) => any
}

export type BFormSelectOptionSlots = {
  default?: (props: Record<string, never>) => any
}
export type BFormSelectOptionGroupSlots<Item = unknown> = {
  default?: (props: Record<string, never>) => any

  first?: (props: Record<string, never>) => any

  option?: (props: FormOptionSlotScope<Item>) => any
}

export type BFormAdornSlots = {
  default?: (props: Record<string, never>) => any

  end?: (props: Record<string, never>) => any

  start?: (props: Record<string, never>) => any
}

export type BInputGroupSlots = {
  append?: (props: Record<string, never>) => any

  default?: (props: Record<string, never>) => any

  prepend?: (props: Record<string, never>) => any
}

export type BInputGroupTextSlots = {
  default?: (props: Record<string, never>) => any
}

export type BListGroupSlots = {
  default?: (props: Record<string, never>) => any
}

export type BListGroupItemSlots = {
  default?: (props: Record<string, never>) => any
}

export type BNavSlots = {
  default?: (props: Record<string, never>) => any
}

export type BNavTextSlots = {
  default?: (props: Record<string, never>) => any
}

export type BNavbarSlots = {
  default?: (props: Record<string, never>) => any
}

export type BNavbarBrandSlots = {
  default?: (props: Record<string, never>) => any
}

export type BNavbarNavSlots = {
  default?: (props: Record<string, never>) => any
}

export type BPlaceholderCardSlots = {
  default?: (props: Record<string, never>) => any

  footer?: (props: Record<string, never>) => any

  header?: (props: Record<string, never>) => any

  /** Replaces the image. Bind `props` on yours: `<img v-bind="props" src="...">` */
  img?: (props: { props: CardImgSlotProps }) => any
}
export type BPlaceholderTableSlots = {
  default?: (props: Record<string, never>) => any

  tfoot?: (props: Record<string, never>) => any

  thead?: (props: Record<string, never>) => any
}
export type BPlaceholderWrapperSlots = {
  default?: (props: Record<string, never>) => any

  loading?: (props: Record<string, never>) => any
}

export type BProgressSlots = {
  default?: (props: Record<string, never>) => any
}

export type BProgressBarSlots = {
  default?: (props: Record<string, never>) => any
}
export type BSpinnerSlots = {
  label?: (props: Record<string, never>) => any
}

export type BTableSimpleSlots = {
  default?: (props: Record<string, never>) => any
}

export type BTbodySlots = {
  default?: (props: Record<string, never>) => any
}

export type BTdSlots = {
  default?: (props: Record<string, never>) => any
}

export type BTfootSlots = {
  default?: (props: Record<string, never>) => any
}

export type BThSlots = {
  default?: (props: Record<string, never>) => any
}

export type BTheadSlots = {
  default?: (props: Record<string, never>) => any
}

export type BTrSlots = {
  default?: (props: Record<string, never>) => any
}

export type BTabSlots = {
  default?: (props: Record<string, never>) => any

  title?: (props: Record<string, never>) => any
}

/**
 * Props for the element that replaces a `BFormSpinbutton` button (`increment-wrapper`,
 * `decrement-wrapper`). Bind them with `v-bind="props"` on that one element: the listeners step the
 * value and repeat while the element is held down.
 */
export interface SpinbuttonWrapperProps {
  type: 'button'
  tabindex: '-1'
  /** Set while the spinbutton is disabled or readonly */
  disabled?: true
  'aria-disabled'?: true
  'aria-controls': string
  'aria-keyshortcuts': 'ArrowUp' | 'ArrowDown'
  /** The `increment` / `decrement` text of the `labels` prop */
  'aria-label'?: string
  onMousedown: (event: MouseEvent) => void
  onTouchstart: (event: TouchEvent) => void
}

export type BFormSpinbuttonSlots = {
  /** Fills the decrement button */
  decrement?: (props: { hasFocus: boolean }) => any
  /** Replaces the decrement button: bind `props` to your element */
  'decrement-wrapper'?: (props: { hasFocus: boolean; props: SpinbuttonWrapperProps }) => any
  /** Fills the increment button */
  increment?: (props: { hasFocus: boolean }) => any
  /** Replaces the increment button: bind `props` to your element */
  'increment-wrapper'?: (props: { hasFocus: boolean; props: SpinbuttonWrapperProps }) => any
}

/**
 * Props for the element a `BCombobox` `chip` slot renders. Bind them with `v-bind="props"` on
 * that one element: `data-bs-chip-value` (keyboard navigation and clicks find the chip by it),
 * `tabindex`, `aria-pressed` and a `mousedown` listener.
 */
export interface ComboboxChipProps {
  'data-bs-chip-value': string
  tabindex: number
  'aria-pressed'?: 'true'
  /** Keeps Shift+click, which selects a range of chips, from highlighting their text */
  onMousedown: (event: MouseEvent) => void
}

/**
 * Props for the icon a `BCombobox` `caret` slot renders. Bind them with `v-bind="props"` on it
 */
export interface ComboboxCaretProps {
  class: string
  'aria-hidden': 'true'
}

/**
 * Props for the image in `BChip`'s `img` slot: the `.chip-img` class. Bind them with
 * `v-bind="props"` on the `<img>`
 */
export interface ChipImgProps {
  class: string
}

export type BChipSlots = {
  default?: (props: Record<string, never>) => any
  'dismiss-icon'?: (props: Record<string, never>) => any
  icon?: (props: Record<string, never>) => any
  /** Bind `props` on the image: `<img v-bind="props" src="...">` */
  img?: (props: { props: ChipImgProps }) => any
}

export type BLinkSlots = {
  default?: (props: Record<string, never>) => any
}

export type BNavFormSlots = {
  default?: (props: Record<string, never>) => any
}

export type BNavItemSlots = {
  default?: (props: Record<string, never>) => any

  after?: (props: Record<string, never>) => any
}

export type BNavItemMenuSlots = {
  /** Content of the toggle `button.nav-link`. Default: `text` */
  'button-content'?: (props: Record<string, never>) => any
  default?: (props: ShowHideSlotsData) => any
}

export type BNavOverflowSlots = {
  /** The `BNav` (or `BNavbarNav`) whose items overflow */
  default?: (props: Record<string, never>) => any
  /** Content of the More toggle, replacing the icon and `moreText` */
  'button-content'?: (props: { overflowCount: number }) => any
  /** Icon of the More toggle. Default: three dots */
  'more-icon'?: (props: Record<string, never>) => any
}

export type BNavbarDrawerSlots = BDrawerSlots

export type BNavbarToggleSlots = {
  /** `visible`: whether the `target` is shown */
  default?: (props: { visible: boolean }) => any
}

/** Props for the spinner in `BOverlay`'s `overlay` slot: the resolved `spinner` prop */
export interface OverlaySpinnerProps {
  type: SpinnerType
  color: BSpinnerProps['color']
  small: boolean
}

export type BOverlaySlots = {
  default?: (props: Record<string, never>) => any

  /** Replaces the spinner. Bind `props` on a `BSpinner`: `<BSpinner v-bind="props" />` */
  overlay?: (props: { props: OverlaySpinnerProps }) => any
}

/**
 * Props for the button that expands a table row. Bind them with `v-bind="expansion.props"` on that
 * one element
 */
export interface TableRowExpansionProps {
  'aria-expanded': 'true' | 'false'
  /** The id of the expansion row. Only set while that row is rendered */
  'aria-controls'?: string
  onClick: () => void
}

/** The expansion of the row a `cell()` or `row-expansion` slot belongs to */
export interface TableRowExpansion {
  /** Bind with `v-bind="expansion.props"` on the button that expands the row */
  readonly props: TableRowExpansionProps
  /** Expands or collapses the row. Takes no arguments, so `@click="expansion.toggle"` is safe */
  readonly toggle: () => void
  /** Whether the row is expanded */
  readonly visible: boolean
}

/**
 * The selection of the row a `cell()` or `row-expansion` slot of `BTable` belongs to. The functions
 * take no arguments and do nothing unless the table is `selectable`
 */
export interface TableRowSelection {
  /** Selects the row. In `single` mode it replaces the selection */
  readonly select: () => void
  readonly unselect: () => void
  /** Selects the row, or unselects it when it is selected */
  readonly toggle: () => void
  readonly selected: boolean
}

type EmptySlotScope<Item> = {
  /** The resolved `empty` prop: `text` and `filteredText`, with their defaults */
  empty: { text: string; filteredText: string }
  fields: TableField<Item>[]
  items: readonly Item[]
}

export interface BTableSlots<Item> extends Omit<
  BTableLiteSlots<Item>,
  // `BTable` fills `custom-body` itself, for the busy and empty rows
  | 'custom-body'
  | 'thead-top'
  | 'row-expansion'
  | `head(${string})`
  | `foot(${string})`
  | `cell(${string})`
> {
  // BTableLite
  'thead-top'?: (props: {
    columns: number
    fields: TableField<Item>[]
    /**
     * `true` when every item that `selectAllRows` selects is selected: the filtered items on all
     * pages. `false` for an empty table and when the table isn't `selectable`
     */
    allRowsSelected: boolean
    selectAllRows: () => void
    clearSelected: () => void
  }) => any

  [key: `head(${string})`]: (props: {
    label: string | undefined
    column: LiteralUnion<keyof Item>
    field: TableField<Item>
    /** `true` in the footer, which `foot-clone` fills with this slot when there is no `foot()` slot */
    isFoot: boolean
    /**
     * `true` when every item that `selectAllRows` selects is selected: the filtered items on all
     * pages. `false` for an empty table and when the table isn't `selectable`
     */
    allRowsSelected: boolean
    selectAllRows: () => void
    clearSelected: () => void
  }) => any

  [key: `cell(${string})`]: (props: {
    value: unknown
    unformatted: unknown
    index: number
    item: Item
    field: TableField<Item>
    items: readonly Item[]
    expansion: TableRowExpansion
    selection: TableRowSelection
  }) => any

  'row-expansion'?: (props: {
    item: Item
    expansion: TableRowExpansion
    fields: TableField<Item>[]
    index: number
    selection: TableRowSelection
  }) => any

  [key: `foot(${string})`]: (props: {
    label: string | undefined
    column: LiteralUnion<keyof Item>
    field: TableField<Item>
    isFoot: true
    /**
     * `true` when every item that `selectAllRows` selects is selected: the filtered items on all
     * pages. `false` for an empty table and when the table isn't `selectable`
     */
    allRowsSelected: boolean
    selectAllRows: () => void
    clearSelected: () => void
  }) => any

  // end btable slots

  'table-busy'?: (props: Record<string, never>) => any

  'empty-filtered'?: (props: EmptySlotScope<Item>) => any

  empty?: (props: EmptySlotScope<Item>) => any
}
export type BColSlots = {
  default?: (props: Record<string, never>) => any
}
export type BRowSlots = {
  default?: (props: Record<string, never>) => any
}
export type BGridSlots = {
  default?: (props: Record<string, never>) => any
}
export type BGridItemSlots = {
  default?: (props: Record<string, never>) => any
}
export type BContainerSlots = {
  default?: (props: Record<string, never>) => any
}

export type BTableLiteSlots<Item> = {
  'table-colgroup'?: (props: { fields: TableField<Item>[] }) => any

  'thead-top'?: (props: { columns: number; fields: TableField<Item>[] }) => any
  [key: `head(${string})`]: (props: {
    label: string | undefined
    column: LiteralUnion<keyof Item>
    field: TableField<Item>
    /** `true` in the footer, which `foot-clone` fills with this slot when there is no `foot()` slot */
    isFoot: boolean
  }) => any
  'thead-sub'?: (props: {
    items: readonly Item[]
    fields: TableField<Item>[]
    field: TableField<Item>
  }) => any
  'custom-body'?: (props: {
    fields: TableField<Item>[]
    items: readonly Item[]
    columns: number
  }) => any

  'top-row'?: (props: { columns: number; fields: TableField<Item>[] }) => any
  [key: `cell(${string})`]: (props: {
    value: unknown
    unformatted: unknown
    index: number
    item: Item
    field: TableField<Item>
    items: readonly Item[]
    expansion: TableRowExpansion
  }) => any
  'row-expansion'?: (props: {
    item: Item
    expansion: TableRowExpansion
    fields: TableField<Item>[]
    index: number
  }) => any

  'bottom-row'?: (props: { columns: number; fields: TableField<Item>[] }) => any

  [key: `foot(${string})`]: (props: {
    label: string | undefined
    column: LiteralUnion<keyof Item>
    field: TableField<Item>
    isFoot: true
  }) => any

  'custom-foot'?: (props: {
    fields: TableField<Item>[]
    items: readonly Item[]
    columns: number
  }) => any

  'table-caption'?: (props: Record<string, never>) => any
}

export type BTooltipSlots = BPopoverSlots

export type BCardHeadFootSlots = {
  default?: (props: Record<string, never>) => any
}

export type BCardFooterSlots = BCardHeadFootSlots
export type BCardHeaderSlots = BCardHeadFootSlots

export type BTabsSlots = {
  default?: (props: Record<string, never>) => any

  empty?: (props: Record<string, never>) => any

  'tabs-end'?: (props: Record<string, never>) => any

  'tabs-start'?: (props: Record<string, never>) => any
}

type BPaginatonSharedScope = {
  disabled: boolean
  page: number
  index: number
  active: boolean
  content: string | number
}

/**
 * Props for the element that replaces a `BPagination` button (`first-wrapper`, `prev-wrapper`,
 * `page-wrapper`, `next-wrapper`, `last-wrapper`). Bind them with `v-bind="props"` on that one
 * element: the click selects the page, and `class` styles it and lets the component find it to
 * restore focus.
 */
export interface PaginationWrapperProps {
  type: 'button'
  class: string
  /** The text from the `labels` prop, unless that is an empty string */
  'aria-label'?: string
  'aria-controls'?: string
  /** Only on the current page */
  'aria-current'?: 'page'
  /** `disabled`, `aria-disabled` and `tabindex` are only set while the control is disabled */
  disabled?: true
  'aria-disabled'?: true
  tabindex?: '-1'
  onClick: (event: MouseEvent) => void
}

/** Props for the element that replaces the `BPagination` ellipsis (`ellipsis-wrapper`) */
export interface PaginationEllipsisWrapperProps {
  class: string
}

type BPaginationWrapperScope = BPaginatonSharedScope & { props: PaginationWrapperProps }
export type BPaginationSlots = {
  /** Fills each page button */
  page?: (props: BPaginatonSharedScope) => any
  /** Replaces each page button: bind `props` to your element */
  'page-wrapper'?: (props: BPaginationWrapperScope) => any
  /** Fills the go-to-first-page button */
  first?: (props: BPaginatonSharedScope) => any
  /** Replaces the go-to-first-page button: bind `props` to your element */
  'first-wrapper'?: (props: BPaginationWrapperScope) => any
  /** Fills the go-to-previous-page button */
  prev?: (props: BPaginatonSharedScope) => any
  /** Replaces the go-to-previous-page button: bind `props` to your element */
  'prev-wrapper'?: (props: BPaginationWrapperScope) => any
  /** Fills the go-to-next-page button */
  next?: (props: BPaginatonSharedScope) => any
  /** Replaces the go-to-next-page button: bind `props` to your element */
  'next-wrapper'?: (props: BPaginationWrapperScope) => any
  /** Fills the go-to-last-page button */
  last?: (props: BPaginatonSharedScope) => any
  /** Replaces the go-to-last-page button: bind `props` to your element */
  'last-wrapper'?: (props: BPaginationWrapperScope) => any
  /** Fills the ellipsis */
  ellipsis?: (props: Record<string, never>) => any
  /** Replaces the ellipsis: bind `props` to your element */
  'ellipsis-wrapper'?: (props: { props: PaginationEllipsisWrapperProps }) => any
}

/** `MenuActivatorProps` for the `activator` slot of `BDatepicker`, whose popup is a dialog */
export type DatepickerActivatorProps = Omit<MenuActivatorProps, 'aria-haspopup'> & {
  'aria-haspopup': 'dialog'
}
export interface BDatepickerActivatorSlotsData extends Omit<BMenuActivatorSlotsData, 'props'> {
  /**
   * Bind with `v-bind="props"` on the element that opens the calendar. It wires the click and
   * keyboard handlers, `aria-haspopup`, `aria-expanded`, `aria-controls` and `.show`
   */
  props: DatepickerActivatorProps
  /** The selected dates, formatted */
  text: string
}
export type BDatepickerSlots = {
  /** Replaces the trigger: bind `props` to the element that opens the calendar */
  activator?: (props: BDatepickerActivatorSlotsData) => any
}
