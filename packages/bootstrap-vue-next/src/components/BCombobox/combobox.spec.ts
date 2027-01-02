import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { h, nextTick, ref } from 'vue'
import BCombobox from './BCombobox.vue'
import BForm from '../BForm/BForm.vue'
import type { BvEvent } from '../../utils'

/** Let Vue patch and a few animation frames pass */
const flush = async (frames = 3) => {
  for (let i = 0; i < frames; i++) {
    await nextTick()
    await new Promise((resolve) => requestAnimationFrame(() => resolve(undefined)))
  }
  await nextTick()
}

const countries = [
  { value: 'us', text: 'United States' },
  { value: 'uk', text: 'United Kingdom' },
  { value: 'ca', text: 'Canada', disabled: true },
  { value: 'fr', text: 'France' },
]

const mountCombobox = (props: Record<string, unknown> = {}, slots: Record<string, unknown> = {}) =>
  mount(BCombobox, {
    props: { id: 'cb', options: countries, ...props },
    slots,
    attachTo: document.body,
  })

const menuOf = () => document.querySelector('.menu') as HTMLElement
const items = () => [...menuOf().querySelectorAll<HTMLButtonElement>('.menu-item')]
const editor = () => document.getElementById('cb') as HTMLInputElement

describe('combobox', () => {
  enableAutoUnmount(afterEach)

  describe('editable (default)', () => {
    it('renders .combobox > input.form-control.combobox-input with the menu as its next sibling', () => {
      mountCombobox({ placeholder: 'Pick' })
      const input = editor()
      expect(input.classList).toContain('form-control')
      expect(input.classList).toContain('combobox-input')
      expect(input.parentElement?.classList).toContain('combobox')
      expect(input.parentElement?.nextElementSibling).toBe(menuOf())
      expect(input.getAttribute('role')).toBe('combobox')
      expect(input.getAttribute('aria-autocomplete')).toBe('list')
      expect(input.getAttribute('aria-expanded')).toBe('false')
      expect(input.getAttribute('aria-controls')).toBe(menuOf().id)
      expect(input.getAttribute('autocomplete')).toBe('off')
      expect(input.placeholder).toBe('Pick')
    })

    it('renders a listbox of options with ids, aria-selected and disabled', () => {
      mountCombobox({ modelValue: 'uk' })
      expect(menuOf().getAttribute('role')).toBe('listbox')
      const [us, uk, ca] = items()
      expect(us?.getAttribute('role')).toBe('option')
      expect(us?.getAttribute('aria-selected')).toBe('false')
      expect(uk?.getAttribute('aria-selected')).toBe('true')
      expect(uk?.classList).toContain('selected')
      expect(ca?.disabled).toBe(true)
      expect(ca?.getAttribute('aria-disabled')).toBe('true')
      expect(us?.getAttribute('tabindex')).toBe('-1')
      expect(us?.querySelector('svg.menu-item-check')).not.toBeNull()
      expect(new Set(items().map((el) => el.id)).size).toBe(4)
    })

    it('shows the selected option text in the input', () => {
      mountCombobox({ modelValue: 'fr' })
      expect(editor().value).toBe('France')
    })

    it('filters while typing and opens the menu', async () => {
      const wrapper = mountCombobox()
      editor().value = 'united'
      await wrapper.get('#cb').trigger('input')
      await flush()
      expect(items().map((el) => el.textContent?.trim())).toEqual([
        'United States',
        'United Kingdom',
      ])
      expect(menuOf().classList).toContain('show')
      expect(editor().getAttribute('aria-expanded')).toBe('true')
      expect(wrapper.emitted('update:query')?.at(-1)).toEqual(['united'])
    })

    it('↓ / ↑ move the active option with aria-activedescendant, Enter selects it', async () => {
      const wrapper = mountCombobox()
      editor().focus()
      await wrapper.get('#cb').trigger('keydown', { key: 'ArrowDown' })
      await flush()
      const [us, uk] = items()
      expect(menuOf().classList).toContain('show')
      expect(us?.classList).toContain('active')
      expect(editor().getAttribute('aria-activedescendant')).toBe(us?.id)
      await wrapper.get('#cb').trigger('keydown', { key: 'ArrowDown' })
      expect(uk?.classList).toContain('active')
      // Disabled options are skipped and the list wraps
      await wrapper.get('#cb').trigger('keydown', { key: 'ArrowDown' })
      await wrapper.get('#cb').trigger('keydown', { key: 'ArrowDown' })
      expect(us?.classList).toContain('active')
      await wrapper.get('#cb').trigger('keydown', { key: 'ArrowUp' })
      expect(items()[3]?.classList).toContain('active')
      await wrapper.get('#cb').trigger('keydown', { key: 'Enter' })
      await flush()
      expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['fr'])
      expect(wrapper.emitted('change')?.at(-1)).toEqual(['fr'])
      expect(menuOf().classList).not.toContain('show')
    })

    it('Escape closes the menu', async () => {
      const wrapper = mountCombobox()
      await wrapper.get('#cb').trigger('keydown', { key: 'ArrowDown' })
      await flush()
      await wrapper.get('#cb').trigger('keydown', { key: 'Escape' })
      await flush()
      expect(menuOf().classList).not.toContain('show')
      expect(editor().hasAttribute('aria-activedescendant')).toBe(false)
    })

    it('clicking an option selects it and closes the menu', async () => {
      const wrapper = mountCombobox()
      await wrapper.get('.combobox').trigger('click')
      await flush()
      expect(menuOf().classList).toContain('show')
      items()[1]?.click()
      await flush()
      expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['uk'])
      expect(menuOf().classList).not.toContain('show')
    })

    it('editing a selected value clears it (cancelable remove)', async () => {
      const wrapper = mountCombobox({ modelValue: 'us' })
      editor().value = 'Fra'
      await wrapper.get('#cb').trigger('input')
      expect(wrapper.emitted('remove')?.[0]?.[0]).toBe('us')
      expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([null])
      // The typed text stays once the parent applies the cleared value
      await wrapper.setProps({ modelValue: null })
      await flush()
      expect(editor().value).toBe('Fra')
      expect(items().map((el) => el.textContent?.trim())).toEqual(['France'])
    })

    it('a prevented add keeps the value', async () => {
      const wrapper = mountCombobox({
        onAdd: (_: unknown, event: BvEvent) => event.preventDefault(),
      })
      await wrapper.get('.combobox').trigger('click')
      await flush()
      items()[0]?.click()
      await flush()
      expect(wrapper.emitted('add')).toHaveLength(1)
      expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    })

    it('size and state classes go on the input; fallthrough attrs too', () => {
      mountCombobox({ size: 'sm', state: false, 'aria-describedby': 'help' })
      expect(editor().classList).toContain('form-control-sm')
      expect(editor().classList).toContain('is-invalid')
      expect(editor().getAttribute('aria-invalid')).toBe('true')
      expect(editor().getAttribute('aria-describedby')).toBe('help')
    })

    it('renders groups as .menu-header before their options', () => {
      mountCombobox({
        options: [
          { label: 'Frontend', options: ['HTML', 'CSS'] },
          { label: 'Backend', options: ['Go'] },
        ],
      })
      const children = [...menuOf().children].map((el) => el.className.split(' ')[0])
      expect(children).toEqual([
        'menu-header',
        'menu-item',
        'menu-item',
        'menu-header',
        'menu-item',
      ])
      expect(menuOf().querySelector('.menu-header')?.textContent?.trim()).toBe('Frontend')
    })

    it('renders descriptions in .menu-item-content', () => {
      mountCombobox({ options: [{ value: 'a', text: 'Admin', description: 'Full access' }] })
      const content = items()[0]?.querySelector('.menu-item-content')
      expect(content?.querySelector('.menu-item-description')?.textContent).toBe('Full access')
    })

    it('searchNormalize ignores diacritics', async () => {
      const wrapper = mountCombobox({ options: ['Café', 'Tea'], searchNormalize: true })
      editor().value = 'cafe'
      await wrapper.get('#cb').trigger('input')
      expect(items().map((el) => el.textContent?.trim())).toEqual(['Café'])
    })

    it('filter: false shows every option (server-side filtering)', async () => {
      const wrapper = mountCombobox({ filter: false })
      editor().value = 'zzz'
      await wrapper.get('#cb').trigger('input')
      expect(items()).toHaveLength(4)
    })

    it('a filter function decides the matches', async () => {
      const wrapper = mountCombobox({
        filter: (option: { value: unknown }, query: string) => option.value === query,
      })
      editor().value = 'fr'
      await wrapper.get('#cb').trigger('input')
      expect(items().map((el) => el.textContent?.trim())).toEqual(['France'])
    })
  })

  describe('form submission', () => {
    it('single: one hidden input before the field, empty when nothing is selected', async () => {
      const wrapper = mountCombobox({ name: 'country' })
      let hidden = document.querySelectorAll<HTMLInputElement>('input[type=hidden]')
      expect(hidden).toHaveLength(1)
      expect(hidden[0]?.name).toBe('country')
      expect(hidden[0]?.value).toBe('')
      expect(hidden[0]?.nextElementSibling?.classList).toContain('combobox')
      await wrapper.setProps({ modelValue: 'us' })
      hidden = document.querySelectorAll<HTMLInputElement>('input[type=hidden]')
      expect(hidden[0]?.value).toBe('us')
    })

    it('multiple: one hidden input per value, none when empty', async () => {
      const wrapper = mountCombobox({ name: 'c', multiple: true, modelValue: [] })
      expect(document.querySelectorAll('input[type=hidden]')).toHaveLength(0)
      await wrapper.setProps({ modelValue: ['us', 'fr'] })
      const hidden = [...document.querySelectorAll<HTMLInputElement>('input[type=hidden]')]
      expect(hidden.map((el) => el.value)).toEqual(['us', 'fr'])
    })
  })

  describe('multiple (chips)', () => {
    const mountMultiple = (props: Record<string, unknown> = {}) =>
      mountCombobox({ multiple: true, modelValue: ['us', 'uk'], ...props })

    it('renders .combobox-control with chips and a .form-ghost.combobox-input', () => {
      mountMultiple()
      const control = document.querySelector('.combobox-control') as HTMLElement
      expect(control.nextElementSibling).toBe(menuOf())
      const chips = [...control.querySelectorAll('.chip')]
      expect(chips.map((el) => el.textContent?.trim())).toEqual(['United States', 'United Kingdom'])
      expect(chips[0]?.getAttribute('tabindex')).toBe('-1')
      expect(chips[0]?.querySelector('.chip-dismiss')?.getAttribute('aria-label')).toBe(
        'Remove United States',
      )
      expect(editor().classList).toContain('form-ghost')
      expect(editor().classList).toContain('combobox-input')
      expect(menuOf().getAttribute('aria-multiselectable')).toBe('true')
    })

    it('clicking an option toggles it and keeps the menu open', async () => {
      const wrapper = mountMultiple()
      await wrapper.get('.combobox-control').trigger('click')
      await flush()
      items()[3]?.click()
      await flush()
      expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([['us', 'uk', 'fr']])
      expect(menuOf().classList).toContain('show')
      await wrapper.setProps({ modelValue: ['us', 'uk', 'fr'] })
      items()[0]?.click()
      await flush()
      expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([['uk', 'fr']])
    })

    it('maxItems stops adding', async () => {
      const wrapper = mountMultiple({ maxItems: 2 })
      await wrapper.get('.combobox-control').trigger('click')
      await flush()
      items()[3]?.click()
      await flush()
      expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    })

    it('the chip dismiss button removes the value', async () => {
      const wrapper = mountMultiple()
      await wrapper.get('.chip-dismiss').trigger('click')
      expect(wrapper.emitted('remove')?.[0]?.[0]).toBe('us')
      expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([['uk']])
    })

    it('Backspace in the empty input selects the last chip, then removes it', async () => {
      const wrapper = mountMultiple()
      editor().focus()
      await wrapper.get('#cb').trigger('keydown', { key: 'Backspace' })
      const chips = () => [...document.querySelectorAll<HTMLElement>('.chip')]
      expect(chips()[1]?.classList).toContain('active')
      expect(document.activeElement).toBe(chips()[1])
      expect(wrapper.emitted('select')?.at(-1)).toEqual([['United Kingdom']])
      await wrapper.findAll('.chip')[1]?.trigger('keydown', { key: 'Backspace' })
      expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([['us']])
    })

    it('a status region announces the count', async () => {
      const wrapper = mountMultiple()
      await wrapper.get('.chip-dismiss').trigger('click')
      await nextTick()
      expect(document.querySelector('[role=status].visually-hidden')?.textContent).toBe(
        '1 selected',
      )
    })
  })

  describe('chip keyboard and selection', () => {
    // A controlled model, like `v-model`: the parent writes back what the component emits
    const mountChips = (values: string[], slots: Record<string, unknown> = {}) => {
      const w = mountCombobox(
        {
          multiple: true,
          allowCustom: true,
          options: [],
          modelValue: values,
          'onUpdate:modelValue': (v: string[]) => w.setProps({ modelValue: v }),
        },
        slots,
      )
      return w
    }
    const chips = () => [...document.querySelectorAll<HTMLElement>('[data-bs-chip-value]')]
    const active = () => chips().map((c) => c.getAttribute('aria-pressed') === 'true')

    it('← at the start of the input selects the last chip; ← / Shift+→ / End', async () => {
      const w = mountChips(['a', 'b', 'c'])
      editor().focus()
      await w.get('#cb').trigger('keydown', { key: 'ArrowLeft' })
      expect(active()).toEqual([false, false, true])
      expect(document.activeElement).toBe(chips()[2])
      chips()[2]?.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }))
      await nextTick()
      expect(active()).toEqual([false, true, false])
      chips()[1]?.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'ArrowRight', shiftKey: true, bubbles: true }),
      )
      await nextTick()
      expect(active()).toEqual([false, true, true])
      chips()[2]?.dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true }))
      await nextTick()
      expect(active()).toEqual([false, false, false])
      expect(document.activeElement).toBe(editor())
    })

    it('Home, Shift+End, Ctrl+A and Escape', async () => {
      const w = mountChips(['a', 'b', 'c'])
      editor().focus()
      await w.get('#cb').trigger('keydown', { key: 'Backspace' })
      const key = (el: HTMLElement | undefined, init: KeyboardEventInit) =>
        el?.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, ...init }))
      key(chips()[2], { key: 'Home' })
      await nextTick()
      expect(active()).toEqual([true, false, false])
      key(chips()[0], { key: 'End', shiftKey: true })
      await nextTick()
      expect(active()).toEqual([true, true, true])
      key(chips()[2], { key: 'Escape' })
      await nextTick()
      expect(active()).toEqual([false, false, false])
      key(editor(), { key: 'a', ctrlKey: true })
      await nextTick()
      expect(active()).toEqual([true, true, true])
      expect(w.emitted('select')?.at(-1)).toEqual([['a', 'b', 'c']])
    })

    it('click selects, Ctrl-click toggles, Shift-click selects a range', async () => {
      mountChips(['a', 'b', 'c', 'd'])
      chips()[1]?.click()
      await nextTick()
      expect(active()).toEqual([false, true, false, false])
      chips()[3]?.dispatchEvent(new MouseEvent('click', { bubbles: true, ctrlKey: true }))
      await nextTick()
      expect(active()).toEqual([false, true, false, true])
      chips()[2]?.dispatchEvent(new MouseEvent('click', { bubbles: true, shiftKey: true }))
      await nextTick()
      expect(active()).toEqual([false, false, true, true])
    })

    it.each([
      ['the default chip', {}],
      [
        'a custom chip',
        { chip: (scope: { props: Record<string, unknown> }) => h('b', scope.props, 'x') },
      ],
    ])('Shift+mousedown on %s does not start a text selection', (_, slots) => {
      mountChips(['a', 'b'], slots)
      const prevented = (el: Element | undefined, init: MouseEventInit) => {
        const event = new MouseEvent('mousedown', { bubbles: true, cancelable: true, ...init })
        el?.dispatchEvent(event)
        return event.defaultPrevented
      }
      expect(prevented(chips()[1], { shiftKey: true })).toBe(true)
      expect(prevented(chips()[1], {})).toBe(false)
      // There it extends the selected text
      expect(prevented(editor(), { shiftKey: true })).toBe(false)
    })

    it('Delete removes every selected chip in one change, and the selection follows', async () => {
      const w = mountChips(['a', 'b', 'c'])
      editor().focus()
      await w.get('#cb').trigger('keydown', { key: 'a', ctrlKey: true })
      chips()[2]?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Delete', bubbles: true }))
      await flush()
      expect(w.emitted('update:modelValue')).toHaveLength(1)
      expect(w.props('modelValue')).toEqual([])
      expect(document.activeElement).toBe(editor())
    })

    it('finds a custom chip in the chip slot by its props, inside a wrapper', async () => {
      const w = mountChips(['a', 'b'], {
        chip: (scope: { option: { text: string }; props: Record<string, unknown> }) =>
          h('div', { class: 'wrap' }, [
            h('span', { ...scope.props, class: 'custom' }, scope.option.text),
          ]),
      })
      editor().focus()
      await w.get('#cb').trigger('keydown', { key: 'ArrowLeft' })
      const custom = [...document.querySelectorAll<HTMLElement>('.custom')]
      expect(document.activeElement).toBe(custom[1])
      expect(custom[1]?.getAttribute('aria-pressed')).toBe('true')
    })

    it('clicking a chip focuses it and closes the open menu; dismissing keeps it open', async () => {
      const w = mountCombobox({ multiple: true, modelValue: ['us', 'uk'] })
      const isOpen = () => menuOf().classList.contains('show')
      await w.get('.combobox-control').trigger('click')
      await flush()
      expect(isOpen()).toBe(true)
      chips()[1]?.click()
      await flush()
      expect(document.activeElement).toBe(chips()[1])
      expect(active()).toEqual([false, true])
      expect(isOpen()).toBe(false)
      await w.get('.combobox-control').trigger('click')
      await flush()
      await w.get('.chip-dismiss').trigger('click')
      await flush()
      expect(w.emitted('update:modelValue')?.at(-1)).toEqual([['uk']])
      expect(document.activeElement).toBe(editor())
      expect(isOpen()).toBe(true)
    })

    it('a prevented remove keeps the chip', async () => {
      const w = mountCombobox({
        multiple: true,
        modelValue: ['us', 'uk'],
        onRemove: (_: unknown, event: BvEvent) => event.preventDefault(),
      })
      await w.get('.chip-dismiss').trigger('click')
      expect(w.emitted('remove')).toHaveLength(1)
      expect(w.emitted('update:modelValue')).toBeUndefined()
    })

    it('a disabled combobox disables the chips and their dismiss buttons', () => {
      mountCombobox({ multiple: true, modelValue: ['us'], disabled: true })
      expect(document.querySelector('.combobox-control')?.classList).toContain('disabled')
      expect(document.querySelector<HTMLButtonElement>('.chip-dismiss')?.disabled).toBe(true)
      expect(editor().disabled).toBe(true)
    })
  })

  describe('chip selection when the values change', () => {
    /** An app that owns the model: `apply` is what it does with each update (default: `v-model`) */
    const mountApp = (
      values: string[],
      {
        apply = (value: string[]) => {
          model.value = value
        },
        ...attrs
      }: { apply?: (value: string[]) => void } & Record<string, unknown> = {},
    ) => {
      const wrapper = mount(
        () =>
          h(BCombobox, {
            id: 'cb',
            multiple: true,
            allowCustom: true,
            modelValue: model.value,
            'onUpdate:modelValue': (value: unknown) => apply(value as string[]),
            ...attrs,
          }),
        { attachTo: document.body },
      )
      model.value = values
      return wrapper
    }
    const model = ref<string[]>([])
    afterEach(() => {
      model.value = []
    })

    const chips = () => [...document.querySelectorAll<HTMLElement>('[data-bs-chip-value]')]
    const selectedChips = () =>
      chips()
        .filter((chip) => chip.getAttribute('aria-pressed') === 'true')
        .map((chip) => chip.textContent?.trim())
    const select = async (index: number) => {
      await nextTick()
      chips()[index]?.click()
      await nextTick()
    }
    const exposed = (wrapper: ReturnType<typeof mountApp>) =>
      wrapper.getComponent(BCombobox as never).vm as unknown as {
        add: (value: string) => boolean
        remove: (value: string) => boolean
      }

    it.each<[string, () => void]>([
      ['replaces the values', () => (model.value = ['x', 'y', 'z'])],
      ['reorders the values', () => (model.value = ['c', 'b', 'a'])],
      ['reorders the array in place', () => model.value.reverse()],
      ['adds a value in place', () => model.value.unshift('x')],
      ['removes a value', () => (model.value = ['b', 'c'])],
    ])('clears when the app %s', async (_, change) => {
      const wrapper = mountApp(['a', 'b', 'c'])
      await select(0)
      expect(selectedChips()).toEqual(['a'])
      change()
      await flush()
      expect(selectedChips()).toEqual([])
      expect(
        wrapper
          .getComponent(BCombobox as never)
          .emitted('select')
          ?.at(-1),
      ).toEqual([[]])
    })

    it('clears the range anchor too', async () => {
      mountApp(['a', 'b', 'c'])
      await select(0)
      model.value = ['c', 'b', 'a']
      await flush()
      chips()[2]?.dispatchEvent(new MouseEvent('click', { bubbles: true, shiftKey: true }))
      await nextTick()
      expect(selectedChips()).toEqual(['a'])
    })

    it('keeps the selection when the app passes an equal array', async () => {
      mountApp(['a', 'b', 'c'])
      await select(1)
      model.value = ['a', 'b', 'c']
      await flush()
      expect(selectedChips()).toEqual(['b'])
    })

    it('keeps the selection on the same values through its own changes', async () => {
      const wrapper = mountApp(['a', 'b', 'c'])
      await select(1)
      exposed(wrapper).add('d')
      exposed(wrapper).add('e')
      await flush()
      expect(model.value).toEqual(['a', 'b', 'c', 'd', 'e'])
      expect(selectedChips()).toEqual(['b'])
    })

    it('keeps the selection when the app stores a copy of its update', async () => {
      const wrapper = mountApp(['a', 'b', 'c'], {
        apply: (value) => {
          model.value = [...value]
        },
      })
      await select(1)
      exposed(wrapper).add('d')
      await flush()
      expect(selectedChips()).toEqual(['b'])
    })

    it.each<[string, (wrapper: ReturnType<typeof mountApp>) => void]>([
      ['remove()', (wrapper) => exposed(wrapper).remove('a')],
      ['deselecting an option', () => items()[0]?.click()],
    ])('follows its values when %s removes one before them', async (_, change) => {
      const wrapper = mountApp(['a', 'b', 'c'], { options: ['a', 'b', 'c'] })
      await select(2)
      change(wrapper)
      await flush()
      expect(model.value).toEqual(['b', 'c'])
      expect(selectedChips()).toEqual(['c'])
      const selects = wrapper.getComponent(BCombobox as never).emitted('select')
      expect(selects?.every(([labels]) => (labels as string[]).join() === 'c')).toBe(true)
    })

    it('drops a selected value that remove() removes', async () => {
      const wrapper = mountApp(['a', 'b', 'c'])
      await select(0)
      exposed(wrapper).remove('a')
      await flush()
      expect(selectedChips()).toEqual([])
    })

    it('clears when the app changes what it was given', async () => {
      const wrapper = mountApp(['b', 'c'], {
        apply: (value) => {
          model.value = value.toSorted()
        },
      })
      await select(0)
      exposed(wrapper).add('a')
      await flush()
      expect(model.value).toEqual(['a', 'b', 'c'])
      expect(selectedChips()).toEqual([])
    })

    it('never covers another value when the app refuses a removal', async () => {
      const wrapper = mountApp(['a', 'b', 'c'], { apply: () => {} })
      await select(2)
      exposed(wrapper).remove('a')
      await flush()
      expect(chips()).toHaveLength(3)
      expect(selectedChips()).toEqual([])
    })
  })

  describe('v-model:open', () => {
    it.each([
      ['editable', {}],
      ['button', { button: true }],
    ] as const)('%s: opens and closes the menu, with the show / hide events', async (_, props) => {
      const wrapper = mountCombobox({ ...props, open: false })
      expect(menuOf().classList).not.toContain('show')
      await wrapper.setProps({ open: true })
      await flush()
      expect(menuOf().classList).toContain('show')
      expect(document.getElementById('cb')?.getAttribute('aria-expanded')).toBe('true')
      expect(wrapper.emitted('show')).toHaveLength(1)
      expect(wrapper.emitted('shown')).toHaveLength(1)
      await wrapper.setProps({ open: false })
      await flush()
      expect(menuOf().classList).not.toContain('show')
      expect(wrapper.emitted('hide')).toHaveLength(1)
      expect(wrapper.emitted('hidden')).toHaveLength(1)
      // The model already had these values
      expect(wrapper.emitted('update:open')).toBeUndefined()
    })

    it('emits update:open when the user opens and closes the menu', async () => {
      const wrapper = mountCombobox()
      await wrapper.get('.combobox').trigger('click')
      await flush()
      expect(wrapper.emitted('update:open')).toEqual([[true]])
      await wrapper.get('#cb').trigger('keydown', { key: 'Escape' })
      await flush()
      expect(wrapper.emitted('update:open')).toEqual([[true], [false]])
    })

    it('a prevented show writes the model back', async () => {
      const wrapper = mountCombobox({ onShow: (event: BvEvent) => event.preventDefault() })
      await wrapper.setProps({ open: true })
      await flush()
      expect(menuOf().classList).not.toContain('show')
      expect(wrapper.emitted('show-prevented')).toHaveLength(1)
      expect(wrapper.emitted('update:open')).toEqual([[false]])
    })

    it('disabled: does not open, and writes the model back', async () => {
      const wrapper = mountCombobox({ disabled: true })
      await wrapper.setProps({ open: true })
      await flush()
      expect(menuOf().classList).not.toContain('show')
      expect(wrapper.emitted('update:open')).toEqual([[false]])
      expect(wrapper.emitted('show')).toBeUndefined()
    })

    it('closes when it becomes disabled', async () => {
      const wrapper = mountCombobox({ open: true })
      await flush()
      expect(menuOf().classList).toContain('show')
      await wrapper.setProps({ disabled: true })
      await flush()
      expect(menuOf().classList).not.toContain('show')
      expect(wrapper.emitted('update:open')).toEqual([[false]])
    })

    it('focuses the search input when the app opens a button combobox', async () => {
      const wrapper = mountCombobox({ button: true, search: true })
      await wrapper.setProps({ open: true })
      await flush()
      expect(document.activeElement).toBe(menuOf().querySelector('.combobox-search-input'))
    })
  })

  describe('allowCustom', () => {
    it('Enter adds the typed text as a value', async () => {
      const wrapper = mountCombobox({ multiple: true, modelValue: [], allowCustom: true })
      editor().value = 'Spain'
      await wrapper.get('#cb').trigger('input')
      await wrapper.get('#cb').trigger('keydown', { key: 'Enter' })
      expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([['Spain']])
    })

    it('the bare attribute turns it on (runtime Boolean type)', async () => {
      const wrapper = mountCombobox({ multiple: true, modelValue: [], allowCustom: '' })
      editor().value = 'Spain'
      await wrapper.get('#cb').trigger('input')
      await wrapper.get('#cb').trigger('keydown', { key: 'Enter' })
      expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([['Spain']])
    })

    it('typed text matching an option text selects that option', async () => {
      const wrapper = mountCombobox({ multiple: true, modelValue: [], allowCustom: true })
      editor().value = 'France'
      await wrapper.get('#cb').trigger('input')
      await wrapper.get('#cb').trigger('keydown', { key: 'Enter' })
      expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([['fr']])
    })

    it('separator splits typed text', async () => {
      const wrapper = mountCombobox({
        multiple: true,
        modelValue: [],
        allowCustom: true,
        separator: ',',
        options: [],
      })
      editor().value = 'a,b,c'
      await wrapper.get('#cb').trigger('input')
      expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([['a', 'b']])
      expect(editor().value).toBe('c')
    })

    it('separator: several values in one input event (paste, autocorrect) all land', async () => {
      // A controlled model: it only changes when the parent re-renders
      const wrapper = mountCombobox({
        'onUpdate:modelValue': () => {},
        multiple: true,
        modelValue: [],
        allowCustom: true,
        separator: ',',
        options: [],
      })
      editor().value = 'a,b,c,d'
      await wrapper.get('#cb').trigger('input')
      expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([['a', 'b', 'c']])
      expect(editor().value).toBe('d')
    })

    describe('several values in one go', () => {
      const typeText = (text: string) => {
        editor().value = text
        editor().dispatchEvent(new Event('input', { bubbles: true }))
      }
      const pasteText = (text: string) => {
        const event = new Event('paste', { bubbles: true, cancelable: true })
        Object.assign(event, { clipboardData: { getData: () => text } })
        editor().dispatchEvent(event)
      }
      /** A `v-model` parent: the model prop only changes when the parent re-renders */
      const mountTags = (initial: string[], props: Record<string, unknown> = {}) => {
        const model = ref(initial)
        const wrapper = mount(
          () =>
            h(BCombobox, {
              id: 'cb',
              multiple: true,
              allowCustom: true,
              separator: ',',
              ...props,
              modelValue: model.value,
              'onUpdate:modelValue': (value: unknown) => {
                model.value = value as string[]
              },
            }),
          { attachTo: document.body },
        )
        return { model, combobox: wrapper.getComponent(BCombobox) }
      }

      it.each([
        ['typed', typeText],
        ['pasted', pasteText],
      ])('%s: skips duplicates of the model and of each other', async (_, enter) => {
        const { model, combobox } = mountTags(['apple'])
        enter('apple, pear,pear ,fig,')
        await nextTick()
        expect(model.value).toEqual(['apple', 'pear', 'fig'])
        expect(combobox.emitted('add')?.map(([value]) => value)).toEqual(['pear', 'fig'])
        expect(combobox.emitted('remove')).toBeUndefined()
      })

      it.each([
        ['typed', typeText],
        ['pasted', pasteText],
      ])('%s: stops at maxItems, not counting duplicates', async (_, enter) => {
        const { model, combobox } = mountTags(['apple'], { maxItems: 3 })
        enter('pear,pear,fig,kiwi,')
        await nextTick()
        expect(model.value).toEqual(['apple', 'pear', 'fig'])
        expect(combobox.emitted('add')?.map(([value]) => value)).toEqual(['pear', 'fig'])
      })

      it('adds nothing while the model is over maxItems', async () => {
        const { model, combobox } = mountTags(['apple', 'pear', 'fig'], { maxItems: 2 })
        typeText('kiwi,')
        await nextTick()
        expect(model.value).toEqual(['apple', 'pear', 'fig'])
        expect(combobox.emitted('add')).toBeUndefined()
      })

      it('add() with spaces around a selected value does not remove it', async () => {
        const { model, combobox } = mountTags(['apple'])
        const { add } = combobox.vm as unknown as { add: (value: string) => boolean }
        expect(add(' apple ')).toBe(false)
        await nextTick()
        expect(model.value).toEqual(['apple'])
        expect(combobox.emitted('remove')).toBeUndefined()
      })
    })

    it('createOnBlur adds on blur', async () => {
      const wrapper = mountCombobox({
        modelValue: null,
        allowCustom: true,
        createOnBlur: true,
        options: [],
      })
      editor().value = 'Mars'
      await wrapper.get('#cb').trigger('input')
      await wrapper.get('#cb').trigger('blur')
      expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['Mars'])
    })

    it('without allowCustom, Enter adds nothing', async () => {
      const wrapper = mountCombobox({ multiple: true, modelValue: [] })
      editor().value = 'Spain'
      await wrapper.get('#cb').trigger('input')
      await wrapper.get('#cb').trigger('keydown', { key: 'Enter' })
      expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    })
  })

  describe('button', () => {
    const toggle = () => document.getElementById('cb') as HTMLButtonElement

    it('renders button.form-control.combobox-toggle with value, placeholder and caret', () => {
      mountCombobox({ button: true, placeholder: 'Select…' })
      const el = toggle()
      expect(el.tagName).toBe('BUTTON')
      expect(el.classList).toContain('form-control')
      expect(el.classList).toContain('combobox-toggle')
      expect(el.getAttribute('aria-haspopup')).toBe('listbox')
      expect(el.getAttribute('aria-controls')).toBe(menuOf().id)
      const value = el.querySelector('.combobox-value') as HTMLElement
      expect(value.textContent?.trim()).toBe('Select…')
      expect(value.classList).toContain('combobox-placeholder')
      expect(el.querySelector('svg.combobox-caret')).not.toBeNull()
      expect(el.nextElementSibling).toBe(menuOf())
      expect(items()[0]?.hasAttribute('tabindex')).toBe(false)
    })

    it('the caret slot gets the class and aria-hidden to bind', () => {
      mountCombobox(
        { button: true },
        {
          caret: (scope: { props: Record<string, unknown> }) =>
            h('i', { ...scope.props, id: 'my-caret' }),
        },
      )
      const caret = document.getElementById('my-caret')
      expect(caret?.className).toBe('combobox-caret')
      expect(caret?.getAttribute('aria-hidden')).toBe('true')
      expect(toggle().querySelector('svg')).toBeNull()
    })

    it('click toggles; selecting closes and shows the text', async () => {
      const wrapper = mountCombobox({ button: true })
      toggle().click()
      await flush()
      expect(menuOf().classList).toContain('show')
      expect(toggle().classList).toContain('show')
      items()[0]?.click()
      await flush()
      expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['us'])
      await wrapper.setProps({ modelValue: 'us' })
      expect(toggle().querySelector('.combobox-value')?.textContent?.trim()).toBe('United States')
      expect(menuOf().classList).not.toContain('show')
    })

    it('↓ on the toggle opens the menu and focuses the first option', async () => {
      const wrapper = mountCombobox({ button: true })
      toggle().focus()
      await wrapper.get('#cb').trigger('keydown', { key: 'ArrowDown' })
      await flush()
      expect(menuOf().classList).toContain('show')
      expect(document.activeElement).toBe(items()[0])
    })

    it('multiple shows "N selected" (multipleText) and keeps the menu open', async () => {
      const wrapper = mountCombobox({
        button: true,
        multiple: true,
        modelValue: ['us', 'uk'],
        multipleText: (n: number) => `${n} countries`,
      })
      expect(toggle().querySelector('.combobox-value')?.textContent?.trim()).toBe('2 countries')
      toggle().click()
      await flush()
      items()[3]?.click()
      await flush()
      expect(menuOf().classList).toContain('show')
      expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([['us', 'uk', 'fr']])
    })

    it('search: a .combobox-search input filters and shows .combobox-no-results', async () => {
      const wrapper = mountCombobox({ button: true, search: true })
      toggle().click()
      await flush()
      const search = menuOf().querySelector('.combobox-search input') as HTMLInputElement
      expect(search.classList).toContain('combobox-search-input')
      expect(document.activeElement).toBe(search)
      search.value = 'king'
      await wrapper.get('.combobox-search-input').trigger('input')
      expect(items().map((el) => el.textContent?.trim())).toEqual(['United Kingdom'])
      search.value = 'zzz'
      await wrapper.get('.combobox-search-input').trigger('input')
      expect(items()).toHaveLength(0)
      expect(menuOf().querySelector('.combobox-no-results')?.textContent?.trim()).toBe(
        'No results found',
      )
    })

    it('renders no .combobox-no-results when its text is empty, unless the slot fills it', async () => {
      const props = { button: true, search: true, noResultsText: '' }
      const search = async (wrapper: ReturnType<typeof mountCombobox>) => {
        toggle().click()
        await flush()
        await wrapper.get('.combobox-search-input').setValue('zzz')
        expect(items()).toHaveLength(0)
      }
      const wrapper = mountCombobox(props)
      await search(wrapper)
      expect(menuOf().querySelector('.combobox-no-results')).toBeNull()
      wrapper.unmount()

      await search(mountCombobox(props, { 'no-results': () => 'Nothing' }))
      expect(menuOf().querySelector('.combobox-no-results')?.textContent).toBe('Nothing')
    })

    it('disabled disables the toggle and does not open', async () => {
      mountCombobox({ button: true, disabled: true })
      expect(toggle().disabled).toBe(true)
      toggle().click()
      await flush()
      expect(menuOf().classList).not.toContain('show')
    })
  })

  describe('exposed', () => {
    const toggleOf = (wrapper: ReturnType<typeof mountCombobox>) =>
      (wrapper.vm as unknown as { toggle: () => Promise<boolean | string> }).toggle()

    it.each([
      ['editable', {}],
      ['button', { button: true }],
    ] as const)('%s: toggle() emits toggle and opens, then closes the menu', async (_, props) => {
      const wrapper = mountCombobox(props)
      expect(await toggleOf(wrapper)).toBe(true)
      expect(menuOf().classList).toContain('show')
      expect(wrapper.emitted('toggle')).toHaveLength(1)
      await toggleOf(wrapper)
      expect(menuOf().classList).not.toContain('show')
      expect(wrapper.emitted('toggle')).toHaveLength(2)
      expect(wrapper.emitted('update:open')).toEqual([[true], [false]])
    })

    it('a prevented toggle leaves the menu as it is', async () => {
      const wrapper = mountCombobox({ onToggle: (event: BvEvent) => event.preventDefault() })
      expect(await toggleOf(wrapper)).toBe('toggle-prevented')
      expect(menuOf().classList).not.toContain('show')
      expect(wrapper.emitted('toggle-prevented')).toHaveLength(1)
      expect(wrapper.emitted('update:open')).toBeUndefined()
    })

    it('toggle() does not open a disabled combobox', async () => {
      const wrapper = mountCombobox({ disabled: true })
      expect(await toggleOf(wrapper)).toBe(false)
      expect(menuOf().classList).not.toContain('show')
      expect(wrapper.emitted('toggle')).toBeUndefined()
      expect(wrapper.emitted('update:open')).toBeUndefined()
    })

    it('add / remove / clear', async () => {
      const wrapper = mountCombobox({ multiple: true, modelValue: [] })
      const vm = wrapper.vm as unknown as {
        add: (v: string) => boolean
        remove: (v: string) => boolean
        clear: () => void
      }
      expect(vm.add('us')).toBe(true)
      await wrapper.setProps({ modelValue: ['us'] })
      expect(vm.add('zz')).toBe(false)
      expect(vm.remove('us')).toBe(true)
      await wrapper.setProps({ modelValue: ['us', 'fr'] })
      vm.clear()
      expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([[]])
    })
  })

  describe('menuAttrs', () => {
    it('merges class, style and listeners with its own', async () => {
      const onKeydown = vi.fn<(event: KeyboardEvent) => void>()
      const wrapper = mountCombobox({
        teleportTo: 'body',
        open: true,
        menuAttrs: { class: 'mine', style: '--bs-menu-max-height: 150px', onKeydown },
      })
      await flush()
      // `.b-combobox-menu` carries the height limit, for teleported menus too
      expect(menuOf().parentElement).toBe(document.body)
      expect(menuOf().classList).toContain('b-combobox-menu')
      expect(menuOf().classList).toContain('mine')
      expect(menuOf().style.getPropertyValue('--bs-menu-max-height')).toBe('150px')
      menuOf().dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab' }))
      await flush()
      expect(onKeydown).toHaveBeenCalledTimes(1)
      expect(wrapper.emitted('update:open')?.at(-1)).toEqual([false])
    })
  })

  describe('in a validating BForm', () => {
    const mountInForm = async (props: Record<string, unknown> = {}) => {
      const value = ref<unknown>(props.multiple ? [] : null)
      const wrapper = mount(BForm, {
        props: { validate: true },
        slots: {
          default: () =>
            h(BCombobox, {
              id: 'cb',
              options: countries,
              required: true,
              ...props,
              modelValue: value.value as string,
              'onUpdate:modelValue': (next: unknown) => {
                value.value = next
              },
            }),
        },
        attachTo: document.body,
      })
      await flush()
      return { form: wrapper.element as HTMLFormElement, value }
    }
    const invalid = () => editor().getAttribute('aria-invalid')

    it.each([
      ['single', {}],
      ['multiple', { multiple: true }],
    ])('marks an empty required %s combobox until an option is picked', async (_, props) => {
      const { form } = await mountInForm(props)
      expect(invalid()).toBeNull()
      form.checkValidity()
      await flush()
      expect(invalid()).toBe('true')
      items()[0]!.click()
      await flush()
      expect(invalid()).toBeNull()
    })

    it('marks it again when the value is cleared, and a reset clears it', async () => {
      const { form, value } = await mountInForm()
      editor().dispatchEvent(new FocusEvent('blur'))
      await flush()
      expect(invalid()).toBe('true')
      value.value = 'us'
      await flush()
      expect(invalid()).toBeNull()
      value.value = null
      await flush()
      expect(invalid()).toBe('true')
      form.reset()
      await flush()
      expect(invalid()).toBeNull()
    })

    it('a value set before any interaction marks nothing, and state wins', async () => {
      const { form, value } = await mountInForm({ state: true })
      value.value = 'us'
      await flush()
      value.value = null
      await flush()
      expect(invalid()).toBeNull()
      form.checkValidity()
      await flush()
      expect(invalid()).toBeNull()
    })
  })
})
