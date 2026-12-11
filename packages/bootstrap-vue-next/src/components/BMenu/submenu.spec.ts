import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test'
import { h, nextTick } from 'vue'
import BMenu from './BMenu.vue'
import BMenuItem from './BMenuItem.vue'
import BSubmenu from './BSubmenu.vue'

/** Let Vue patch and a few animation frames pass */
const flush = async (frames = 3) => {
  for (let i = 0; i < frames; i++) {
    await nextTick()
    await new Promise((resolve) => requestAnimationFrame(() => resolve(undefined)))
  }
  await nextTick()
}

const content = () => [
  h(BMenuItem, null, () => 'One'),
  h(BSubmenu, { id: 'a', text: 'More' }, () => [
    h(BMenuItem, null, () => 'A1'),
    h(BMenuItem, { disabled: true }, () => 'A-disabled'),
    h(BMenuItem, null, () => 'A2'),
    h(BSubmenu, { id: 'deep', text: 'Deeper' }, () => [h(BMenuItem, null, () => 'D1')]),
  ]),
  h(BSubmenu, { id: 'b', text: 'Other' }, () => [h(BMenuItem, null, () => 'B1')]),
  h(BMenuItem, null, () => 'Two'),
]

const mountMenu = (props: Record<string, unknown> = {}, slot = content) =>
  mount(BMenu, {
    props: { id: 'm', text: 'Menu', modelValue: true, ...props },
    slots: { default: slot },
    attachTo: document.body,
  })

type Wrapper = ReturnType<typeof mountMenu>
const submenu = (wrapper: Wrapper, id: string) => wrapper.get(`#${id}`).element.parentElement!
const isOpen = (wrapper: Wrapper, id: string) =>
  submenu(wrapper, id).classList.contains('show') &&
  wrapper.get(`#${id}-menu`).classes().includes('show')
const focused = () => document.activeElement?.textContent
const pressOnFocused = (key: string) => {
  ;(document.activeElement as HTMLElement).dispatchEvent(
    new KeyboardEvent('keydown', { key, bubbles: true }),
  )
}

describe('submenu', () => {
  enableAutoUnmount(afterEach)
  afterEach(() => {
    vi.useRealTimers()
    document.documentElement.removeAttribute('dir')
  })

  describe('markup', () => {
    it('renders div.submenu > button.menu-item + .menu', () => {
      const wrapper = mountMenu()
      const trigger = wrapper.get('#a')
      expect(trigger.element.tagName).toBe('BUTTON')
      expect(trigger.classes()).toContain('menu-item')
      expect(trigger.attributes('type')).toBe('button')
      expect(trigger.text()).toBe('More')
      const parent = submenu(wrapper, 'a')
      expect(parent.tagName).toBe('DIV')
      expect(parent.classList).toContain('submenu')
      expect(parent.parentElement?.classList).toContain('menu')
      expect(trigger.element.nextElementSibling).toBe(wrapper.get('#a-menu').element)
      expect(wrapper.get('#a-menu').classes()).toContain('menu')
    })

    it('announces the submenu on the trigger from the start', () => {
      const wrapper = mountMenu()
      const trigger = wrapper.get('#a')
      expect(trigger.attributes('aria-haspopup')).toBe('true')
      expect(trigger.attributes('aria-expanded')).toBe('false')
      expect(trigger.attributes('aria-controls')).toBe('a-menu')
    })

    it('uses the button-content slot for the trigger content', () => {
      const wrapper = mount(BSubmenu, {
        props: { text: 'Ignored' },
        slots: { 'button-content': () => 'Custom' },
      })
      expect(wrapper.get('button').text()).toBe('Custom')
    })

    it('puts fallthrough attrs on the trigger and menuAttrs on the nested menu', () => {
      const wrapper = mount(BSubmenu, {
        props: { id: 's', menuAttrs: { class: 'nested', 'data-y': '2' } },
        attrs: { class: 'custom', 'data-x': '1' },
      })
      expect(wrapper.classes()).toEqual(['submenu'])
      expect(wrapper.get('#s').classes()).toContain('custom')
      expect(wrapper.get('#s').attributes('data-x')).toBe('1')
      expect(wrapper.get('#s-menu').classes()).toEqual(expect.arrayContaining(['menu', 'nested']))
      expect(wrapper.get('#s-menu').attributes('data-y')).toBe('2')
    })

    it('has no roles by default', () => {
      const wrapper = mountMenu()
      expect(wrapper.get('#a').attributes('role')).toBeUndefined()
      expect(wrapper.get('#a-menu').attributes('role')).toBeUndefined()
    })
  })

  describe('click', () => {
    it('opens and closes on trigger clicks without closing the menu', async () => {
      const wrapper = mountMenu()
      await flush()
      await wrapper.get('#a').trigger('click')
      await flush()
      expect(isOpen(wrapper, 'a')).toBe(true)
      expect(wrapper.get('#a').attributes('aria-expanded')).toBe('true')
      expect(wrapper.get('#m-menu').classes()).toContain('show')
      await wrapper.get('#a').trigger('click')
      await flush()
      expect(isOpen(wrapper, 'a')).toBe(false)
      expect(wrapper.get('#m-menu').classes()).toContain('show')
    })

    it('closes the open sibling', async () => {
      const wrapper = mountMenu()
      await flush()
      await wrapper.get('#a').trigger('click')
      await wrapper.get('#b').trigger('click')
      await flush()
      expect(isOpen(wrapper, 'a')).toBe(false)
      expect(isOpen(wrapper, 'b')).toBe(true)
    })

    it('closes nested submenus with their parent', async () => {
      const wrapper = mountMenu()
      await flush()
      await wrapper.get('#a').trigger('click')
      await wrapper.get('#deep').trigger('click')
      await flush()
      expect(isOpen(wrapper, 'deep')).toBe(true)
      await wrapper.get('#a').trigger('click')
      await flush()
      expect(isOpen(wrapper, 'deep')).toBe(false)
    })

    it('ignores clicks with submenuTriggers hover', async () => {
      const wrapper = mountMenu({ submenuTriggers: 'hover', autoClose: false })
      await flush()
      await wrapper.get('#a').trigger('click')
      await flush()
      expect(isOpen(wrapper, 'a')).toBe(false)
    })

    it('does not open when disabled', async () => {
      const wrapper = mountMenu({}, () => [h(BSubmenu, { id: 'a', disabled: true })])
      await flush()
      expect(wrapper.get('#a').attributes('disabled')).toBeDefined()
      expect(wrapper.get('#a').classes()).toContain('disabled')
      await wrapper.get('#a').trigger('click')
      await wrapper.get('#a').trigger('mouseenter')
      await flush()
      expect(isOpen(wrapper, 'a')).toBe(false)
    })
  })

  describe('hover', () => {
    it('opens on hover and closes submenuDelay ms after the pointer leaves', async () => {
      vi.useFakeTimers()
      const wrapper = mountMenu({ submenuDelay: { show: 0, hide: 300 } })
      await wrapper.get('#a').trigger('mouseenter')
      await nextTick()
      expect(isOpen(wrapper, 'a')).toBe(true)
      submenu(wrapper, 'a').dispatchEvent(new MouseEvent('mouseleave'))
      vi.advanceTimersByTime(299)
      await nextTick()
      expect(isOpen(wrapper, 'a')).toBe(true)
      vi.advanceTimersByTime(1)
      await nextTick()
      expect(isOpen(wrapper, 'a')).toBe(false)
    })

    it('stays open when the pointer comes back to the submenu in time', async () => {
      vi.useFakeTimers()
      const wrapper = mountMenu()
      await wrapper.get('#a').trigger('mouseenter')
      submenu(wrapper, 'a').dispatchEvent(new MouseEvent('mouseleave'))
      await wrapper.get('#a-menu').trigger('mouseenter')
      vi.advanceTimersByTime(500)
      await nextTick()
      expect(isOpen(wrapper, 'a')).toBe(true)
    })

    it('opens after the show delay, and not when the pointer leaves first', async () => {
      vi.useFakeTimers()
      const wrapper = mountMenu({ submenuDelay: 200 })
      await wrapper.get('#a').trigger('mouseenter')
      vi.advanceTimersByTime(199)
      await nextTick()
      expect(isOpen(wrapper, 'a')).toBe(false)
      vi.advanceTimersByTime(1)
      await nextTick()
      expect(isOpen(wrapper, 'a')).toBe(true)

      await wrapper.get('#b').trigger('mouseenter')
      submenu(wrapper, 'b').dispatchEvent(new MouseEvent('mouseleave'))
      vi.advanceTimersByTime(500)
      await nextTick()
      expect(isOpen(wrapper, 'b')).toBe(false)
    })

    it('lets a submenu override the menu with its own triggers and delay', async () => {
      vi.useFakeTimers()
      const wrapper = mountMenu({ submenuTriggers: 'click' }, () => [
        h(BSubmenu, { id: 'a', text: 'A', triggers: ['hover'], delay: { show: 0, hide: 50 } }, () =>
          h(BMenuItem, null, () => 'A1'),
        ),
      ])
      await wrapper.get('#a').trigger('click')
      await nextTick()
      expect(isOpen(wrapper, 'a')).toBe(false)
      await wrapper.get('#a').trigger('mouseenter')
      await nextTick()
      expect(isOpen(wrapper, 'a')).toBe(true)
      submenu(wrapper, 'a').dispatchEvent(new MouseEvent('mouseleave'))
      vi.advanceTimersByTime(50)
      await nextTick()
      expect(isOpen(wrapper, 'a')).toBe(false)
    })

    it('opens from neither click nor hover with triggers null, overriding the menu', async () => {
      const wrapper = mountMenu({}, () => [
        h(BSubmenu, { id: 'a', text: 'A', triggers: null }, () => h(BMenuItem, null, () => 'A1')),
      ])
      await wrapper.get('#a').trigger('mouseenter')
      await wrapper.get('#a').trigger('click')
      await nextTick()
      expect(isOpen(wrapper, 'a')).toBe(false)
      await wrapper.get('#a').trigger('keydown', { key: 'ArrowRight' })
      await flush()
      expect(isOpen(wrapper, 'a')).toBe(true)
    })

    it('opens from neither click nor hover with submenuTriggers null on the menu', async () => {
      const wrapper = mountMenu({ submenuTriggers: null }, () => [
        h(BSubmenu, { id: 'a', text: 'A' }, () => h(BMenuItem, null, () => 'A1')),
      ])
      await wrapper.get('#a').trigger('mouseenter')
      await wrapper.get('#a').trigger('click')
      await nextTick()
      expect(isOpen(wrapper, 'a')).toBe(false)
      await wrapper.get('#a').trigger('keydown', { key: 'ArrowRight' })
      await flush()
      expect(isOpen(wrapper, 'a')).toBe(true)
    })

    it('closes the open sibling on hover', async () => {
      const wrapper = mountMenu()
      await wrapper.get('#a').trigger('mouseenter')
      await wrapper.get('#b').trigger('mouseenter')
      await nextTick()
      expect(isOpen(wrapper, 'a')).toBe(false)
      expect(isOpen(wrapper, 'b')).toBe(true)
    })

    it('opens on a touch tap instead of opening on the emulated mouseenter and closing on the click', async () => {
      const wrapper = mountMenu()
      const trigger = wrapper.get('#a').element
      const pointer = (type: string) =>
        trigger.dispatchEvent(
          Object.assign(new MouseEvent(type, { bubbles: type !== 'pointerenter' }), {
            pointerType: 'touch',
          }),
        )
      pointer('pointerenter')
      pointer('pointerdown')
      trigger.dispatchEvent(new MouseEvent('mouseenter'))
      trigger.dispatchEvent(new MouseEvent('click', { bubbles: true }))
      await nextTick()
      expect(isOpen(wrapper, 'a')).toBe(true)
      // The emulated mouseleave of the next tap elsewhere doesn't close it either
      submenu(wrapper, 'a').dispatchEvent(new MouseEvent('mouseleave'))
      await nextTick()
      expect(isOpen(wrapper, 'a')).toBe(true)
    })

    it('hover-opens again once a mouse pointer enters', async () => {
      const wrapper = mountMenu()
      const trigger = wrapper.get('#a').element
      trigger.dispatchEvent(Object.assign(new MouseEvent('pointerdown'), { pointerType: 'touch' }))
      trigger.dispatchEvent(Object.assign(new MouseEvent('pointerenter'), { pointerType: 'mouse' }))
      trigger.dispatchEvent(new MouseEvent('mouseenter'))
      await nextTick()
      expect(isOpen(wrapper, 'a')).toBe(true)
    })

    it('ignores hover with submenuTriggers click', async () => {
      const wrapper = mountMenu({ submenuTriggers: ['click'] })
      await wrapper.get('#a').trigger('mouseenter')
      await nextTick()
      expect(isOpen(wrapper, 'a')).toBe(false)
    })

    it('keeps the submenu open while the pointer moves toward it (safe triangle)', async () => {
      vi.useFakeTimers()
      const wrapper = mountMenu()
      const nested = wrapper.get('#a-menu').element
      vi.spyOn(nested, 'getBoundingClientRect').mockReturnValue(
        DOMRect.fromRect({ x: 100, y: 0, width: 100, height: 100 }),
      )
      const parent = submenu(wrapper, 'a')
      await wrapper.get('#a').trigger('mouseenter')
      parent.dispatchEvent(new MouseEvent('mousemove', { clientX: 10, clientY: 50 }))
      // Between the last position and the submenu's near edge
      parent.dispatchEvent(new MouseEvent('mouseleave', { clientX: 60, clientY: 50 }))
      vi.advanceTimersByTime(500)
      await nextTick()
      expect(isOpen(wrapper, 'a')).toBe(true)
      // Away from it
      parent.dispatchEvent(new MouseEvent('mouseleave', { clientX: 10, clientY: 300 }))
      vi.advanceTimersByTime(500)
      await nextTick()
      expect(isOpen(wrapper, 'a')).toBe(false)
    })
  })

  describe('with the menu', () => {
    it('closes when the menu hides', async () => {
      const wrapper = mountMenu()
      await flush()
      await wrapper.get('#a').trigger('click')
      await wrapper.get('#deep').trigger('click')
      await wrapper.setProps({ modelValue: false })
      await flush()
      expect(isOpen(wrapper, 'a')).toBe(false)
      expect(isOpen(wrapper, 'deep')).toBe(false)
    })

    it('an item click in a submenu closes the menu', async () => {
      const wrapper = mountMenu()
      await flush()
      await wrapper.get('#a').trigger('click')
      const item = wrapper.findAll('#a-menu > .menu-item').find((el) => el.text() === 'A1')!
      await item.trigger('click')
      await flush()
      expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([false])
      expect(isOpen(wrapper, 'a')).toBe(false)
    })

    it('positions the open submenu with data-bs-placement', async () => {
      const wrapper = mountMenu()
      await flush()
      await wrapper.get('#a').trigger('click')
      await flush()
      const nested = wrapper.get('#a-menu')
      expect(nested.attributes('data-bs-placement')).toBe('right-start')
      expect(nested.attributes('style')).toContain('margin: 0')
      expect(nested.attributes('style')).not.toContain('opacity')
    })
  })

  describe('keyboard', () => {
    it.each(['ArrowRight', 'Enter', ' '])(
      '%s on the trigger opens it and focuses its first item',
      async (key) => {
        const wrapper = mountMenu()
        await flush()
        ;(wrapper.get('#a').element as HTMLElement).focus()
        await wrapper.get('#a').trigger('keydown', { key })
        await flush()
        expect(isOpen(wrapper, 'a')).toBe(true)
        expect(focused()).toBe('A1')
      },
    )

    it('uses ArrowLeft to open in RTL', async () => {
      document.documentElement.setAttribute('dir', 'rtl')
      const wrapper = mountMenu()
      await flush()
      await wrapper.get('#a').trigger('keydown', { key: 'ArrowRight' })
      await flush()
      expect(isOpen(wrapper, 'a')).toBe(false)
      await wrapper.get('#a').trigger('keydown', { key: 'ArrowLeft' })
      await flush()
      expect(isOpen(wrapper, 'a')).toBe(true)
      expect(wrapper.get('#a-menu').attributes('data-bs-placement')).toBe('left-start')
    })

    it('follows a dir change on <html> after mount', async () => {
      const wrapper = mountMenu()
      await flush()
      document.documentElement.setAttribute('dir', 'rtl')
      await flush()
      await wrapper.get('#a').trigger('keydown', { key: 'ArrowLeft' })
      await flush()
      expect(isOpen(wrapper, 'a')).toBe(true)
      expect(wrapper.get('#a-menu').attributes('data-bs-placement')).toBe('left-start')
    })

    it('moves within the submenu, skipping disabled items, and Home / End', async () => {
      const wrapper = mountMenu()
      await flush()
      await wrapper.get('#a').trigger('keydown', { key: 'ArrowRight' })
      await flush()
      pressOnFocused('ArrowDown')
      expect(focused()).toBe('A2')
      pressOnFocused('End')
      expect(focused()).toBe('Deeper')
      pressOnFocused('Home')
      expect(focused()).toBe('A1')
      expect(wrapper.get('#m-menu').classes()).toContain('show')
    })

    it.each(['ArrowLeft', 'Escape'])(
      '%s in the submenu closes only it and focuses its trigger',
      async (key) => {
        const wrapper = mountMenu()
        await flush()
        await wrapper.get('#a').trigger('keydown', { key: 'ArrowRight' })
        await flush()
        pressOnFocused(key)
        await flush()
        expect(isOpen(wrapper, 'a')).toBe(false)
        expect(document.activeElement).toBe(wrapper.get('#a').element)
        expect(wrapper.get('#m-menu').classes()).toContain('show')
      },
    )

    it('Escape in a nested submenu closes the innermost one first', async () => {
      const wrapper = mountMenu()
      await flush()
      await wrapper.get('#a').trigger('click')
      await wrapper.get('#deep').trigger('keydown', { key: 'Enter' })
      await flush()
      expect(focused()).toBe('D1')
      pressOnFocused('Escape')
      await flush()
      expect(isOpen(wrapper, 'deep')).toBe(false)
      expect(isOpen(wrapper, 'a')).toBe(true)
      expect(document.activeElement).toBe(wrapper.get('#deep').element)
    })

    it('moving focus along the menu closes the submenu focus left', async () => {
      const wrapper = mountMenu()
      await flush()
      await wrapper.get('#a').trigger('click')
      ;(wrapper.get('#a').element as HTMLElement).focus()
      await wrapper.get('#a').trigger('keydown', { key: 'ArrowDown' })
      await flush()
      expect(focused()).toBe('Other')
      expect(isOpen(wrapper, 'a')).toBe(false)
    })
  })

  describe('stacked submenus', () => {
    // v6 alpha.2's CSS sets this below `sm` and on a scrolling menu (`[data-bs-menu-stacked]`)
    let style: HTMLStyleElement
    beforeEach(() => {
      style = document.createElement('style')
      style.textContent = '.menu { --bs-menu-stack-submenus: 1; }'
      document.head.append(style)
    })
    afterEach(() => {
      style.remove()
    })

    it('renders a Back item first in the open submenu', async () => {
      const wrapper = mountMenu()
      await flush()
      expect(wrapper.find('#a-menu .menu-back').exists()).toBe(false)
      await wrapper.get('#a').trigger('click')
      await flush()
      const back = wrapper.get('#a-menu').element.firstElementChild!
      expect(back.className).toBe('menu-back')
      const button = back.firstElementChild as HTMLElement
      expect(button.tagName).toBe('BUTTON')
      expect(button.className).toBe('menu-item')
      expect(button.getAttribute('type')).toBe('button')
      expect(button.textContent).toBe('Back')
    })

    it('takes the Back label from backText or the back-content slot', async () => {
      const wrapper = mountMenu({}, () => [
        h(BSubmenu, { id: 's', text: 'S', backText: 'Zurück' }, () => [
          h(BMenuItem, null, () => 'x'),
        ]),
        h(
          BSubmenu,
          { id: 't', text: 'T' },
          { default: () => [h(BMenuItem, null, () => 'y')], 'back-content': () => '‹ Up' },
        ),
      ])
      await flush()
      await wrapper.get('#s').trigger('click')
      await flush()
      expect(wrapper.get('#s-menu .menu-back .menu-item').text()).toBe('Zurück')
      await wrapper.get('#t').trigger('click')
      await flush()
      expect(wrapper.get('#t-menu .menu-back .menu-item').text()).toBe('‹ Up')
    })

    it('focuses the Back item when a click opens it', async () => {
      const wrapper = mountMenu()
      await flush()
      await wrapper.get('#a').trigger('click')
      await flush()
      expect(document.activeElement).toBe(wrapper.get('#a-menu .menu-back .menu-item').element)
    })

    it('focuses the Back item when the keyboard opens it, and moves on to the items', async () => {
      const wrapper = mountMenu()
      await flush()
      await wrapper.get('#a').trigger('keydown', { key: 'ArrowRight' })
      await flush()
      expect(focused()).toBe('Back')
      pressOnFocused('ArrowDown')
      expect(focused()).toBe('A1')
      pressOnFocused('Home')
      expect(focused()).toBe('Back')
    })

    it('Back closes only the submenu, without closing the menu, and focuses the trigger', async () => {
      const wrapper = mountMenu()
      await flush()
      await wrapper.get('#a').trigger('click')
      await flush()
      await wrapper.get('#a-menu .menu-back .menu-item').trigger('click')
      await flush()
      expect(isOpen(wrapper, 'a')).toBe(false)
      expect(wrapper.find('#a-menu .menu-back').exists()).toBe(false)
      expect(wrapper.get('#m-menu').classes()).toContain('show')
      expect(document.activeElement).toBe(wrapper.get('#a').element)
    })

    it.each(['ArrowLeft', 'Escape'])('%s closes the stacked submenu', async (key) => {
      const wrapper = mountMenu()
      await flush()
      await wrapper.get('#a').trigger('click')
      await flush()
      pressOnFocused(key)
      await flush()
      expect(isOpen(wrapper, 'a')).toBe(false)
      expect(document.activeElement).toBe(wrapper.get('#a').element)
      expect(wrapper.get('#m-menu').classes()).toContain('show')
    })

    // v6 alpha.2 hides the trigger of an open stacked submenu
    // (`.submenu.show:has(> .menu.show) > .menu-item`), and a browser does not focus a hidden
    // element; happy-dom does, so the focus spy below refuses it as a browser would. Focusing
    // the trigger before Vue un-hides it would lose focus, and the next Escape would reach a
    // surrounding dialog (a navbar drawer) instead of closing the menu
    describe('with the trigger hidden while open', () => {
      let hide: HTMLStyleElement
      beforeEach(() => {
        hide = document.createElement('style')
        hide.textContent = '.submenu.show > .menu-item { display: none; }'
        document.head.append(hide)
        const focus = HTMLElement.prototype.focus
        vi.spyOn(HTMLElement.prototype, 'focus').mockImplementation(function (
          this: HTMLElement,
          options?: FocusOptions,
        ) {
          if (getComputedStyle(this).display === 'none') return
          focus.call(this, options)
        })
      })
      afterEach(() => {
        hide.remove()
        vi.restoreAllMocks()
      })

      it.each([
        ['Escape', () => pressOnFocused('Escape')],
        ['ArrowLeft', () => pressOnFocused('ArrowLeft')],
        ['Back', () => (document.activeElement as HTMLElement).click()],
      ])(
        '%s focuses the trigger once it shows, and the next Escape closes only the menu',
        async (_, exit) => {
          // The keydown listener on the body stands in for a dialog around the menu
          const outerEscapes = vi.fn<() => void>()
          const onOuterKeydown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') outerEscapes()
          }
          document.body.addEventListener('keydown', onOuterKeydown)
          try {
            const wrapper = mountMenu()
            await flush()
            await wrapper.get('#a').trigger('click')
            await flush()
            expect(focused()).toBe('Back')
            exit()
            await flush()
            expect(isOpen(wrapper, 'a')).toBe(false)
            expect(document.activeElement).toBe(wrapper.get('#a').element)
            pressOnFocused('Escape')
            await flush()
            expect(wrapper.get('#m-menu').classes()).not.toContain('show')
            expect(outerEscapes).not.toHaveBeenCalled()
          } finally {
            document.body.removeEventListener('keydown', onOuterKeydown)
          }
        },
      )
    })

    it('ignores hover', async () => {
      const wrapper = mountMenu()
      await wrapper.get('#a').trigger('mouseenter')
      await flush()
      expect(isOpen(wrapper, 'a')).toBe(false)
    })

    it('opens a hover-only submenu on click', async () => {
      const wrapper = mountMenu({ submenuTriggers: ['hover'], autoClose: false })
      await flush()
      await wrapper.get('#a').trigger('click')
      await flush()
      expect(isOpen(wrapper, 'a')).toBe(true)
    })

    it('gives the Back item the menuitem role in an ARIA menu', async () => {
      const wrapper = mountMenu({ menuAttrs: { role: 'menu' } })
      await flush()
      await wrapper.get('#a').trigger('click')
      await flush()
      expect(wrapper.get('#a-menu .menu-back').attributes('role')).toBe('none')
      expect(wrapper.get('#a-menu .menu-back .menu-item').attributes('role')).toBe('menuitem')
    })
  })

  describe('keyboard input', () => {
    it.each([
      ['isComposing', { isComposing: true }],
      ['keyCode 229', { keyCode: 229 }],
    ])('ignores keys during IME composition (%s)', async (_, init) => {
      const wrapper = mountMenu()
      await flush()
      const trigger = wrapper.get('#a').element as HTMLElement
      trigger.focus()
      trigger.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, ...init }),
      )
      await flush()
      expect(isOpen(wrapper, 'a')).toBe(false)
      await wrapper.get('#a').trigger('keydown', { key: 'ArrowRight' })
      await flush()
      pressOnFocused('ArrowDown')
      expect(focused()).toBe('A2')
      ;(document.activeElement as HTMLElement).dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, ...init }),
      )
      await flush()
      expect(isOpen(wrapper, 'a')).toBe(true)
    })

    it.each(['input', 'select', 'textarea'])(
      'leaves ArrowLeft and ArrowDown alone in a %s in a submenu',
      async (tag) => {
        const wrapper = mountMenu({}, () => [
          h(BSubmenu, { id: 'a', text: 'More' }, () => [
            h(BMenuItem, null, () => 'A1'),
            h(tag, { id: 'control' }),
          ]),
        ])
        await flush()
        await wrapper.get('#a').trigger('click')
        await flush()
        const control = wrapper.get('#control').element as HTMLElement
        control.focus()
        for (const key of ['ArrowLeft', 'ArrowDown', 'Home']) {
          control.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }))
          await flush()
          expect(document.activeElement).toBe(control)
          expect(isOpen(wrapper, 'a')).toBe(true)
        }
      },
    )
  })

  describe('ARIA menu', () => {
    const mountAriaMenu = () => mountMenu({ menuAttrs: { role: 'menu' } })

    it('gives the toggle aria-haspopup menu', () => {
      expect(mountAriaMenu().get('#m').attributes('aria-haspopup')).toBe('menu')
    })

    it('makes the trigger a menuitem and the nested menu a menu', () => {
      const wrapper = mountAriaMenu()
      expect(wrapper.get('#a').attributes('role')).toBe('menuitem')
      expect(wrapper.get('#a-menu').attributes('role')).toBe('menu')
      expect(wrapper.get('#deep-menu').attributes('role')).toBe('menu')
    })

    it('lets menuAttrs override the nested menu role', () => {
      const wrapper = mountMenu({ menuAttrs: { role: 'menu' } }, () => [
        h(BSubmenu, { id: 's', menuAttrs: { role: 'group' } }),
      ])
      expect(wrapper.get('#s-menu').attributes('role')).toBe('group')
    })
  })
})
