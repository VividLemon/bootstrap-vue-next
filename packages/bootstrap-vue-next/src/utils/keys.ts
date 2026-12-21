import type {
  ComponentInternalInstance,
  ComponentPublicInstance,
  ComputedRef,
  InjectionKey,
  Ref,
  ShallowRef,
  Slot,
} from 'vue'
import type { TabType } from '../types/Tab'
import type { AttrsValue } from '../types/AnyValuedAttributes'
import type { Numberish, ValidationState } from '../types/CommonTypes'
import type { Size } from '../types/Size'
import type { ButtonVariant, ColorExtendables } from '../types/ColorTypes'
import type { CheckboxValue } from '../types/CheckboxTypes'
import type { RadioValue } from '../types/RadioTypes'
import type { BreadcrumbItemRaw } from '../types/BreadcrumbTypes'
import type { TriggerDelay, Triggers } from '../types/Triggers'
import type {
  DialogOrchestratorArrayValue,
  OrchestratorItemLink,
  PopoverOrchestratorArrayValue,
  ToastOrchestratorArrayValue,
  TooltipOrchestratorArrayValue,
} from '../types/ComponentOrchestratorTypes'
import type { BvnComponentProps } from '../types/BootstrapVueOptions'
import type { BNavOverflowProps } from '../types/ComponentProps'
import type { BNavOverflowSlots } from '../types/ComponentSlots'

export const genericBvnPrefix = 'BootstrapVueNext__'

export const withBvnPrefix = (value: string, suffix: string = '') => {
  const suffixWithTrail = `${suffix}___`
  return `${genericBvnPrefix}ID__${value}__${suffix ? suffixWithTrail : ''}`
}

const createBvnInjectionKey = (name: string) => withBvnPrefix(name) as unknown as symbol // Type cast to symbol, these should be static
const createBvnRegistryInjectionKey = (name: string) =>
  withBvnPrefix(`${name}__registry`) as unknown as symbol

// BCarousel
export const carouselInjectionKey: InjectionKey<{
  activeIndex: Readonly<Ref<number>>
  // Each slide registers its template ref, which is also its identity (the element is null in setup)
  register: (el: Readonly<Ref<HTMLElement | null>>) => void
  unregister: (el: Readonly<Ref<HTMLElement | null>>) => void
  indexOf: (el: Readonly<Ref<HTMLElement | null>>) => number
}> = createBvnInjectionKey('carousel')

// BTabs
export const tabsInjectionKey: InjectionKey<{
  lazy: Readonly<Ref<boolean>>
  card: Readonly<Ref<boolean>>
  noTransition: Readonly<Ref<boolean>>
  registerTab: (tab: ComputedRef<TabType>) => void
  unregisterTab: (internalId: string) => void
  activeTabAttrs: Readonly<Ref<Readonly<AttrsValue> | undefined>>
  inactiveTabAttrs: Readonly<Ref<Readonly<AttrsValue> | undefined>>
  tabAttrs: Readonly<Ref<Readonly<AttrsValue> | undefined>>
  /** `internalId` of the active tab */
  activeInternalId: Readonly<Ref<string | undefined>>
}> = createBvnInjectionKey('tabs')

// BProgress
export const progressInjectionKey: InjectionKey<{
  animated: Readonly<Ref<boolean | undefined>>
  max: Readonly<Ref<Numberish>>
  showProgress: Readonly<Ref<boolean | undefined>>
  showValue: Readonly<Ref<boolean | undefined>>
  striped: Readonly<Ref<boolean | undefined>>
  /**
   * Whether the bars come from the default slot (`.progress-stacked`). A getter ref: slot presence
   * is not reactive, so it is read again on every access rather than cached
   */
  stacked: Readonly<Ref<boolean | undefined>>
}> = createBvnInjectionKey('progress')

// BListGroup
export const listGroupInjectionKey: InjectionKey<{
  numbered: Readonly<Ref<boolean>>
}> = createBvnInjectionKey('listGroup')

// BStepper
/** A stepper item's root: an element, or a component (`BLink`) whose `$el` is one */
export type StepperItemElement = Readonly<Ref<HTMLElement | ComponentPublicInstance | null>>

/** Registers an item with its stepper, which returns the item's state */
export const stepperInjectionKey: InjectionKey<
  (el: StepperItemElement) => {
    active: Readonly<Ref<boolean>>
    current: Readonly<Ref<boolean>>
    unregister: () => void
  }
> = createBvnInjectionKey('stepper')

// BAvatarGroup
export const avatarGroupInjectionKey: InjectionKey<{
  overlap: Readonly<Ref<number>>
}> = createBvnInjectionKey('avatarGroup')

// BAccordion
export const accordionInjectionKey: InjectionKey<{
  name: Readonly<Ref<string | undefined>>
  lazy: Readonly<Ref<boolean>>
  /** Binds an item by its id: whether the accordion has it open, and a way to open or close it */
  bindItem: (id: Readonly<Ref<string>>) => {
    open: Readonly<Ref<boolean>>
    setOpen: (open: boolean) => void
  }
}> = createBvnInjectionKey('accordion')

// BFormCheckboxGroup
export const checkboxGroupKey: InjectionKey<{
  modelValue: Ref<readonly CheckboxValue[]>
  switch: Readonly<Ref<boolean>>
  buttonVariant: Readonly<Ref<ButtonVariant | null>>
  buttonColor: Readonly<Ref<ColorExtendables>>
  form: Readonly<Ref<string | undefined>>
  name: Readonly<Ref<string>>
  state: Readonly<Ref<ValidationState | undefined>>
  plain: Readonly<Ref<boolean>>
  size: Readonly<Ref<Size | undefined>>
  required: Readonly<Ref<boolean>>
  buttons: Readonly<Ref<boolean>>
  disabled: Readonly<Ref<boolean>>
}> = createBvnInjectionKey('checkboxGroup')

export const radioGroupKey: InjectionKey<{
  modelValue: Ref<RadioValue>
  buttonVariant: Readonly<Ref<ButtonVariant | null>>
  buttonColor: Readonly<Ref<ColorExtendables>>
  form: Readonly<Ref<string | undefined>>
  name: Readonly<Ref<string>>
  buttons: Readonly<Ref<boolean>>
  state: Readonly<Ref<ValidationState | undefined>>
  plain: Readonly<Ref<boolean>>
  size: Readonly<Ref<Size | undefined>>
  required: Readonly<Ref<boolean>>
  disabled: Readonly<Ref<boolean>>
}> = createBvnInjectionKey('radioGroup')

// Collapse
export const collapseInjectionKey: InjectionKey<{
  id?: Readonly<Ref<string>>
  readonly hide?: () => void
  readonly show?: () => void
  readonly toggle?: () => void
  visible?: Readonly<Ref<boolean>>
}> = createBvnInjectionKey('collapse')

// Show/Hide components
export type RegisterShowHideFnInput = {
  id: string
  component: ComponentInternalInstance
  value: Ref<boolean>
  toggle: (resolveOnHide?: boolean) => Promise<boolean | string>
  show: (resolveOnHide?: boolean) => Promise<boolean | string>
  hide: (trigger?: string) => Promise<boolean | string>
  registerTrigger: (trigger: string, el: Element) => void
  unregisterTrigger: (trigger: string, el: Element, clean: boolean) => void
}

export interface RegisterShowHideMapValue {
  id: string
  component: ComponentInternalInstance
  value: Readonly<Ref<boolean>>
  toggle: (resolveOnHide?: boolean) => Promise<boolean | string | null>
  show: (resolveOnHide?: boolean) => Promise<boolean | string | null>
  hide: (trigger?: string, noTraverse?: boolean) => Promise<boolean | string | null>
  registerTrigger: (trigger: string, el: Element) => void
  unregisterTrigger: (trigger: string, el: Element, clean: boolean) => void
}

/**
 * Represents an array of component instances with the same ID
 * Used to handle race conditions where multiple instances mount/unmount out of order
 */
export interface RegisterShowHideInstances {
  instances: RegisterShowHideMapValue[]
  getActive: () => RegisterShowHideMapValue | undefined
}

export interface RegisterShowHideValue {
  register: (input: RegisterShowHideFnInput) => {
    unregister: () => void
    updateId: (newId: string, oldId: string) => void
  }
  values: Ref<Map<string, RegisterShowHideInstances>>
}
export const showHideRegistryKey: InjectionKey<RegisterShowHideValue> =
  createBvnRegistryInjectionKey('showHide')

export const menuInjectionKey: InjectionKey<{
  id: Readonly<Ref<string>>
  readonly show: () => Promise<boolean | string>
  readonly hide: (trigger?: string) => Promise<boolean | string>
  readonly toggle: () => Promise<boolean | string>
  visible: Readonly<Ref<boolean>>
  /** An item was clicked: the menu hides with trigger `'item'` when `autoClose` allows it */
  readonly itemClick: (event: Event) => void
  /** The menu opted into ARIA menu semantics (`menuAttrs: {role: 'menu'}`): items take menu item roles */
  ariaMenu: Readonly<Ref<boolean>>
  submenuTriggers: Readonly<Ref<Readonly<Triggers<'click' | 'hover'>>>>
  submenuDelay: Readonly<Ref<TriggerDelay>>
}> = createBvnInjectionKey('menu')

/**
 * One level of a menu (the menu itself, or a submenu): the submenus directly in it register here,
 * so opening one closes its siblings and closing a level closes everything nested in it
 */
export const menuLevelInjectionKey: InjectionKey<{
  readonly register: (submenu: MenuLevelSubmenu) => void
  readonly unregister: (submenu: MenuLevelSubmenu) => void
  /** Closes the open submenus of this level, except `keep` */
  readonly closeOthers: (keep?: MenuLevelSubmenu) => void
}> = createBvnInjectionKey('menuLevel')

export interface MenuLevelSubmenu {
  /** The `.submenu` wrapper */
  element: Readonly<Ref<HTMLElement | null>>
  readonly close: () => void
}

/**
 * An item of a nav inside `BNavOverflow`, as the overflow knows it: what it needs to measure the
 * item (its `li`) and to render its copy in the "More" menu while it is overflowed
 */
export type NavOverflowEntry = {
  /** Identity of the item, shared with its copy in the More menu */
  readonly id: string
  /** The `li.nav-item` */
  readonly element: Readonly<Ref<HTMLElement | null>>
  /** `keep`: never overflowed */
  readonly keep: boolean
  /** Focuses the item's `.nav-link` (after the item comes back from the More menu) */
  readonly focus: () => void
} & (
  | {
      readonly kind: 'item'
      /** `BMenuItem` props of the copy (the item's link props) */
      readonly linkProps: Readonly<Record<string, unknown>>
      readonly onClick: (event: MouseEvent) => void
      readonly content: Slot | undefined
    }
  | {
      readonly kind: 'menu'
      readonly text: string | undefined
      readonly disabled: boolean
      readonly buttonContent: Slot | undefined
      readonly content: Slot | undefined
    }
)

/** `BNavOverflow` to the nav it wraps (`BNav` / `BNavbarNav`), and that nav to its items */
export interface NavOverflowContext {
  /**
   * A nav binds itself to the overflow: it renders the More item and its items register.
   * Only one nav binds at a time; `false` (and a warning in development) for any other
   */
  readonly bindNav: (element: Readonly<Ref<HTMLElement | null>>) => boolean
  /** The bound nav unmounts: another nav can bind */
  readonly unbindNav: (element: Readonly<Ref<HTMLElement | null>>) => void
  readonly register: (entry: Readonly<Ref<NavOverflowEntry>>) => void
  /** Unregisters an item (the same ref) */
  readonly unregister: (entry: Readonly<Ref<NavOverflowEntry>>) => void
  /** Whether the item with this id is in the More menu (its `li` is hidden) */
  readonly isOverflowed: (id: string) => boolean
  /** The overflowed items, in nav order: the More menu renders a copy of each */
  readonly overflowed: Readonly<Ref<readonly NavOverflowEntry[]>>
  /** The More menu is open */
  readonly open: Readonly<Ref<boolean>>
  readonly setOpen: (open: boolean) => void
  /** The More `li.nav-overflow-item` (`null` when it unmounts) */
  readonly setMoreItem: (element: HTMLElement | null) => void
  /** The element of an item's copy in the More menu (`null` when it unmounts) */
  readonly setCopy: (id: string, element: Element | null) => void
  /** `BNavOverflow`'s props, for the More item */
  readonly props: Readonly<Required<Omit<BNavOverflowProps, 'collapseBelow' | 'threshold'>>>
  readonly slots: BNavOverflowSlots
}

export const navOverflowInjectionKey: InjectionKey<NavOverflowContext | null> =
  createBvnInjectionKey('navOverflow')

/** What a nav bound to `BNavOverflow` passes to its items: the same context */
export const navOverflowItemsInjectionKey: InjectionKey<NavOverflowContext | null> =
  createBvnInjectionKey('navOverflowItems')

export const navbarInjectionKey: InjectionKey<{
  tag?: Readonly<Ref<string>>
  /**
   * The id of the drawer that `BNavbarToggle` opens when it has no `target`: the last drawer
   * registered in this navbar, else `defaultDrawerId`
   */
  drawerId?: Readonly<Ref<string>>
  /** The id a drawer inside this navbar takes when it has no `id`, so the server renders it too */
  defaultDrawerId?: Readonly<Ref<string>>
  /** Registers a drawer inside this navbar by its id ref, which is also its identity */
  registerDrawer?: (id: Readonly<Ref<string>>) => void
  /** Unregisters a drawer registered with `registerDrawer` (the same id ref) */
  unregisterDrawer?: (id: Readonly<Ref<string>>) => void
}> = createBvnInjectionKey('navbar')

export const breadcrumbGlobalIndexKey = `${genericBvnPrefix}global_breadcrumb`
export const breadcrumbRegistryKey: InjectionKey<{
  items: Ref<Record<string, BreadcrumbItemRaw[]>>
  reset: (key?: string) => void
}> = createBvnRegistryInjectionKey('breadcrumb')

/** A mounted `BDialog`, as the dialog stack knows it */
export interface DialogStackEntry {
  readonly id: Readonly<Ref<string>>
  readonly element: Readonly<Ref<HTMLDialogElement | null>>
  readonly show: () => Promise<boolean | string>
  readonly hide: (trigger?: string, value?: unknown) => Promise<boolean | string>
  /**
   * Hides the dialog at once (`.dialog-instant`, trigger `'swap'`) for the v6 swap. Returns
   * `false` when the dialog refused (its `hide` was prevented) or is not open
   */
  readonly hideForSwap: () => boolean
}

export interface DialogStackValue {
  /** Every mounted dialog */
  registry: Readonly<ShallowRef<readonly DialogStackEntry[]>>
  /** The open dialogs, in the order they opened (last is topmost) */
  stack: Readonly<ShallowRef<readonly DialogStackEntry[]>>
  register: (entry: DialogStackEntry) => {
    setOpen: (open: boolean) => void
    unregister: () => void
  }
}

export const dialogStackKey: InjectionKey<DialogStackValue> =
  createBvnRegistryInjectionKey('dialogStack')

// Dialog
export const dialogInjectionKey: InjectionKey<{
  id: Readonly<Ref<string>>
  show: () => void
  ok: (value?: unknown) => void
  cancel: () => void
  hide: (trigger?: string, value?: unknown) => void
  /** The built-in button that gets `autofocus` */
  focus: Readonly<Ref<'ok' | 'cancel' | 'close' | undefined>>
}> = createBvnInjectionKey('dialog')

export const defaultsKey: InjectionKey<Ref<Partial<BvnComponentProps>>> =
  createBvnRegistryInjectionKey('defaults')

export const inputGroupKey: InjectionKey<boolean> = createBvnInjectionKey('inputGroup')
/** Provided by BCombobox (`multiple`): its chips take their dismiss buttons out of the tab order */
export const chipInputKey: InjectionKey<boolean> = createBvnInjectionKey('chipInput')

/** Provided by BFormAdorn: inner controls render `.form-ghost` instead of `.form-control` */
export const formAdornKey: InjectionKey<boolean> = createBvnInjectionKey('formAdorn')
export const buttonGroupKey: InjectionKey<boolean> = createBvnInjectionKey('buttonGroup')

/**
 * Provided by BForm: whether its `validate` is on (controls then track their native validity for
 * `aria-invalid`), and a counter bumped on every form `reset`
 */
export const formValidationKey: InjectionKey<{
  validate: Readonly<Ref<boolean>>
  resets: Readonly<Ref<number>>
}> = createBvnInjectionKey('formValidation')

export type OrchestratorStoreObject = {
  toast: Map<string | symbol, Ref<ToastOrchestratorArrayValue>>
  dialog: Map<string | symbol, Ref<DialogOrchestratorArrayValue>>
  popover: Map<string | symbol, Ref<PopoverOrchestratorArrayValue>>
  tooltip: Map<string | symbol, Ref<TooltipOrchestratorArrayValue>>
}
/**
 * Provided around each item `BOrchestrator` renders. The first show/hide component inside it
 * connects its state machine to the item's controller and provides `null` to its descendants.
 *
 * @internal
 */
export const orchestratorItemKey: InjectionKey<OrchestratorItemLink | null> =
  createBvnInjectionKey('orchestratorItem')

export const orchestratorRegistryKey: InjectionKey<{
  store: Ref<OrchestratorStoreObject>
  _isToastAppend: Readonly<Ref<boolean>>
  _setToastAppend: (value: boolean) => void
  _isOrchestratorInstalled: Readonly<Ref<boolean>>
  _setOrchestratorInstalled: (value: boolean) => void
}> = createBvnRegistryInjectionKey('orchestrator')

/**
 * Provided by `BFormGroup`: the options it passes to the form controls inside it (`disabled`,
 * already merged with any group around it). Read through `useGroup` / `useGroupMerged`.
 *
 * @internal
 */
export const formGroupKey: InjectionKey<{
  disabled: ComputedRef<boolean>
}> = createBvnInjectionKey('formGroup')

export const formSelectKey: InjectionKey<{
  modelValue: Readonly<Ref<unknown>>
}> = createBvnInjectionKey('formSelect')
// BTable keyboard navigation
export const tableKeyboardNavigationKey: InjectionKey<{
  rowNavigation: Readonly<Ref<boolean>>
  headerNavigation: Readonly<Ref<boolean>>
}> = createBvnInjectionKey('tableKeyboardNavigation')
