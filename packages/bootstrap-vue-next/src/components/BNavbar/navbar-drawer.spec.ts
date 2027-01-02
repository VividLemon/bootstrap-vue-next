import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test'
import { createSSRApp, defineComponent, h, nextTick, ref } from 'vue'
import { renderToString } from 'vue/server-renderer'
import BNavbar from './BNavbar.vue'
import BNavbarDrawer from './BNavbarDrawer.vue'
import BNavbarToggle from './BNavbarToggle.vue'
import BDrawer from '../BDrawer/BDrawer.vue'
import { createBootstrap } from '../../plugins/createBootstrap'
import type { BDrawerSlotsData, CloseWrapperProps, HeaderTitleProps } from '../../types'
import type { BvTriggerableEvent } from '../../utils'

/** Let Vue patch and a few animation frames pass */
const flush = async (frames = 3) => {
  for (let i = 0; i < frames; i++) {
    await nextTick()
    await new Promise((resolve) => requestAnimationFrame(() => resolve(undefined)))
  }
  await nextTick()
}

/**
 * happy-dom applies no stylesheet: report the computed `position` the v6 CSS would give a drawer.
 * `inline` stands for an expanded navbar (`position: static`)
 */
let inline = false
const stubPosition = () => {
  const original = window.getComputedStyle
  vi.spyOn(window, 'getComputedStyle').mockImplementation((el, pseudo) => {
    const style = original.call(window, el, pseudo)
    if (!(el instanceof HTMLDialogElement)) return style
    const position = inline ? 'static' : 'fixed'
    return new Proxy(style, {
      get: (target, key) =>
        key === 'position' ? position : (Reflect.get(target, key, target) as unknown),
    })
  })
}

/** A fake `ResizeObserver`: `resizeNavbars()` calls back every observer */
const observers = new Set<{ callback: ResizeObserverCallback; targets: Element[] }>()
class FakeResizeObserver {
  entry: { callback: ResizeObserverCallback; targets: Element[] }
  constructor(callback: ResizeObserverCallback) {
    this.entry = { callback, targets: [] }
    observers.add(this.entry)
  }
  observe(target: Element) {
    this.entry.targets.push(target)
  }
  unobserve() {}
  disconnect() {
    observers.delete(this.entry)
  }
}
const resizeNavbars = () => {
  for (const { callback, targets } of observers) {
    callback(
      targets.map((target) => ({ target }) as ResizeObserverEntry),
      {} as ResizeObserver,
    )
  }
}

const events = (wrapper: ReturnType<typeof mount>, name: string) =>
  (wrapper.emitted(name) ?? []).map(([event]) => event as BvTriggerableEvent)

/** A navbar with a toggle (no `target`) and `drawer` inside */
const mountNavbar = (
  drawer: ReturnType<typeof h>,
  toggleProps: Record<string, unknown> = {},
  navbarProps: Record<string, unknown> = {},
) =>
  mount(
    defineComponent({
      render: () => h(BNavbar, navbarProps, () => [h(BNavbarToggle, toggleProps), drawer]),
    }),
    { attachTo: document.body, global: { plugins: [createBootstrap()] } },
  )

enableAutoUnmount(afterEach)

describe('navbar drawer slots', () => {
  it('renders a slot that appears after mount and drops one that disappears', async () => {
    const show = ref(false)
    const wrapper = mount(
      defineComponent({
        components: { BNavbarDrawer },
        setup: () => ({ show }),
        template: `
          <BNavbarDrawer title="Menu">
            Links
            <template v-if="show" #title>Custom</template>
            <template v-if="show" #footer>Foot</template>
          </BNavbarDrawer>`,
      }),
    )
    const title = () => wrapper.get('.drawer-title').text()
    expect(title()).toBe('Menu')
    expect(wrapper.find('.drawer-footer').exists()).toBe(false)
    show.value = true
    await nextTick()
    expect(title()).toBe('Custom')
    expect(wrapper.get('.drawer-footer').text()).toBe('Foot')
    show.value = false
    await nextTick()
    expect(title()).toBe('Menu')
    expect(wrapper.find('.drawer-footer').exists()).toBe(false)
  })
})

describe('navbar drawer', () => {
  beforeEach(() => {
    inline = false
    stubPosition()
    vi.stubGlobal('ResizeObserver', FakeResizeObserver)
  })
  afterEach(() => {
    document.documentElement.classList.remove('dialog-open')
    observers.clear()
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  describe('BNavbarDrawer', () => {
    it('renders a plain drawer at the end edge', () => {
      const wrapper = mount(BNavbarDrawer, { props: { title: 'Menu' } })
      expect(wrapper.get('dialog').classes()).toEqual(['drawer', 'drawer-end'])
    })

    it('renders its content while closed', () => {
      const wrapper = mount(BNavbarDrawer, { slots: { default: 'Links' } })
      expect(wrapper.get('.drawer-body').text()).toBe('Links')
    })

    it('forwards the header-close slots with their scope', async () => {
      const wrapper = mount(BNavbarDrawer, {
        props: { modelValue: true },
        slots: { 'header-close': '<i>Dismiss</i>' },
      })
      expect(wrapper.get('.drawer-header > button').html()).toContain('<i>Dismiss</i>')

      const wrapped = mount(BNavbarDrawer, {
        props: { modelValue: true },
        slots: {
          'header-close-wrapper': ({ props }: { props: CloseWrapperProps }) =>
            h('button', { ...props, id: 'mine' }),
        },
      })
      await wrapped.get('.drawer-header > #mine').trigger('click')
      expect((wrapped.emitted('hide')?.[0]?.[0] as BvTriggerableEvent | undefined)?.trigger).toBe(
        'close',
      )
    })

    it('forwards placement, title and the named slots', () => {
      const wrapper = mount(BNavbarDrawer, {
        props: { placement: 'top', title: 'Menu' },
        slots: { default: 'Links', footer: 'Foot' },
      })
      expect(wrapper.get('dialog').classes()).toContain('drawer-top')
      expect(wrapper.get('.drawer-title').text()).toBe('Menu')
      expect(wrapper.get('.drawer-footer').text()).toBe('Foot')
    })

    it('forwards v-model and the show/hide events', async () => {
      const wrapper = mount(BNavbarDrawer, {
        props: { noTransition: true },
        attachTo: document.body,
      })
      await wrapper.setProps({ modelValue: true })
      await flush()
      expect((wrapper.get('dialog').element as HTMLDialogElement).open).toBe(true)
      expect(wrapper.emitted('show')).toHaveLength(1)
      expect(wrapper.emitted('shown')).toHaveLength(1)
      await wrapper.get('.btn-close').trigger('click')
      await flush()
      expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([false])
      expect(events(wrapper, 'hide')[0]?.trigger).toBe('close')
    })
  })

  describe('toggle wiring', () => {
    it('a toggle without target controls the drawer without id', async () => {
      const wrapper = mountNavbar(h(BNavbarDrawer, { noTransition: true }, () => 'Links'))
      const toggle = wrapper.get('.navbar-toggler')
      const dialog = wrapper.get('dialog')
      expect(dialog.attributes('id')).toBeTruthy()
      expect(toggle.attributes('aria-controls')).toBe(dialog.attributes('id'))
      expect(toggle.attributes('aria-expanded')).toBe('false')

      await toggle.trigger('click')
      await flush()
      expect((dialog.element as HTMLDialogElement).open).toBe(true)
      expect(toggle.attributes('aria-expanded')).toBe('true')
    })

    it('a toggle without target follows a BDrawer with its own id', async () => {
      const wrapper = mountNavbar(h(BDrawer, { id: 'nav-drawer', noTransition: true }))
      await nextTick()
      expect(wrapper.get('.navbar-toggler').attributes('aria-controls')).toBe('nav-drawer')
      await wrapper.get('.navbar-toggler').trigger('click')
      await flush()
      expect((wrapper.get('#nav-drawer').element as HTMLDialogElement).open).toBe(true)
    })

    it('target wins over the navbar drawer', () => {
      const wrapper = mountNavbar(h(BNavbarDrawer), { target: 'other' })
      expect(wrapper.get('.navbar-toggler').attributes('aria-controls')).toBe('other')
    })

    it('falls back to the navbar default id once the drawer unmounts', async () => {
      const show = ref(true)
      const wrapper = mount(
        defineComponent({
          render: () =>
            h(BNavbar, null, () => [
              h(BNavbarToggle),
              show.value ? h(BDrawer, { id: 'nav-drawer' }) : null,
            ]),
        }),
        { global: { plugins: [createBootstrap()] } },
      )
      await nextTick()
      expect(wrapper.get('.navbar-toggler').attributes('aria-controls')).toBe('nav-drawer')
      show.value = false
      await nextTick()
      expect(wrapper.get('.navbar-toggler').attributes('aria-controls')).not.toBe('nav-drawer')
    })

    it('renders aria-controls and the drawer content on the server', async () => {
      const app = createSSRApp({
        render: () =>
          h(BNavbar, { expand: 'md' }, () => [
            h(BNavbarToggle),
            h(BNavbarDrawer, { title: 'Menu' }, () => h('a', { href: '#' }, 'Home')),
          ]),
      }).use(createBootstrap())
      const html = await renderToString(app)
      const container = document.createElement('div')
      container.innerHTML = html
      const id = container.querySelector('dialog')?.id
      expect(id).toBeTruthy()
      expect(container.querySelector('.navbar-toggler')?.getAttribute('aria-controls')).toBe(id)
      expect(container.querySelector('.drawer-body a')?.textContent).toBe('Home')
    })
  })

  describe('BDrawer inside a navbar', () => {
    it('renders lazy content anyway', () => {
      const wrapper = mountNavbar(h(BDrawer, { lazy: true }, () => 'Links'))
      expect(wrapper.get('.drawer-body').text()).toBe('Links')
    })

    it('drops the dialog semantics while the expanded navbar shows it inline', async () => {
      inline = true
      const wrapper = mountNavbar(h(BNavbarDrawer, { title: 'Menu' }))
      await flush()
      const dialog = wrapper.get('dialog')
      expect(dialog.attributes('role')).toBe('presentation')
      expect(dialog.attributes('aria-labelledby')).toBeUndefined()

      inline = false
      resizeNavbars()
      await flush()
      expect(dialog.attributes('role')).toBeUndefined()
      expect(dialog.attributes('aria-labelledby')).toBe(`${dialog.attributes('id')}-label`)
    })

    it('passes inline to its slots as the navbar expands and collapses', async () => {
      const wrapper = mountNavbar(
        h(BNavbarDrawer, null, { default: (scope: BDrawerSlotsData) => String(scope.inline) }),
      )
      await flush()
      const body = wrapper.get('.drawer-body')
      expect(body.text()).toBe('false')

      inline = true
      resizeNavbars()
      await flush()
      expect(body.text()).toBe('true')

      inline = false
      resizeNavbars()
      await flush()
      expect(body.text()).toBe('false')
    })

    it('refuses to open while the navbar is expanded', async () => {
      inline = true
      const wrapper = mountNavbar(h(BNavbarDrawer, { noTransition: true }))
      await flush()
      const dialog = wrapper.get('dialog').element as HTMLDialogElement
      const showModal = vi.spyOn(dialog, 'showModal')
      await wrapper.get('.navbar-toggler').trigger('click')
      await flush()
      expect(showModal).not.toHaveBeenCalled()
    })

    it('hides the open drawer once the navbar expands', async () => {
      const onHide = vi.fn<(event: BvTriggerableEvent) => void>()
      const wrapper = mountNavbar(h(BNavbarDrawer, { noTransition: true, onHide }))
      await wrapper.get('.navbar-toggler').trigger('click')
      await flush()
      const dialog = wrapper.get('dialog')
      expect((dialog.element as HTMLDialogElement).open).toBe(true)

      inline = true
      resizeNavbars()
      await flush()
      expect(onHide.mock.calls[0]?.[0].trigger).toBe('resize')
      expect((dialog.element as HTMLDialogElement).open).toBe(false)
      expect(dialog.attributes('role')).toBe('presentation')
    })

    it('keeps the dialog semantics when the app prevents the resize hide', async () => {
      const onHide = (event: BvTriggerableEvent) => {
        if (event.trigger === 'resize') event.preventDefault()
      }
      const wrapper = mountNavbar(h(BNavbarDrawer, { noTransition: true, title: 'Menu', onHide }))
      await wrapper.get('.navbar-toggler').trigger('click')
      await flush()

      inline = true
      resizeNavbars()
      await flush()
      const dialog = wrapper.get('dialog')
      expect((dialog.element as HTMLDialogElement).open).toBe(true)
      expect(dialog.attributes('role')).toBeUndefined()
      expect(dialog.attributes('aria-labelledby')).toBe(`${dialog.attributes('id')}-label`)
      expect(wrapper.find('.drawer-header').exists()).toBe(true)
    })

    it('observes the closest .navbar, also without BNavbar', async () => {
      const wrapper = mount(
        defineComponent({
          render: () => h('nav', { class: 'navbar' }, [h(BDrawer, { noTransition: true })]),
        }),
        { attachTo: document.body },
      )
      await flush()
      const nav = wrapper.get('nav').element
      expect([...observers].some(({ targets }) => targets.includes(nav))).toBe(true)
    })

    it('a drawer outside a navbar observes nothing', async () => {
      mount(BDrawer, { attachTo: document.body })
      await flush()
      expect([...observers].every(({ targets }) => targets.length === 0)).toBe(true)
    })
  })

  it('forwards props to the header slot', () => {
    const wrapper = mount(BNavbarDrawer, {
      slots: { header: ({ props }: { props: HeaderTitleProps }) => h('h2', props, 'Mine') },
    })
    const label = wrapper.get('dialog').attributes('aria-labelledby')
    expect(label).toBeTruthy()
    expect(wrapper.get('h2').attributes('id')).toBe(label)
  })
})
