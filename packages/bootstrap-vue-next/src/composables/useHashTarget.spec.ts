import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test'
import { h, nextTick, ref } from 'vue'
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
