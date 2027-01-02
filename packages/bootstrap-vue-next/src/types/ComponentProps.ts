import type {
  Boundary,
  Placement as FloatingPlacement,
  Middleware,
  Padding,
  RootBoundary,
  Strategy,
} from '@floating-ui/vue'
import type { Component, ComponentPublicInstance, TeleportProps } from 'vue'
import type { RouteLocationRaw } from 'vue-router'
import type { LinkTarget } from './LinkTarget'
import type {
  ButtonVariant,
  ColorBorderExtendables,
  ColorExtendables,
  ThemeColor,
} from './ColorTypes'
import type { AttrsValue, ClassValue } from './AnyValuedAttributes'
import type { CheckboxOptionRaw, CheckboxValue } from './CheckboxTypes'
import type { ButtonSize, Size } from './Size'
import type { AriaInvalid } from './AriaInvalid'
import type {
  FormValidate,
  Numberish,
  TeleporterProps,
  ValidationState,
  ValueOrCallBack,
} from './CommonTypes'
import type { CommonInputProps, FormDebounceOptions } from './FormCommonInputProps'
import type { RadioOption, RadioValue } from './RadioTypes'
import type { PasswordStrength, PasswordStrengthOptions } from './PasswordStrength'
import type { FormRangeTick } from './FormRangeTypes'
import type {
  ComboboxOption,
  ComplexSelectOptionRaw,
  SelectOptionRaw,
  SelectValue,
} from './SelectTypes'
import type {
  Breakpoint,
  ColsOffsetNumbers,
  ColsNumbers,
  ColsOrderNumbers,
  ColsValue,
  GridFlow,
  GridStartNumbers,
  GutterNumbers,
  Responsive,
  RowColsNumbers,
} from './BreakpointProps'
import type {
  AlignmentContent,
  AlignmentJustifyContent,
  AlignmentTextHorizontal,
  AlignmentVertical,
  CombinedPlacement,
  Placement,
  VerticalAlign,
} from './Alignment'
import type { RadiusElementExtendables } from './RadiusElement'
import type { SpinnerType } from './SpinnerType'
import type { AccordionSize } from './AccordionTypes'
import type { AvatarSize, AvatarStatus, AvatarVariant } from './AvatarTypes'
import type { BadgeVariant } from './BadgeTypes'
import type { CarouselEnds } from './CarouselTypes'
import type { PlaceholderAnimation, PlaceholderSize } from './PlaceholderTypes'
import type { DialogSize, DialogSlide } from './DialogTypes'
import type { DrawerPlacement } from './DrawerTypes'
import type { MenuAutoClose, MenuOffset } from './MenuTypes'
import type { TriggerDelay, Triggers } from './Triggers'
import type { ButtonType } from './ButtonType'
import type { LinkOpacity, LinkUnderline } from './LinkDecorators'
import type { GroupedOptionFields, OptionFields } from './OptionsTypes'
import type { HoverState } from './HoverState'
import type { BreadcrumbItemRaw } from './BreadcrumbTypes'
import type { TransitionMode } from './TransitionMode'
import type {
  BTableFilterFunction,
  BTableInitialSortDirection,
  BTableProvider,
  BTableSelectMode,
  BTableSortBy,
  BTableSortByComparerFunction,
  NoProviderTypes,
  TableField,
  TableFieldRaw,
  TablePrimaryKey,
  TableTrackedItem,
  TableRowType,
  TableThScope,
} from './TableTypes'
import type { PopoverPlacement } from './PopoverPlacement'
import type { InputType } from './InputType'
import type { BvnComponentDefaults } from './BootstrapVueOptions'
import type { OrchestratorArrayValue } from './ComponentOrchestratorTypes'
import type { SelectionKey } from './Tab'
import type {
  DatepickerDate,
  DatepickerDateFormat,
  DatepickerSelectionMode,
  DatepickerValue,
  DatepickerVcpOptions,
} from './DatepickerTypes'

export interface BAppProps {
  defaults?: BvnComponentDefaults & {
    /**
     * @hint Globally sets all props with the matching name
     */
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    global?: Record<string, any>
  }
  mergeDefaults?:
    | boolean
    | ((
        oldDefaults: BvnComponentDefaults,
        newDefaults: BvnComponentDefaults,
      ) => BvnComponentDefaults)
  teleportTo?: TeleportProps['to']
  noOrchestrator?: boolean
  appendToast?: boolean
}

export interface BAspectProps {
  tag?: string
  aspect?: string | number
}

export interface BOrchestratorProps {
  noPopovers?: boolean
  noToasts?: boolean
  noDialogs?: boolean
  appendToast?: boolean
  teleportTo?: TeleportProps['to']
  filter?: (item: OrchestratorArrayValue) => boolean
}

export interface BLinkProps {
  color?: ColorExtendables | null
  active?: boolean
  activeClass?: string
  disabled?: boolean
  exactActiveClass?: string
  /**
   * Lifts the link and deepens its shadow on hover and keyboard focus (`.hover-lift`). Only `BLink`
   * and `BButton` take it: the other components built on `BLink` omit it
   */
  hoverLift?: boolean
  href?: string
  icon?: boolean | 'hover'
  noRel?: boolean
  opacity?: HoverState<LinkOpacity>
  prefetch?: boolean
  prefetchOn?: Partial<{
    visibility: boolean
    interaction: boolean
  }>
  prefetchedClass?: ClassValue
  rel?: string
  replace?: boolean
  routerComponentName?: string | Component
  stretched?: boolean
  target?: LinkTarget
  to?: RouteLocationRaw
  underline?: LinkUnderline
}

export type LinkUnderlineProps = Pick<BLinkProps, 'underline'>
export type LinkOpacityProps = Pick<BLinkProps, 'opacity'>
export type LinkIconProps = Pick<BLinkProps, 'icon'>
export type LinkThemeProps = Pick<BLinkProps, 'color'>

/**
 * The model value is inferred from `Options`, as `BFormSelect`'s; `AllowCustom` widens it by
 * `string` when `allowCustom` may be `true`
 */
export interface BComboboxProps<
  Options extends readonly (object | string | number | boolean)[] = readonly (
    | object
    | string
    | number
    | boolean
  )[],
  AllowCustom extends boolean = boolean,
> {
  /** Accept typed values that match no option (Enter, `separator`, `createOnBlur`). Editable only */
  allowCustom?: AllowCustom & boolean
  ariaInvalid?: AriaInvalid
  autofocus?: boolean
  boundary?: Boundary | RootBoundary
  /** Renders the button combobox (`button.combobox-toggle`) instead of the editable input */
  button?: boolean
  /** With `allowCustom`, adds the typed text when the input loses focus */
  createOnBlur?: boolean
  disabled?: boolean
  /** The chip dismiss button's label, followed by the option text */
  dismissLabel?: string
  fields?: GroupedOptionFields
  /**
   * Which options match the query. `false` shows every option (filter them yourself, e.g. on a
   * server, through `v-model:query`). Default: a case-insensitive match on the text and description
   */
  filter?: false | ((option: ComboboxOption, query: string) => boolean)
  form?: string
  id?: string
  /** Attributes for the editable input */
  inputAttrs?: Readonly<AttrsValue>
  /** The most values `multiple` accepts */
  maxItems?: number | null
  menuAttrs?: Readonly<AttrsValue>
  modelValue?: unknown
  multiple?: boolean
  /** The value text of a button combobox with more than one value, and the editable status text */
  multipleText?: (count: number) => string
  name?: string
  noResultsText?: string
  noTransition?: boolean
  offset?: MenuOffset
  /** Whether the menu is open (`v-model:open`) */
  open?: boolean
  options?: Options
  placeholder?: string
  placement?: FloatingPlacement
  required?: boolean
  /** Adds a search input to the menu of a button combobox */
  search?: boolean
  searchAttrs?: Readonly<AttrsValue>
  /** Ignores diacritics when filtering (`é` matches `e`) */
  searchNormalize?: boolean
  searchPlaceholder?: string
  /** With `allowCustom`, splits typed and pasted text into several values */
  separator?: string | null
  size?: Size
  state?: ValidationState
  teleportTo?: BMenuProps['teleportTo']
}

export type OtpType = 'numeric' | 'alphanumeric' | 'alpha'

export interface BFormOtpProps {
  ariaInvalid?: AriaInvalid
  ariaLabel?: string
  autofocus?: boolean
  badgeSpace?: boolean
  connected?: boolean
  disabled?: boolean
  form?: string
  groups?: readonly number[]
  id?: string
  length?: Numberish
  mask?: boolean
  minlength?: Numberish
  modelValue?: string | null
  name?: string
  pasteTransformer?: (text: string) => string
  placeholder?: string
  readonly?: boolean
  required?: boolean
  separator?: string
  size?: Size
  state?: ValidationState
  type?: OtpType
  wrapperAttrs?: Readonly<AttrsValue>
}

/**
 * The `v-model` of `BAccordion`: the keys of the open items (each item's `value`, else its `id`). An
 * array when `free` is `true`, else one key
 */
export type AccordionModelValue<Free extends boolean = boolean> = Free extends true
  ? readonly SelectionKey[]
  : SelectionKey

export interface BAccordionProps<Free extends boolean = boolean> {
  color?: Pick<ColorExtendables, 'theme'> | null
  flush?: boolean
  free?: Free
  gap?: boolean
  id?: string
  lazy?: boolean
  modelValue?: AccordionModelValue<Free>
  name?: string
  noTransition?: boolean
  size?: AccordionSize
}

export interface BAccordionItemProps {
  bodyAttrs?: Readonly<AttrsValue>
  headerAttrs?: Readonly<AttrsValue>
  id?: string
  lazy?: boolean
  noTransition?: boolean
  /**
   * Opens or closes a standalone item: its initial state, then applied again when the value changes.
   * The user can still toggle the item. No effect inside a BAccordion, whose `v-model` decides
   */
  open?: boolean
  title?: string
  /**
   * The key the BAccordion `v-model` holds when this item is open. Without it, the item's `id`
   * (explicit or generated). Unique within its BAccordion
   */
  value?: SelectionKey
}

export type BMenuDividerProps = Record<string, never>

export interface BMenuHeaderProps {
  tag?: string
  text?: string
}

export interface BMenuItemProps extends Omit<BLinkProps, 'color' | 'hoverLift'> {
  /** Only `theme` applies to menu items (`theme-*` on `.menu-item`) */
  color?: Pick<ColorExtendables, 'theme'> | null
  /** Secondary text below the item's content (`.menu-item-description`) */
  description?: string
  /**
   * `true` marks the item selected (`.selected`). Any boolean renders the `.menu-item-check`
   * mark, which is only visible while selected, and the matching ARIA state (`aria-pressed`,
   * `aria-checked` for checkbox / radio item roles, `aria-current` on links). Leave it unset for
   * items that are never selectable
   */
  selected?: boolean
  /** The item's content when the default slot is not used */
  text?: string
}

export interface BSubmenuProps {
  /**
   * Label of the Back item that closes the submenu when submenus stack (below `sm`, or in a
   * scrolling menu). Default: `'Back'`
   */
  backText?: string
  /** Overrides the menu's `submenuDelay` for this submenu */
  delay?: TriggerDelay
  disabled?: boolean
  /** ID of the trigger. The nested menu gets `${id}-menu` */
  id?: string
  /** Attributes for the nested `.menu` element */
  menuAttrs?: Readonly<AttrsValue>
  /** Content of the trigger when the `button-content` slot is not used */
  text?: string
  /** Overrides the menu's `submenuTriggers` for this submenu (`null`: no trigger; unset: the menu's) */
  triggers?: Readonly<Triggers<'click' | 'hover'>>
}

export interface BMenuTextProps {
  tag?: string
  text?: string
}

export interface BFormFloatingLabelProps {
  alwaysFloat?: boolean
  label?: string
  /** The control's id. The label points to it, and the default slot's `props` carry it */
  labelFor?: string
}

export interface BFormRowProps {
  tag?: string
}

export interface BFormTextProps {
  id?: string
  inline?: boolean
  tag?: string
  text?: string
  color?: Pick<ColorExtendables, 'fg'> | null
}

export interface BFormCheckboxProps {
  ariaLabel?: string
  ariaLabelledby?: string
  autofocus?: boolean
  button?: boolean
  buttonColor?: ColorExtendables
  buttonVariant?: ButtonVariant | null
  card?: boolean
  color?: ColorExtendables
  description?: string
  disabled?: boolean
  form?: string
  id?: string
  indeterminate?: boolean
  modelValue?: CheckboxValue | readonly CheckboxValue[]
  name?: string
  plain?: boolean
  required?: boolean
  size?: Size
  state?: ValidationState
  switch?: boolean
  uncheckedValue?: CheckboxValue
  wrapperAttrs?: Readonly<AttrsValue>
  inputAttrs?: Readonly<AttrsValue>
  // Since the compiler-sfc doesn't crawl external filed, the redundant string/boolean union is
  // necessary to tell it that we don't want it to follow Boolean casting rules
  // https://vuejs.org/guide/components/props.html#boolean-casting which would cast the empty
  // string to true
  value?: string | boolean | CheckboxValue
}

// Base props (non-generic)
export interface BFormCheckboxGroupBaseProps {
  buttonColor?: ColorExtendables
  id?: string
  name?: string
  size?: Size
  state?: ValidationState
  buttonVariant?: ButtonVariant | null
  buttons?: boolean
  stacked?: boolean
  disabled?: boolean
  required?: boolean
  autofocus?: boolean
  form?: string
  ariaInvalid?: AriaInvalid
  plain?: boolean
  switches?: boolean
  options: CheckboxOptionRaw[] // Already normalized
}

// Wrapper props (generic, type-safe options and modelValue)
// Uses Options array generic to extract union of values for strong typing
//
// Options can be:
// - Primitives: ['red', 'green', 'blue'] → modelValue: ('red'|'green'|'blue')[]
// - Objects: [{value: 1, text: 'One'}, ...] → modelValue: (1|2|...)[]
// - Use 'as const' for literal type inference
//
// If Options is a complex object without a 'value' field, use computed mapping to standard format
export interface BFormCheckboxGroupProps<
  Options extends readonly (object | string | number | boolean)[] = readonly (
    | object
    | string
    | number
    | boolean
  )[],
> {
  buttonColor?: ColorExtendables
  // Options array - generic parameter captures the specific array type
  options?: Options
  fields?: OptionFields

  // All base props (inherited)
  id?: string
  // Strongly typed based on Options array - extraction happens in component
  modelValue?: unknown[] | undefined
  name?: string
  size?: Size
  state?: ValidationState
  buttonVariant?: ButtonVariant | null
  buttons?: boolean
  stacked?: boolean
  disabled?: boolean
  required?: boolean
  autofocus?: boolean
  form?: string
  ariaInvalid?: AriaInvalid
  plain?: boolean
  switches?: boolean
}

// BFormDatalist base props (non-generic, uses raw options)
export interface BFormDatalistBaseProps {
  disabled?: boolean
  id?: string
  options?: readonly (string | number | Record<string, unknown>)[] | SelectOptionRaw[]
  fields?: OptionFields
}

// BFormDatalist wrapper props (generic, type-safe options)
export interface BFormDatalistProps<
  Item = Record<string, unknown> | string | number | boolean,
  ValueKey extends (Item extends Record<string, unknown> ? keyof Item : string) =
    Item extends Record<string, unknown> ? keyof Item : never,
> {
  disabled?: boolean
  id?: string
  options?: readonly (Item | string | number)[]
  fields?: {
    text?: keyof Item & string
    value?: ValueKey
    disabled?: keyof Item & string
  }
}

export interface BFormFileProps {
  ariaLabel?: string
  ariaLabelledby?: string
  /**
   * Serves the purpose of adding a custom message, as well as i18n support
   */
  ariaLiveFormatter?: (files: readonly File[]) => string
  accept?: string | readonly string[]
  autofocus?: boolean
  browseText?: string
  capture?: 'user' | 'environment'
  directory?: boolean
  disabled?: boolean
  dropPlaceholder?: string
  /**
   * Serves the purpose of adding a custom message, as well as i18n support
   */
  fileNameFormatter?: (files: readonly File[]) => string
  form?: string
  id?: string
  label?: string
  labelAttrs?: Readonly<AttrsValue>
  modelValue?: readonly File[] | File | null
  multiple?: boolean
  name?: string
  noButton?: boolean
  noDrop?: boolean
  plain?: boolean
  placeholder?: string
  required?: boolean
  showFileNames?: boolean
  size?: Size
  state?: ValidationState
}

export interface BFormInputProps extends CommonInputProps {
  caret?: boolean
  max?: Numberish
  min?: Numberish
  step?: Numberish
  type?: InputType
}

export interface BFormRadioProps {
  ariaLabel?: string
  ariaLabelledby?: string
  autofocus?: boolean
  button?: boolean
  buttonColor?: ColorExtendables
  buttonVariant?: ButtonVariant | null
  card?: boolean
  color?: ColorExtendables
  description?: string
  disabled?: boolean
  form?: string
  id?: string
  modelValue?: RadioValue
  name?: string
  plain?: boolean
  required?: boolean
  size?: Size
  state?: ValidationState
  value?: RadioValue
}

/**
 * Props for BFormRadioGroupBase - internal non-generic component.
 * Accepts normalized RadioOption[] instead of generic options.
 * Users should use BFormRadioGroup (the type-safe wrapper) instead.
 * @internal
 */
export interface BFormRadioGroupBaseProps {
  ariaInvalid?: AriaInvalid
  autofocus?: boolean
  buttonColor?: ColorExtendables
  buttonVariant?: ButtonVariant | null
  buttons?: boolean
  disabled?: boolean
  form?: string
  id?: string
  modelValue?: RadioValue
  name?: string
  options?: readonly RadioOption[]
  plain?: boolean
  required?: boolean
  size?: Size
  stacked?: boolean
  state?: ValidationState
}

/**
 * Props for BFormRadioGroup - type-safe generic wrapper component.
 * Provides compile-time type safety for options array and modelValue.
 *
 * Uses Options array generic to provide strong typing for modelValue in core cases:
 * - Primitive arrays: modelValue is union of those primitives
 * - Object arrays with {value} field: modelValue is union of value types
 * - Use 'as const' on options array for literal type inference
 *
 * For custom field names (valueField/textField), type extraction falls back to `unknown`
 * since the generic only inspects the literal `value` key. Use computed mapping to
 * standard `{value, text}` format for full type safety with custom-shaped objects.
 */
export interface BFormRadioGroupProps<
  Options extends readonly (object | string | number | boolean)[] = readonly (
    | object
    | string
    | number
    | boolean
  )[],
> {
  ariaInvalid?: AriaInvalid
  autofocus?: boolean
  buttonColor?: ColorExtendables
  buttonVariant?: ButtonVariant | null
  buttons?: boolean
  disabled?: boolean
  form?: string
  id?: string
  // Strongly typed based on Options array - extraction happens in component
  modelValue?: unknown | undefined
  name?: string
  // Options array - generic parameter captures the specific array type
  options?: Options
  plain?: boolean
  required?: boolean
  size?: Size
  stacked?: boolean
  state?: ValidationState
  fields?: OptionFields
}
export interface BFormRangeProps {
  ariaInvalid?: AriaInvalid
  bubble?: boolean
  color?: Pick<ColorExtendables, 'theme'> | null
  disabled?: boolean
  form?: string
  formatter?: (value: number) => string
  id?: string
  max?: Numberish
  min?: Numberish
  modelValue?: number
  name?: string
  required?: boolean
  state?: ValidationState
  step?: Numberish
  ticks?: readonly FormRangeTick[]
  wrapperAttrs?: Readonly<AttrsValue>
}

export interface BFormStrengthProps {
  bar?: boolean
  messages?: Partial<Record<PasswordStrength, string>>
  minLength?: number
  scorer?: PasswordStrengthOptions['scorer']
  segmentAttrs?: Readonly<AttrsValue>
  showText?: boolean
  textAttrs?: Readonly<AttrsValue>
  thresholds?: PasswordStrengthOptions['thresholds']
  value?: string
  weights?: PasswordStrengthOptions['weights']
}

export interface BFormRatingProps {
  clearLabel?: string
  color?: ColorExtendables | null
  id?: string
  inline?: boolean
  labelValueCurrent?: (current: number, max: number) => string
  locale?: string
  modelValue?: number
  noBorder?: boolean
  precision?: number
  readonly?: boolean
  disabled?: boolean
  form?: string
  name?: string
  showClear?: boolean
  showValue?: boolean
  showValueMax?: boolean
  size?: Size
  length?: Numberish
}

// BFormSelect base props (non-generic, uses raw options)
export interface BFormSelectBaseProps {
  ariaInvalid?: AriaInvalid
  autofocus?: boolean
  disabled?: boolean
  form?: string
  id?: string
  modelValue?: SelectValue
  multiple?: boolean
  name?: string
  options?:
    | readonly (string | number | Record<string, unknown>)[]
    | readonly SelectOptionRaw[]
    | readonly ComplexSelectOptionRaw[]
  required?: boolean
  selectSize?: Numberish
  size?: Size
  state?: ValidationState
  fields?: GroupedOptionFields
}

// BFormSelect wrapper props (generic, type-safe options and modelValue)
// Uses Options array generic to extract union of values for strong typing
//
// Options can be:
// - Primitives: ['red', 'green', 'blue'] → modelValue: 'red'|'green'|'blue' (or array if multiple)
// - Objects: [{value: 1, text: 'One'}, ...] → modelValue: 1|2|... (or array if multiple)
// - Use 'as const' for literal type inference
//
// If Options is a complex object without a 'value' field, use computed mapping to standard format
export interface BFormSelectProps<
  Options extends readonly (object | string | number | boolean)[] = readonly (
    | object
    | string
    | number
    | boolean
  )[],
> {
  ariaInvalid?: AriaInvalid
  autofocus?: boolean
  disabled?: boolean
  form?: string
  id?: string
  // Strongly typed based on Options array - extraction happens in component
  modelValue?: unknown | unknown[] | null
  multiple?: boolean
  name?: string
  // Options array - generic parameter captures the specific array type
  options?: Options
  required?: boolean
  selectSize?: Numberish
  size?: Size
  state?: ValidationState
  fields?: GroupedOptionFields
}

export interface BFormSelectOptionProps<T> {
  disabled?: boolean
  value?: T
}

export interface BFormSelectOptionGroupProps<
  Options extends readonly unknown[] = readonly unknown[],
> {
  label?: string
  options?: Options
  fields?: OptionFields
}

export interface BFormSpinbuttonProps {
  ariaControls?: string
  ariaLabel?: string
  disabled?: boolean
  form?: string
  formatterFn?: (value: number) => string
  id?: string
  inline?: boolean
  labels?: { increment?: string; decrement?: string }
  locale?: string
  max?: Numberish
  min?: Numberish
  modelValue?: number | null
  name?: string
  placeholder?: string
  readonly?: boolean
  repeat?: {
    delay?: Numberish
    interval?: Numberish
    threshold?: Numberish
    stepMultiplier?: Numberish
  }
  required?: boolean
  size?: Size
  state?: ValidationState
  step?: Numberish
  vertical?: boolean
  wrap?: boolean
}

export interface BChipProps {
  active?: boolean
  color?: ColorExtendables | null
  disabled?: boolean
  dismissLabel?: string
  dismissible?: boolean
  id?: string
  tag?: string
  value?: string
}

export interface BFormTextareaProps extends CommonInputProps {
  noResize?: boolean
  rows?: Numberish
  wrap?: string
  noAutoShrink?: boolean
  maxRows?: Numberish
}

export interface BFormAdornProps {
  endText?: string
  size?: Size
  startText?: string
  tag?: string
}

export interface BInputGroupProps {
  append?: string
  id?: string
  prepend?: string
  size?: Size
  tag?: string
}

export interface BInputGroupTextProps {
  tag?: string
  text?: string
}

export interface BListGroupProps {
  flush?: boolean
  horizontal?: boolean | Breakpoint
  numbered?: boolean
  tag?: string
}

export interface BListGroupItemProps extends Omit<BLinkProps, 'hoverLift'> {
  action?: boolean
  button?: boolean
  tag?: string
}

export interface BNavProps {
  align?: AlignmentJustifyContent
  cardHeader?: boolean
  fill?: boolean
  justified?: boolean
  pills?: boolean
  small?: boolean
  tabs?: boolean
  tag?: string
  underline?: boolean
  vertical?: boolean
}

export interface BNavFormProps extends BFormProps {
  role?: string
  wrapperAttrs?: Readonly<AttrsValue>
  formAttrs?: Readonly<AttrsValue>
}

export interface BNavItemProps extends Omit<BLinkProps, 'hoverLift'> {
  /** Inside `BNavOverflow`: the item never moves to the More menu (`.nav-overflow-keep`) */
  keep?: boolean
  linkAttrs?: Readonly<AttrsValue>
}

/** A nav item that opens a menu. The toggle is a `button.nav-link`, so `BMenu`'s button styling props don't apply */
export interface BNavItemMenuProps extends Omit<BMenuProps, 'color' | 'size' | 'variant'> {
  /** Inside `BNavOverflow`: the item never moves to the More menu (`.nav-overflow-keep`) */
  keep?: boolean
  /** Attributes for the toggle `button.nav-link`. Fallthrough attributes go to the `li.nav-item` */
  toggleAttrs?: Readonly<AttrsValue>
}

/**
 * Bootstrap v6 Nav overflow (the Priority+ pattern): wraps a `BNav` (or `BNavbarNav`) and moves the
 * items that don't fit into a "More" menu
 */
export interface BNavOverflowProps {
  /**
   * Below this wrapper width every item except `keep` ones moves to the More menu: pixels, or a
   * breakpoint name. `0` turns it off
   */
  collapseBelow?: number | Breakpoint
  /** Position of the icon in the More toggle, before or after `moreText` */
  iconPlacement?: 'start' | 'end'
  /** Attributes for the More menu (`.nav-overflow-menu.menu`) */
  menuAttrs?: Readonly<AttrsValue>
  /** Placement of the More menu */
  menuPlacement?: FloatingPlacement
  /** Positioning strategy of the More menu: `'fixed'` escapes an ancestor that clips it */
  menuStrategy?: Strategy
  /** Text of the More toggle. `''` renders the icon only, named `aria-label="More"` */
  moreText?: string
  /** Least number of items kept visible before items overflow */
  threshold?: number
  /** Attributes for the More toggle (`button.nav-link.nav-overflow-toggle`) */
  toggleAttrs?: Readonly<AttrsValue>
}

export interface BNavTextProps {
  text?: string
}

export interface BNavbarProps {
  color?: ColorExtendables | null
  container?: boolean | 'fluid' | Breakpoint
  expand?: boolean | Breakpoint
  fixed?: Extract<Placement, 'top' | 'bottom'>
  sticky?: Extract<Placement, 'top' | 'bottom'>
  tag?: string
  translucent?: boolean
}

export interface BNavbarBrandProps extends Omit<BLinkProps, 'hoverLift'> {
  tag?: string
}

export interface BNavbarNavProps {
  align?: AlignmentJustifyContent
  fill?: boolean
  justified?: boolean
  small?: boolean
  tag?: string
}

/**
 * A `BDrawer` with the navbar defaults: a plain `.drawer` (no `responsive`), never lazy,
 * `placement` `'end'`
 */
export type BNavbarDrawerProps = Omit<BDrawerProps, 'lazy' | 'responsive' | 'unmountLazy'>

export interface BNavbarToggleProps {
  disabled?: boolean
  label?: string
  target?: string
}

/** The default spinner of an overlay: its color, size and type */
export interface OverlaySpinnerOptions {
  color?: BSpinnerProps['color']
  small?: boolean
  type?: SpinnerType
}

/** A built-in close button: its content, accessible label, color, button variant and attributes */
export interface CloseButtonOptions {
  content?: string
  label?: string
  color?: ColorExtendables
  variant?: ButtonVariant | null
  attrs?: Readonly<AttrsValue>
}

export interface BDrawerProps extends ShowHideProps {
  /**
   * `true` closes on a backdrop click, `'static'` bounces instead. `false` ignores the click, and
   * with `scroll` opens a non-modal drawer
   */
  backdrop?: boolean | 'static'
  bodyAttrs?: Readonly<AttrsValue>
  /** Autofocus the header close button */
  focus?: 'close'
  footerAttrs?: Readonly<AttrsValue>
  headerAttrs?: Readonly<AttrsValue>
  headerClose?: Pick<CloseButtonOptions, 'label' | 'attrs'>
  id?: string
  /** Escape closes the drawer. `false` bounces instead */
  keyboard?: boolean
  modelValue?: boolean
  noHeader?: boolean
  noHeaderClose?: boolean
  placement?: DrawerPlacement
  /** Below this breakpoint it is a drawer; at and above it, its content renders inline */
  responsive?: Breakpoint
  /** Keep the page scrollable while open. Without `backdrop`, the drawer is non-modal */
  scroll?: boolean
  /** Flush to the edge, without inset or radius (`.drawer-sheet`) */
  sheet?: boolean
  title?: string
  titleAttrs?: Readonly<AttrsValue>
  translucent?: boolean
}

export interface BOverlayProps extends RadiusElementExtendables {
  bgCss?: string
  blur?: string | null
  color?: Pick<ColorExtendables, 'bg'> | null
  fixed?: boolean
  noCenter?: boolean
  noTransition?: boolean
  noSpinner?: boolean
  noWrap?: boolean
  opacity?: Numberish
  overlayTag?: string
  show?: boolean
  spinner?: OverlaySpinnerOptions
  wrapTag?: string
  zIndex?: Numberish
}

/** A pagination button: its text and attributes */
export interface PaginationButtonOptions {
  text?: string
  attrs?: Readonly<AttrsValue>
}

/** The first or last pagination button; `number` shows the page number instead of the text */
export interface PaginationEndButtonOptions extends PaginationButtonOptions {
  number?: boolean
}

export interface BPaginationProps {
  ellipsis?: PaginationButtonOptions
  first?: PaginationEndButtonOptions
  labels?: {
    firstPage?: string
    prevPage?: string
    nextPage?: string
    lastPage?: string
    page?: string
  }
  last?: PaginationEndButtonOptions
  next?: PaginationButtonOptions
  prev?: PaginationButtonOptions
  align?: AlignmentJustifyContent | 'fill'
  ariaControls?: string
  ariaLabel?: string
  disabled?: boolean
  noEllipsis?: boolean
  noGotoEndButtons?: boolean
  limit?: Numberish
  listAttrs?: Readonly<AttrsValue>
  modelValue?: Numberish
  pageAttrs?: Readonly<AttrsValue>
  perPage?: Numberish
  pills?: boolean
  size?: Size
  color?: Pick<ColorExtendables, 'theme'> | null
  totalRows?: Numberish
}

export interface BPlaceholderProps {
  animation?: PlaceholderAnimation
  cols?: Numberish
  size?: PlaceholderSize
  tag?: string
  color?: Pick<ColorExtendables, 'bg' | 'fg'> | null
  width?: Numberish
  wrapperTag?: string
}

export interface BPlaceholderButtonProps {
  animation?: PlaceholderAnimation
  color?: ColorExtendables | null
  cols?: Numberish
  tag?: string
  width?: Numberish
}

export interface BPlaceholderCardProps {
  animation?: PlaceholderAnimation
  color?: ColorExtendables | null
  footerAnimation?: PlaceholderAnimation
  footerColor?: ColorExtendables
  footerSize?: PlaceholderSize
  footerWidth?: Numberish
  headerAnimation?: PlaceholderAnimation
  headerColor?: ColorExtendables
  headerSize?: PlaceholderSize
  headerWidth?: Numberish
  imgBlankColor?: string
  imgPlacement?: Extract<Placement, 'top' | 'bottom'>
  imgHeight?: Numberish
  imgSrc?: string
  noButton?: boolean
  noFooter?: boolean
  noHeader?: boolean
  noImg?: boolean
  size?: PlaceholderSize
}

export interface BPlaceholderTableProps {
  animation?: PlaceholderAnimation
  cellWidth?: Numberish
  color?: ColorExtendables | null
  columns?: Numberish
  footerAnimation?: PlaceholderAnimation
  footerCellWidth?: Numberish
  footerColor?: ColorExtendables
  footerColumns?: Numberish
  footerSize?: PlaceholderSize
  headerAnimation?: PlaceholderAnimation
  headerCellWidth?: Numberish
  headerColor?: ColorExtendables
  headerColumns?: Numberish
  headerSize?: PlaceholderSize
  noHeader?: boolean
  rows?: Numberish
  showFooter?: boolean
  size?: PlaceholderSize
}

export interface BPlaceholderWrapperProps {
  loading?: boolean
}

export interface BProgressProps extends Omit<BProgressBarProps, 'label'> {
  height?: string
}

export interface BTabProps {
  buttonId?: string
  disabled?: boolean
  /** Bootstrap `data-bs-hash`: activate this tab when the URL fragment is the pane's `id` */
  hash?: boolean
  id?: string
  lazy?: boolean
  unmountLazy?: boolean
  noBody?: boolean
  tag?: string
  title?: string
  titleItemAttrs?: Readonly<AttrsValue>
  titleLinkAttrs?: Readonly<AttrsValue>
  /**
   * The key the BTabs `v-model` holds when this tab is active. Without it, the tab's `id` (explicit or
   * generated). Unique within its BTabs
   */
  value?: SelectionKey
}

export interface BTabsProps {
  activeNavLinkAttrs?: Readonly<AttrsValue>
  activeTabAttrs?: Readonly<AttrsValue>
  align?: AlignmentJustifyContent
  card?: boolean
  contentAttrs?: Readonly<AttrsValue>
  end?: boolean
  fill?: boolean
  /** Bootstrap `data-bs-hash` for every pane: activate the tab whose pane `id` is the URL fragment */
  hash?: boolean
  id?: string
  inactiveNavLinkAttrs?: Readonly<AttrsValue>
  inactiveTabAttrs?: Readonly<AttrsValue>
  justified?: boolean
  lazy?: boolean
  /** The active tab's `value`, else its `id` (generated for a tab without one) */
  modelValue?: SelectionKey
  navAttrs?: Readonly<AttrsValue>
  navLinkAttrs?: Readonly<AttrsValue>
  navWrapperAttrs?: Readonly<AttrsValue>
  noTransition?: boolean
  noKeyNav?: boolean
  noNavStyle?: boolean
  pills?: boolean
  small?: boolean
  tag?: string
  tabAttrs?: Readonly<AttrsValue>
  underline?: boolean
  vertical?: boolean
}

export interface BCollapseProps extends ShowHideProps {
  /** Bootstrap `data-bs-hash`: show when the URL fragment is the collapse's `id` */
  hash?: boolean
  horizontal?: boolean
  id?: string
  modelValue?: boolean
  tag?: string
}

export interface BContainerProps {
  fluid?: boolean | Breakpoint
  gutterX?: Responsive<GutterNumbers>
  gutterY?: Responsive<GutterNumbers>
  tag?: string
}

export interface BStepperProps {
  horizontal?: boolean | Breakpoint
  modelValue?: number
  overflow?: boolean
  tag?: string
}

export interface BStepperItemProps {
  active?: boolean
  button?: boolean
  color?: Pick<ColorExtendables, 'theme'> | null
  current?: boolean
  disabled?: boolean
  href?: string
  tag?: string
  to?: RouteLocationRaw
}

export interface BSpinnerProps {
  label?: string
  role?: string
  small?: boolean
  tag?: string
  type?: SpinnerType
  color?: (Omit<ColorExtendables, 'theme'> & { theme?: ThemeColor | null }) | null
}

export interface BAlertProps extends Omit<BLinkProps, 'hoverLift'>, ShowHideProps {
  alertAttrs?: Readonly<AttrsValue>
  body?: string
  bodyAttrs?: Readonly<AttrsValue>
  close?: CloseButtonOptions
  dismissible?: boolean
  headerAttrs?: Readonly<AttrsValue>
  headerTag?: string
  id?: string
  interval?: number | 'requestAnimationFrame'
  isStatus?: boolean
  modelValue?: boolean | number
  noHoverPause?: boolean
  noResumeOnHoverLeave?: boolean
  progress?: boolean | ProgressOptions
  title?: string
}

export interface BAvatarProps {
  alt?: string
  color?: ColorExtendables | null
  size?: AvatarSize
  src?: string
  status?: AvatarStatus
  statusLabel?: string
  text?: string
  variant?: AvatarVariant | null
}

export interface BAvatarGroupProps {
  overlap?: Numberish
  size?: AvatarSize
  tag?: string
}

export interface BBadgeProps extends Omit<BLinkProps, 'hoverLift'> {
  dotIndicator?: boolean
  pill?: boolean
  placement?: CombinedPlacement
  tag?: string
  variant?: BadgeVariant | null
}

export interface BBreadcrumbProps {
  items?: readonly BreadcrumbItemRaw[]
  id?: string
  olAttrs?: Readonly<AttrsValue>
}

export interface BBreadcrumbItemProps extends Omit<BLinkProps, 'hoverLift'> {
  ariaCurrent?: string
  text?: string
}

export interface BButtonProps extends BLinkProps {
  loading?: boolean
  loadingFill?: boolean
  loadingText?: string
  pill?: boolean
  pressed?: boolean
  size?: ButtonSize
  styled?: boolean
  squared?: boolean
  tag?: string
  type?: ButtonType
  variant?: ButtonVariant | null
}

export interface BButtonGroupProps {
  ariaLabel?: string
  /** Separates the buttons with a divider line (`.btn-group-divider`) */
  divider?: boolean
  size?: ButtonSize
  tag?: string
  vertical?: boolean
}

export interface BButtonToolbarProps {
  ariaLabel?: string
  keyNav?: boolean
  justify?: boolean
  role?: string
}

export interface BCloseButtonProps {
  ariaLabel?: string
  disabled?: boolean
  type?: ButtonType
}

export interface BCardProps {
  align?: AlignmentTextHorizontal
  bodyAttrs?: Readonly<AttrsValue>
  bodyColor?: ColorBorderExtendables
  bodyTag?: string
  bodyText?: string
  color?: ColorBorderExtendables | null
  footer?: string
  footerAttrs?: Readonly<AttrsValue>
  footerColor?: ColorBorderExtendables
  footerTag?: string
  header?: string
  headerAttrs?: Readonly<AttrsValue>
  headerColor?: ColorBorderExtendables
  headerTag?: string
  hoverLift?: boolean
  imgAlt?: string
  imgAttrs?: Readonly<AttrsValue>
  imgPlacement?: Placement | 'overlay'
  imgHeight?: Numberish
  imgSrc?: string
  imgWidth?: Numberish
  noBody?: boolean
  /** Tints the borders, header and footer with the card's theme (`.card-subtle`) */
  subtle?: boolean
  subtitle?: string
  subtitleColor?: Pick<ColorExtendables, 'fg'>
  subtitleTag?: string
  tag?: string
  title?: string
  titleTag?: string
  /** Semi-transparent background with a backdrop blur (`.card-translucent`) */
  translucent?: boolean
}

export interface BCardBodyProps {
  color?: ColorBorderExtendables | null
  overlay?: boolean
  subtitle?: string
  subtitleColor?: Pick<ColorExtendables, 'fg'>
  subtitleTag?: string
  tag?: string
  text?: string
  title?: string
  titleTag?: string
}

export interface BCardGroupProps {
  tag?: string
}

export interface BCardImgProps extends Omit<BImgProps, 'placement'> {
  placement?: Placement | 'overlay'
}

export interface BCardSubtitleProps {
  text?: string
  tag?: string
  color?: Pick<ColorExtendables, 'fg'> | null
}

export interface BCardTextProps {
  tag?: string
  text?: string
}

export interface BCardTitleProps {
  tag?: string
  text?: string
}

export interface BCarouselProps {
  auto?: boolean
  autoplay?: boolean
  center?: boolean
  controls?: boolean
  controlsNextText?: string
  controlsPrevText?: string
  ends?: CarouselEnds
  fade?: boolean
  id?: string
  indicators?: boolean
  indicatorsButtonLabel?: string
  interval?: number
  keyboard?: boolean
  labelIndicators?: string
  /** The active slide's key: its `value`, else its index */
  modelValue?: SelectionKey
  noTransition?: boolean
  overlay?: boolean
  pause?: 'hover' | false
  pauseLabel?: string
  playLabel?: string
  playPause?: boolean
}

export interface BCarouselSlideProps {
  id?: string
  imgAlt?: string
  imgSrc?: string
  imgSrcset?: string | readonly string[]
  interval?: number
  /**
   * The key the BCarousel `v-model` holds when this slide is active. Without it, the slide's index.
   * Unique within its BCarousel
   */
  value?: SelectionKey
}

export interface BTransitionProps {
  appear?: boolean
  mode?: TransitionMode
  noTransition?: boolean
}

export interface BImgProps extends RadiusElementExtendables {
  blank?: boolean
  blankColor?: string
  block?: boolean
  fluid?: boolean
  fluidGrow?: boolean
  height?: Numberish
  tag?: string | Component
  lazy?: boolean
  sizes?: string | readonly string[]
  src?: string
  srcset?: string | readonly string[]
  thumbnail?: boolean
  width?: Numberish
  placement?: Extract<Placement, 'start' | 'end'> | 'center'
}

export interface BFormProps {
  floating?: boolean
  id?: string
  novalidate?: boolean
  validate?: FormValidate
}

export interface BTableSimpleProps {
  bordered?: boolean
  borderless?: boolean
  captionTop?: boolean
  card?: boolean
  color?: ColorBorderExtendables | null
  fixed?: boolean
  hover?: boolean
  id?: string
  noBorderCollapse?: boolean
  outlined?: boolean
  responsive?: boolean | Breakpoint
  small?: boolean
  stacked?: boolean | Breakpoint
  stickyHeader?: boolean | Numberish
  striped?: boolean
  stripedColumns?: boolean
  tableAttrs?: Readonly<AttrsValue>
}

/** The table head (`<thead>`) or foot (`<tfoot>`): attributes, row attributes, colors and divider */
export interface TableHeadSection {
  attrs?: Readonly<AttrsValue>
  trAttrs?: Readonly<AttrsValue>
  color?: ColorExtendables
  rowColor?: ColorExtendables
  groupDivider?: boolean
}

/** The table body (`<tbody>`): attributes, row attributes (an object, or a function of the row) and divider */
export interface TableBodySection<Item> {
  attrs?: Readonly<AttrsValue>
  trAttrs?: ((item: Item | null, type: TableRowType) => AttrsValue) | AttrsValue
  groupDivider?: boolean
}

/**
 * `PrimaryKey` is the type of the `primaryKey` prop, which decides what `expandedItems` holds. Left
 * out, it can be any key or none, so `expandedItems` is `readonly unknown[]`
 */
export interface BTableLiteProps<
  Item,
  PrimaryKey extends TablePrimaryKey<Item> | undefined = TablePrimaryKey<Item> | undefined,
> extends BTableSimpleProps {
  align?: VerticalAlign
  caption?: string
  detailsTdAttrs?: Readonly<AttrsValue>
  fieldColumnAttrs?: ((field: TableField<Item>) => AttrsValue) | Readonly<AttrsValue>
  fields?: readonly TableFieldRaw<Item>[]
  footClone?: boolean
  items?: readonly Item[]
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  modelValue?: any
  /** The expanded items, or their keys with a `primaryKey` */
  expandedItems?: readonly TableTrackedItem<Item, PrimaryKey>[]
  // primaryKey?: Item extends object ? TablePrimaryKey<Item> : string
  primaryKey?: PrimaryKey
  tbody?: TableBodySection<Item>
  /** Keys left out fall back to the matching `thead` key */
  tfoot?: TableHeadSection
  thead?: TableHeadSection
}

/** `PrimaryKey` decides what `expandedItems` and `selectedItems` hold, see `BTableLiteProps` */
export interface BTableProps<
  Item,
  PrimaryKey extends TablePrimaryKey<Item> | undefined = TablePrimaryKey<Item> | undefined,
>
  extends BTableLiteProps<Item, PrimaryKey>, FormDebounceOptions {
  provider?: BTableProvider<Item>
  noProvider?: readonly NoProviderTypes[]
  noProviderPaging?: boolean
  noProviderSorting?: boolean
  noProviderFiltering?: boolean
  selectionColor?: ColorExtendables
  sortBy?: readonly BTableSortBy[]
  sortCompare?: BTableSortByComparerFunction<Item>
  mustSort?: boolean
  initialSortDirection?: BTableInitialSortDirection
  selectable?: boolean
  multisort?: boolean
  stickySelect?: boolean
  selectHead?: boolean | string
  selectMode?: BTableSelectMode
  busy?: boolean
  perPage?: Numberish
  currentPage?: Numberish
  filter?: string
  filterFunction?: BTableFilterFunction<Item>
  filterable?: readonly string[]
  // TODO
  // apiUrl?: string
  labels?: { sortAsc?: string; sortDesc?: string; sortClear?: string }
  noFooterSorting?: boolean
  noLocalSorting?: boolean
  noSelectOnClick?: boolean
  sortNullLast?: boolean
  /** The selected items, or their keys with a `primaryKey` */
  selectedItems?: readonly TableTrackedItem<Item, PrimaryKey>[]
  noSortableIcon?: boolean
  sortIconLeft?: boolean
  empty?: { text?: string; filteredText?: string }
  showEmpty?: boolean
}

export interface BTrProps {
  color?: ColorExtendables | null
}

export interface BTheadProps {
  color?: ColorExtendables | null
  groupDivider?: boolean
}

export interface BTfootProps {
  color?: ColorExtendables | null
  groupDivider?: boolean
}

export interface BTdProps {
  color?: ColorExtendables | null
  colspan?: Numberish
  rowspan?: Numberish
  stickyColumn?: boolean
}

export interface BTbodyProps {
  color?: ColorExtendables | null
  groupDivider?: boolean
}

export interface BThProps {
  color?: ColorExtendables | null
  colspan?: Numberish
  rowspan?: Numberish
  stickyColumn?: boolean
  scope?: TableThScope
}

/**
 * Options for the countdown progress bar of BAlert and BToast. `max`, `value` and `label` are set by the component
 */
export type ProgressOptions = Omit<BProgressBarProps, 'label' | 'max' | 'value'>

export interface BProgressBarProps {
  animated?: boolean
  ariaLabel?: string
  color?: ColorExtendables | null
  label?: string
  max?: Numberish
  precision?: Numberish
  showProgress?: boolean
  showValue?: boolean
  striped?: boolean
  value?: Numberish
}

export interface BInputGroupAddonProps {
  isText?: boolean
}

export interface BFormFeedbackSharedProps {
  ariaLive?: string
  forceShow?: boolean
  id?: string
  role?: string
  state?: ValidationState
  tag?: string
  text?: string
  tooltip?: boolean
}
export type BFormInvalidFeedbackProps = BFormFeedbackSharedProps
export type BFormValidFeedbackProps = BFormFeedbackSharedProps

export interface BMenuProps extends ShowHideProps {
  autoClose?: MenuAutoClose
  boundary?: Boundary | RootBoundary
  boundaryPadding?: Padding
  color?: ColorExtendables | null
  disabled?: boolean
  display?: 'dynamic' | 'static'
  /** Replaces the default middleware (`offset`, `flip`, `shift`, `size`) */
  floatingMiddleware?: readonly Middleware[]
  id?: string
  menuAttrs?: Readonly<AttrsValue>
  modelValue?: boolean
  noFlip?: boolean
  noShift?: boolean
  offset?: MenuOffset
  placement?: FloatingPlacement
  /** The element to position against (an id, selector, element or component). Default: the toggle */
  reference?: ValueOrCallBack<
    string | Readonly<ComponentPublicInstance> | Readonly<HTMLElement> | null
  >
  /** Overrides `placement` from a breakpoint up, e.g. `{md: 'bottom-end'}` */
  responsivePlacement?: Readonly<Responsive<FloatingPlacement>>
  scrollable?: boolean
  size?: Size
  strategy?: Strategy
  /**
   * Milliseconds before a hovered submenu opens and before it closes once the pointer leaves it.
   * Each `BSubmenu` can override it with `delay`. Default: `{show: 0, hide: 100}`
   */
  submenuDelay?: TriggerDelay
  /**
   * What opens the submenus: `'click'`, `'hover'`, or both as a list. `null` (or `[]`) opens them only
   * from the keyboard or `show()`. Each `BSubmenu` can override it with `triggers`.
   * Default: `['click', 'hover']`
   */
  submenuTriggers?: Readonly<Triggers<'click' | 'hover'>>
  teleportTo?: string | HTMLElement
  text?: string
  translucent?: boolean
  variant?: ButtonVariant | null
}

export interface BToastProps extends Omit<BLinkProps, 'hoverLift'>, ShowHideProps {
  body?: string
  bodyAttrs?: Readonly<AttrsValue>
  close?: CloseButtonOptions
  headerAttrs?: Readonly<AttrsValue>
  headerTag?: string
  id?: string
  interval?: number | 'requestAnimationFrame'
  isStatus?: boolean
  modelValue?: boolean | number
  noCloseButton?: boolean
  noHoverPause?: boolean
  noResumeOnHoverLeave?: boolean
  progress?: boolean | ProgressOptions
  title?: string
  toastAttrs?: Readonly<AttrsValue>
  translucent?: boolean
}

export interface BPopoverProps extends TeleporterProps, ShowHideProps {
  body?: string
  bodyAttrs?: Readonly<AttrsValue>
  boundary?: Boundary | RootBoundary
  boundaryPadding?: Padding
  closeOnHide?: boolean
  /** Milliseconds before showing and before hiding. Default: `{show: 100, hide: 300}` */
  delay?: TriggerDelay
  floatingMiddleware?: readonly Middleware[]
  hideMargin?: number
  id?: string
  inline?: boolean
  modelValue?: boolean
  noAutoClose?: boolean
  noFlip?: boolean
  noHide?: boolean
  noShift?: boolean
  noSize?: boolean
  noninteractive?: boolean
  offset?: Numberish | null
  placement?: PopoverPlacement
  realtime?: boolean
  reference?: ValueOrCallBack<
    string | Readonly<ComponentPublicInstance> | Readonly<HTMLElement> | null
  >
  strategy?: Strategy
  /**
   * The element that opens the popover, for elements the `activator` slot can't render
   * (`usePopover().popover()` / `tooltip()`, elements owned by other code). Prefer the slot.
   */
  activator?: ValueOrCallBack<
    string | Readonly<ComponentPublicInstance> | Readonly<HTMLElement> | null
  >
  title?: string
  titleAttrs?: Readonly<AttrsValue>
  tooltip?: boolean
  /**
   * What opens it: `'click'`, `'hover'`, `'focus'`, or a list of them. `null` (or `[]`) opens it
   * only programmatically and turns off its automatic closing (click outside, Escape,
   * `closeOnHide`). Default: `['hover', 'focus']`
   */
  triggers?: Readonly<Triggers>
}

export interface BTooltipProps extends Omit<BPopoverProps, 'tooltip'> {
  interactive?: boolean
}

export interface BCardHeadFootProps {
  color?: ColorBorderExtendables | null
  tag?: string
  text?: string
}
export type BCardFooterProps = BCardHeadFootProps
export type BCardHeaderProps = BCardHeadFootProps

export interface BDialogProps extends ShowHideProps {
  /** `true` closes on a backdrop click, `'static'` bounces instead, `false` ignores the click */
  backdrop?: boolean | 'static'
  body?: string
  bodyAttrs?: Readonly<AttrsValue>
  bodyColor?: ColorExtendables
  /** Autofocus the header close button, or the `BDialogActions` OK / Cancel button */
  focus?: 'ok' | 'cancel' | 'close'
  footerAttrs?: Readonly<AttrsValue>
  footerColor?: ColorBorderExtendables
  fullscreen?: boolean | Breakpoint
  headerAttrs?: Readonly<AttrsValue>
  headerClose?: Pick<CloseButtonOptions, 'label' | 'attrs'>
  headerColor?: ColorBorderExtendables
  id?: string
  /** Escape closes the dialog. `false` bounces instead */
  keyboard?: boolean
  /** `false` opens a non-modal dialog: no backdrop, no focus containment, the page stays usable */
  modal?: boolean
  modelValue?: boolean
  noHeader?: boolean
  noHeaderClose?: boolean
  scrollable?: boolean
  size?: DialogSize
  slide?: DialogSlide
  title?: string
  titleAttrs?: Readonly<AttrsValue>
  titleTag?: string
}

export interface BDialogActionsProps {
  cancelAttrs?: Readonly<AttrsValue>
  cancelDisabled?: boolean
  cancelTitle?: string
  okAttrs?: Readonly<AttrsValue>
  okDisabled?: boolean
  okOnly?: boolean
  okTitle?: string
}

export interface ShowHideProps {
  initialAnimation?: boolean
  noTransition?: boolean
  lazy?: boolean
  unmountLazy?: boolean
  show?: boolean
  visible?: boolean
}

export interface BRowProps {
  tag?: string
  gutterX?: Responsive<GutterNumbers>
  gutterY?: Responsive<GutterNumbers>
  noGutters?: boolean
  alignV?: Responsive<AlignmentVertical>
  alignH?: Responsive<AlignmentJustifyContent>
  alignContent?: Responsive<AlignmentContent>
  cols?: Responsive<RowColsNumbers>
}

export interface BColProps {
  alignSelf?: Responsive<AlignmentVertical | 'auto'>
  tag?: string
  order?: Responsive<ColsOrderNumbers>
  offset?: Responsive<ColsOffsetNumbers>
  cols?: Responsive<ColsValue>
}

export interface BGridProps {
  tag?: string
  columns?: Numberish
  rows?: Numberish
  gap?: string
  flow?: Responsive<GridFlow>
}

export interface BGridItemProps {
  tag?: string
  cols?: Responsive<ColsNumbers>
  start?: Responsive<GridStartNumbers>
  fill?: Responsive<boolean>
}

export interface BFormFieldProps {
  description?: string
  feedbackAriaLive?: string
  invalidFeedback?: string
  label?: string
  labelAttrs?: Readonly<AttrsValue>
  /** The control's id. The label points to it, and the default slot's `props` carry it */
  labelFor?: string
  labelVisuallyHidden?: boolean
  /** Which feedback shows, and which one the control's `aria-describedby` names */
  state?: ValidationState
  tooltip?: boolean
  validFeedback?: string
}

export interface BFormGroupProps {
  description?: string
  /** Disables the group and every form control inside it, nested groups included */
  disabled?: boolean
  label?: string
  labelAttrs?: Readonly<AttrsValue>
}

export interface BDatepickerProps<Mode extends DatepickerSelectionMode = DatepickerSelectionMode> {
  ariaInvalid?: AriaInvalid
  /** Renders a button trigger (`.btn-outline`) that shows the formatted dates, instead of an input */
  button?: boolean
  /** How the trigger shows a date: `Intl.DateTimeFormat` options or a function */
  dateFormat?: DatepickerDateFormat
  /** The latest date that can be picked */
  dateMax?: DatepickerDate
  /** The earliest date that can be picked */
  dateMin?: DatepickerDate
  disabled?: boolean
  /**
   * Dates that can't be picked (vanilla-calendar-pro `disableDates`): ISO dates, `Date`s,
   * timestamps, or `'YYYY-MM-DD:YYYY-MM-DD'` ranges
   */
  disabledDates?: readonly DatepickerDate[]
  /** Weekdays that can't be picked, `0` (Sunday) to `6` */
  disabledWeekdays?: readonly (0 | 1 | 2 | 3 | 4 | 5 | 6)[]
  /** Months shown side by side, 1 to 12. A popup shows one below 576px */
  displayMonthsCount?: number
  /** The first day of the week, `0` (Sunday) to `6`. Default: `1` (Monday) */
  firstWeekday?: 0 | 1 | 2 | 3 | 4 | 5 | 6
  form?: string
  id?: string
  /** Renders the calendar in place, with no trigger or popup */
  inline?: boolean
  /** A BCP 47 locale for the calendar and the trigger text. Default: the browser's */
  locale?: string
  modelValue?: DatepickerValue<Mode>
  /** Submits the dates with a form, as a hidden input (ISO dates joined with `,`) */
  name?: string
  noTransition?: boolean
  /** Whether the popup is open (`v-model:open`) */
  open?: boolean
  placeholder?: string
  placement?: FloatingPlacement
  /** Announced after the first date of a range is picked */
  rangeEndMessage?: string
  /** Shows the value without letting the popup open */
  readonly?: boolean
  required?: boolean
  /** `single`, `multiple`, or `multiple-ranged` (a range) */
  selectionMode?: Mode
  size?: Size
  state?: ValidationState
  teleportTo?: string | HTMLElement
  /** Other vanilla-calendar-pro options, passed as they are (v6 `vcpOptions`) */
  vcpOptions?: Readonly<DatepickerVcpOptions>
}
