import { nextTick, type Ref } from 'vue'
import { getSafeWindow } from '../utils/dom'

const SELECTOR_ITEMS = '.menu-item:not(.disabled):not(:disabled)'

/**
 * Whether submenus in this menu stack in place of their parent (Bootstrap v6 alpha.2
 * `_usesStackedSubmenus`): its CSS sets `--bs-menu-stack-submenus: 1` below `sm` and on a menu that
 * scrolls (`[data-bs-menu-stacked]`)
 *
 * @internal
 */
export const usesStackedSubmenus = (menu: Element | null | undefined): boolean =>
  !!menu &&
  getSafeWindow()?.getComputedStyle(menu).getPropertyValue('--bs-menu-stack-submenus').trim() ===
    '1'

/**
 * The navigable items of a menu: its direct `.menu-item` children and the triggers of its direct
 * `.submenu`s, skipping disabled and hidden ones (Bootstrap v6 `_getItemsInMenu`). When submenus
 * stack, a submenu's Back item (`.menu-back > .menu-item`) is one of them
 *
 * @internal
 */
export const getMenuItems = (menu: Element): HTMLElement[] => {
  const win = getSafeWindow()
  const back = usesStackedSubmenus(menu) ? `, :scope > .menu-back > ${SELECTOR_ITEMS}` : ''
  return Array.from(
    menu.querySelectorAll<HTMLElement>(
      `:scope > ${SELECTOR_ITEMS}, :scope > .submenu > ${SELECTOR_ITEMS}${back}`,
    ),
  ).filter((el) => {
    const style = win?.getComputedStyle(el)
    return style?.display !== 'none' && style?.visibility !== 'hidden'
  })
}

/**
 * Bootstrap v6 `getNextActiveElement`: the next / previous item without wrapping, except that
 * entering the list from outside (`cycle`) goes to the first or the last item
 */
const getNextItem = (
  list: readonly HTMLElement[],
  active: HTMLElement,
  next: boolean,
  cycle: boolean,
): HTMLElement | undefined => {
  const { length } = list
  let index = list.indexOf(active)
  if (index === -1) return !next && cycle ? list[length - 1] : list[0]
  index += next ? 1 : -1
  if (cycle) index = (index + length) % length
  return list[Math.max(0, Math.min(index, length - 1))]
}

/**
 * Moves focus between the items of one menu level for ↑ / ↓ (Bootstrap v6 `_selectMenuItem`) and
 * Home / End. Returns the focused item
 *
 * @internal
 */
export const focusMenuItem = (menu: Element, event: KeyboardEvent): HTMLElement | undefined => {
  const items = getMenuItems(menu)
  if (!items.length) return undefined
  const target = event.target as HTMLElement
  const item =
    event.key === 'Home'
      ? items[0]
      : event.key === 'End'
        ? items.at(-1)
        : getNextItem(items, target, event.key === 'ArrowDown', !items.includes(target))
  item?.focus()
  return item
}

/**
 * Arrow keys are left alone in inputs, selects, textareas and contenteditable hosts
 *
 * @internal
 */
export const isFormControl = (target: HTMLElement): boolean =>
  target.matches('input, select, textarea') || target.isContentEditable

/**
 * Keys pressed while an IME composes text belong to the IME (Bootstrap v6 alpha.2)
 *
 * @internal
 */
export const isComposing = (event: KeyboardEvent): boolean =>
  event.isComposing || event.keyCode === 229

export interface UseMenuKeyboardOptions {
  toggle: Readonly<Ref<HTMLElement | null>>
  menu: Readonly<Ref<HTMLElement | null>>
  visible: Readonly<Ref<boolean>>
  show: () => Promise<boolean | string>
  hide: (trigger?: string) => Promise<boolean | string>
  /** Called with the item that got focus, to close the submenus focus left behind */
  focused?: (item: HTMLElement) => void
}

/**
 * Bootstrap v6 `Menu.dataApiKeydownHandler`, scoped to one menu's toggle and `.menu` instead of
 * document delegation. Bind the returned handler to `keydown` on both.
 *
 * - ↑ / ↓ open the menu and move focus; entering the list from outside goes to the first (↓) or
 *   last (↑) item, inside the list there is no wrap
 * - Home / End go to the first / last item (inside the menu only, as v6 alpha.2)
 * - Escape closes the menu and returns focus to the toggle, also with `autoClose: false`. When the
 *   `hide` is prevented, focus stays where it is
 * - ↑ / ↓ / Home / End only act on the toggle and on `.menu-item`s, never in inputs, selects,
 *   textareas or contenteditable hosts (v6 alpha.2)
 * - Keys are ignored while an IME composes text (`isComposing`, `keyCode` 229)
 *
 * Keys inside a submenu, and the keys that open one, are handled by `BSubmenu`, which stops them
 * here.
 *
 * @internal
 */
export const useMenuKeyboard = ({
  toggle,
  menu,
  visible,
  show,
  hide,
  focused,
}: UseMenuKeyboardOptions) => {
  const selectItem = (menuEl: Element, event: KeyboardEvent) => {
    const item = focusMenuItem(menuEl, event)
    if (item) focused?.(item)
  }

  const onKeydown = async (event: KeyboardEvent) => {
    const target = event.target as HTMLElement | null
    if (!target || isComposing(event)) return
    const isEscape = event.key === 'Escape'
    const isUpOrDown = event.key === 'ArrowUp' || event.key === 'ArrowDown'
    const isHomeOrEnd = event.key === 'Home' || event.key === 'End'
    if (!isUpOrDown && !isEscape && !isHomeOrEnd) return
    if (
      !isEscape &&
      (isFormControl(target) || (target !== toggle.value && !target.matches('.menu-item')))
    ) {
      return
    }

    if (isHomeOrEnd) {
      const menuEl = menu.value
      if (!menuEl?.contains(target)) return
      event.preventDefault()
      event.stopPropagation()
      selectItem(menuEl, event)
      return
    }

    if (isUpOrDown) {
      event.preventDefault()
      event.stopPropagation()
      if (!visible.value) {
        void show()
        // `visible` flips synchronously when the show is accepted; wait for the `.show` class
        // to be rendered so the items are visible
        await nextTick()
        if (!visible.value) return
      }
      if (menu.value) selectItem(menu.value, event)
      return
    }

    if (isEscape && visible.value) {
      event.preventDefault()
      event.stopPropagation()
      void hide('esc')
      // `visible` flips synchronously when the hide is accepted; a prevented one leaves focus alone
      if (!visible.value) toggle.value?.focus()
    }
  }

  return { onKeydown }
}
