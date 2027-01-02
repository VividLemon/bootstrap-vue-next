import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import { h, nextTick } from 'vue'
import BFormOtp from './BFormOtp.vue'
import { createBootstrap } from '../../plugins/createBootstrap'

describe('form-otp', () => {
  enableAutoUnmount(afterEach)

  const slots = (w: ReturnType<typeof mount>) => w.findAll('.otp-slot')
  const field = (w: ReturnType<typeof mount>) => w.find('input.otp-input')

  describe('rendering', () => {
    it('renders .otp wrapper with a single text input and aria-hidden slots', () => {
      const w = mount(BFormOtp)
      expect(w.element.tagName).toBe('DIV')
      expect(w.classes()).toContain('otp')
      expect(w.findAll('input')).toHaveLength(1)
      expect(field(w).attributes('type')).toBe('text')
      expect(w.find('.otp-slots').attributes('aria-hidden')).toBe('true')
    })

    it('lets author pattern / inputmode / maxlength attributes win over the type defaults', () => {
      const w = mount(BFormOtp, {
        attrs: { pattern: '[0-9]{6}', inputmode: 'tel', maxlength: '6' },
      })
      expect(field(w).attributes('pattern')).toBe('[0-9]{6}')
      expect(field(w).attributes('inputmode')).toBe('tel')
      expect(field(w).attributes('maxlength')).toBe('6')
    })

    it('puts id on the input and auto-generates one', async () => {
      const w = mount(BFormOtp, { props: { id: 'my-otp' } })
      expect(field(w).attributes('id')).toBe('my-otp')
      await w.setProps({ id: 'two' })
      expect(field(w).attributes('id')).toBe('two')
      expect(field(mount(BFormOtp)).attributes('id')).toBeDefined()
    })

    it('renders 6 slots by default and respects length', () => {
      expect(slots(mount(BFormOtp))).toHaveLength(6)
      expect(slots(mount(BFormOtp, { props: { length: 4 } }))).toHaveLength(4)
      expect(slots(mount(BFormOtp, { props: { length: '8' } }))).toHaveLength(8)
    })

    it.each([0, -3, 'abc'])('falls back to 6 slots for invalid length %s', (length) => {
      const w = mount(BFormOtp, { props: { length } })
      expect(slots(w)).toHaveLength(6)
      expect(field(w).attributes('maxlength')).toBe('6')
    })

    it('puts attrs on the input, so autocomplete can be overridden', () => {
      const w = mount(BFormOtp, { attrs: { autocomplete: 'off', 'data-x': '1' } })
      expect(field(w).attributes('autocomplete')).toBe('off')
      expect(field(w).attributes('data-x')).toBe('1')
      expect(w.attributes('data-x')).toBeUndefined()
    })

    it('puts class and style on the .otp wrapper, merged with wrapperAttrs', () => {
      const w = mount(BFormOtp, {
        props: { wrapperAttrs: { class: 'outer', style: 'margin: 1px' } },
        attrs: { class: 'mine', style: 'width: 50%' },
      })
      expect(w.classes()).toEqual(expect.arrayContaining(['otp', 'outer', 'mine']))
      expect(w.attributes('style')).toContain('margin: 1px')
      expect(w.attributes('style')).toContain('width: 50%')
      expect(field(w).classes()).toEqual(['otp-input'])
      expect(field(w).attributes('style')).toBeUndefined()
    })

    it('follows a class changed after mount', async () => {
      const w = mount(BFormOtp, { attrs: { class: 'one' } })
      await w.setProps({ class: 'two' })
      expect(w.classes()).toContain('two')
      expect(w.classes()).not.toContain('one')
    })

    it('puts wrapperAttrs on the .otp wrapper', () => {
      const w = mount(BFormOtp, { props: { wrapperAttrs: { class: 'outer', title: 't' } } })
      expect(w.classes()).toEqual(expect.arrayContaining(['otp', 'outer']))
      expect(w.attributes('title')).toBe('t')
    })

    it('sets autocomplete one-time-code', () => {
      expect(field(mount(BFormOtp)).attributes('autocomplete')).toBe('one-time-code')
    })

    it('forwards name, form, required, disabled, readonly', () => {
      const w = mount(BFormOtp, {
        props: { name: 'otp', form: 'f', required: true, disabled: true, readonly: true },
      })
      const el = field(w)
      expect(el.attributes('name')).toBe('otp')
      expect(el.attributes('form')).toBe('f')
      expect(el.attributes('required')).toBeDefined()
      expect(el.attributes('disabled')).toBeDefined()
      expect(el.attributes('readonly')).toBeDefined()
    })

    it('puts ariaLabel on the single input', () => {
      expect(
        field(mount(BFormOtp, { props: { ariaLabel: 'Code' } })).attributes('aria-label'),
      ).toBe('Code')
    })
  })

  describe('type', () => {
    it.each([
      ['numeric', 'numeric', '[0-9]*'],
      ['alphanumeric', 'text', '[A-Za-z0-9]*'],
      ['alpha', 'text', '[A-Za-z]*'],
    ] as const)('type %s sets inputmode and pattern', (type, inputmode, pattern) => {
      const el = field(mount(BFormOtp, { props: { type } }))
      expect(el.attributes('inputmode')).toBe(inputmode)
      expect(el.attributes('pattern')).toBe(pattern)
    })

    it('defaults to numeric', () => {
      expect(field(mount(BFormOtp)).attributes('inputmode')).toBe('numeric')
    })

    it('strips disallowed characters from typed input', async () => {
      const w = mount(BFormOtp)
      await field(w).setValue('1a2b3')
      expect(w.emitted('update:modelValue')?.at(-1)).toEqual(['123'])
    })

    it('alpha keeps only letters', async () => {
      const w = mount(BFormOtp, { props: { type: 'alpha' } })
      await field(w).setValue('a1b2')
      expect(w.emitted('update:modelValue')?.at(-1)).toEqual(['ab'])
    })

    it('alphanumeric keeps letters and digits', async () => {
      const w = mount(BFormOtp, { props: { type: 'alphanumeric' } })
      await field(w).setValue('a1-b2')
      expect(w.emitted('update:modelValue')?.at(-1)).toEqual(['a1b2'])
    })
  })

  describe('model', () => {
    it('renders characters into slots from a string model', () => {
      const w = mount(BFormOtp, { props: { modelValue: '123' } })
      expect(slots(w).map((s) => s.text())).toEqual(['1', '2', '3', '', '', ''])
      expect(slots(w).filter((s) => s.classes('otp-slot-filled'))).toHaveLength(3)
      expect((field(w).element as HTMLInputElement).value).toBe('123')
    })

    it('updates when the model changes', async () => {
      const w = mount(BFormOtp, { props: { modelValue: '12' } })
      await w.setProps({ modelValue: '1234' })
      expect(slots(w)[3].text()).toBe('4')
    })

    it('truncates a model longer than length', () => {
      const w = mount(BFormOtp, { props: { modelValue: '123456789', length: 4 } })
      expect((field(w).element as HTMLInputElement).value).toBe('1234')
    })

    it('treats null as empty', () => {
      const w = mount(BFormOtp, { props: { modelValue: null } })
      expect(slots(w).every((s) => !s.classes('otp-slot-filled'))).toBe(true)
    })

    it('emits update:modelValue as a string', async () => {
      const w = mount(BFormOtp)
      await field(w).setValue('12')
      expect(w.emitted('update:modelValue')?.at(-1)).toEqual(['12'])
    })
  })

  describe('complete', () => {
    it('emits complete with the string when length is reached', async () => {
      const w = mount(BFormOtp, { props: { length: 4 } })
      await field(w).setValue('12')
      expect(w.emitted('complete')).toBeUndefined()
      await field(w).setValue('1234')
      expect(w.emitted('complete')).toEqual([['1234']])
    })

    it('does not emit complete for a value cut by filtering', async () => {
      const w = mount(BFormOtp, { props: { length: 4 } })
      await field(w).setValue('12ab')
      expect(w.emitted('complete')).toBeUndefined()
    })
  })

  describe('mask', () => {
    it('shows bullets in slots but keeps the real value', () => {
      const w = mount(BFormOtp, { props: { modelValue: '12', mask: true } })
      expect(
        slots(w)
          .slice(0, 2)
          .map((s) => s.text()),
      ).toEqual(['•', '•'])
      expect((field(w).element as HTMLInputElement).value).toBe('12')
    })

    it('shows characters when mask is off', () => {
      expect(slots(mount(BFormOtp, { props: { modelValue: '1' } }))[0].text()).toBe('1')
    })
  })

  describe('groups and separators', () => {
    it('inserts separators between groups', () => {
      const w = mount(BFormOtp, { props: { groups: [3, 3] } })
      const seps = w.findAll('.otp-separator')
      expect(seps).toHaveLength(1)
      expect(seps[0].text()).toBe('·')
      expect(slots(w)).toHaveLength(6)
    })

    it('supports custom separator and repeats the last group size', () => {
      const w = mount(BFormOtp, { props: { length: 6, groups: [2], separator: '-' } })
      const seps = w.findAll('.otp-separator')
      expect(seps).toHaveLength(2)
      expect(seps[0].text()).toBe('-')
    })

    it('renders no separators without groups', () => {
      expect(mount(BFormOtp).findAll('.otp-separator')).toHaveLength(0)
    })

    it('does not include separators in the value', async () => {
      const w = mount(BFormOtp, { props: { groups: [2, 2], length: 4, separator: '-' } })
      await field(w).setValue('1234')
      expect(w.emitted('update:modelValue')?.at(-1)).toEqual(['1234'])
    })
  })

  describe('size, state, connected', () => {
    it.each(['sm', 'lg'] as const)('adds otp-%s', (size) => {
      expect(mount(BFormOtp, { props: { size } }).classes()).toContain(`otp-${size}`)
    })

    it('adds otp-connected', () => {
      expect(mount(BFormOtp, { props: { connected: true } }).classes()).toContain('otp-connected')
    })

    it('state true sets is-valid', () => {
      const w = mount(BFormOtp, { props: { state: true } })
      expect(w.classes()).toContain('is-valid')
      expect(field(w).attributes('aria-invalid')).toBeUndefined()
    })

    it('state false sets is-invalid and aria-invalid', () => {
      const w = mount(BFormOtp, { props: { state: false } })
      expect(w.classes()).toContain('is-invalid')
      expect(field(w).attributes('aria-invalid')).toBe('true')
    })

    it('explicit ariaInvalid is respected', () => {
      const w = mount(BFormOtp, { props: { ariaInvalid: 'grammar' } })
      expect(field(w).attributes('aria-invalid')).toBe('grammar')
    })
  })

  describe('focus and interaction', () => {
    it('marks the active empty slot while focused', async () => {
      const w = mount(BFormOtp, { attachTo: document.body, props: { modelValue: '12' } })
      await field(w).trigger('focus')
      await nextTick()
      expect(slots(w)[2].classes()).toContain('otp-slot-active')
      w.unmount()
    })

    it('has no active slot when blurred', async () => {
      const w = mount(BFormOtp, { attachTo: document.body })
      await field(w).trigger('focus')
      await field(w).trigger('blur')
      expect(w.find('.otp-slot-active').exists()).toBe(false)
      w.unmount()
    })

    it('exposes focus, blur, clear and element', async () => {
      const w = mount(BFormOtp, { attachTo: document.body, props: { modelValue: '12' } })
      const vm = w.vm as unknown as { focus: () => void; clear: () => void; element: unknown }
      vm.focus()
      expect(document.activeElement).toBe(field(w).element)
      vm.clear()
      expect(w.emitted('update:modelValue')?.at(-1)).toEqual([''])
      expect(vm.element).toBeDefined()
      w.unmount()
    })

    it('does not focus when disabled', () => {
      const w = mount(BFormOtp, { attachTo: document.body, props: { disabled: true } })
      ;(w.vm as unknown as { focus: () => void }).focus()
      expect(document.activeElement).not.toBe(field(w).element)
      w.unmount()
    })

    it('autofocuses on mount', async () => {
      const w = mount(BFormOtp, { attachTo: document.body, props: { autofocus: true } })
      await nextTick()
      expect(document.activeElement).toBe(field(w).element)
      w.unmount()
    })
  })

  describe('paste', () => {
    const paste = (w: ReturnType<typeof mount>, text: string) =>
      field(w).trigger('paste', { clipboardData: { getData: () => text } })

    it('sanitizes pasted text before applying the length limit', async () => {
      const w = mount(BFormOtp, { attachTo: document.body, props: { length: 6 } })
      await paste(w, '12-34 56')
      expect(w.emitted('update:modelValue')?.at(-1)).toEqual(['123456'])
      expect(w.emitted('complete')).toEqual([['123456']])
      w.unmount()
    })

    it('ignores paste with no valid characters', async () => {
      const w = mount(BFormOtp, { attachTo: document.body })
      await paste(w, 'abc')
      expect(w.emitted('update:modelValue')).toBeUndefined()
      w.unmount()
    })

    it('does not paste when readonly', async () => {
      const w = mount(BFormOtp, { attachTo: document.body, props: { readonly: true } })
      await paste(w, '123')
      expect(w.emitted('update:modelValue')).toBeUndefined()
      w.unmount()
    })
  })

  describe('Bootstrap 6.0.0-alpha.2 behavior', () => {
    const input = (w: ReturnType<typeof mount>) => field(w).element as HTMLInputElement
    const mountFocused = async (props: Record<string, unknown> = {}) => {
      const w = mount(BFormOtp, { attachTo: document.body, props })
      input(w).focus()
      await nextTick()
      return w
    }
    const fire = (el: HTMLElement, event: Event, init: Record<string, unknown> = {}) => {
      for (const [key, value] of Object.entries(init)) Object.defineProperty(event, key, { value })
      el.dispatchEvent(event)
      return event.defaultPrevented
    }
    const cancelable = (type: string) => new Event(type, { cancelable: true, bubbles: true })
    const beforeInput = (el: HTMLElement, inputType: string, data: string | null = null) =>
      fire(el, new InputEvent('beforeinput', { inputType, data, cancelable: true }))
    const paste = (el: HTMLElement, text: string) =>
      fire(el, cancelable('paste'), { clipboardData: { getData: () => text } })
    const selection = (w: ReturnType<typeof mount>) => [
      input(w).selectionStart,
      input(w).selectionEnd,
    ]
    const rtl = { wrapperAttrs: { style: 'direction: rtl' } }

    it('badgeSpace adds .otp-badge-space', () => {
      expect(mount(BFormOtp, { props: { badgeSpace: true } }).classes()).toContain(
        'otp-badge-space',
      )
    })

    it('draws the placeholder one character per slot until a character is entered', async () => {
      const w = mount(BFormOtp, { attrs: { placeholder: '0000' } })
      expect(slots(w).map((s) => s.text())).toEqual(['0', '0', '0', '0', '', ''])
      await w.setProps({ modelValue: '1' })
      expect(slots(w).map((s) => s.text())).toEqual(['1', '', '', '', '', ''])
    })

    it.each([
      [{}, 'false', '[0-9]*'],
      [{ spellcheck: 'true' }, 'true', '[0-9]*'],
      [{ minlength: '4' }, 'false', '[0-9]{4,}'],
      [{ minlength: 4, pattern: '[0-9]{6}' }, 'false', '[0-9]{6}'],
    ])('attrs %o give spellcheck %s and pattern %s', (attrs, spellcheck, pattern) => {
      const el = field(mount(BFormOtp, { attrs }))
      expect(el.attributes('spellcheck')).toBe(spellcheck)
      expect(el.attributes('pattern')).toBe(pattern)
    })

    it('marks slots in a multi-slot selection with .otp-slot-selected', async () => {
      const w = await mountFocused({ modelValue: '123456' })
      const selected = async (start: number, end: number) => {
        input(w).setSelectionRange(start, end)
        document.dispatchEvent(new Event('selectionchange'))
        await nextTick()
        return slots(w).map((s) => s.classes('otp-slot-selected'))
      }
      expect(await selected(1, 4)).toEqual([false, true, true, true, false, false])
      expect(await selected(1, 2)).not.toContain(true)
    })

    describe('native editing (keeps undo)', () => {
      it('leaves valid characters and deletes to the browser, blocks disallowed ones', async () => {
        const el = input(await mountFocused({ modelValue: '1234' }))
        expect(beforeInput(el, 'insertText', '3')).toBe(false)
        expect(beforeInput(el, 'deleteContentBackward')).toBe(false)
        expect(beforeInput(el, 'deleteContentForward')).toBe(false)
        expect(beforeInput(el, 'insertText', 'a')).toBe(true)
      })

      it('selects the filled slot under a collapsed caret so typing overwrites it', async () => {
        const w = await mountFocused({ modelValue: '1234' })
        input(w).setSelectionRange(1, 1)
        beforeInput(input(w), 'insertText', '9')
        expect(selection(w)).toEqual([1, 2])
      })

      it('syncs the model and moves to the next slot after a native insert', async () => {
        const w = await mountFocused({ modelValue: '1234' })
        input(w).value = '19234'
        input(w).setSelectionRange(2, 2)
        input(w).dispatchEvent(new InputEvent('input', { inputType: 'insertText', data: '9' }))
        expect(w.emitted('update:modelValue')?.at(-1)).toEqual(['19234'])
        expect(selection(w)).toEqual([2, 3])
      })

      it('waits for compositionend while an IME is composing', async () => {
        const w = await mountFocused({ type: 'alpha' })
        expect(
          fire(
            input(w),
            new InputEvent('beforeinput', {
              data: 'a',
              inputType: 'insertText',
              isComposing: true,
              cancelable: true,
            }),
          ),
        ).toBe(false)
        input(w).value = 'ab'
        input(w).dispatchEvent(new InputEvent('input', { isComposing: true }))
        expect(w.emitted('update:modelValue')).toBeUndefined()
        input(w).dispatchEvent(new CompositionEvent('compositionend'))
        expect(w.emitted('update:modelValue')?.at(-1)).toEqual(['ab'])
      })
    })

    describe('paste', () => {
      afterEach(() => {
        delete (document as { execCommand?: unknown }).execCommand
      })

      it('inserts through execCommand while focused, so Ctrl+Z undoes it', async () => {
        const execCommand = vi.fn<(command: string, ui: boolean, value: string) => boolean>(
          () => true,
        )
        Object.defineProperty(document, 'execCommand', { value: execCommand, configurable: true })
        const el = input(await mountFocused())
        expect(paste(el, '12-34-56')).toBe(true)
        expect(execCommand).toHaveBeenCalledWith('insertText', false, '123456')
      })

      it('falls back to setRangeText, and leaves a clean paste to the browser', async () => {
        const w = await mountFocused()
        expect(paste(input(w), '123')).toBe(false)
        expect(paste(input(w), '12 34')).toBe(true)
        expect(w.emitted('update:modelValue')?.at(-1)).toEqual(['1234'])
      })

      it('runs pasteTransformer before sanitizing', () => {
        const w = mount(BFormOtp, {
          props: { pasteTransformer: (t: string) => t.replace(/O/g, '0') },
        })
        paste(input(w), '1O2O3O')
        expect(w.emitted('update:modelValue')?.at(-1)).toEqual(['102030'])
      })

      it('ignores paste when readonly or inside a disabled fieldset', () => {
        const readonly = mount(BFormOtp, { props: { readonly: true } })
        const inFieldset = mount(BFormOtp)
        vi.spyOn(input(inFieldset), 'matches').mockImplementation((s) => s === ':disabled')
        for (const w of [readonly, inFieldset]) {
          expect(paste(input(w), '12-34')).toBe(false)
          expect(w.emitted('update:modelValue')).toBeUndefined()
        }
      })
    })

    it('keeps the bound value on form reset (Vue mirrors it into the value attribute)', async () => {
      const form = document.createElement('form')
      const w = mount(BFormOtp, { attachTo: form, props: { modelValue: '12' } })
      form.reset()
      await new Promise((resolve) => setTimeout(resolve))
      expect(input(w).value).toBe('12')
      expect(w.emitted('update:modelValue')).toBeUndefined()
    })

    it.each([
      ['ArrowRight', [1, 2]],
      ['ArrowLeft', [3, 4]],
    ])('RTL: %s follows the visual slot order', async (key, expected) => {
      const w = await mountFocused({ modelValue: '1234', ...rtl })
      input(w).setSelectionRange(2, 3)
      expect(fire(input(w), new KeyboardEvent('keydown', { key, cancelable: true }))).toBe(true)
      expect(selection(w)).toEqual(expected)
    })

    it('leaves arrow keys to the browser in LTR', async () => {
      const el = input(await mountFocused({ modelValue: '1234' }))
      expect(fire(el, new KeyboardEvent('keydown', { key: 'ArrowRight', cancelable: true }))).toBe(
        false,
      )
    })

    describe('pointer', () => {
      const layout = (w: ReturnType<typeof mount>, left: (i: number) => number) => {
        slots(w).forEach((s, i) => {
          const rect = { left: left(i), right: left(i) + 10 } as DOMRect
          vi.spyOn(s.element, 'getBoundingClientRect').mockReturnValue(rect)
        })
      }
      const pointer = (el: HTMLElement, type: string, init: Record<string, unknown>) =>
        fire(el, cancelable(type), { button: 0, pointerType: 'mouse', ...init })

      it('leaves a tap to the browser and places the caret after the click', async () => {
        const w = await mountFocused({ modelValue: '123456' })
        layout(w, (i) => i * 10)
        expect(pointer(input(w), 'pointerdown', { pointerType: 'touch', clientX: 25 })).toBe(false)
        pointer(input(w), 'click', { clientX: 25 })
        await new Promise((resolve) => requestAnimationFrame(resolve))
        expect(selection(w)).toEqual([2, 3])
      })

      it('ignores a secondary button', async () => {
        const w = await mountFocused({ modelValue: '123456' })
        layout(w, (i) => i * 10)
        expect(pointer(input(w), 'pointerdown', { button: 2, clientX: 25 })).toBe(false)
      })

      it('maps the pointer to slots from the right in RTL', async () => {
        const w = await mountFocused({ modelValue: '123456', ...rtl })
        layout(w, (i) => 50 - i * 10)
        pointer(input(w), 'pointerdown', { clientX: 35 })
        expect(selection(w)).toEqual([2, 3])
      })
    })

    it('focus() selects the first empty slot when already focused', async () => {
      const w = await mountFocused({ modelValue: '12' })
      input(w).setSelectionRange(0, 1)
      ;(w.vm as unknown as { focus: () => void }).focus()
      expect(selection(w)).toEqual([2, 2])
    })
  })

  describe('form submission', () => {
    it('submits the code under name', () => {
      const form = document.createElement('form')
      document.body.appendChild(form)
      const w = mount(BFormOtp, { attachTo: form, props: { name: 'code', modelValue: '123456' } })
      expect(new FormData(form).get('code')).toBe('123456')
      w.unmount()
      form.remove()
    })
  })

  describe('placeholder and minlength props', () => {
    it.each([
      ['minlength', { minlength: '4' }],
      ['minLength', { minLength: '4' }],
    ])('%s in a template sets the attribute and the pattern', (_, attrs) => {
      const wrapper = mount(() => h(BFormOtp, attrs))
      const input = wrapper.get('input')
      expect(input.attributes('minlength')).toBe('4')
      expect(input.attributes('pattern')).toBe('[0-9]{4,}')
    })

    it('take global defaults', () => {
      const wrapper = mount(BFormOtp, {
        global: {
          plugins: [
            createBootstrap({ components: { BFormOtp: { placeholder: '000000', minlength: 6 } } }),
          ],
        },
      })
      const input = wrapper.get('input')
      expect(input.attributes('placeholder')).toBe('000000')
      expect(input.attributes('minlength')).toBe('6')
      expect(wrapper.findAll('.otp-slot').map((slot) => slot.text())).toEqual(Array(6).fill('0'))
    })
  })
})
