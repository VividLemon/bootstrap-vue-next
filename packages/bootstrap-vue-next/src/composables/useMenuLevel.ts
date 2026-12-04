import { provide } from 'vue'
import { menuLevelInjectionKey, type MenuLevelSubmenu } from '../utils/keys'

/**
 * Provides one level of a menu (the menu itself, or a submenu) to the submenus directly in it.
 * Opening a submenu closes its open siblings, and closing a level closes everything nested in it
 * (Bootstrap v6 `_closeSiblingSubmenus` / `_closeSubmenu`)
 *
 * @internal
 */
export const useMenuLevel = () => {
  const submenus = new Set<MenuLevelSubmenu>()

  const register = (submenu: MenuLevelSubmenu) => {
    submenus.add(submenu)
  }

  const unregister = (submenu: MenuLevelSubmenu) => {
    submenus.delete(submenu)
  }

  const closeOthers = (keep?: MenuLevelSubmenu) => {
    submenus.forEach((submenu) => {
      if (submenu !== keep) submenu.close()
    })
  }

  /**
   * Moving focus along this level closes the submenus focus left behind (Bootstrap v6
   * `_closeUnrelatedSubmenus`)
   */
  const closeUnrelated = (focused: Element) => {
    submenus.forEach((submenu) => {
      if (!submenu.element.value?.contains(focused)) submenu.close()
    })
  }

  provide(menuLevelInjectionKey, { register, unregister, closeOthers })

  return { closeAll: () => closeOthers(), closeUnrelated }
}
