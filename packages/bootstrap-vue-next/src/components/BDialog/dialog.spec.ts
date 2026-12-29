import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, onTestFinished, vi } from 'vite-plus/test'
import { h, nextTick } from 'vue'
import BDialog from './BDialog.vue'
import type { BDialogSlotsData, CloseWrapperProps, HeaderTitleProps } from '../../types'
import BDialogActions from './BDialogActions.vue'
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
 * running transition on every `.dialog` without `.dialog-instant`, finished only when the test
 * calls `finishAll()`.
 */
const installFakeAnimations = () => {
  const running: (() => void)[] = []
  const proto = HTMLElement.prototype as unknown as { getAnimations?: () => Animation[] }
  const original = proto.getAnimations
  proto.getAnimations = function (this: HTMLElement) {
    if (!this.classList.contains('dialog') || this.classList.contains('dialog-instant')) return []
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

type Wrapper = ReturnType<typeof mount>
const dialogOf = (wrapper: Wrapper) => wrapper.get('dialog').element as HTMLDialogElement
const events = (wrapper: Wrapper, name: string) =>
  (wrapper.emitted(name) ?? []).map(([event]) => event as BvTriggerableEvent)
/** The lifecycle events emitted so far, in the order each was first emitted */
const order = (wrapper: Wrapper) =>
  Object.keys(wrapper.emitted()).filter((name) => name !== 'update:modelValue')

const mountDialog = (
  props: Record<string, unknown> = {},
  slots: Record<string, unknown> = { default: 'Body' },
) => mount(BDialog, { props, slots: slots as never, attachTo: document.body })

/** A dialog that is open and settled, without a transition */
const mountOpen = async (
  props: Record<string, unknown> = {},
  slots: Record<string, unknown> = { default: 'Body' },
) => {
  const wrapper = mountDialog({ modelValue: true, noTransition: true, ...props }, slots)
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

enableAutoUnmount(afterEach)

describe('dialog', () => {
  afterEach(() => {
    document.documentElement.classList.remove('dialog-open')
  })

  describe('markup', () => {
    it('renders a closed native dialog with the v6 parts', () => {
      const wrapper = mountDialog({ title: 'Title', id: 'd' })
      const dialog = wrapper.get('dialog')
      expect(dialog.classes()).toEqual(['dialog'])
      expect(dialog.attributes('open')).toBeUndefined()
      expect(dialog.attributes('id')).toBe('d')
      expect(dialog.attributes('aria-labelledby')).toBe('d-label')
      expect(dialog.attributes('closedby')).toBeUndefined()
      const title = dialog.get('.dialog-header > .dialog-title')
      expect(title.element.tagName).toBe('H1')
      expect(title.attributes('id')).toBe('d-label')
      expect(title.text()).toBe('Title')
      expect(dialog.get('.dialog-header > .btn-close').attributes('aria-label')).toBe('Close')
      expect(dialog.get('.dialog-body').text()).toBe('Body')
      expect(dialog.find('.dialog-footer').exists()).toBe(false)
    })

    it('has none of the v5 wrappers, a backdrop element or a teleport', () => {
      const wrapper = mountDialog({ modelValue: true })
      expect(wrapper.element.tagName).toBe('DIALOG')
      expect(document.querySelector('.modal, .modal-dialog, .modal-content, .modal-backdrop')).toBe(
        null,
      )
    })

    it('renders the footer only when the footer slot has content', () => {
      const wrapper = mountDialog({}, { footer: 'Actions' })
      expect(wrapper.get('.dialog-footer').text()).toBe('Actions')
    })

    it('renders a scoped footer slot that destructures its scope', () => {
      // A compiled `#footer="{ hide }"` destructures its argument: the content check must pass it
      const wrapper = mount(BDialog, {
        slots: {
          footer: ({ hide }: BDialogSlotsData) =>
            h('button', { class: 'close-footer', onClick: () => hide('close') }, 'Close'),
        },
      })
      expect(wrapper.find('.dialog-footer .close-footer').exists()).toBe(true)
    })

    it('renders the body prop', () => {
      const wrapper = mountDialog({ body: 'From prop' }, {})
      expect(wrapper.get('.dialog-body').text()).toBe('From prop')
    })

    it.each([
      [{ size: 'sm' }, 'dialog-sm'],
      [{ size: 'lg' }, 'dialog-lg'],
      [{ size: 'xl' }, 'dialog-xl'],
      [{ size: '2xl' }, 'dialog-2xl'],
      [{ fullscreen: true }, 'dialog-fullscreen'],
      [{ fullscreen: 'md' }, 'md-down:dialog-fullscreen'],
      [{ fullscreen: '2xl' }, '2xl-down:dialog-fullscreen'],
      [{ scrollable: true }, 'dialog-scrollable'],
      [{ slide: 'down' }, 'dialog-slide-down'],
      [{ slide: 'up' }, 'dialog-slide-up'],
      [{ modal: false }, 'dialog-nonmodal'],
      [{ noTransition: true }, 'dialog-instant'],
    ])('%o adds %s', (props, expected) => {
      const wrapper = mountDialog(props)
      expect(wrapper.get('dialog').classes()).toEqual(['dialog', expected])
    })

    it('puts class and attrs on the dialog element', () => {
      const wrapper = mount(BDialog, { attrs: { class: 'mine', 'data-x': '1' } })
      expect(wrapper.get('dialog').classes()).toContain('mine')
      expect(wrapper.get('dialog').attributes('data-x')).toBe('1')
    })

    it('renders the size, fullscreen, scrollable and slide classes', () => {
      const wrapper = mount(BDialog, {
        props: { size: 'xl', fullscreen: 'md', scrollable: true, slide: 'up' },
      })
      const classes = wrapper.get('dialog').classes()
      expect(classes).toEqual(
        expect.arrayContaining([
          'dialog-xl',
          'md-down:dialog-fullscreen',
          'dialog-scrollable',
          'dialog-slide-up',
        ]),
      )
      const plain = mount(BDialog).get('dialog').classes()
      expect(plain.some((c) => c.startsWith('dialog-sm') || c.startsWith('dialog-slide'))).toBe(
        false,
      )
    })

    it('merges part attrs with the part classes', () => {
      const wrapper = mountDialog(
        {
          title: 'T',
          headerAttrs: { class: 'h', 'data-part': 'header' },
          titleAttrs: { class: 'visually-hidden' },
          bodyAttrs: { class: 'b' },
          footerAttrs: { class: 'f' },
        },
        { default: 'Body', footer: 'Footer' },
      )
      expect(wrapper.get('.dialog-header').classes()).toContain('h')
      expect(wrapper.get('.dialog-header').attributes('data-part')).toBe('header')
      expect(wrapper.get('.dialog-title').classes()).toContain('visually-hidden')
      expect(wrapper.get('.dialog-body').classes()).toContain('b')
      expect(wrapper.get('.dialog-footer').classes()).toContain('f')
    })

    it('applies the part color objects', () => {
      const wrapper = mountDialog(
        {
          headerColor: { theme: 'primary' },
          bodyColor: { bg: 'subtle-success' },
          footerColor: { theme: 'danger' },
        },
        { default: 'Body', footer: 'Footer' },
      )
      expect(wrapper.get('.dialog-header').classes()).toContain('theme-primary')
      expect(wrapper.get('.dialog-body').classes()).toContain('bg-subtle-success')
      expect(wrapper.get('.dialog-footer').classes()).toContain('theme-danger')
    })

    it('noHeader removes the header and aria-labelledby', () => {
      const wrapper = mountDialog({ noHeader: true })
      expect(wrapper.find('.dialog-header').exists()).toBe(false)
      expect(wrapper.get('dialog').attributes('aria-labelledby')).toBeUndefined()
    })

    it('noHeaderClose removes the close button', () => {
      const wrapper = mountDialog({ noHeaderClose: true })
      expect(wrapper.find('.btn-close').exists()).toBe(false)
    })

    it('headerClose sets the label and attrs of the close button', () => {
      const wrapper = mountDialog({ headerClose: { label: 'Schließen', attrs: { class: 'x' } } })
      const button = wrapper.get('.btn-close')
      expect(button.attributes('aria-label')).toBe('Schließen')
      expect(button.classes()).toContain('x')
    })

    it('the header-close slot fills the close button', async () => {
      const wrapper = mountDialog(
        { modelValue: true, focus: 'close', headerClose: { attrs: { class: 'x' } } },
        { 'header-close': () => h('i', 'Dismiss') },
      )
      expect(wrapper.find('.btn-close').exists()).toBe(false)
      const button = wrapper.get('.dialog-header > button')
      expect(button.html()).toContain('<i>Dismiss</i>')
      expect(button.classes()).toContain('x')
      expect(button.attributes('autofocus')).toBeDefined()
      // The content names the button, unless a label is set
      expect(button.attributes('aria-label')).toBeUndefined()
      await wrapper.setProps({ headerClose: { label: 'Close it' } })
      expect(wrapper.get('.dialog-header > button').attributes('aria-label')).toBe('Close it')

      await wrapper.get('.dialog-header > button').trigger('click')
      expect((wrapper.emitted('hide')?.[0]?.[0] as BvTriggerableEvent | undefined)?.trigger).toBe(
        'close',
      )
    })

    it('the header-close-wrapper slot replaces the close button and wins over header-close', async () => {
      const wrapper = mountDialog(
        { modelValue: true, focus: 'close', headerClose: { label: 'Close it' } },
        {
          'header-close': () => 'Content',
          'header-close-wrapper': ({ props }: { props: CloseWrapperProps }) =>
            h('button', { ...props, id: 'mine' }, 'X'),
        },
      )
      expect(wrapper.findAll('.dialog-header button')).toHaveLength(1)
      const button = wrapper.get('.dialog-header > #mine')
      expect(button.text()).toBe('X')
      expect(button.attributes()).toMatchObject({ type: 'button', 'aria-label': 'Close it' })
      expect(button.attributes('autofocus')).toBeDefined()

      await button.trigger('click')
      expect((wrapper.emitted('hide')?.[0]?.[0] as BvTriggerableEvent | undefined)?.trigger).toBe(
        'close',
      )
    })

    it('noHeaderClose also removes a header-close-wrapper slot', () => {
      const wrapper = mountDialog(
        { noHeaderClose: true },
        { 'header-close-wrapper': () => h('button', { id: 'mine' }) },
      )
      expect(wrapper.find('#mine').exists()).toBe(false)
    })

    it('renders the title as h1.dialog-title by default (v6 markup)', () => {
      const wrapper = mountDialog({ title: 'T' })
      expect(wrapper.get('.dialog-title').element.tagName).toBe('H1')
    })

    it('titleTag changes the title element', () => {
      const wrapper = mountDialog({ title: 'T', titleTag: 'h2' })
      expect(wrapper.get('.dialog-title').element.tagName).toBe('H2')
    })

    it("focus: 'close' puts autofocus on the close button", () => {
      const wrapper = mountDialog({ focus: 'close' })
      expect(wrapper.get('.btn-close').attributes('autofocus')).toBeDefined()
    })

    it('lazy renders the content on first show and keeps the dialog element', async () => {
      const wrapper = mountDialog({ lazy: true, noTransition: true })
      expect(wrapper.find('dialog').exists()).toBe(true)
      expect(wrapper.find('.dialog-body').exists()).toBe(false)
      await wrapper.setProps({ modelValue: true })
      await flush()
      expect(wrapper.find('.dialog-body').exists()).toBe(true)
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
      const wrapper = mountDialog()
      const dialog = dialogOf(wrapper)
      const showModal = vi.spyOn(dialog, 'showModal')
      await wrapper.setProps({ modelValue: true })
      await flush()
      expect(showModal).toHaveBeenCalledTimes(1)
      expect(dialog.open).toBe(true)
      expect(document.documentElement.classList.contains('dialog-open')).toBe(true)
      expect(order(wrapper)).toEqual(['show'])
      await animations.finishAll()
      expect(order(wrapper)).toEqual(['show', 'shown'])
    })

    it('sets no inline style to open (alpha.2 computes the opened dialog visible)', async () => {
      // Focus on open is checked in Chromium: jsdom has no style cascade
      const wrapper = mountDialog({ noTransition: true })
      const dialog = dialogOf(wrapper)
      let styleAtOpen: string | null = null
      vi.spyOn(dialog, 'showModal').mockImplementation(() => {
        styleAtOpen = dialog.getAttribute('style')
      })
      await wrapper.setProps({ modelValue: true })
      await flush()
      expect(styleAtOpen).toBeNull()
    })

    it('never binds the open attribute itself', async () => {
      const wrapper = mountDialog({ modelValue: true })
      // Rendered before mount: the open state only comes from showModal()
      expect(wrapper.html()).not.toMatch(/<dialog[^>]* open/)
      await flush()
      expect(dialogOf(wrapper).open).toBe(true)
    })

    it('adds .hiding and keeps the dialog open until the exit transition ended', async () => {
      const wrapper = mountDialog({ modelValue: true })
      await flush()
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

    it('a show during the exit transition reverses it without reopening', async () => {
      const wrapper = mountDialog({ modelValue: true })
      await flush()
      await animations.finishAll()
      const dialog = dialogOf(wrapper)
      const showModal = vi.spyOn(dialog, 'showModal')
      const close = vi.spyOn(dialog, 'close')
      await wrapper.setProps({ modelValue: false })
      await flush()
      await wrapper.setProps({ modelValue: true })
      await flush()
      expect(dialog.classList.contains('hiding')).toBe(false)
      await animations.finishAll()
      expect(showModal).not.toHaveBeenCalled()
      expect(close).not.toHaveBeenCalled()
      expect(dialog.open).toBe(true)
      expect(wrapper.emitted('hidden')).toBeUndefined()
      expect(wrapper.emitted('shown')).toHaveLength(2)
    })

    it('noTransition closes at once', async () => {
      const wrapper = await mountOpen()
      const dialog = dialogOf(wrapper)
      expect(dialog.classList.contains('dialog-instant')).toBe(true)
      await wrapper.setProps({ modelValue: false })
      await nextTick()
      expect(dialog.open).toBe(false)
      await flush()
      expect(wrapper.emitted('hidden')).toHaveLength(1)
    })

    it('an initially shown dialog opens instantly on mount', async () => {
      const wrapper = mountDialog({ modelValue: true })
      expect(wrapper.get('dialog').classes()).toContain('dialog-instant')
      await flush()
      expect(dialogOf(wrapper).open).toBe(true)
      expect(order(wrapper)).toEqual(['show', 'shown'])
      expect(wrapper.get('dialog').classes()).not.toContain('dialog-instant')
    })

    it('modal: false opens with show() and does not lock page scroll', async () => {
      const wrapper = mountDialog({ modal: false, noTransition: true })
      const dialog = dialogOf(wrapper)
      const show = vi.spyOn(dialog, 'show')
      const showModal = vi.spyOn(dialog, 'showModal')
      await wrapper.setProps({ modelValue: true })
      await flush()
      expect(show).toHaveBeenCalledTimes(1)
      expect(showModal).not.toHaveBeenCalled()
      expect(dialog.open).toBe(true)
      expect(document.documentElement.classList.contains('dialog-open')).toBe(false)
    })

    it('keeps the page locked until the last stacked dialog closed', async () => {
      const first = await mountOpen()
      const second = await mountOpen()
      await second.setProps({ modelValue: false })
      await flush()
      expect(document.documentElement.classList.contains('dialog-open')).toBe(true)
      await first.setProps({ modelValue: false })
      await flush()
      expect(document.documentElement.classList.contains('dialog-open')).toBe(false)
    })

    it('closes and unlocks the page when unmounted while open', async () => {
      const wrapper = await mountOpen()
      const dialog = dialogOf(wrapper)
      wrapper.unmount()
      expect(dialog.open).toBe(false)
      expect(document.documentElement.classList.contains('dialog-open')).toBe(false)
      expect(wrapper.emitted('hide')).toBeUndefined()
    })

    it('a prevented show keeps the dialog closed', async () => {
      const wrapper = mount(BDialog, {
        props: { onShow: (event: BvTriggerableEvent) => event.preventDefault() },
        attachTo: document.body,
      })
      await wrapper.setProps({ modelValue: true })
      await flush()
      expect(dialogOf(wrapper).open).toBe(false)
      expect(wrapper.emitted('show-prevented')).toHaveLength(1)
      expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([false])
    })

    it('exposes show, hide, toggle, id and visible', async () => {
      const wrapper = mountDialog({ id: 'd', noTransition: true })
      const vm = wrapper.vm as unknown as {
        show: () => Promise<boolean | string>
        hide: (trigger?: string, value?: unknown) => Promise<boolean | string>
        toggle: () => Promise<boolean | string>
        id: string
        visible: boolean
        returnValue: unknown
      }
      expect(vm.id).toBe('d')
      await expect(vm.show()).resolves.toBe(true)
      expect(vm.visible).toBe(true)
      await expect(vm.hide('done', { answer: 42 })).resolves.toBe('done')
      expect(vm.visible).toBe(false)
      expect(vm.returnValue).toEqual({ answer: 42 })
      await vm.toggle()
      expect(vm.visible).toBe(true)
      // Shown again: the previous value is gone
      expect(vm.returnValue).toBeUndefined()
    })
  })

  describe('trigger events', () => {
    it('ok() emits a cancelable ok, then hide and hidden with trigger ok', async () => {
      let scope!: { ok: (value?: unknown) => void }
      const wrapper = await mountOpen(
        {},
        {
          default: (s: typeof scope) => {
            scope = s
            return 'Body'
          },
        },
      )
      scope.ok('saved')
      await flush()
      expect(events(wrapper, 'ok')).toHaveLength(1)
      expect(events(wrapper, 'ok')[0]?.cancelable).toBe(true)
      expect(events(wrapper, 'hide')[0]?.trigger).toBe('ok')
      expect(events(wrapper, 'hidden')[0]?.trigger).toBe('ok')
      expect((wrapper.vm as unknown as { returnValue: unknown }).returnValue).toBe('saved')
    })

    it('keeps the value of a hide an ok listener starts, not the outer hide', async () => {
      type DialogVm = {
        hide: (trigger?: string, value?: unknown) => Promise<unknown>
        returnValue: unknown
      }
      const dialog: { vm?: DialogVm } = {}
      const wrapper = await mountOpen({
        onOk: () => {
          void dialog.vm?.hide('saved', 'payload')
        },
      })
      dialog.vm = wrapper.vm as unknown as DialogVm
      void dialog.vm.hide('ok')
      await flush()
      expect(events(wrapper, 'hidden')[0]?.trigger).toBe('saved')
      expect(dialog.vm.returnValue).toBe('payload')
    })

    it('a prevented ok keeps the dialog open', async () => {
      let scope!: { ok: () => void }
      const wrapper = mount(BDialog, {
        props: {
          modelValue: true,
          noTransition: true,
          onOk: (event: BvTriggerableEvent) => event.preventDefault(),
        },
        slots: {
          default: (s: typeof scope) => {
            scope = s
            return 'Body'
          },
        },
        attachTo: document.body,
      })
      await flush()
      scope.ok()
      await flush()
      expect(dialogOf(wrapper).open).toBe(true)
      expect(wrapper.emitted('hide-prevented')).toHaveLength(1)
      expect(wrapper.emitted('hidden')).toBeUndefined()
    })

    it.each([
      ['cancel', (scope: BDialogSlotsData) => scope.cancel()],
      ['close', (scope: BDialogSlotsData) => scope.hide('close')],
    ] as const)(
      'the slot scope hides with trigger %s, which has no event of its own',
      async (name, act) => {
        let scope!: BDialogSlotsData
        const wrapper = await mountOpen(
          {},
          {
            default: (s: BDialogSlotsData) => {
              scope = s
              return 'Body'
            },
          },
        )
        expect(scope).not.toHaveProperty('close')
        void act(scope)
        await flush()
        expect(events(wrapper, 'hide')[0]?.trigger).toBe(name)
        expect(events(wrapper, 'hidden')[0]?.trigger).toBe(name)
        // `cancel` is the Escape / close request event, not the Cancel button
        expect(wrapper.emitted('cancel')).toBeUndefined()
      },
    )

    it('the header close button hides with trigger close', async () => {
      const wrapper = await mountOpen()
      await wrapper.get('.btn-close').trigger('click')
      await flush()
      expect(events(wrapper, 'hidden')[0]?.trigger).toBe('close')
    })
  })

  describe('Escape', () => {
    it('emits cancel, then hides with trigger esc', async () => {
      const wrapper = await mountOpen()
      const event = pressEscape(dialogOf(wrapper))
      await flush()
      // The browser must not close the dialog itself: that would skip the exit transition
      expect(event.defaultPrevented).toBe(true)
      expect(events(wrapper, 'cancel')).toHaveLength(1)
      expect(events(wrapper, 'cancel')[0]?.trigger).toBe('esc')
      expect(events(wrapper, 'hide')[0]?.trigger).toBe('esc')
      expect(events(wrapper, 'hidden')[0]?.trigger).toBe('esc')
      expect(wrapper.emitted('esc')).toBeUndefined()
    })

    it('a prevented cancel keeps the dialog open', async () => {
      const wrapper = mount(BDialog, {
        props: {
          modelValue: true,
          noTransition: true,
          onCancel: (event: BvTriggerableEvent) => event.preventDefault(),
        },
        attachTo: document.body,
      })
      await flush()
      pressEscape(dialogOf(wrapper))
      await flush()
      expect(dialogOf(wrapper).open).toBe(true)
      expect(wrapper.emitted('hide-prevented')).toHaveLength(1)
    })

    it('handles a native cancel event (a close request without a key press)', async () => {
      const wrapper = await mountOpen()
      const event = new Event('cancel', { cancelable: true })
      dialogOf(wrapper).dispatchEvent(event)
      await flush()
      expect(event.defaultPrevented).toBe(true)
      expect(events(wrapper, 'hidden')[0]?.trigger).toBe('esc')
    })

    it('handles Escape once when the key press also causes a native cancel', async () => {
      const wrapper = await mountOpen({ keyboard: false })
      const dialog = dialogOf(wrapper)
      pressEscape(dialog)
      dialog.dispatchEvent(new Event('cancel', { cancelable: true }))
      await flush()
      expect(wrapper.emitted('hide-prevented')).toHaveLength(1)
    })

    it('keyboard: false bounces instead and sets closedby="none" while open', async () => {
      const animations = installFakeAnimations()
      const wrapper = mountDialog({ modelValue: true, keyboard: false })
      await flush()
      await animations.finishAll()
      const dialog = dialogOf(wrapper)
      expect(dialog.getAttribute('closedby')).toBe('none')
      pressEscape(dialog)
      await flush()
      expect(dialog.open).toBe(true)
      expect(events(wrapper, 'hide-prevented')[0]?.trigger).toBe('esc')
      expect(wrapper.emitted('cancel')).toBeUndefined()
      expect(wrapper.emitted('hide')).toBeUndefined()
      expect(dialog.classList.contains('dialog-static')).toBe(true)
      await animations.finishAll()
      expect(dialog.classList.contains('dialog-static')).toBe(false)
      animations.restore()
    })

    it('keyboard: false on a non-modal dialog keeps it open without the bounce', async () => {
      const wrapper = await mountOpen({ modal: false, keyboard: false })
      const dialog = dialogOf(wrapper)
      const event = pressEscape(dialog)
      await flush()
      expect(event.defaultPrevented).toBe(true)
      expect(dialog.open).toBe(true)
      expect(dialog.classList.contains('dialog-static')).toBe(false)
      expect(wrapper.emitted('hide-prevented')).toBeUndefined()
      expect(wrapper.emitted('hide')).toBeUndefined()
    })

    it('a prevented hide-prevented skips the bounce', async () => {
      const wrapper = mount(BDialog, {
        props: {
          modelValue: true,
          noTransition: true,
          keyboard: false,
          'onHide-prevented': (event: BvTriggerableEvent) => event.preventDefault(),
        },
        attachTo: document.body,
      })
      await flush()
      pressEscape(dialogOf(wrapper))
      await nextTick()
      expect(dialogOf(wrapper).classList.contains('dialog-static')).toBe(false)
    })

    it('keeps Escape from a parent dialog while its exit transition runs', async () => {
      // Hold the child's exit transition, so it is still open while it hides
      const animations = installFakeAnimations()
      onTestFinished(() => animations.restore())
      const parent = mountDialog(
        { modelValue: true, id: 'parent' },
        { default: () => h(BDialog, { modelValue: true, id: 'child' }, () => 'child') },
      )
      await flush()
      const child = parent.get('#child').element as HTMLDialogElement
      pressEscape(child)
      await flush(1)
      // the child is hiding, still open: a second Escape is consumed by it
      const second = pressEscape(child)
      await flush()
      expect(child.open).toBe(true)
      expect(child.classList.contains('hiding')).toBe(true)
      expect(second.defaultPrevented).toBe(true)
      expect(events(parent, 'hide')).toHaveLength(0)
    })

    it('ignores Escape while closed', async () => {
      const wrapper = mountDialog()
      pressEscape(dialogOf(wrapper))
      await flush()
      expect(wrapper.emitted('cancel')).toBeUndefined()
    })

    it("leaves Escape in a <dialog> of the page's own inside it to that dialog", async () => {
      const wrapper = await mountOpen({}, { default: () => h('dialog', { open: true }, 'inner') })
      const event = pressEscape(wrapper.get('.dialog-body > dialog').element)
      await flush()
      expect(event.defaultPrevented).toBe(false)
      expect(wrapper.emitted('hide')).toBeUndefined()
    })
  })

  describe('backdrop', () => {
    it('a click on the dialog element itself (the backdrop) hides with trigger backdrop', async () => {
      const wrapper = await mountOpen()
      clickBackdrop(dialogOf(wrapper))
      await flush()
      expect(events(wrapper, 'hidden')[0]?.trigger).toBe('backdrop')
      expect(wrapper.emitted('backdrop')).toBeUndefined()
    })

    it('a click inside the dialog does nothing', async () => {
      const wrapper = await mountOpen()
      clickBackdrop(wrapper.get('.dialog-body').element)
      await flush()
      expect(wrapper.emitted('hide')).toBeUndefined()
    })

    it('a drag that starts inside and ends on the backdrop does nothing', async () => {
      const wrapper = await mountOpen()
      wrapper.get('.dialog-body').element.dispatchEvent(new Event('pointerdown', { bubbles: true }))
      dialogOf(wrapper).dispatchEvent(new MouseEvent('click', { bubbles: true }))
      await flush()
      expect(wrapper.emitted('hide')).toBeUndefined()
    })

    it("backdrop: 'static' bounces with hide-prevented", async () => {
      const wrapper = await mountOpen({ backdrop: 'static' })
      clickBackdrop(dialogOf(wrapper))
      await nextTick()
      expect(events(wrapper, 'hide-prevented')[0]?.trigger).toBe('backdrop')
      expect(wrapper.emitted('hide')).toBeUndefined()
      expect(dialogOf(wrapper).open).toBe(true)
    })

    it('backdrop: false ignores the click', async () => {
      const wrapper = await mountOpen({ backdrop: false })
      clickBackdrop(dialogOf(wrapper))
      await flush()
      expect(wrapper.emitted('hide')).toBeUndefined()
      expect(wrapper.emitted('hide-prevented')).toBeUndefined()
    })

    it('backdrop: false renders .dialog-no-backdrop for a transparent ::backdrop', async () => {
      const wrapper = await mountOpen({ backdrop: false })
      expect(dialogOf(wrapper).classList.contains('dialog-no-backdrop')).toBe(true)
      await wrapper.setProps({ backdrop: 'static' })
      expect(dialogOf(wrapper).classList.contains('dialog-no-backdrop')).toBe(false)
    })

    it('a non-modal dialog has no backdrop to click', async () => {
      const wrapper = await mountOpen({ modal: false })
      clickBackdrop(dialogOf(wrapper))
      await flush()
      expect(wrapper.emitted('hide')).toBeUndefined()
    })

    it("a click on the dialog's own border (inside its box) does nothing", async () => {
      const wrapper = await mountOpen()
      const dialog = dialogOf(wrapper)
      vi.spyOn(dialog, 'getBoundingClientRect').mockReturnValue(new DOMRect(10, 10, 100, 100))
      clickBackdrop(dialog, { clientX: 10, clientY: 50 })
      await flush()
      expect(wrapper.emitted('hide')).toBeUndefined()
      clickBackdrop(dialog, { clientX: 9, clientY: 50 })
      await flush()
      expect(events(wrapper, 'hidden')[0]?.trigger).toBe('backdrop')
    })

    it('a click without a pointer (el.click(), detail 0) does nothing', async () => {
      const wrapper = await mountOpen()
      const dialog = dialogOf(wrapper)
      dialog.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true, button: 0 }))
      dialog.click()
      await flush()
      expect(wrapper.emitted('hide')).toBeUndefined()
    })

    it('a cancelled pointer or another button does nothing', async () => {
      const wrapper = await mountOpen()
      const dialog = dialogOf(wrapper)
      dialog.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true, button: 0 }))
      dialog.dispatchEvent(new Event('pointercancel', { bubbles: true }))
      dialog.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }))
      clickBackdrop(dialog, { button: 2 })
      await flush()
      expect(wrapper.emitted('hide')).toBeUndefined()
    })
  })

  describe('closed by the browser', () => {
    it('syncs a native close: a hide that cannot be prevented, then hidden', async () => {
      const onHide = vi.fn<(event: BvTriggerableEvent) => void>((event) => event.preventDefault())
      const wrapper = mount(BDialog, {
        props: { modelValue: true, noTransition: true, onHide },
        attachTo: document.body,
      })
      await flush()
      const dialog = dialogOf(wrapper)
      dialog.close('from-browser')
      await flush()
      expect(onHide).toHaveBeenCalledTimes(1)
      expect(onHide.mock.calls[0]?.[0].cancelable).toBe(false)
      expect(events(wrapper, 'hidden')[0]?.trigger).toBe('native')
      expect(wrapper.emitted('hide-prevented')).toBeUndefined()
      expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([false])
      expect((wrapper.vm as unknown as { returnValue: unknown }).returnValue).toBe('from-browser')
      expect(document.documentElement.classList.contains('dialog-open')).toBe(false)
    })

    it('ignores the close event of its own close()', async () => {
      const wrapper = await mountOpen()
      await wrapper.setProps({ modelValue: false })
      await flush()
      expect(wrapper.emitted('hide')).toHaveLength(1)
      expect(wrapper.emitted('hidden')).toHaveLength(1)
      expect(events(wrapper, 'hidden')[0]?.trigger).toBe('modelValue')
    })

    it('routes a <form method="dialog"> submit through hide, with the submitter value', async () => {
      const wrapper = await mountOpen(
        {},
        {
          default: () =>
            h('form', { method: 'dialog' }, [h('button', { type: 'submit', value: 'yes' }, 'Yes')]),
        },
      )
      const form = wrapper.get('form').element as HTMLFormElement
      const event = new Event('submit', { bubbles: true, cancelable: true }) as SubmitEvent
      Object.defineProperty(event, 'submitter', { value: wrapper.get('button[value]').element })
      form.dispatchEvent(event)
      await flush()
      expect(event.defaultPrevented).toBe(true)
      expect(events(wrapper, 'hide')[0]?.cancelable).toBe(true)
      expect(events(wrapper, 'hidden')[0]?.trigger).toBe('submit')
      expect((wrapper.vm as unknown as { returnValue: unknown }).returnValue).toBe('yes')
    })

    it('leaves other form submits alone', async () => {
      const wrapper = await mountOpen({}, { default: () => h('form', { method: 'post' }) })
      const event = new Event('submit', { bubbles: true, cancelable: true })
      wrapper.get('form').element.dispatchEvent(event)
      await flush()
      expect(event.defaultPrevented).toBe(false)
      expect(wrapper.emitted('hide')).toBeUndefined()
    })
  })

  describe('closedby', () => {
    it('is closerequest while a modal dialog is open, and gone again once closed', async () => {
      const wrapper = await mountOpen()
      const dialog = dialogOf(wrapper)
      expect(dialog.getAttribute('closedby')).toBe('closerequest')
      await wrapper.setProps({ modelValue: false })
      await flush()
      expect(dialog.hasAttribute('closedby')).toBe(false)
    })

    it('is none while open with keyboard: false or as a non-modal dialog', async () => {
      const wrapper = await mountOpen({ keyboard: false })
      expect(dialogOf(wrapper).getAttribute('closedby')).toBe('none')
      const nonModal = await mountOpen({ modal: false })
      expect(dialogOf(nonModal).getAttribute('closedby')).toBe('none')
    })

    it('follows keyboard while open', async () => {
      const wrapper = await mountOpen()
      await wrapper.setProps({ keyboard: false })
      expect(dialogOf(wrapper).getAttribute('closedby')).toBe('none')
      await wrapper.setProps({ keyboard: true })
      expect(dialogOf(wrapper).getAttribute('closedby')).toBe('closerequest')
    })

    it("replaces the author's own closedby while open and restores it on close", async () => {
      const wrapper = mount(BDialog, {
        props: { noTransition: true },
        attrs: { closedby: 'any' },
        attachTo: document.body,
      })
      const dialog = dialogOf(wrapper)
      expect(dialog.getAttribute('closedby')).toBe('any')
      await wrapper.setProps({ modelValue: true })
      await flush()
      expect(dialog.getAttribute('closedby')).toBe('closerequest')
      await wrapper.setProps({ modelValue: false })
      await flush()
      expect(dialog.getAttribute('closedby')).toBe('any')
    })

    it("restores the author's closedby when the browser closes the dialog or it unmounts", async () => {
      const wrapper = mount(BDialog, {
        props: { modelValue: true, noTransition: true },
        attrs: { closedby: 'any' },
        attachTo: document.body,
      })
      await flush()
      const dialog = dialogOf(wrapper)
      dialog.close()
      await flush()
      expect(dialog.getAttribute('closedby')).toBe('any')
      // The parent takes the emitted `false`, then opens it again
      await wrapper.setProps({ modelValue: false })
      await wrapper.setProps({ modelValue: true })
      await flush()
      expect(dialog.getAttribute('closedby')).toBe('closerequest')
      wrapper.unmount()
      expect(dialog.getAttribute('closedby')).toBe('any')
    })
  })

  describe('opened by the page', () => {
    it('takes over a <dialog> the page opened itself (showModal(), command="show-modal")', async () => {
      const wrapper = mountDialog({ noTransition: true })
      await flush()
      const dialog = dialogOf(wrapper)
      dialog.showModal()
      dialog.dispatchEvent(new Event('toggle'))
      await flush()
      expect(order(wrapper)).toEqual(['show', 'shown'])
      expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([true])
      expect(dialog.hasAttribute('closedby')).toBe(true)
      expect(document.documentElement.classList.contains('dialog-open')).toBe(true)
      pressEscape(dialog)
      await flush()
      expect(events(wrapper, 'hidden')[0]?.trigger).toBe('esc')
      expect(dialog.open).toBe(false)
      expect(document.documentElement.classList.contains('dialog-open')).toBe(false)
    })

    it('closes it again when the show is prevented', async () => {
      const wrapper = mountDialog({
        noTransition: true,
        onShow: (event: BvTriggerableEvent) => event.preventDefault(),
      })
      await flush()
      const dialog = dialogOf(wrapper)
      dialog.showModal()
      dialog.dispatchEvent(new Event('toggle'))
      await flush()
      expect(dialog.open).toBe(false)
      expect(wrapper.emitted('shown')).toBeUndefined()
      expect(document.documentElement.classList.contains('dialog-open')).toBe(false)
    })

    it('ignores the toggle events of its own opening and closing', async () => {
      const wrapper = await mountOpen()
      const dialog = dialogOf(wrapper)
      dialog.dispatchEvent(new Event('toggle'))
      await wrapper.setProps({ modelValue: false })
      await flush()
      dialog.dispatchEvent(new Event('toggle'))
      await flush()
      expect(wrapper.emitted('show')).toHaveLength(1)
      expect(dialog.open).toBe(false)
    })

    it('a stale close event of an earlier opening does not release a reopened dialog', async () => {
      const wrapper = await mountOpen()
      const dialog = dialogOf(wrapper)
      await wrapper.setProps({ modelValue: false })
      await flush()
      await wrapper.setProps({ modelValue: true })
      await flush()
      dialog.dispatchEvent(new Event('close'))
      await flush()
      expect(dialog.open).toBe(true)
      expect(wrapper.emitted('hidden')).toHaveLength(1)
      expect(dialog.getAttribute('closedby')).toBe('closerequest')
      expect(document.documentElement.classList.contains('dialog-open')).toBe(true)
    })
  })
})

describe('dialog actions', () => {
  const mountWithActions = async (
    actionProps: Record<string, unknown> = {},
    dialogProps: Record<string, unknown> = {},
  ) => {
    const wrapper = mount(BDialog, {
      props: { modelValue: true, noTransition: true, ...dialogProps },
      slots: { footer: () => h(BDialogActions, actionProps) },
      attachTo: document.body,
    })
    await flush()
    return wrapper
  }

  it('renders Cancel and OK buttons in the footer', async () => {
    const wrapper = await mountWithActions()
    const buttons = wrapper.findAll('.dialog-footer > button')
    expect(buttons.map((button) => button.text())).toEqual(['Cancel', 'OK'])
    expect(buttons[0]?.classes()).toContain('theme-secondary')
    expect(buttons[1]?.classes()).toContain('theme-primary')
  })

  it('OK calls ok(): the ok event, then a hide with trigger ok', async () => {
    const wrapper = await mountWithActions()
    await wrapper.findAll('.dialog-footer > button')[1]?.trigger('click')
    await flush()
    expect(wrapper.emitted('ok')).toHaveLength(1)
    expect(events(wrapper, 'hidden')[0]?.trigger).toBe('ok')
  })

  it('Cancel hides with trigger cancel', async () => {
    const wrapper = await mountWithActions()
    await wrapper.findAll('.dialog-footer > button')[0]?.trigger('click')
    await flush()
    expect(wrapper.emitted('cancel')).toBeUndefined()
    expect(events(wrapper, 'hidden')[0]?.trigger).toBe('cancel')
  })

  it('okOnly, titles, disabled and attrs', async () => {
    const wrapper = await mountWithActions({
      okOnly: true,
      okTitle: 'Save',
      okDisabled: true,
      okAttrs: { class: 'mine', color: { theme: 'danger' } },
    })
    const buttons = wrapper.findAll('.dialog-footer > button')
    expect(buttons).toHaveLength(1)
    expect(buttons[0]?.text()).toBe('Save')
    expect(buttons[0]?.attributes('disabled')).toBeDefined()
    expect(buttons[0]?.classes()).toEqual(expect.arrayContaining(['mine', 'theme-danger']))
  })

  it.each(['ok', 'cancel'] as const)(
    "the dialog's focus: '%s' puts autofocus on that button",
    async (focus) => {
      const wrapper = await mountWithActions({}, { focus })
      const [cancel, ok] = wrapper.findAll('.dialog-footer > button')
      expect((focus === 'ok' ? ok : cancel)?.attributes('autofocus')).toBeDefined()
      expect((focus === 'ok' ? cancel : ok)?.attributes('autofocus')).toBeUndefined()
    },
  )

  it('outside a dialog, Vue warns about the missing injection', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    mount(BDialogActions)
    expect(warn.mock.calls.some((args) => String(args[0]).includes('injection'))).toBe(true)
    warn.mockRestore()
  })

  it('header slot gets the id that names the dialog under props', () => {
    const wrapper = mountDialog(
      { id: 'd' },
      { header: ({ props }: { props: HeaderTitleProps }) => h('h2', props, 'Mine') },
    )
    expect(wrapper.get('h2').attributes('id')).toBe('d-label')
    expect(wrapper.get('dialog').attributes('aria-labelledby')).toBe('d-label')
  })
})
