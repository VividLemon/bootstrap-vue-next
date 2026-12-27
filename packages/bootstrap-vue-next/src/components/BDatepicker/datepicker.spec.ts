import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vite-plus/test'
import { defineComponent, h, nextTick } from 'vue'
import BDatepicker from './BDatepicker.vue'
import BFormAdorn from '../BFormAdorn/BFormAdorn.vue'

/** Let Vue patch and a few animation frames pass */
const flush = async (frames = 3) => {
  for (let i = 0; i < frames; i++) {
    await nextTick()
    await new Promise((resolve) => requestAnimationFrame(() => resolve(undefined)))
  }
  await nextTick()
}

const mountPicker = (props: Record<string, unknown> = {}, slots: Record<string, unknown> = {}) =>
  mount(BDatepicker, {
    props: { id: 'dp', locale: 'en-US', ...props } as never,
    slots: slots as never,
    attachTo: document.body,
  })

type Wrapper = ReturnType<typeof mountPicker>

const day = (wrapper: Wrapper, iso: string) =>
  wrapper.find(`[data-vc-date="${iso}"][data-vc-date-month="current"] [data-vc-date-btn]`)

const open = async (wrapper: Wrapper) => {
  await wrapper.find('input.form-control').trigger('click')
  await flush()
}

describe('datepicker', () => {
  enableAutoUnmount(afterEach)

  describe('markup', () => {
    it('renders a read-only input that opens a dialog, and the menu after it', () => {
      const wrapper = mountPicker()
      const input = wrapper.find('input.form-control')
      expect(input.attributes('id')).toBe('dp')
      expect(input.attributes('readonly')).toBeDefined()
      expect(input.attributes('autocomplete')).toBe('off')
      expect(input.attributes('aria-haspopup')).toBe('dialog')
      expect(input.attributes('aria-expanded')).toBe('false')
      expect(input.attributes('aria-controls')).toBe('dp-menu')
      const menu = wrapper.find('#dp-menu')
      expect(menu.classes()).toEqual(expect.arrayContaining(['menu', 'b-datepicker-menu']))
      expect(menu.attributes('role')).toBe('dialog')
      expect(menu.attributes('data-bs-selection-mode')).toBe('single')
    })

    it('passes the activator slot the props its element needs, with aria-haspopup dialog', async () => {
      const wrapper = mountPicker(
        {},
        {
          activator: ({ props }: { props: Record<string, unknown> }) =>
            h('button', { ...props, type: 'button' }, 'Pick'),
        },
      )
      const button = wrapper.find('button#dp')
      expect(button.attributes('aria-haspopup')).toBe('dialog')
      expect(button.attributes('aria-controls')).toBe('dp-menu')
      expect(button.attributes('aria-expanded')).toBe('false')
      await button.trigger('click')
      await flush()
      expect(button.attributes('aria-expanded')).toBe('true')
    })

    describe('with an activator slot', () => {
      const activator = ({ props }: { props: Record<string, unknown> }) =>
        h('button', { ...props, type: 'button' }, 'Pick')

      it('names the popup after the label of the slot element', async () => {
        const label = document.createElement('label')
        label.htmlFor = 'dp'
        label.textContent = 'Departure'
        document.body.append(label)
        try {
          const wrapper = mountPicker({}, { activator })
          await wrapper.find('button#dp').trigger('click')
          await flush()
          expect(wrapper.find('#dp-menu').attributes('aria-label')).toBe('Departure')
        } finally {
          label.remove()
        }
      })

      it('returns focus to the slot element after a date is picked', async () => {
        const wrapper = mountPicker({ modelValue: '2026-03-10' }, { activator })
        await wrapper.find('button#dp').trigger('click')
        await flush()
        const picked = day(wrapper, '2026-03-12')
        ;(picked.element as HTMLElement).focus()
        await picked.trigger('click')
        await flush()
        expect(wrapper.emitted('update:modelValue')).toEqual([['2026-03-12']])
        expect(wrapper.find('#dp-menu').classes()).not.toContain('show')
        expect(document.activeElement).toBe(wrapper.find('button#dp').element)
      })

      it('moves the popup out of a surrounding BFormAdorn', async () => {
        const wrapper = mount(
          defineComponent({
            setup: () => () =>
              h('div', null, [
                h(BFormAdorn, null, () => h(BDatepicker as never, { id: 'dp' }, { activator })),
              ]),
          }),
          { attachTo: document.body },
        )
        await flush()
        const menu = wrapper.element.querySelector('#dp-menu')
        expect(menu).not.toBeNull()
        expect(menu?.closest('label')).toBeNull()
        expect(menu?.parentElement).toBe(wrapper.element)
      })
    })

    it('mounts vanilla-calendar-pro inline inside the menu', () => {
      const wrapper = mountPicker()
      const calendar = wrapper.find('#dp-menu [data-vc="calendar"]')
      expect(calendar.exists()).toBe(true)
      expect(calendar.attributes('data-vc-input')).toBeUndefined()
    })

    it('formats the model with locale and dateFormat', async () => {
      const wrapper = mountPicker({ modelValue: '2026-03-05' })
      expect(wrapper.find('input').element.value).toBe('3/5/2026')
      await wrapper.setProps({ dateFormat: { year: 'numeric', month: 'long', day: 'numeric' } })
      expect(wrapper.find('input').element.value).toBe('March 5, 2026')
      await wrapper.setProps({ dateFormat: (date: Date) => `day ${date.getDate()}` })
      expect(wrapper.find('input').element.value).toBe('day 5')
    })

    it('joins a range with an en dash and multiple dates with a comma', async () => {
      const wrapper = mountPicker({
        selectionMode: 'multiple-ranged',
        modelValue: ['2026-03-03', '2026-03-06'],
      })
      expect(wrapper.find('input').element.value).toBe('3/3/2026 – 3/6/2026')
      await wrapper.setProps({
        selectionMode: 'multiple',
        modelValue: ['2026-03-03', '2026-03-09'],
      })
      expect(wrapper.find('input').element.value).toBe('3/3/2026, 3/9/2026')
    })

    it('submits ISO dates through a hidden input when name is set', () => {
      const wrapper = mountPicker({
        name: 'dates',
        selectionMode: 'multiple',
        modelValue: ['2026-03-03', '2026-03-09'],
      })
      const hidden = wrapper.find('input[type="hidden"]')
      expect(hidden.attributes('name')).toBe('dates')
      expect(hidden.element.getAttribute('value')).toBe('2026-03-03,2026-03-09')
      expect(wrapper.find('input.form-control').attributes('name')).toBeUndefined()
    })

    it('renders a button trigger with the dates in a display span', () => {
      const wrapper = mountPicker({ button: true, placeholder: 'Pick a date' })
      const button = wrapper.find('button.btn')
      expect(button.classes()).toContain('btn-outline')
      expect(button.attributes('aria-haspopup')).toBe('dialog')
      expect(button.find('[data-bs-datepicker-display]').text()).toBe('Pick a date')
    })

    it('renders inline, with no trigger or menu', () => {
      const wrapper = mountPicker({ inline: true })
      expect(wrapper.find('input').exists()).toBe(false)
      expect(wrapper.find('.menu').exists()).toBe(false)
      expect(wrapper.find('#dp.b-datepicker-inline [data-vc="calendar"]').exists()).toBe(true)
    })

    it('shows the month of the model and selects its date', () => {
      const wrapper = mountPicker({ modelValue: '2030-07-14' })
      expect(wrapper.find('[data-vc="month"]').attributes('data-vc-month')).toBe('6')
      expect(wrapper.find('[data-vc="year"]').attributes('data-vc-year')).toBe('2030')
      expect(wrapper.find('[data-vc-date="2030-07-14"]').attributes()).toHaveProperty(
        'data-vc-date-selected',
      )
    })

    it('shows several months side by side', () => {
      const wrapper = mountPicker({ inline: true, displayMonthsCount: 2 })
      expect(wrapper.findAll('[data-vc="column"]')).toHaveLength(2)
    })

    it('starts the week on firstWeekday', async () => {
      const wrapper = mountPicker({ inline: true })
      expect(wrapper.find('[data-vc-week-day]').attributes('data-vc-week-day')).toBe('1')
      await wrapper.setProps({ firstWeekday: 0 })
      expect(wrapper.find('[data-vc-week-day]').attributes('data-vc-week-day')).toBe('0')
    })
  })

  describe('form adorn', () => {
    it('renders a ghost input and moves the popup out of the label, next to the wrapper', async () => {
      const wrapper = mount(
        defineComponent({
          components: { BDatepicker, BFormAdorn },
          template: '<div id="field"><BFormAdorn><BDatepicker id="dp" /></BFormAdorn></div>',
        }),
        { attachTo: document.body },
      )
      await flush()
      expect(wrapper.find('input#dp').classes()).toContain('form-ghost')
      const menu = document.getElementById('dp-menu')
      expect(menu?.closest('label')).toBeNull()
      expect(menu?.parentElement?.id).toBe('field')
      expect(menu?.querySelector('[data-vc="calendar"]')).not.toBeNull()
    })
  })

  describe('dates', () => {
    it('disables dates outside dateMin and dateMax, and updates when they change', async () => {
      const wrapper = mountPicker({
        modelValue: '2026-03-10',
        dateMin: '2026-03-05',
        dateMax: '2026-03-20',
      })
      expect(day(wrapper, '2026-03-04').attributes('disabled')).toBeDefined()
      expect(day(wrapper, '2026-03-05').attributes('disabled')).toBeUndefined()
      expect(day(wrapper, '2026-03-21').attributes('disabled')).toBeDefined()
      await wrapper.setProps({ dateMax: '2026-03-25' })
      expect(day(wrapper, '2026-03-21').attributes('disabled')).toBeUndefined()
    })

    it('disables disabledDates (with ranges) and disabledWeekdays', () => {
      const wrapper = mountPicker({
        modelValue: '2026-03-10',
        disabledDates: ['2026-03-12', '2026-03-16:2026-03-17'],
        disabledWeekdays: [0],
      })
      expect(day(wrapper, '2026-03-12').attributes('disabled')).toBeDefined()
      expect(day(wrapper, '2026-03-17').attributes('disabled')).toBeDefined()
      // 2026-03-15 is a Sunday
      expect(day(wrapper, '2026-03-15').attributes('disabled')).toBeDefined()
      expect(day(wrapper, '2026-03-13').attributes('disabled')).toBeUndefined()
    })

    it('follows v-model changes', async () => {
      const wrapper = mountPicker({ modelValue: '2026-03-10' })
      await wrapper.setProps({ modelValue: '2026-05-02' })
      expect(wrapper.find('[data-vc="month"]').attributes('data-vc-month')).toBe('4')
      expect(wrapper.find('[data-vc-date="2026-05-02"]').attributes()).toHaveProperty(
        'data-vc-date-selected',
      )
      await wrapper.setProps({ modelValue: null })
      expect(wrapper.find('[data-vc-date-selected]').exists()).toBe(false)
      expect(wrapper.find('input').element.value).toBe('')
    })
  })

  describe('vcpOptions', () => {
    it('overrides the component defaults', () => {
      const wrapper = mountPicker({ vcpOptions: { selectedTheme: 'dark' } })
      expect(wrapper.find('[data-vc="calendar"]').attributes('data-vc-theme')).toBe('dark')
    })

    it('cannot override the keys the component owns', () => {
      const wrapper = mountPicker({
        modelValue: '2026-03-10',
        vcpOptions: { dateMin: '2026-03-15' } as never,
      })
      expect(day(wrapper, '2026-03-12').attributes('disabled')).toBeUndefined()
    })
  })

  describe('selection', () => {
    it('single: emits the date and closes', async () => {
      const wrapper = mountPicker({ modelValue: '2026-03-10' })
      await open(wrapper)
      expect(wrapper.emitted('update:open')?.at(-1)).toEqual([true])
      await day(wrapper, '2026-03-12').trigger('click')
      await flush()
      expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['2026-03-12'])
      expect(wrapper.emitted('change')?.at(-1)).toEqual(['2026-03-12'])
      expect(wrapper.emitted('update:open')?.at(-1)).toEqual([false])
    })

    it('multiple: emits every date and stays open', async () => {
      const wrapper = mountPicker({ selectionMode: 'multiple', modelValue: ['2026-03-10'] })
      await open(wrapper)
      await day(wrapper, '2026-03-12').trigger('click')
      await flush()
      expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([['2026-03-10', '2026-03-12']])
      expect(wrapper.emitted('update:open')?.at(-1)).toEqual([true])
    })

    it('range: waits for the end, announces it, then emits [start, end] and closes', async () => {
      const wrapper = mountPicker({ selectionMode: 'multiple-ranged', modelValue: [] })
      await open(wrapper)
      await wrapper.setProps({ modelValue: ['2026-03-01', '2026-03-02'] })
      await day(wrapper, '2026-03-10').trigger('click')
      await flush()
      expect(wrapper.emitted('update:modelValue')).toBeUndefined()
      expect(wrapper.find('[role="status"]').text()).toBe('Choose an end date.')
      await day(wrapper, '2026-03-14').trigger('click')
      await flush()
      expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([['2026-03-10', '2026-03-14']])
      expect(wrapper.find('[role="status"]').text()).toBe('')
      expect(wrapper.emitted('update:open')?.at(-1)).toEqual([false])
    })

    it('range: closing with half a range shows the model again', async () => {
      const wrapper = mountPicker({
        selectionMode: 'multiple-ranged',
        modelValue: ['2026-03-01', '2026-03-02'],
      })
      await open(wrapper)
      await day(wrapper, '2026-03-10').trigger('click')
      await flush()
      await wrapper.find('#dp-menu').trigger('keydown', { key: 'Escape' })
      await flush(6)
      expect(wrapper.emitted('update:open')?.at(-1)).toEqual([false])
      expect(wrapper.find('[data-vc-date="2026-03-01"]').attributes('data-vc-date-selected')).toBe(
        'first',
      )
      expect(wrapper.find('[role="status"]').text()).toBe('')
    })

    it('stays open when the month changes', async () => {
      const wrapper = mountPicker({ modelValue: '2026-03-10' })
      await open(wrapper)
      await wrapper.find('[data-vc-arrow="next"]').trigger('click')
      await flush()
      expect(wrapper.find('[data-vc="month"]').attributes('data-vc-month')).toBe('3')
      expect(wrapper.emitted('update:open')?.at(-1)).toEqual([true])
      expect(wrapper.find('#dp-menu').classes()).toContain('show')
    })
  })

  describe('keyboard', () => {
    it('Enter on the input opens and focuses the selected day', async () => {
      const wrapper = mountPicker({ modelValue: '2026-03-10' })
      await wrapper.find('input').trigger('keydown', { key: 'Enter' })
      await flush()
      expect(wrapper.emitted('update:open')?.at(-1)).toEqual([true])
      expect(document.activeElement).toBe(day(wrapper, '2026-03-10').element)
    })

    it('Escape closes and returns focus to the input', async () => {
      const wrapper = mountPicker({ modelValue: '2026-03-10' })
      await open(wrapper)
      await day(wrapper, '2026-03-10').trigger('keydown', { key: 'Escape' })
      await flush(6)
      expect(wrapper.emitted('update:open')?.at(-1)).toEqual([false])
      expect(document.activeElement).toBe(wrapper.find('input').element)
    })

    it('arrows past the end of the month move to the next month', async () => {
      const wrapper = mountPicker({ modelValue: '2026-03-31' })
      await open(wrapper)
      await day(wrapper, '2026-03-31').trigger('keydown', { key: 'ArrowRight' })
      await flush()
      expect(wrapper.find('[data-vc="month"]').attributes('data-vc-month')).toBe('3')
      expect(document.activeElement).toBe(day(wrapper, '2026-04-01').element)
    })

    it('PageDown moves a month, Shift+PageUp a year', async () => {
      const wrapper = mountPicker({ modelValue: '2026-01-31' })
      await open(wrapper)
      await day(wrapper, '2026-01-31').trigger('keydown', { key: 'PageDown' })
      await flush()
      expect(document.activeElement).toBe(day(wrapper, '2026-02-28').element)
      await day(wrapper, '2026-02-28').trigger('keydown', { key: 'PageUp', shiftKey: true })
      await flush()
      expect(document.activeElement).toBe(day(wrapper, '2025-02-28').element)
    })
  })

  describe('lifecycle', () => {
    it('destroys the calendar on unmount', () => {
      const wrapper = mountPicker()
      const host = wrapper.find('#dp-menu > div').element
      wrapper.unmount()
      expect(host.children).toHaveLength(0)
    })

    it('rebuilds the calendar when inline changes', async () => {
      const wrapper = mountPicker({ modelValue: '2026-03-10' })
      await wrapper.setProps({ inline: true })
      await flush()
      expect(wrapper.findAll('[data-vc="calendar"]')).toHaveLength(1)
      expect(wrapper.find('.b-datepicker-inline [data-vc="calendar"]').exists()).toBe(true)
    })

    it('does not open when disabled or readonly', async () => {
      const wrapper = mountPicker({ readonly: true })
      await open(wrapper)
      expect(wrapper.emitted('update:open')).toBeUndefined()
      expect(wrapper.emitted('toggle')).toBeUndefined()
      const vm = wrapper.vm as unknown as { toggle: () => Promise<unknown> }
      expect(await vm.toggle()).toBe(false)
      expect(wrapper.emitted('toggle')).toBeUndefined()
    })

    it('emits toggle once for a click and for toggle(), and preventing it keeps it closed', async () => {
      const wrapper = mountPicker()
      await open(wrapper)
      expect(wrapper.emitted('toggle')).toHaveLength(1)
      expect(wrapper.emitted('update:open')).toEqual([[true]])

      const prevented = mountPicker({
        id: 'dp2',
        onToggle: (event: { preventDefault: () => void }) => event.preventDefault(),
      })
      await open(prevented)
      expect(prevented.emitted('toggle')).toHaveLength(1)
      const vm = prevented.vm as unknown as { toggle: () => Promise<unknown> }
      expect(await vm.toggle()).toBe('toggle-prevented')
      expect(prevented.emitted('toggle')).toHaveLength(2)
      expect(prevented.emitted('update:open')).toBeUndefined()
    })
  })
})
