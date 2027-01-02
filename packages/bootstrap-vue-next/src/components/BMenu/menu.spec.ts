import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test'
import { defineComponent, h, inject, nextTick } from 'vue'
import BMenu from './BMenu.vue'
import BMenuItem from './BMenuItem.vue'
import BButton from '../BButton/BButton.vue'
import BButtonGroup from '../BButton/BButtonGroup.vue'
import BInputGroup from '../BInputGroup/BInputGroup.vue'
import { menuInjectionKey } from '../../utils/keys'
import type { BvTriggerableEvent } from '../../utils'

/** Let Vue patch and a few animation frames pass */
const flush = async (frames = 3) => {
  for (let i = 0; i < frames; i++) {
    await nextTick()
    await new Promise((resolve) => requestAnimationFrame(() => resolve(undefined)))
  }
  await nextTick()
}

const items = () => [
  h(BMenuItem, null, () => 'One'),
  h(BMenuItem, { disabled: true }, () => 'Disabled'),
  h(BMenuItem, null, () => 'Two'),
  h(BMenuItem, null, () => 'Three'),
]

const mountMenu = (props: Record<string, unknown> = {}, slots: Record<string, unknown> = {}) =>
  mount(BMenu, {
    props: { id: 'm', text: 'Menu', ...props },
    slots: { default: items, ...slots },
    attachTo: document.body,
  })

describe('menu', () => {
  enableAutoUnmount(afterEach)

  describe('markup', () => {
    it('renders the toggle and the .menu as siblings without a wrapper', () => {
      const wrapper = mountMenu()
      const root = wrapper.element.parentElement as HTMLElement
      const toggle = root.querySelector('button#m') as HTMLElement
      const menu = root.querySelector('div.menu') as HTMLElement
      expect(toggle).not.toBeNull()
      expect(menu).not.toBeNull()
      expect(toggle.parentElement).toBe(menu.parentElement)
      expect(root.querySelector('.btn-group')).toBeNull()
      expect(root.querySelector('.dropdown, .dropdown-menu, .dropdown-toggle')).toBeNull()
    })

    it('styles the toggle as a secondary solid button with the text', () => {
      const wrapper = mountMenu()
      const toggle = wrapper.get('#m')
      expect(toggle.classes()).toContain('btn-solid')
      expect(toggle.classes()).toContain('theme-secondary')
      expect(toggle.text()).toBe('Menu')
      expect(toggle.attributes('type')).toBe('button')
    })

    it('links the toggle and the menu with aria-expanded and aria-controls', () => {
      const wrapper = mountMenu()
      const toggle = wrapper.get('#m')
      expect(toggle.attributes('aria-expanded')).toBe('false')
      expect(toggle.attributes('aria-controls')).toBe('m-menu')
      expect(wrapper.get('.menu').attributes('id')).toBe('m-menu')
    })

    it('sets no menu roles and no aria-haspopup by default', () => {
      const wrapper = mountMenu()
      expect(wrapper.get('.menu').attributes('role')).toBeUndefined()
      expect(wrapper.get('#m').attributes('aria-haspopup')).toBeUndefined()
      expect(wrapper.findAll('[role="menuitem"]')).toHaveLength(0)
    })

    it('makes the items menuitems with menuAttrs role menu', () => {
      const wrapper = mountMenu(
        { menuAttrs: { role: 'menu' } },
        {
          default: () => [
            h(BMenuItem, null, () => 'Plain'),
            h(BMenuItem, { href: '/x' }, () => 'Link'),
            h(BMenuItem, { selected: true }, () => 'Selectable'),
            h(BMenuItem, { selected: false, role: 'menuitemradio' }, () => 'Radio'),
            h(BMenuItem, { role: 'presentation' }, () => 'Own role'),
          ],
        },
      )
      expect(wrapper.get('#m').attributes('aria-haspopup')).toBe('menu')
      const [plain, link, selectable, radio, own] = wrapper.findAll('.menu-item')
      expect(plain.attributes('role')).toBe('menuitem')
      expect(plain.attributes('aria-pressed')).toBeUndefined()
      expect(link.attributes('role')).toBe('menuitem')
      expect(selectable.attributes('role')).toBe('menuitemcheckbox')
      expect(selectable.attributes('aria-checked')).toBe('true')
      expect(selectable.attributes('aria-pressed')).toBeUndefined()
      expect(radio.attributes('role')).toBe('menuitemradio')
      expect(radio.attributes('aria-checked')).toBe('false')
      expect(own.attributes('role')).toBe('presentation')
    })

    it('renders no caret class', () => {
      const wrapper = mountMenu()
      expect(
        wrapper
          .get('#m')
          .classes()
          .some((c) => c.includes('caret')),
      ).toBe(false)
    })

    it('uses the button-content slot for the toggle content', () => {
      const wrapper = mountMenu({}, { 'button-content': () => 'Custom' })
      expect(wrapper.get('#m').text()).toBe('Custom')
    })

    it('renders the items as direct children of .menu', () => {
      const wrapper = mountMenu()
      const menu = wrapper.get('.menu').element
      expect(menu.querySelectorAll(':scope > .menu-item')).toHaveLength(4)
    })

    it('has no inline position and no data-bs-placement while hidden', () => {
      const wrapper = mountMenu()
      const menu = wrapper.get('.menu')
      expect(menu.attributes('style')).toBeUndefined()
      expect(menu.attributes('data-bs-placement')).toBeUndefined()
    })
  })

  describe('part attrs', () => {
    it('puts fallthrough attrs on the toggle', () => {
      const wrapper = mount(BMenu, {
        props: { id: 'm' },
        attrs: { class: 'from-attrs', 'data-x': '1' },
      })
      const toggle = wrapper.get('#m')
      expect(toggle.classes()).toContain('from-attrs')
      expect(toggle.classes()).toContain('btn-solid')
      expect(toggle.attributes('data-x')).toBe('1')
      expect(wrapper.get('.menu').classes()).not.toContain('from-attrs')
    })

    it('keeps its own id over a fallthrough id', () => {
      const wrapper = mount(BMenu, { props: { id: 'm' }, attrs: { id: 'other' } })
      expect(wrapper.find('#m').exists()).toBe(true)
      expect(wrapper.find('#other').exists()).toBe(false)
    })

    it('merges menuAttrs into the menu', () => {
      const wrapper = mountMenu({ menuAttrs: { class: 'custom-menu', role: 'menu' } })
      const menu = wrapper.get('.menu')
      expect(menu.classes()).toContain('custom-menu')
      expect(menu.classes()).toContain('menu')
      expect(menu.attributes('role')).toBe('menu')
    })
  })

  describe('classes', () => {
    it('adds menu-translucent and menu-scrollable', () => {
      const wrapper = mountMenu({ translucent: true, scrollable: true })
      const menu = wrapper.get('.menu')
      expect(menu.classes()).toContain('menu-translucent')
      expect(menu.classes()).toContain('menu-scrollable')
    })

    it('adds transition-none with noTransition', () => {
      const wrapper = mountMenu({ noTransition: true })
      expect(wrapper.get('.menu').classes()).toContain('transition-none')
    })

    it('uses variant, size and color on the toggle', () => {
      const wrapper = mountMenu({ variant: 'outline', size: 'lg', color: { theme: 'primary' } })
      const toggle = wrapper.get('#m')
      expect(toggle.classes()).toContain('btn-outline')
      expect(toggle.classes()).toContain('btn-lg')
      expect(toggle.classes()).toContain('theme-primary')
    })
  })

  describe('show and hide', () => {
    it('opens on toggle click and closes on the next one', async () => {
      const wrapper = mountMenu()
      const toggle = wrapper.get('#m')
      await toggle.trigger('click')
      await flush()
      expect(wrapper.get('.menu').classes()).toContain('show')
      expect(toggle.classes()).toContain('show')
      expect(toggle.attributes('aria-expanded')).toBe('true')
      expect(wrapper.emitted('shown')).toHaveLength(1)
      await toggle.trigger('click')
      await flush()
      expect(wrapper.get('.menu').classes()).not.toContain('show')
      expect(toggle.attributes('aria-expanded')).toBe('false')
      const hidden = wrapper.emitted('hidden') as [BvTriggerableEvent][]
      expect(hidden[0][0].trigger).toBe('toggle')
    })

    it('emits toggle once per toggle click, before show and hide', async () => {
      const calls: string[] = []
      const log = (event: BvTriggerableEvent) => calls.push(event.eventType)
      const wrapper = mountMenu({ onToggle: log, onShow: log, onHide: log })
      const toggle = wrapper.get('#m')
      await toggle.trigger('click')
      await flush()
      expect(calls).toEqual(['toggle', 'show'])
      await toggle.trigger('click')
      await flush()
      expect(calls).toEqual(['toggle', 'show', 'toggle', 'hide'])
      const events = wrapper.emitted('toggle') as [BvTriggerableEvent][]
      expect(events.every(([event]) => event.cancelable)).toBe(true)
    })

    it('a prevented toggle click neither opens nor closes the menu', async () => {
      const wrapper = mountMenu({ onToggle: (event: BvTriggerableEvent) => event.preventDefault() })
      const toggle = wrapper.get('#m')
      await toggle.trigger('click')
      await flush()
      expect(wrapper.get('.menu').classes()).not.toContain('show')
      expect(wrapper.emitted('show')).toBeUndefined()
      expect(wrapper.emitted('toggle-prevented')).toHaveLength(1)

      await wrapper.setProps({ modelValue: true })
      await flush()
      await toggle.trigger('click')
      await flush()
      expect(wrapper.get('.menu').classes()).toContain('show')
      expect(wrapper.emitted('hide')).toBeUndefined()
      expect(wrapper.emitted('toggle')).toHaveLength(2)
    })

    it('a toggle click in an activator slot emits toggle once', async () => {
      const wrapper = mountMenu(
        {},
        {
          activator: ({ props }: { props: Record<string, unknown> }) =>
            h('button', { ...props, class: 'opener' }, 'Open'),
        },
      )
      await wrapper.get('.opener').trigger('click')
      await flush()
      expect(wrapper.emitted('toggle')).toHaveLength(1)
      expect(wrapper.get('.menu').classes()).toContain('show')
    })

    it('follows v-model', async () => {
      const wrapper = mountMenu({ modelValue: false })
      await wrapper.setProps({ modelValue: true })
      await flush()
      expect(wrapper.get('.menu').classes()).toContain('show')
      await wrapper.setProps({ modelValue: false })
      await flush()
      expect(wrapper.get('.menu').classes()).not.toContain('show')
    })

    it('emits update:modelValue', async () => {
      const wrapper = mountMenu()
      await wrapper.get('#m').trigger('click')
      await flush()
      expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([true])
    })

    it('writes data-bs-placement and the inline position once shown', async () => {
      const wrapper = mountMenu({ modelValue: true })
      await flush(5)
      const menu = wrapper.get('.menu')
      expect(menu.attributes('data-bs-placement')).toBe('bottom-start')
      const style = (menu.element as HTMLElement).style
      expect(style.position).toBe('absolute')
      expect(style.margin).toBe('0px')
      expect(style.transform).toBe('')
    })

    it('uses the Floating UI placement', async () => {
      const wrapper = mountMenu({ modelValue: true, placement: 'right-end' })
      await flush(5)
      expect(wrapper.get('.menu').attributes('data-bs-placement')).toBe('right-end')
    })

    it('positions against the reference element instead of the toggle', async () => {
      const anchor = document.createElement('div')
      anchor.id = 'menu-anchor'
      document.body.append(anchor)
      const spy = vi.spyOn(anchor, 'getBoundingClientRect')
      const wrapper = mountMenu({ modelValue: true, reference: '#menu-anchor' })
      await flush(5)
      expect(spy).toHaveBeenCalled()
      expect(wrapper.get('.menu').attributes('data-bs-placement')).toBe('bottom-start')
      anchor.remove()
    })

    it('replaces the default middleware with floatingMiddleware', async () => {
      const fn = vi.fn<(state: { x: number; y: number }) => { x: number; y: number }>(
        ({ x, y }) => ({
          x: x + 7,
          y,
        }),
      )
      mountMenu({ modelValue: true, floatingMiddleware: [{ name: 'custom', fn }] })
      await flush(5)
      expect(fn).toHaveBeenCalled()
    })

    it('writes the available size while shown and clears it after hidden', async () => {
      const wrapper = mountMenu({ modelValue: true })
      await flush(5)
      const style = (wrapper.get('.menu').element as HTMLElement).style
      expect(style.getPropertyValue('--bs-menu-available-width')).toMatch(/^\d+px$/)
      expect(style.getPropertyValue('--bs-menu-available-height')).toMatch(/^\d+px$/)
      await wrapper.setProps({ modelValue: false })
      await flush(5)
      expect(style.getPropertyValue('--bs-menu-available-width')).toBe('')
      expect(style.getPropertyValue('--bs-menu-available-height')).toBe('')
    })

    it('marks a menu that overflows constrained, and a scrolling menu stacked', async () => {
      const wrapper = mountMenu({ modelValue: false })
      const menu = wrapper.get('.menu').element as HTMLElement
      Object.defineProperty(menu, 'scrollHeight', { configurable: true, value: 500 })
      Object.defineProperty(menu, 'clientHeight', { configurable: true, value: 200 })
      await wrapper.setProps({ modelValue: true })
      await flush(5)
      expect(menu.hasAttribute('data-bs-menu-constrained')).toBe(true)
      await wrapper.setProps({ modelValue: false })
      await flush(5)
      expect(menu.hasAttribute('data-bs-menu-constrained')).toBe(false)
      expect(menu.hasAttribute('data-bs-menu-stacked')).toBe(false)
    })

    it('marks a menu stacked when it scrolls', async () => {
      const wrapper = mountMenu({ modelValue: false, menuAttrs: { style: 'overflow-y: auto' } })
      await wrapper.setProps({ modelValue: true })
      await flush(5)
      const menu = wrapper.get('.menu').element as HTMLElement
      expect(menu.hasAttribute('data-bs-menu-stacked')).toBe(true)
      expect(menu.hasAttribute('data-bs-menu-constrained')).toBe(false)
    })

    it('skips positioning with display static', async () => {
      const wrapper = mountMenu({ modelValue: true, display: 'static' })
      await flush(5)
      const menu = wrapper.get('.menu')
      expect(menu.attributes('data-bs-display')).toBe('static')
      expect(menu.attributes('data-bs-placement')).toBeUndefined()
    })

    it('exposes show, hide, toggle and update', async () => {
      const wrapper = mountMenu()
      const vm = wrapper.vm as unknown as {
        show: () => Promise<unknown>
        hide: () => Promise<unknown>
        toggle: () => Promise<unknown>
        update: () => Promise<void>
      }
      expect(typeof vm.update).toBe('function')
      await vm.show()
      expect(wrapper.get('.menu').classes()).toContain('show')
      await vm.toggle()
      expect(wrapper.get('.menu').classes()).not.toContain('show')
    })

    it('renders lazy content only once shown', async () => {
      const wrapper = mountMenu({ lazy: true })
      expect(wrapper.findAll('.menu-item')).toHaveLength(0)
      await wrapper.get('#m').trigger('click')
      await flush()
      expect(wrapper.findAll('.menu-item')).toHaveLength(4)
    })

    it('teleports the menu only with teleportTo', async () => {
      const target = document.createElement('div')
      target.id = 'menu-target'
      document.body.appendChild(target)
      const wrapper = mountMenu({ teleportTo: '#menu-target' })
      await nextTick()
      expect(target.querySelector('.menu')).not.toBeNull()
      wrapper.unmount()
      target.remove()
    })
  })

  describe('teleported tab order', () => {
    const setup = async () => {
      const target = document.createElement('div')
      target.id = 'menu-tab-target'
      document.body.appendChild(target)
      const wrapper = mountMenu({ teleportTo: '#menu-tab-target', modelValue: true })
      await flush()
      const stops = Array.from(target.querySelectorAll<HTMLElement>('.menu-item:not(:disabled)'))
      // jsdom has no layout: report every element as rendered
      stops.forEach((el) => {
        el.getClientRects = () => [new DOMRect(0, 0, 10, 10)] as unknown as DOMRectList
      })
      return { wrapper, target, stops, toggle: wrapper.get('#m').element as HTMLElement }
    }
    const tab = (el: HTMLElement, shiftKey = false) => {
      const event = new KeyboardEvent('keydown', {
        key: 'Tab',
        shiftKey,
        bubbles: true,
        cancelable: true,
      })
      el.dispatchEvent(event)
      return event
    }

    it('moves Tab from the open toggle into the teleported menu', async () => {
      const { target, stops, toggle } = await setup()
      toggle.focus()
      expect(tab(toggle).defaultPrevented).toBe(true)
      expect(document.activeElement).toBe(stops[0])
      target.remove()
    })

    it('moves Shift+Tab from the first item back to the toggle', async () => {
      const { target, stops, toggle } = await setup()
      stops[0]!.focus()
      expect(tab(stops[0]!, true).defaultPrevented).toBe(true)
      expect(document.activeElement).toBe(toggle)
      target.remove()
    })

    it('hands Tab from the last item back to the toggle without preventing it', async () => {
      const { target, stops, toggle } = await setup()
      stops.at(-1)!.focus()
      expect(tab(stops.at(-1)!).defaultPrevented).toBe(false)
      expect(document.activeElement).toBe(toggle)
      target.remove()
    })

    it('leaves Tab alone when the menu is in place', async () => {
      const wrapper = mountMenu({ modelValue: true })
      await flush()
      const toggle = wrapper.get('#m').element as HTMLElement
      toggle.focus()
      expect(tab(toggle).defaultPrevented).toBe(false)
    })
  })

  describe('disabled guard', () => {
    it('disables the toggle', () => {
      const wrapper = mountMenu({ disabled: true })
      expect(wrapper.get('#m').attributes('disabled')).toBeDefined()
    })

    it('cannot be opened by show()', async () => {
      const wrapper = mountMenu({ disabled: true })
      const result = await (wrapper.vm as unknown as { show: () => Promise<unknown> }).show()
      expect(result).toBe('show-prevented')
      expect(wrapper.get('.menu').classes()).not.toContain('show')
      expect(wrapper.emitted('show')).toBeUndefined()
    })

    it('cannot be opened by v-model and writes it back', async () => {
      const wrapper = mountMenu({ disabled: true, modelValue: false })
      await wrapper.setProps({ modelValue: true })
      await flush()
      expect(wrapper.get('.menu').classes()).not.toContain('show')
      const updates = wrapper.emitted('update:modelValue')
      expect(updates?.at(-1)).toEqual([false])
    })

    it('cannot be opened by an injected show', async () => {
      let injected: { show: () => Promise<boolean | string> } | null = null
      const Child = defineComponent({
        setup() {
          injected = inject(menuInjectionKey, null)
          return () => h('span')
        },
      })
      const wrapper = mountMenu({ disabled: true }, { default: () => h(Child) })
      const result = await injected!.show()
      expect(result).toBe('show-prevented')
      expect(wrapper.get('.menu').classes()).not.toContain('show')
    })

    it('cannot be opened by toggle()', async () => {
      const wrapper = mountMenu({ disabled: true })
      const result = await (wrapper.vm as unknown as { toggle: () => Promise<unknown> }).toggle()
      expect(result).toBe(false)
      expect(wrapper.get('.menu').classes()).not.toContain('show')
      expect(wrapper.emitted('toggle')).toBeUndefined()
      expect(wrapper.emitted('show')).toBeUndefined()
    })

    it('does not stay open when it mounts disabled with a true v-model', async () => {
      const wrapper = mountMenu({ disabled: true, modelValue: true })
      expect(wrapper.get('.menu').classes()).not.toContain('show')
      await flush()
      expect(wrapper.get('.menu').classes()).not.toContain('show')
      expect(wrapper.get('#m').attributes('aria-expanded')).toBe('false')
      expect(wrapper.emitted('update:modelValue')).toEqual([[false]])
      expect(wrapper.emitted('show')).toBeUndefined()
    })

    it('stays closed when it is enabled again', async () => {
      const wrapper = mountMenu({ modelValue: true })
      await flush()
      await wrapper.setProps({ disabled: true })
      await flush()
      expect(wrapper.emitted('update:modelValue')).toEqual([[false]])
      await wrapper.setProps({ disabled: false })
      await flush()
      expect(wrapper.get('.menu').classes()).not.toContain('show')
      expect(wrapper.get('#m').attributes('aria-expanded')).toBe('false')
    })

    it('closes when it becomes disabled', async () => {
      const wrapper = mountMenu({ modelValue: true })
      await flush()
      expect(wrapper.get('.menu').classes()).toContain('show')
      await wrapper.setProps({ disabled: true })
      await flush()
      expect(wrapper.get('.menu').classes()).not.toContain('show')
      const hidden = wrapper.emitted('hidden') as [BvTriggerableEvent][]
      expect(hidden[0][0].trigger).toBe('disabled')
    })

    it('closes when it becomes disabled even if hide is prevented', async () => {
      const wrapper = mountMenu({
        modelValue: true,
        onHide: (event: BvTriggerableEvent) => event.preventDefault(),
      })
      await flush()
      await wrapper.setProps({ disabled: true })
      await flush()
      expect(wrapper.get('.menu').classes()).not.toContain('show')
      expect(wrapper.emitted('hide-prevented')).toBeUndefined()
      expect(wrapper.emitted('update:modelValue')).toEqual([[false]])
    })
  })

  describe('auto-close', () => {
    const open = async (
      props: Record<string, unknown> = {},
      slots: Record<string, unknown> = {},
    ) => {
      const wrapper = mountMenu(props, slots)
      await wrapper.get('#m').trigger('click')
      await flush()
      expect(wrapper.get('.menu').classes()).toContain('show')
      return wrapper
    }
    const lastTrigger = (wrapper: ReturnType<typeof mountMenu>) =>
      (wrapper.emitted('hidden') as [BvTriggerableEvent][] | undefined)?.at(-1)?.[0].trigger

    it('closes on an outside click', async () => {
      const wrapper = await open()
      document.body.click()
      await flush()
      expect(wrapper.get('.menu').classes()).not.toContain('show')
      expect(lastTrigger(wrapper)).toBe('click-outside')
    })

    describe('opened or refused by an event outside it', () => {
      // A browser runs microtasks, and so Vue's render, between the listeners of one user event;
      // `dispatchEvent` doesn't. So this walks one event through the document by hand: its capture
      // listeners, the opener, a render, then the bubble listeners the document has by then
      const listeners = new Set<{ type: string; fn: unknown; capture: boolean }>()
      const isCapture = (options: unknown) =>
        typeof options === 'object' && options !== null
          ? (options as AddEventListenerOptions).capture === true
          : options === true
      const find = (type: string, fn: unknown, capture: boolean) =>
        [...listeners].find((l) => l.type === type && l.fn === fn && l.capture === capture)

      beforeEach(() => {
        listeners.clear()
        const add = document.addEventListener.bind(document)
        const remove = document.removeEventListener.bind(document)
        vi.spyOn(document, 'addEventListener').mockImplementation(
          (type: string, fn: EventListenerOrEventListenerObject, options?: unknown) => {
            if (!find(type, fn, isCapture(options)))
              listeners.add({ type, fn, capture: isCapture(options) })
            add(type, fn, options as AddEventListenerOptions)
          },
        )
        vi.spyOn(document, 'removeEventListener').mockImplementation(
          (type: string, fn: EventListenerOrEventListenerObject, options?: unknown) => {
            const listener = find(type, fn, isCapture(options))
            if (listener) listeners.delete(listener)
            remove(type, fn, options as EventListenerOptions)
          },
        )
      })
      afterEach(() => {
        vi.restoreAllMocks()
        document.body.innerHTML = ''
      })

      const userEvent = async (event: Event, handler: () => void = () => {}) => {
        const target = document.createElement('button')
        document.body.append(target)
        Object.defineProperty(event, 'target', { value: target })
        event.composedPath = () => [target, document.body, document.documentElement, document]
        const run = (capture: boolean) =>
          [...listeners]
            .filter((l) => l.type === event.type && l.capture === capture)
            .forEach((l) => (l.fn as (event: Event) => void)(event))
        run(true)
        handler()
        await flush()
        run(false)
        await flush()
      }
      const click = (handler?: () => void) => userEvent(new MouseEvent('click'), handler)
      type Exposed = { show: () => Promise<unknown>; toggle: () => Promise<unknown> }

      it.each([
        ['v-model', (w: ReturnType<typeof mountMenu>) => void w.setProps({ modelValue: true })],
        ['show()', (w: ReturnType<typeof mountMenu>) => void (w.vm as unknown as Exposed).show()],
        [
          'toggle()',
          (w: ReturnType<typeof mountMenu>) => void (w.vm as unknown as Exposed).toggle(),
        ],
      ])('stays open after the click that opened it with %s', async (_, openMenu) => {
        const wrapper = mountMenu()
        await flush()
        await click(() => openMenu(wrapper))
        expect(wrapper.get('.menu').classes()).toContain('show')
        expect(wrapper.emitted('hide')).toBeUndefined()
        // The next outside click closes it, on the first try
        await click()
        expect(wrapper.get('.menu').classes()).not.toContain('show')
        expect(lastTrigger(wrapper)).toBe('click-outside')
      })

      it.each([
        ['v-model', (w: ReturnType<typeof mountMenu>) => void w.setProps({ modelValue: false })],
        [
          'toggle()',
          (w: ReturnType<typeof mountMenu>) => void (w.vm as unknown as Exposed).toggle(),
        ],
      ])('a click asks to hide once when its %s hide is prevented', async (_, closeMenu) => {
        const onHide = vi
          .fn<(event: BvTriggerableEvent) => void>()
          .mockImplementationOnce((event) => event.preventDefault())
        const wrapper = mountMenu({ modelValue: true, onHide })
        await flush()
        await click(() => closeMenu(wrapper))
        expect(onHide).toHaveBeenCalledTimes(1)
        expect(wrapper.get('.menu').classes()).toContain('show')
        // The next outside click asks again
        await click()
        expect(onHide).toHaveBeenCalledTimes(2)
        expect(wrapper.get('.menu').classes()).not.toContain('show')
      })

      it('a click whose toggle is prevented does not ask to hide', async () => {
        const wrapper = mountMenu({
          modelValue: true,
          onToggle: (event: BvTriggerableEvent) => event.preventDefault(),
        })
        await flush()
        await click(() => void (wrapper.vm as unknown as Exposed).toggle())
        expect(wrapper.emitted('hide')).toBeUndefined()
        expect(wrapper.get('.menu').classes()).toContain('show')
      })

      it('stays open after the click that mounted it open', async () => {
        let wrapper!: ReturnType<typeof mountMenu>
        await click(() => {
          wrapper = mountMenu({ modelValue: true })
        })
        expect(wrapper.get('.menu').classes()).toContain('show')
        await click()
        expect(wrapper.get('.menu').classes()).not.toContain('show')
      })

      it('stays open after the Tab keyup that opened it, and closes on the next one', async () => {
        const wrapper = mountMenu()
        await flush()
        const tab = () => new KeyboardEvent('keyup', { key: 'Tab' })
        await userEvent(tab(), () => void wrapper.setProps({ modelValue: true }))
        expect(wrapper.get('.menu').classes()).toContain('show')
        await userEvent(tab())
        expect(wrapper.get('.menu').classes()).not.toContain('show')
        expect(lastTrigger(wrapper)).toBe('tab')
      })
    })

    it('ignores right clicks', async () => {
      const wrapper = await open()
      document.body.dispatchEvent(new MouseEvent('click', { bubbles: true, button: 2 }))
      await flush()
      expect(wrapper.get('.menu').classes()).toContain('show')
    })

    it('closes on an item click with trigger item', async () => {
      const wrapper = await open()
      await wrapper.findAll('.menu-item')[0].trigger('click')
      await flush()
      expect(wrapper.get('.menu').classes()).not.toContain('show')
      expect(lastTrigger(wrapper)).toBe('item')
    })

    it('stays open on an item click inside a form in the menu', async () => {
      const wrapper = await open(
        {},
        { default: () => h('form', null, [h(BMenuItem, { class: 'in-form' }, () => 'Apply')]) },
      )
      await wrapper.get('.in-form').trigger('click')
      await flush()
      expect(wrapper.get('.menu').classes()).toContain('show')
      expect(wrapper.emitted('hide')).toBeUndefined()
    })

    it('an item click asks to hide once, and a prevented item hide keeps the menu open', async () => {
      const triggers: string[] = []
      const wrapper = await open({
        onHide: (event: BvTriggerableEvent) => {
          triggers.push(event.trigger ?? '')
          if (event.trigger === 'item') event.preventDefault()
        },
      })
      await wrapper.findAll('.menu-item')[0].trigger('click')
      await flush()
      expect(triggers).toEqual(['item'])
      expect(wrapper.get('.menu').classes()).toContain('show')
    })

    it('closes on another click inside the menu', async () => {
      const wrapper = await open({}, { default: () => h('span', { class: 'menu-text' }, 'Text') })
      ;(wrapper.get('.menu-text').element as HTMLElement).click()
      await flush()
      expect(wrapper.get('.menu').classes()).not.toContain('show')
      expect(lastTrigger(wrapper)).toBe('click-inside')
    })

    it('stays open with autoClose false, except for Escape', async () => {
      const wrapper = await open({ autoClose: false })
      document.body.click()
      await wrapper.findAll('.menu-item')[0].trigger('click')
      await flush()
      expect(wrapper.get('.menu').classes()).toContain('show')
      await wrapper.get('.menu').trigger('keydown', { key: 'Escape' })
      await flush()
      expect(wrapper.get('.menu').classes()).not.toContain('show')
      expect(lastTrigger(wrapper)).toBe('esc')
    })

    it('autoClose inside closes only on inside clicks', async () => {
      const wrapper = await open({ autoClose: 'inside' })
      document.body.click()
      await flush()
      expect(wrapper.get('.menu').classes()).toContain('show')
      await wrapper.findAll('.menu-item')[0].trigger('click')
      await flush()
      expect(wrapper.get('.menu').classes()).not.toContain('show')
    })

    it('autoClose outside closes only on outside clicks', async () => {
      const wrapper = await open({ autoClose: 'outside' })
      await wrapper.findAll('.menu-item')[0].trigger('click')
      await flush()
      expect(wrapper.get('.menu').classes()).toContain('show')
      document.body.click()
      await flush()
      expect(wrapper.get('.menu').classes()).not.toContain('show')
    })

    it('stays open for clicks in a form inside the menu', async () => {
      const wrapper = await open(
        {},
        {
          default: () =>
            h('form', null, [h('label', { id: 'lbl' }, 'Label'), h('input', { id: 'inp' })]),
        },
      )
      ;(wrapper.get('#lbl').element as HTMLElement).click()
      ;(wrapper.get('#inp').element as HTMLElement).click()
      await flush()
      expect(wrapper.get('.menu').classes()).toContain('show')
    })

    it('closes on Tab keyup outside the menu, not inside', async () => {
      const wrapper = await open()
      wrapper
        .findAll('.menu-item')[0]
        .element.dispatchEvent(new KeyboardEvent('keyup', { key: 'Tab', bubbles: true }))
      await flush()
      expect(wrapper.get('.menu').classes()).toContain('show')
      document.body.dispatchEvent(new KeyboardEvent('keyup', { key: 'Tab', bubbles: true }))
      await flush()
      expect(wrapper.get('.menu').classes()).not.toContain('show')
      expect(lastTrigger(wrapper)).toBe('tab')
    })
  })

  describe('keyboard', () => {
    const focused = () => document.activeElement?.textContent

    it('ArrowDown on the toggle opens and focuses the first item', async () => {
      const wrapper = mountMenu()
      await wrapper.get('#m').trigger('keydown', { key: 'ArrowDown' })
      await flush()
      expect(wrapper.get('.menu').classes()).toContain('show')
      expect(focused()).toBe('One')
    })

    it('ArrowUp on the toggle opens and focuses the last item', async () => {
      const wrapper = mountMenu()
      await wrapper.get('#m').trigger('keydown', { key: 'ArrowUp' })
      await flush()
      expect(focused()).toBe('Three')
    })

    it('moves between items, skipping disabled ones, without wrapping', async () => {
      const wrapper = mountMenu({ modelValue: true })
      await flush()
      const menuItems = wrapper.findAll('.menu-item')
      ;(menuItems[0].element as HTMLElement).focus()
      await menuItems[0].trigger('keydown', { key: 'ArrowDown' })
      expect(focused()).toBe('Two')
      await menuItems[2].trigger('keydown', { key: 'ArrowDown' })
      await menuItems[3].trigger('keydown', { key: 'ArrowDown' })
      expect(focused()).toBe('Three')
      await menuItems[0].trigger('keydown', { key: 'ArrowUp' })
      expect(focused()).toBe('One')
    })

    it('Home and End go to the first and last item', async () => {
      const wrapper = mountMenu({ modelValue: true })
      await flush()
      const menuItems = wrapper.findAll('.menu-item')
      await menuItems[2].trigger('keydown', { key: 'End' })
      expect(focused()).toBe('Three')
      await menuItems[3].trigger('keydown', { key: 'Home' })
      expect(focused()).toBe('One')
    })

    it('Escape closes and focuses the toggle', async () => {
      const wrapper = mountMenu({ modelValue: true })
      await flush()
      await wrapper.findAll('.menu-item')[0].trigger('keydown', { key: 'Escape' })
      await flush()
      expect(wrapper.get('.menu').classes()).not.toContain('show')
      expect(document.activeElement).toBe(wrapper.get('#m').element)
    })

    it('Escape leaves focus alone when the hide is prevented', async () => {
      const wrapper = mountMenu({
        modelValue: true,
        onHide: (event: BvTriggerableEvent) => event.preventDefault(),
      })
      await flush()
      const item = wrapper.get<HTMLElement>('.menu-item')
      item.element.focus()
      await item.trigger('keydown', { key: 'Escape' })
      await flush()
      expect(wrapper.get('.menu').classes()).toContain('show')
      expect(document.activeElement).toBe(item.element)
    })

    it('leaves arrow keys alone in inputs', async () => {
      const wrapper = mountMenu({ modelValue: true }, { default: () => h('input', { id: 'inp' }) })
      await flush()
      const input = wrapper.get('#inp')
      ;(input.element as HTMLElement).focus()
      await input.trigger('keydown', { key: 'ArrowDown' })
      expect(document.activeElement).toBe(input.element)
    })

    it.each(['select', 'textarea'])('leaves arrow keys alone in a %s', async (tag) => {
      const wrapper = mountMenu({ modelValue: true }, { default: () => h(tag, { id: 'ctl' }) })
      await flush()
      const control = wrapper.get('#ctl')
      ;(control.element as HTMLElement).focus()
      for (const key of ['ArrowDown', 'ArrowUp', 'Home', 'End']) {
        const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true })
        control.element.dispatchEvent(event)
        expect(event.defaultPrevented).toBe(false)
      }
      expect(document.activeElement).toBe(control.element)
    })

    it('moves only from the toggle and from menu items, not other focusable content', async () => {
      const wrapper = mountMenu(
        { modelValue: true },
        {
          default: () => [h(BMenuItem, null, () => 'One'), h('a', { id: 'other', href: '#' }, 'x')],
        },
      )
      await flush()
      const other = wrapper.get('#other').element as HTMLElement
      other.focus()
      const event = new KeyboardEvent('keydown', {
        key: 'ArrowDown',
        bubbles: true,
        cancelable: true,
      })
      other.dispatchEvent(event)
      expect(event.defaultPrevented).toBe(false)
      expect(document.activeElement).toBe(other)
    })

    it.each([
      ['isComposing', { isComposing: true }],
      ['keyCode 229', { keyCode: 229 }],
    ])('ignores keys during IME composition (%s)', async (_, init) => {
      const wrapper = mountMenu()
      const toggle = wrapper.get('#m').element
      toggle.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, ...init }),
      )
      await flush()
      expect(wrapper.get('.menu').classes()).not.toContain('show')
      await wrapper.setProps({ modelValue: true })
      await flush()
      const item = wrapper.findAll('.menu-item')[0].element as HTMLElement
      item.focus()
      item.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, ...init }))
      await flush()
      expect(wrapper.get('.menu').classes()).toContain('show')
    })

    it('does not open a disabled menu with the arrow keys', async () => {
      const wrapper = mountMenu({ disabled: true })
      await wrapper.get('#m').trigger('keydown', { key: 'ArrowDown' })
      await flush()
      expect(wrapper.get('.menu').classes()).not.toContain('show')
    })
  })

  describe('in groups', () => {
    it('renders the toggle and the menu as direct children of a group', () => {
      for (const Group of [BButtonGroup, BInputGroup]) {
        const wrapper = mount(Group, { slots: { default: () => h(BMenu, { id: 'g' }) } })
        const group = wrapper.element as HTMLElement
        const children = Array.from(group.children)
        expect(children).toHaveLength(2)
        expect(children[0]?.getAttribute('aria-controls')).toBe('g-menu')
        expect(children[1]?.classList.contains('menu')).toBe(true)
        wrapper.unmount()
      }
    })

    it('composes a split button from a BButtonGroup, a BButton and the activator slot', async () => {
      let mainClicks = 0
      const wrapper = mount(BButtonGroup, {
        slots: {
          default: () => [
            h(BButton, { class: 'main', onClick: () => mainClicks++ }, () => 'Save'),
            h(
              BMenu,
              { id: 's' },
              {
                activator: ({ props }: { props: Record<string, unknown> }) =>
                  h(BButton, { ...props, class: [props.class, 'menu-toggle-split'] }, () => 'More'),
                default: items,
              },
            ),
          ],
        },
        attachTo: document.body,
      })
      const group = wrapper.element as HTMLElement
      expect(group.querySelectorAll('.btn-group')).toHaveLength(0)
      const children = Array.from(group.children)
      expect(children).toHaveLength(3)
      expect(children[1]?.classList.contains('menu-toggle-split')).toBe(true)
      expect(children[2]?.classList.contains('menu')).toBe(true)
      const toggle = wrapper.get('.menu-toggle-split')
      expect(toggle.attributes('id')).toBe('s')
      expect(toggle.attributes('aria-controls')).toBe('s-menu')

      await wrapper.get('.main').trigger('click')
      await flush()
      expect(mainClicks).toBe(1)
      expect(wrapper.get('.menu').classes()).not.toContain('show')

      await toggle.trigger('click')
      await flush()
      expect(wrapper.get('.menu').classes()).toContain('show')
    })
  })

  describe('activator slot', () => {
    it('replaces the toggle with the slot element bound to props', async () => {
      const wrapper = mount(BMenu, {
        props: { id: 'a' },
        slots: {
          activator: `<template #activator="{props}"><span class="opener" v-bind="props">Open</span></template>`,
          default: items,
        },
        attachTo: document.body,
      })
      expect(wrapper.find('button#a').exists()).toBe(false)
      const opener = wrapper.get('.opener')
      expect(opener.attributes('id')).toBe('a')
      expect(opener.attributes('aria-controls')).toBe('a-menu')
      expect(opener.attributes('aria-expanded')).toBe('false')
      await opener.trigger('click')
      await flush()
      expect(wrapper.get('.menu').classes()).toContain('show')
      expect(opener.classes()).toContain('show')
      await opener.trigger('keydown', { key: 'Escape' })
      await flush()
      expect(wrapper.get('.menu').classes()).not.toContain('show')
      expect(document.activeElement).toBe(opener.element)
    })
  })

  describe('default slot', () => {
    it('passes the show/hide scope', async () => {
      let scope: Record<string, unknown> | undefined
      const wrapper = mountMenu(
        {},
        {
          default: (s: Record<string, unknown>) => {
            scope = s
            return h('span')
          },
        },
      )
      expect(scope?.id).toBe('m')
      expect(scope?.visible).toBe(false)
      expect(typeof scope?.show).toBe('function')
      expect(typeof scope?.hide).toBe('function')
      expect(typeof scope?.toggle).toBe('function')
      expect(scope).not.toHaveProperty('click')
      await (scope!.show as () => Promise<unknown>)()
      await nextTick()
      expect(wrapper.get('.menu').classes()).toContain('show')
    })
  })
})
