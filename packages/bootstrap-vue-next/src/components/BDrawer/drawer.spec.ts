import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test'
import { h, nextTick } from 'vue'
import BDrawer from './BDrawer.vue'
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
 * happy-dom has no Web Animations API. This installs a fake `getAnimations()` that reports one
 * running transition on every drawer without `.drawer-instant`, finished only when the test calls
 * `finishAll()`.
 */
const installFakeAnimations = () => {
  const running: (() => void)[] = []
  const proto = HTMLElement.prototype as unknown as { getAnimations?: () => Animation[] }
  const original = proto.getAnimations
  proto.getAnimations = function (this: HTMLElement) {
    if (!/(^|\s|:)drawer(\s|$)/.test(this.className) || this.classList.contains('drawer-instant'))
      return []
    let resolve!: () => void
    const finished = new Promise<void>((res) => {
      resolve = res
    })
    running.push(resolve)
    return [
      { finished, effect: { getComputedTiming: () => ({ endTime: 300 }) } } as unknown as Animation,
    ]
  }
  return {
    finishAll: async () => {
      running.splice(0).forEach((resolve) => resolve())
      await flush()
    },
    restore: () => {
      if (original) proto.getAnimations = original
      else delete proto.getAnimations
    },
  }
}

/**
 * happy-dom applies no stylesheet: report the computed `position` the v6 CSS would give a drawer.
 * `inline` stands for a responsive drawer at or above its breakpoint (`position: static`)
 */
const stubPosition = (inline: () => boolean) => {
  const original = window.getComputedStyle
  const spy = vi.spyOn(window, 'getComputedStyle').mockImplementation((el, pseudo) => {
    const style = original.call(window, el, pseudo)
    if (!(el instanceof HTMLDialogElement)) return style
    const position = inline() ? 'static' : 'fixed'
    return new Proxy(style, {
      get: (target, key) =>
        key === 'position' ? position : (Reflect.get(target, key, target) as unknown),
    })
  })
  return spy
}

type Wrapper = ReturnType<typeof mount>
const dialogOf = (wrapper: Wrapper) => wrapper.get('dialog').element as HTMLDialogElement
const events = (wrapper: Wrapper, name: string) =>
  (wrapper.emitted(name) ?? []).map(([event]) => event as BvTriggerableEvent)

const mountDrawer = (
  props: Record<string, unknown> = {},
  slots: Record<string, unknown> = { default: 'Body' },
) => mount(BDrawer, { props, slots: slots as never, attachTo: document.body })

/** A drawer that is open and settled, without a transition */
const mountOpen = async (
  props: Record<string, unknown> = {},
  slots: Record<string, unknown> = { default: 'Body' },
) => {
  const wrapper = mountDrawer({ modelValue: true, noTransition: true, ...props }, slots)
  await flush()
  return wrapper
}

const pressEscape = (el: Element) => {
  const event = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })
  el.dispatchEvent(event)
  return event
}

/** A primary-button pointer click (`detail` 1); happy-dom puts the dialog's box at 0×0, so any point is outside it */
const clickBackdrop = (el: Element, init: MouseEventInit = {}) => {
  el.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true, button: 0, ...init }))
  el.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1, ...init }))
}

const touch = (el: Element, type: string, x: number, y: number) => {
  const event = new Event(type, { bubbles: true, cancelable: true })
  const ended = type === 'touchend' || type === 'touchcancel'
  const touches = ended ? [] : [{ clientX: x, clientY: y }]
  Object.defineProperty(event, 'touches', { value: touches })
  el.dispatchEvent(event)
}
/** A one-finger swipe from (x1, y1) to (x2, y2) */
const swipe = (
  el: Element,
  [x1, y1]: [number, number],
  [x2, y2]: [number, number],
  end: 'touchend' | 'touchcancel' = 'touchend',
) => {
  touch(el, 'touchstart', x1, y1)
  touch(el, 'touchmove', x2, y2)
  touch(el, end, x2, y2)
}

enableAutoUnmount(afterEach)

describe('drawer', () => {
  afterEach(() => {
    document.documentElement.classList.remove('dialog-open')
    vi.restoreAllMocks()
  })

  describe('markup', () => {
    it('renders a closed native dialog with the v6 parts', () => {
      const wrapper = mountDrawer({ title: 'Title', id: 'd' })
      const dialog = wrapper.get('dialog')
      expect(dialog.classes()).toEqual(['drawer', 'drawer-start'])
      expect(dialog.attributes('open')).toBeUndefined()
      expect(dialog.attributes('id')).toBe('d')
      expect(dialog.attributes('aria-labelledby')).toBe('d-label')
      expect(dialog.attributes('role')).toBeUndefined()
      const title = dialog.get('.drawer-header > .drawer-title')
      expect(title.element.tagName).toBe('H5')
      expect(title.attributes('id')).toBe('d-label')
      expect(title.text()).toBe('Title')
      expect(dialog.get('.drawer-header > .btn-close').attributes('aria-label')).toBe('Close')
      expect(dialog.get('.drawer-body').text()).toBe('Body')
      expect(dialog.find('.drawer-footer').exists()).toBe(false)
    })

    it('has none of the v5 classes, a backdrop element or a teleport', () => {
      const wrapper = mountDrawer({ modelValue: true })
      expect(wrapper.element.tagName).toBe('DIALOG')
      expect(document.querySelector('[class*="offcanvas"]')).toBe(null)
    })

    it.each([
      [{ placement: 'end' }, ['drawer', 'drawer-end']],
      [{ placement: 'top' }, ['drawer', 'drawer-top']],
      [{ placement: 'bottom' }, ['drawer', 'drawer-bottom']],
      [{ placement: 'fullscreen' }, ['drawer', 'drawer-fullscreen']],
      [{ responsive: 'md' }, ['md:drawer', 'drawer-start']],
      [{ responsive: '2xl', placement: 'end' }, ['2xl:drawer', 'drawer-end']],
      [{ sheet: true, placement: 'bottom' }, ['drawer', 'drawer-bottom', 'drawer-sheet']],
      [{ translucent: true }, ['drawer', 'drawer-start', 'drawer-translucent']],
      [{ noTransition: true }, ['drawer', 'drawer-start', 'drawer-instant']],
    ])('%o renders %o', (props, classes) => {
      expect(mountDrawer(props).get('dialog').classes()).toEqual(classes)
    })

    it('puts class and attrs on the dialog element', () => {
      const wrapper = mountDrawer({ class: 'custom', 'data-x': '1' } as never)
      expect(wrapper.get('dialog').classes()).toContain('custom')
      expect(wrapper.get('dialog').classes()).toContain('drawer')
      expect(wrapper.get('dialog').attributes('data-x')).toBe('1')
    })

    it('merges part attrs with the part classes', () => {
      const wrapper = mountDrawer(
        {
          title: 'T',
          headerAttrs: { class: 'h', 'data-h': '1' },
          titleAttrs: { class: 't' },
          bodyAttrs: { class: 'b', style: 'color: red' },
          footerAttrs: { class: 'f' },
        },
        { default: 'Body', footer: 'Footer' },
      )
      expect(wrapper.get('.drawer-header').classes()).toEqual(['drawer-header', 'h'])
      expect(wrapper.get('.drawer-header').attributes('data-h')).toBe('1')
      expect(wrapper.get('.drawer-title').classes()).toEqual(['drawer-title', 't'])
      expect(wrapper.get('.drawer-body').classes()).toEqual(['drawer-body', 'b'])
      expect(wrapper.get('.drawer-body').attributes('style')).toContain('color: red')
      expect(wrapper.get('.drawer-footer').classes()).toEqual(['drawer-footer', 'f'])
      expect(wrapper.get('.drawer-footer').text()).toBe('Footer')
    })

    it('noHeader removes the header and aria-labelledby', () => {
      const wrapper = mountDrawer({ noHeader: true })
      expect(wrapper.find('.drawer-header').exists()).toBe(false)
      expect(wrapper.get('dialog').attributes('aria-labelledby')).toBeUndefined()
    })

    it('noHeaderClose removes the close button', () => {
      const wrapper = mountDrawer({ noHeaderClose: true })
      expect(wrapper.find('.btn-close').exists()).toBe(false)
    })

    it('headerClose sets the label and attrs of the close button', () => {
      const wrapper = mountDrawer({ headerClose: { label: 'Dismiss', attrs: { class: 'x' } } })
      const close = wrapper.get('.btn-close')
      expect(close.attributes('aria-label')).toBe('Dismiss')
      expect(close.classes()).toContain('x')
    })

    it('the header-close slot fills the close button', async () => {
      const wrapper = mountDrawer(
        { modelValue: true, focus: 'close', headerClose: { attrs: { class: 'x' } } },
        { 'header-close': () => h('i', 'Dismiss') },
      )
      expect(wrapper.find('.btn-close').exists()).toBe(false)
      const button = wrapper.get('.drawer-header > button')
      expect(button.html()).toContain('<i>Dismiss</i>')
      expect(button.classes()).toContain('x')
      expect(button.attributes('autofocus')).toBeDefined()
      // The content names the button, unless a label is set
      expect(button.attributes('aria-label')).toBeUndefined()
      await wrapper.setProps({ headerClose: { label: 'Close it' } })
      expect(wrapper.get('.drawer-header > button').attributes('aria-label')).toBe('Close it')

      await wrapper.get('.drawer-header > button').trigger('click')
      expect((wrapper.emitted('hide')?.[0]?.[0] as BvTriggerableEvent | undefined)?.trigger).toBe(
        'close',
      )
    })

    it('the header-close-wrapper slot replaces the close button and wins over header-close', async () => {
      const wrapper = mountDrawer(
        { modelValue: true, focus: 'close', headerClose: { label: 'Close it' } },
        {
          'header-close': () => 'Content',
          'header-close-wrapper': ({ props }: { props: CloseWrapperProps }) =>
            h('button', { ...props, id: 'mine' }, 'X'),
        },
      )
      expect(wrapper.findAll('.drawer-header button')).toHaveLength(1)
      const button = wrapper.get('.drawer-header > #mine')
      expect(button.text()).toBe('X')
      expect(button.attributes()).toMatchObject({ type: 'button', 'aria-label': 'Close it' })
      expect(button.attributes('autofocus')).toBeDefined()

      await button.trigger('click')
      expect((wrapper.emitted('hide')?.[0]?.[0] as BvTriggerableEvent | undefined)?.trigger).toBe(
        'close',
      )
    })

    it('noHeaderClose also removes a header-close-wrapper slot', () => {
      const wrapper = mountDrawer(
        { noHeaderClose: true },
        { 'header-close-wrapper': () => h('button', { id: 'mine' }) },
      )
      expect(wrapper.find('#mine').exists()).toBe(false)
    })

    it("focus: 'close' puts autofocus on the close button", () => {
      const wrapper = mountDrawer({ focus: 'close' })
      expect(wrapper.get('.btn-close').attributes('autofocus')).toBeDefined()
    })

    it('passes the slot scope', () => {
      const scopes: Record<string, unknown>[] = []
      mountDrawer(
        { id: 's', placement: 'end' },
        {
          default: (scope: Record<string, unknown>) => {
            scopes.push(scope)
            return 'Body'
          },
        },
      )
      expect(scopes[0]).toMatchObject({ id: 's', placement: 'end', visible: false, active: false })
      expect(Object.keys(scopes[0] ?? {}).sort()).toEqual(
        ['active', 'hide', 'id', 'inline', 'placement', 'show', 'toggle', 'visible'].sort(),
      )
    })

    it('lazy renders the content on first show and keeps the dialog element', async () => {
      const wrapper = mountDrawer({ lazy: true, noTransition: true })
      expect(wrapper.find('dialog').exists()).toBe(true)
      expect(wrapper.find('.drawer-body').exists()).toBe(false)
      await wrapper.setProps({ modelValue: true })
      await flush()
      expect(wrapper.find('.drawer-body').exists()).toBe(true)
    })
  })

  describe('opening and closing', () => {
    let animations: ReturnType<typeof installFakeAnimations>
    beforeEach(() => {
      animations = installFakeAnimations()
    })
    afterEach(() => {
      animations.restore()
    })

    it('opens with showModal(), locks page scroll and emits shown after the transition', async () => {
      const wrapper = mountDrawer()
      const dialog = dialogOf(wrapper)
      const showModal = vi.spyOn(dialog, 'showModal')
      await wrapper.setProps({ modelValue: true })
      await flush()
      expect(showModal).toHaveBeenCalledTimes(1)
      expect(dialog.open).toBe(true)
      expect(document.documentElement.classList.contains('dialog-open')).toBe(true)
      expect(wrapper.emitted('shown')).toBeUndefined()
      await animations.finishAll()
      expect(wrapper.emitted('shown')).toHaveLength(1)
    })

    it('adds .hiding and keeps the drawer open until the slide-out ended', async () => {
      const wrapper = mountDrawer({ modelValue: true })
      await flush()
      await animations.finishAll()
      const dialog = dialogOf(wrapper)
      const close = vi.spyOn(dialog, 'close')
      await wrapper.setProps({ modelValue: false })
      await flush()
      expect(dialog.classList.contains('hiding')).toBe(true)
      expect(dialog.open).toBe(true)
      expect(close).not.toHaveBeenCalled()
      expect(wrapper.emitted('hidden')).toBeUndefined()

      await animations.finishAll()
      expect(close).toHaveBeenCalledTimes(1)
      expect(dialog.open).toBe(false)
      expect(dialog.classList.contains('hiding')).toBe(false)
      expect(wrapper.emitted('hidden')).toHaveLength(1)
      expect(document.documentElement.classList.contains('dialog-open')).toBe(false)
    })

    it.each([
      // [backdrop, scroll, modal, locks scroll]
      [true, false, true, true],
      ['static', false, true, true],
      [false, false, true, true],
      [true, true, true, false],
      [false, true, false, false],
    ] as const)(
      'backdrop %s, scroll %s: modal %s, locks scroll %s',
      async (backdrop, scroll, modal, locks) => {
        const wrapper = mountDrawer({ backdrop, scroll, noTransition: true })
        const dialog = dialogOf(wrapper)
        const show = vi.spyOn(dialog, 'show')
        const showModal = vi.spyOn(dialog, 'showModal')
        await wrapper.setProps({ modelValue: true })
        await flush()
        expect(showModal).toHaveBeenCalledTimes(modal ? 1 : 0)
        expect(show).toHaveBeenCalledTimes(modal ? 0 : 1)
        expect(document.documentElement.classList.contains('dialog-open')).toBe(locks)
      },
    )

    it('closes and unlocks the page when unmounted while open', async () => {
      const wrapper = await mountOpen()
      const dialog = dialogOf(wrapper)
      wrapper.unmount()
      expect(dialog.open).toBe(false)
      expect(document.documentElement.classList.contains('dialog-open')).toBe(false)
    })

    it('exposes show, hide, toggle, id and visible', async () => {
      const wrapper = mountDrawer({ id: 'x', noTransition: true })
      const vm = wrapper.vm as unknown as {
        show: () => Promise<unknown>
        hide: (trigger?: string) => Promise<unknown>
        toggle: () => Promise<unknown>
        id: string
        visible: boolean
      }
      expect(vm.id).toBe('x')
      await vm.show()
      expect(vm.visible).toBe(true)
      await vm.hide('mine')
      expect(vm.visible).toBe(false)
      expect(events(wrapper, 'hidden')[0]?.trigger).toBe('mine')
      await vm.toggle()
      expect(vm.visible).toBe(true)
    })
  })

  describe('close requests', () => {
    it('the header close button hides with trigger close', async () => {
      const wrapper = await mountOpen()
      await wrapper.get('.btn-close').trigger('click')
      await flush()
      expect(events(wrapper, 'hide')[0]?.trigger).toBe('close')
      expect(dialogOf(wrapper).open).toBe(false)
    })

    it('Escape hides with trigger esc, without a cancel event', async () => {
      const wrapper = await mountOpen()
      pressEscape(dialogOf(wrapper))
      await flush()
      expect(events(wrapper, 'hide')[0]?.trigger).toBe('esc')
      expect(wrapper.emitted('cancel')).toBeUndefined()
      expect(dialogOf(wrapper).open).toBe(false)
    })

    it('keyboard: false bounces with .drawer-static and renders closedby="none"', async () => {
      const wrapper = await mountOpen({ keyboard: false, noTransition: false })
      const dialog = dialogOf(wrapper)
      expect(dialog.getAttribute('closedby')).toBe('none')
      pressEscape(dialog)
      await nextTick()
      expect(dialog.open).toBe(true)
      expect(events(wrapper, 'hide-prevented')[0]?.trigger).toBe('esc')
      expect(dialog.classList.contains('drawer-static')).toBe(true)
    })

    it('a backdrop click hides with trigger backdrop', async () => {
      const wrapper = await mountOpen()
      clickBackdrop(dialogOf(wrapper))
      await flush()
      expect(events(wrapper, 'hide')[0]?.trigger).toBe('backdrop')
    })

    it("backdrop: 'static' bounces with hide-prevented", async () => {
      const wrapper = await mountOpen({ backdrop: 'static' })
      clickBackdrop(dialogOf(wrapper))
      await flush()
      expect(dialogOf(wrapper).open).toBe(true)
      expect(events(wrapper, 'hide-prevented')[0]?.trigger).toBe('backdrop')
    })

    it('backdrop: false ignores the click', async () => {
      const wrapper = await mountOpen({ backdrop: false })
      clickBackdrop(dialogOf(wrapper))
      await flush()
      expect(dialogOf(wrapper).open).toBe(true)
      expect(wrapper.emitted('hide')).toBeUndefined()
    })
  })

  describe('swipe', () => {
    /** happy-dom doesn't derive the computed `direction` from `dir` */
    const stubRtl = () => {
      const original = window.getComputedStyle
      vi.spyOn(window, 'getComputedStyle').mockImplementation((el, pseudo) => {
        const style = original.call(window, el, pseudo)
        return new Proxy(style, {
          get: (target, key) =>
            key === 'direction' ? 'rtl' : (Reflect.get(target, key, target) as unknown),
        })
      })
    }

    const dismissSwipes = [
      ['start', [200, 100], [100, 100]],
      ['end', [100, 100], [200, 100]],
      ['top', [100, 200], [100, 100]],
      ['bottom', [100, 100], [100, 200]],
      // As `start`, like Bootstrap, although it slides in from the bottom
      ['fullscreen', [200, 100], [100, 100]],
    ] as const

    it.each(dismissSwipes)(
      'a %s drawer is dismissed by a swipe in its direction',
      async (placement, from, to) => {
        const wrapper = await mountOpen({ placement })
        swipe(wrapper.get('.drawer-header').element, from as never, to as never)
        await flush()
        expect(events(wrapper, 'hide')[0]?.trigger).toBe('swipe')
        expect(dialogOf(wrapper).open).toBe(false)
      },
    )

    it.each(dismissSwipes)(
      'a %s drawer stays open when its swipe is interrupted (touchcancel)',
      async (placement, from, to) => {
        const wrapper = await mountOpen({ placement })
        const header = wrapper.get('.drawer-header').element
        swipe(header, from as never, to as never, 'touchcancel')
        await flush()
        expect(wrapper.emitted('hide')).toBeUndefined()
        expect(dialogOf(wrapper).open).toBe(true)

        // The next complete swipe still works
        swipe(header, from as never, to as never)
        await flush()
        expect(events(wrapper, 'hide')[0]?.trigger).toBe('swipe')
      },
    )

    it('a fullscreen drawer ignores swipes down, up and right', async () => {
      const wrapper = await mountOpen({ placement: 'fullscreen' })
      const header = wrapper.get('.drawer-header').element
      swipe(header, [100, 100], [100, 200])
      swipe(header, [100, 200], [100, 100])
      swipe(header, [100, 100], [200, 100])
      await flush()
      expect(wrapper.emitted('hide')).toBeUndefined()
    })

    it('ignores a swipe away from the edge or below the threshold', async () => {
      const wrapper = await mountOpen({ placement: 'start' })
      const header = wrapper.get('.drawer-header').element
      swipe(header, [100, 100], [200, 100])
      swipe(header, [100, 100], [80, 100])
      await flush()
      expect(wrapper.emitted('hide')).toBeUndefined()
    })

    it('listens on the drawer itself without a header', async () => {
      const wrapper = await mountOpen({ placement: 'end', noHeader: true })
      swipe(wrapper.get('.drawer-body').element, [100, 100], [200, 100])
      await flush()
      expect(events(wrapper, 'hide')[0]?.trigger).toBe('swipe')
    })

    it.each([
      ['start', [100, 100], [200, 100]],
      ['end', [200, 100], [100, 100]],
      ['fullscreen', [100, 100], [200, 100]],
    ] as const)('a %s drawer uses the mirrored direction in RTL', async (placement, from, to) => {
      const wrapper = await mountOpen({ placement, dir: 'rtl' })
      stubRtl()
      const header = wrapper.get('.drawer-header').element
      swipe(header, to as never, from as never)
      await flush()
      expect(wrapper.emitted('hide')).toBeUndefined()
      swipe(header, from as never, to as never)
      await flush()
      expect(events(wrapper, 'hide')[0]?.trigger).toBe('swipe')
    })
  })

  describe('responsive', () => {
    let inline = false
    beforeEach(() => {
      inline = false
      stubPosition(() => inline)
    })

    it('renders the same markup on the server and before mount', () => {
      // Inline only becomes known after mount, from the computed style
      inline = true
      const wrapper = mount(BDrawer, { props: { responsive: 'lg', title: 'T' }, shallow: false })
      expect(wrapper.get('dialog').classes()).toEqual(['lg:drawer', 'drawer-start'])
    })

    it('an inline drawer drops the dialog semantics and keeps lazy content', async () => {
      inline = true
      const wrapper = mountDrawer({ responsive: 'lg', title: 'T', lazy: true })
      await flush()
      const dialog = wrapper.get('dialog')
      expect(dialog.attributes('role')).toBe('presentation')
      expect(dialog.attributes('aria-labelledby')).toBeUndefined()
      expect(wrapper.get('.drawer-body').text()).toBe('Body')
    })

    it('refuses to open while inline', async () => {
      inline = true
      const wrapper = mountDrawer({ responsive: 'lg' })
      await flush()
      const dialog = dialogOf(wrapper)
      const showModal = vi.spyOn(dialog, 'showModal')
      await wrapper.setProps({ modelValue: true })
      await flush()
      expect(showModal).not.toHaveBeenCalled()
      expect(wrapper.emitted('show-prevented')).toHaveLength(1)
      expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([false])
    })

    it('hides an open drawer once a resize makes it inline', async () => {
      const wrapper = await mountOpen({ responsive: 'lg' })
      expect(dialogOf(wrapper).open).toBe(true)
      inline = true
      window.dispatchEvent(new Event('resize'))
      await flush()
      expect(events(wrapper, 'hide')[0]?.trigger).toBe('resize')
      expect(dialogOf(wrapper).open).toBe(false)
      expect(wrapper.get('dialog').attributes('role')).toBe('presentation')
    })

    it('passes inline to every slot and updates it on resize', async () => {
      const scope = ({ inline }: BDrawerSlotsData) => String(inline)
      const wrapper = mountDrawer(
        { responsive: 'lg' },
        { default: scope, footer: scope, title: scope, 'header-close': scope },
      )
      const texts = () =>
        ['.drawer-body', '.drawer-footer', '.drawer-title', '.drawer-header button'].map((s) =>
          wrapper.get(s).text(),
        )
      await flush()
      expect(texts()).toEqual(['false', 'false', 'false', 'false'])

      inline = true
      window.dispatchEvent(new Event('resize'))
      await flush()
      expect(texts()).toEqual(['true', 'true', 'true', 'true'])

      inline = false
      window.dispatchEvent(new Event('resize'))
      await flush()
      expect(texts()).toEqual(['false', 'false', 'false', 'false'])
    })

    it('passes inline to the slots that replace the header or its close button', async () => {
      inline = true
      const scope = ({ inline }: BDrawerSlotsData) => String(inline)
      const header = mountDrawer({ responsive: 'lg' }, { header: scope })
      const close = mountDrawer({ responsive: 'lg' }, { 'header-close-wrapper': scope })
      await flush()
      expect(header.get('.drawer-header').text()).toBe('true')
      expect(close.get('.drawer-header').text()).toBe('true')
    })

    it('inline is false until mounted', () => {
      inline = true
      const seen: boolean[] = []
      mountDrawer(
        { responsive: 'lg' },
        {
          default: (scope: BDrawerSlotsData) => {
            seen.push(scope.inline)
            return 'Body'
          },
        },
      )
      expect(seen).toEqual([false])
    })

    it('inline stays false without responsive', async () => {
      inline = true
      const wrapper = mountDrawer({}, { default: (s: BDrawerSlotsData) => String(s.inline) })
      await flush()
      expect(wrapper.get('.drawer-body').text()).toBe('false')
    })

    it('ignores resizes without responsive', async () => {
      const wrapper = await mountOpen()
      inline = true
      window.dispatchEvent(new Event('resize'))
      await flush()
      expect(dialogOf(wrapper).open).toBe(true)
    })
  })

  it('header slot gets the id that names the dialog under props', () => {
    const wrapper = mountDrawer(
      { id: 'd' },
      { header: ({ props }: { props: HeaderTitleProps }) => h('h2', props, 'Mine') },
    )
    expect(wrapper.get('h2').attributes('id')).toBe('d-label')
    expect(wrapper.get('dialog').attributes('aria-labelledby')).toBe('d-label')
  })
})
