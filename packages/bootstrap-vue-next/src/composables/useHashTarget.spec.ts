import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test'
import { h, KeepAlive, nextTick, ref } from 'vue'
import {
  createRouter,
  createWebHashHistory,
  createWebHistory,
  type RouterHistory,
  RouterView,
} from 'vue-router'
import BTabs from '../components/BTabs/BTabs.vue'
import BTab from '../components/BTabs/BTab.vue'
import BCollapse from '../components/BCollapse/BCollapse.vue'
import type { BvEvent } from '../utils'

/** Sets the URL fragment without a `hashchange` event */
const setHash = (hash: string) => window.history.replaceState(null, '', hash || '#')
/** Sets the URL fragment and fires `hashchange`, like a link click or back / forward */
const changeHash = (hash: string) => {
  setHash(hash)
  window.dispatchEvent(new Event('hashchange'))
}

const flush = async () => {
  for (let i = 0; i < 4; i++) {
    await nextTick()
    await new Promise((resolve) => setTimeout(resolve))
  }
}

const threeTabs = (tabsProps: Record<string, unknown> = {}, secondHash = false) =>
  mount(BTabs, {
    attachTo: document.body,
    props: tabsProps,
    slots: {
      default: () => [
        h(BTab, { id: 'one', title: 'One' }, () => 'A'),
        h(BTab, { id: 'two', title: 'Two', hash: secondHash }, () => 'B'),
        h(BTab, { id: 'three', title: 'Three' }, () => 'C'),
      ],
    },
  })

const activePane = (wrapper: ReturnType<typeof mount>) =>
  wrapper.find('.tab-pane.active').attributes('id')

let scrollIntoView: ReturnType<typeof vi.fn<() => void>>
beforeEach(() => {
  scrollIntoView = vi.fn<() => void>()
  HTMLElement.prototype.scrollIntoView = scrollIntoView as unknown as () => void
})
afterEach(() => {
  setHash('')
  document.body.innerHTML = ''
})
// Registered after the cleanup above: `afterEach` hooks run last-registered first
enableAutoUnmount(afterEach)

describe('BTabs hash', () => {
  it('activates the pane named by the hash on mount', async () => {
    setHash('#three')
    const wrapper = threeTabs({ hash: true })
    await flush()
    expect(activePane(wrapper)).toBe('three')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['three'])
    expect(wrapper.emitted('update:index')).toBeUndefined()
  })

  it('ignores the hash without the prop', async () => {
    setHash('#three')
    const wrapper = threeTabs()
    await flush()
    expect(activePane(wrapper)).toBe('one')
  })

  it('follows hashchange (link click, back / forward)', async () => {
    const wrapper = threeTabs({ hash: true })
    await flush()
    expect(activePane(wrapper)).toBe('one')
    changeHash('#two')
    await flush()
    expect(activePane(wrapper)).toBe('two')
    changeHash('#three')
    await flush()
    expect(activePane(wrapper)).toBe('three')
    // a hash that names nothing leaves the active tab alone
    changeHash('#elsewhere')
    await flush()
    expect(activePane(wrapper)).toBe('three')
  })

  it('never writes the URL', async () => {
    const wrapper = threeTabs({ hash: true })
    await flush()
    await wrapper.findAll('button')[2]?.trigger('click')
    await flush()
    expect(activePane(wrapper)).toBe('three')
    expect(window.location.hash).toBe('')
  })

  it('BTab hash opts in only that pane', async () => {
    const wrapper = threeTabs({}, true)
    await flush()
    changeHash('#three')
    await flush()
    expect(activePane(wrapper)).toBe('one')
    changeHash('#two')
    await flush()
    expect(activePane(wrapper)).toBe('two')
  })

  it('wins over the initial model, which it then updates', async () => {
    setHash('#two')
    const wrapper = threeTabs({ hash: true, modelValue: 'three' })
    await flush()
    expect(activePane(wrapper)).toBe('two')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['two'])
  })

  it('matches the pane id, not the `value`, and emits the tab key', async () => {
    setHash('#pane-two')
    const wrapper = mount(BTabs, {
      attachTo: document.body,
      props: { hash: true },
      slots: {
        default: () => [
          h(BTab, { id: 'pane-one', value: 'one', title: 'One' }, () => 'A'),
          h(BTab, { id: 'pane-two', value: 'two', title: 'Two' }, () => 'B'),
        ],
      },
    })
    await flush()
    expect(activePane(wrapper)).toBe('pane-two')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['two'])
    changeHash('#one')
    await flush()
    expect(activePane(wrapper)).toBe('pane-two')
  })

  it('a cancelled activate-tab keeps the current tab', async () => {
    const wrapper = mount(BTabs, {
      attachTo: document.body,
      props: {
        hash: true,
        'onActivate-tab': (e: { event: BvEvent; newValue: string | number }) => {
          if (e.newValue === 'two') e.event.preventDefault()
        },
      },
      slots: {
        default: () => [
          h(BTab, { id: 'one', title: 'One' }, () => 'A'),
          h(BTab, { id: 'two', title: 'Two' }, () => 'B'),
        ],
      },
    })
    await flush()
    changeHash('#two')
    await flush()
    expect(activePane(wrapper)).toBe('one')
  })

  it('skips a disabled tab', async () => {
    setHash('#two')
    const wrapper = mount(BTabs, {
      attachTo: document.body,
      props: { hash: true },
      slots: {
        default: () => [
          h(BTab, { id: 'one', title: 'One' }, () => 'A'),
          h(BTab, { id: 'two', title: 'Two', disabled: true }, () => 'B'),
        ],
      },
    })
    await flush()
    expect(activePane(wrapper)).toBe('one')
  })

  it('scrolls the tab button, then the pane', async () => {
    setHash('#three')
    threeTabs({ hash: true })
    await flush()
    const targets = scrollIntoView.mock.contexts as HTMLElement[]
    // happy-dom may fire its own `hashchange` / `load` too, which repeats the same scrolls
    expect(targets.slice(0, 2).map((el) => el.id)).toEqual([
      document.querySelector('[aria-controls="three"]')?.id,
      'three',
    ])
  })

  it('removes the listener on unmount', async () => {
    const remove = vi.spyOn(window, 'removeEventListener')
    const wrapper = threeTabs({ hash: true })
    await flush()
    wrapper.unmount()
    expect(remove).toHaveBeenCalledWith('hashchange', expect.any(Function))
    remove.mockRestore()
  })

  it('starts listening when the prop turns on', async () => {
    const wrapper = threeTabs()
    await flush()
    await wrapper.setProps({ hash: true })
    changeHash('#two')
    await flush()
    expect(activePane(wrapper)).toBe('two')
    await wrapper.setProps({ hash: false })
    changeHash('#three')
    await flush()
    expect(activePane(wrapper)).toBe('two')
  })
})

describe('BCollapse hash', () => {
  const collapse = (props: Record<string, unknown> = {}) =>
    mount(BCollapse, {
      attachTo: document.body,
      props: { id: 'details', noTransition: true, hash: true, ...props },
      slots: { default: () => 'Details' },
    })

  it('shows on mount when the hash names it', async () => {
    setHash('#details')
    const wrapper = collapse()
    await flush()
    expect(wrapper.find('.collapse').classes()).toContain('show')
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([true])
  })

  it('ignores the hash without the prop', async () => {
    setHash('#details')
    const wrapper = collapse({ hash: false })
    await flush()
    expect(wrapper.find('.collapse').classes()).not.toContain('show')
  })

  it('shows on hashchange and stays open when the hash moves away', async () => {
    const wrapper = collapse()
    await flush()
    expect(wrapper.find('.collapse').classes()).not.toContain('show')
    changeHash('#details')
    await flush()
    expect(wrapper.find('.collapse').classes()).toContain('show')
    changeHash('#other')
    await flush()
    expect(wrapper.find('.collapse').classes()).toContain('show')
  })

  it('a cancelled show keeps it closed', async () => {
    setHash('#details')
    const wrapper = collapse({ onShow: (e: BvEvent) => e.preventDefault() })
    await flush()
    expect(wrapper.find('.collapse').classes()).not.toContain('show')
  })

  it('scrolls the trigger, then the collapse', async () => {
    const trigger = document.createElement('button')
    trigger.id = 'trigger'
    trigger.setAttribute('aria-controls', 'details')
    document.body.append(trigger)
    setHash('#details')
    collapse()
    await flush()
    const targets = scrollIntoView.mock.contexts as HTMLElement[]
    // happy-dom may fire its own `hashchange` / `load` too, which repeats the same scrolls
    expect(targets.slice(0, 2).map((el) => el.id)).toEqual(['trigger', 'details'])
  })

  it('keeps v-model in control', async () => {
    const model = ref(false)
    const wrapper = mount(BCollapse, {
      attachTo: document.body,
      props: {
        id: 'details',
        noTransition: true,
        hash: true,
        modelValue: model.value,
        'onUpdate:modelValue': (v: boolean) => {
          model.value = v
          void wrapper.setProps({ modelValue: v })
        },
      },
    })
    await flush()
    changeHash('#details')
    await flush()
    expect(model.value).toBe(true)
    await wrapper.setProps({ modelValue: false })
    await flush()
    expect(wrapper.find('.collapse').classes()).not.toContain('show')
    expect(window.location.hash).toBe('#details')
  })
})

describe("hash='write'", () => {
  // happy-dom fires `hashchange` for `replaceState`, which browsers never do. `changeHash` sends a
  // plain `Event`, so only happy-dom's own events are stopped
  const stopNative = (event: Event) => {
    if (event instanceof HashChangeEvent) event.stopImmediatePropagation()
  }
  beforeEach(() => window.addEventListener('hashchange', stopNative))
  afterEach(() => window.removeEventListener('hashchange', stopNative))

  const collapse = (props: Record<string, unknown> = {}) =>
    mount(BCollapse, {
      attachTo: document.body,
      props: { id: 'details', noTransition: true, hash: 'write', ...props },
      slots: { default: () => 'Details' },
    })
  const clickTab = async (wrapper: ReturnType<typeof mount>, index: number) => {
    await wrapper.findAll('[role="tab"]')[index]?.trigger('click')
    await flush()
  }
  const hash = () => window.location.hash

  it('BTabs still reads the hash, and the first selection is not written', async () => {
    const first = threeTabs({ hash: 'write' })
    await flush()
    expect(activePane(first)).toBe('one')
    expect(hash()).toBe('')
    first.unmount()

    setHash('#two')
    const second = threeTabs({ hash: 'write' })
    await flush()
    expect(activePane(second)).toBe('two')
    expect(hash()).toBe('#two')
  })

  it('a bare `hash` attribute is still `true`: it reads and never writes', async () => {
    setHash('#two')
    const wrapper = mount(BTabs, {
      attachTo: document.body,
      // What a template passes for `<BTabs hash>`
      attrs: { hash: '' },
      slots: { default: () => [h(BTab, { id: 'one' }), h(BTab, { id: 'two' })] },
    })
    await flush()
    expect(activePane(wrapper)).toBe('two')
    await clickTab(wrapper, 0)
    expect(hash()).toBe('#two')
  })

  it('BTabs replaces the history entry, keeps its state and does not scroll', async () => {
    window.history.replaceState({ app: 1 }, '', '?q=1')
    const wrapper = threeTabs({ hash: 'write' })
    await flush()
    const { length } = window.history
    scrollIntoView.mockClear()
    await clickTab(wrapper, 2)
    expect(hash()).toBe('#three')
    expect(window.location.search).toBe('?q=1')
    expect(window.history.state).toEqual({ app: 1 })
    expect(window.history.length).toBe(length)
    expect(scrollIntoView).not.toHaveBeenCalled()
    window.history.replaceState(null, '', window.location.pathname)
  })

  it('does not scroll on `load` to a tab chosen before it', async () => {
    const readyState = vi.spyOn(document, 'readyState', 'get').mockReturnValue('interactive')
    const wrapper = threeTabs({ hash: 'write' })
    await flush()
    await clickTab(wrapper, 2)
    scrollIntoView.mockClear()
    window.dispatchEvent(new Event('load'))
    await flush()
    expect(scrollIntoView).not.toHaveBeenCalled()
    readyState.mockRestore()
  })

  it('BTabs writes a `v-model` change, and not a cancelled activation', async () => {
    const wrapper = threeTabs({
      hash: 'write',
      'onActivate-tab': (e: { event: BvEvent }) => e.event.preventDefault(),
    })
    await flush()
    await clickTab(wrapper, 2)
    expect(hash()).toBe('')
    await wrapper.setProps({ modelValue: 'two' })
    await flush()
    expect(hash()).toBe('#two')
  })

  it('BTabs writes the pane id, not the `value`, and encodes it', async () => {
    const wrapper = mount(BTabs, {
      attachTo: document.body,
      props: { hash: 'write' },
      slots: {
        default: () => [
          h(BTab, { id: 'a', value: 1, title: 'One' }),
          h(BTab, { id: 'b é', value: 2, title: 'Two' }),
        ],
      },
    })
    await flush()
    await clickTab(wrapper, 1)
    expect(hash()).toBe('#b%20%C3%A9')
    changeHash('#a')
    await flush()
    expect(activePane(wrapper)).toBe('a')
    changeHash('#b%20%C3%A9')
    await flush()
    expect(activePane(wrapper)).toBe('b é')
  })

  it('a tab without an id removes only a hash of the same BTabs', async () => {
    const wrapper = mount(BTabs, {
      attachTo: document.body,
      props: { hash: 'write' },
      slots: {
        default: () => [h(BTab, { id: 'one', title: 'One' }), h(BTab, { title: 'No id' })],
      },
    })
    await flush()
    setHash('#elsewhere')
    await clickTab(wrapper, 1)
    expect(hash()).toBe('#elsewhere')
    await clickTab(wrapper, 0)
    expect(hash()).toBe('#one')
    await clickTab(wrapper, 1)
    expect(hash()).toBe('')
  })

  it('BTab hash="write" writes only that pane', async () => {
    const wrapper = mount(BTabs, {
      attachTo: document.body,
      slots: {
        default: () => [
          h(BTab, { id: 'one', title: 'One', hash: true }),
          h(BTab, { id: 'two', title: 'Two', hash: 'write' }),
        ],
      },
    })
    await flush()
    await clickTab(wrapper, 1)
    expect(hash()).toBe('#two')
    await clickTab(wrapper, 0)
    expect(hash()).toBe('')
  })

  it('tabs added after mount do not replace the hash', async () => {
    setHash('#section')
    const ids = ref<string[]>([])
    mount(
      () => h(BTabs, { hash: 'write' }, () => ids.value.map((id) => h(BTab, { id, key: id }))),
      {
        attachTo: document.body,
      },
    )
    await flush()
    ids.value = ['one', 'two']
    await flush()
    expect(hash()).toBe('#section')
  })

  it('BCollapse writes its id when it opens and removes it when it closes', async () => {
    const wrapper = collapse()
    await flush()
    await wrapper.vm.show()
    expect(hash()).toBe('#details')
    await wrapper.vm.hide()
    expect(hash()).toBe('')
    expect(window.location.href).not.toContain('#')
  })

  it('BCollapse leaves the hash alone when it starts open, has no id, or only reads', async () => {
    setHash('#elsewhere')
    const open = collapse({ modelValue: true })
    const noId = collapse({ id: undefined })
    const reads = collapse({ id: 'reads', hash: true })
    await flush()
    await noId.vm.show()
    await reads.vm.show()
    await open.vm.hide()
    expect(hash()).toBe('#elsewhere')
  })

  it('BCollapse does not replace a deep link when the `show` prop opens it on mount', async () => {
    setHash('#elsewhere')
    const wrapper = collapse({ show: true })
    await flush()
    expect(wrapper.vm.visible).toBe(true)
    expect(hash()).toBe('#elsewhere')
  })

  it('components share the URL: the last one wins, and none reacts to the others', async () => {
    const tabs = threeTabs({ hash: 'write' })
    const first = collapse()
    const second = collapse({ id: 'more' })
    await flush()
    await first.vm.show()
    await clickTab(tabs, 1)
    await second.vm.show()
    await flush()
    expect(hash()).toBe('#more')
    expect(activePane(tabs)).toBe('two')
    expect(first.vm.visible).toBe(true)
    // Not the one in the URL
    await first.vm.hide()
    expect(hash()).toBe('#more')
  })

  it('does not write while deactivated in KeepAlive', async () => {
    const shown = ref(true)
    const model = ref('one')
    const Page = {
      render: () =>
        h(BTabs, { hash: 'write', modelValue: model.value }, () => [
          h(BTab, { id: 'one' }),
          h(BTab, { id: 'two' }),
        ]),
    }
    mount(() => h(KeepAlive, null, () => (shown.value ? h(Page) : h('p'))), {
      attachTo: document.body,
    })
    await flush()
    shown.value = false
    await flush()
    model.value = 'two'
    await flush()
    expect(hash()).toBe('')
    shown.value = true
    await flush()
    model.value = 'one'
    await flush()
    expect(hash()).toBe('#one')
  })

  describe('with vue-router', () => {
    const page = {
      render: () =>
        h(BTabs, { hash: 'write' }, () => [
          h(BTab, { id: 'one', title: 'One' }),
          h(BTab, { id: 'two', title: 'Two' }),
        ]),
    }
    const mountApp = async (createHistory: () => RouterHistory, start: string) => {
      const scrollBehavior = vi.fn<() => false>(() => false)
      const guard = vi.fn<() => void>()
      const router = createRouter({
        history: createHistory(),
        scrollBehavior,
        routes: [
          { path: '/page', component: page },
          { path: '/other', component: { render: () => h('p') } },
        ],
      })
      router.beforeEach(guard)
      await router.replace(start)
      const wrapper = mount(RouterView, {
        attachTo: document.body,
        global: { plugins: [router] },
      })
      await flush()
      guard.mockClear()
      scrollBehavior.mockClear()
      return { router, wrapper, guard, scrollBehavior }
    }
    afterEach(() => window.history.replaceState(null, '', '/'))

    it.each([
      { mode: 'history', create: () => createWebHistory('/app/'), url: '/app/page?q=1' },
      { mode: 'hash', create: () => createWebHashHistory('/app/'), url: '/app/#/page?q=1' },
    ])('$mode mode: keeps the route and runs no navigation', async ({ create, url }) => {
      window.history.replaceState(null, '', '/app/')
      const { router, wrapper, guard, scrollBehavior } = await mountApp(create, '/page?q=1')
      const fullUrl = () => window.location.href.replace(window.location.origin, '')
      expect(fullUrl()).toBe(url)
      await clickTab(wrapper, 1)
      expect(fullUrl()).toBe(`${url}#two`)
      expect(guard).not.toHaveBeenCalled()
      expect(scrollBehavior).not.toHaveBeenCalled()
      // The router knows the written URL, so the entry keeps it when the app navigates on
      expect(router.options.history.location).toBe('/page?q=1#two')
      await router.push('/other')
      expect(window.history.state.back).toBe('/page?q=1#two')
      router.options.history.destroy()
    })

    it('hash mode reads the id after the route', async () => {
      const { router, wrapper } = await mountApp(() => createWebHashHistory('/app/'), '/page#two')
      expect(window.location.hash).toBe('#/page#two')
      expect(activePane(wrapper)).toBe('two')
      router.options.history.destroy()
    })
  })
})
