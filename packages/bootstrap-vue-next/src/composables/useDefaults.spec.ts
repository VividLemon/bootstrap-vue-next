import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { type Component, createSSRApp, h, nextTick, ref } from 'vue'
import { renderToString } from 'vue/server-renderer'
import BFormDatalist from '../components/BForm/BFormDatalist.vue'
import BButton from '../components/BButton/BButton.vue'
import BCombobox from '../components/BCombobox/BCombobox.vue'
import BFormCheckbox from '../components/BFormCheckbox/BFormCheckbox.vue'
import BFormCheckboxGroup from '../components/BFormCheckbox/BFormCheckboxGroup.vue'
import BFormField from '../components/BFormField/BFormField.vue'
import BFormRadio from '../components/BFormRadio/BFormRadio.vue'
import BFormRadioGroup from '../components/BFormRadio/BFormRadioGroup.vue'
import BFormSelect from '../components/BFormSelect/BFormSelect.vue'
import BPopover from '../components/BPopover/BPopover.vue'
import { createBootstrap } from '../plugins/createBootstrap'
import type { BootstrapVueOptions, BvnComponentDefaults } from '../types/BootstrapVueOptions'
import { defaultsKey } from '../utils/keys'

/** Mounts `component` in an app with the global defaults `components` */
const mountWith = (
  component: Component,
  props: Record<string, unknown> = {},
  components: BootstrapVueOptions['components'] = {},
) => mount(component, { props, global: { plugins: [createBootstrap({ components })] } })

const wrappers = {
  BFormSelect,
  BFormRadioGroup,
  BFormCheckboxGroup,
} as const

// The same id and name in every mount, so that the HTML of two mounts can be compared
const base = { id: 'field', name: 'field', options: ['a', 'b'] }

describe('global defaults', () => {
  enableAutoUnmount(afterEach)

  describe('props that are not set', () => {
    it.each(['BFormSelect', 'BFormRadioGroup', 'BFormCheckboxGroup'] as const)(
      '%s takes `state` from the global defaults',
      (name) => {
        const passed = mountWith(wrappers[name], { ...base, state: false })
        const global = mountWith(wrappers[name], base, { [name]: { state: false } })
        expect(passed.html()).not.toBe(mountWith(wrappers[name], base).html())
        expect(global.html()).toBe(passed.html())
      },
    )

    it.each([null, true])('an explicit `state` of %s wins over the global default', (state) => {
      const passed = mountWith(BFormSelect, { ...base, state })
      const both = mountWith(BFormSelect, { ...base, state }, { BFormSelect: { state: false } })
      expect(both.html()).toBe(passed.html())
    })

    it('BFormField leaves the `state` of its feedback to the global defaults', () => {
      const wrapper = mountWith(
        BFormField,
        { invalidFeedback: 'Wrong' },
        { BFormInvalidFeedback: { state: false } },
      )
      expect(wrapper.get('.invalid-feedback').classes()).toContain('d-block')
    })

    it.each([undefined, null])(
      'BPopover with an `offset` of %s uses its own offset',
      async (offset) => {
        const style = async (value: number | null | undefined) => {
          const wrapper = mount(BPopover, {
            attachTo: document.body,
            props: { offset: value, modelValue: true, teleportDisabled: true, noTransition: true },
            slots: { activator: ({ props }) => h('button', props) },
          })
          await flushPromises()
          return wrapper.get('.popover').attributes('style')
        }
        expect(await style(offset)).toBe(await style(8))
        expect(await style(offset)).not.toBe(await style(20))
      },
    )

    it('BCombobox has no limit without `maxItems`', async () => {
      const wrapper = mountWith(BCombobox, {
        options: ['a', 'b'],
        multiple: true,
        modelValue: [],
        teleportDisabled: true,
      })
      expect(wrapper.props('maxItems')).toBeUndefined()
      await wrapper.get('[role="option"]').trigger('click')
      expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([['a']])
    })
  })

  describe('a default of `null`', () => {
    it.each([
      ['its component', { BButton: { variant: null } }],
      ['`global`', { global: { variant: null } }],
    ])('clears the default of the prop when set for %s', (_, components) => {
      const global = mountWith(BButton, {}, components)
      expect(mountWith(BButton).classes()).toContain('btn-solid')
      expect(global.classes()).not.toContain('btn-solid')
      expect(global.html()).toBe(mountWith(BButton, { variant: null }).html())
    })

    it('for a component wins over `global`', () => {
      const components = { BButton: { variant: null }, global: { variant: 'outline' } }
      expect(mountWith(BButton, {}, components).html()).toBe(
        mountWith(BButton, { variant: null }).html(),
      )
    })

    it('loses to an explicit prop, and `undefined` still means not set', () => {
      const cleared = { BButton: { variant: null } }
      expect(mountWith(BButton, { variant: 'solid' }, cleared).classes()).toContain('btn-solid')
      const unset = { BButton: { variant: undefined } }
      expect(mountWith(BButton, {}, unset).classes()).toContain('btn-solid')
    })
  })

  describe('`buttonVariant: null`', () => {
    it.each([
      ['BFormRadio', BFormRadio],
      ['BFormCheckbox', BFormCheckbox],
    ] as const)('removes the variant class of %s', (name, component) => {
      const passed = mountWith(component, { ...base, button: true, buttonVariant: null })
      expect(passed.classes()).toContain('btn')
      expect(passed.classes()).not.toContain('btn-solid')
      const global = mountWith(
        component,
        { ...base, button: true },
        { [name]: { buttonVariant: null } },
      )
      expect(global.html()).toBe(passed.html())
    })

    it.each([
      ['BFormRadioGroup', BFormRadioGroup],
      ['BFormCheckboxGroup', BFormCheckboxGroup],
    ] as const)('on %s removes the variant class of its buttons', (_, component) => {
      const wrapper = mountWith(component, { ...base, buttons: true, buttonVariant: null })
      const labels = wrapper.findAll('label')
      expect(labels).toHaveLength(2)
      for (const label of labels) expect(label.classes()).not.toContain('btn-solid')
    })
  })

  describe('form components with `options`', () => {
    // Each prop with a value other than its default
    const check = { required: true, disabled: true, plain: true, buttons: true, stacked: true }
    const cases = Object.entries({
      BFormSelect: { disabled: true, required: true, multiple: true, selectSize: 3, size: 'lg' },
      BFormRadioGroup: { ...check, size: 'lg' },
      BFormCheckboxGroup: { ...check, switches: true },
      BFormDatalist: { disabled: true },
    }).flatMap(([name, props]) =>
      Object.entries(props).map(([prop, value]) => [name, prop, value] as const),
    )
    const components: Record<string, Component> = { ...wrappers, BFormDatalist }

    it.each(cases.filter(([name]) => name !== 'BFormDatalist'))(
      '%s: a global `%s: %s` renders the same as the prop',
      (name, prop, value) => {
        const passed = mountWith(components[name]!, { ...base, [prop]: value })
        const global = mountWith(components[name]!, base, { [name]: { [prop]: value } })
        expect(passed.html()).not.toBe(mountWith(components[name]!, base).html())
        expect(global.html()).toBe(passed.html())
      },
    )

    it.each(cases.filter(([, , value]) => value === true))(
      '%s: an explicit `%s: false` wins over a global `true`',
      (name, prop) => {
        const unset = mountWith(components[name]!, base)
        const both = mountWith(
          components[name]!,
          { ...base, [prop]: false },
          { [name]: { [prop]: true } },
        )
        expect(both.html()).toBe(unset.html())
      },
    )

    it.each(['BFormRadioGroup', 'BFormCheckboxGroup'])(
      '%s: a global `buttonVariant` renders the same as the prop, also `null`',
      (name) => {
        for (const buttonVariant of ['outline', null]) {
          const props = { ...base, buttons: true }
          const passed = mountWith(components[name]!, { ...props, buttonVariant })
          const global = mountWith(components[name]!, props, { [name]: { buttonVariant } })
          expect(passed.find('.btn-solid').exists()).toBe(false)
          expect(global.html()).toBe(passed.html())
        }
      },
    )

    it.each(Object.keys(components))('%s: takes `options` from the global defaults', (name) => {
      const { options, ...rest } = base
      const global = mountWith(components[name]!, rest, { [name]: { options } })
      expect(global.html()).toBe(mountWith(components[name]!, base).html())
    })

    it.each(Object.keys(components))(
      '%s: a global `fields` renders the same as the prop',
      (name) => {
        // Swapped names: reading them a second time would swap them back
        const options = [
          { text: 7, value: 'Seven', off: true },
          { text: 8, value: 'Eight', off: false },
        ]
        const fields = { value: 'text', text: 'value', disabled: 'off' }
        const passed = mountWith(components[name]!, { ...base, options, fields })
        const global = mountWith(components[name]!, { ...base, options }, { [name]: { fields } })
        expect(passed.text()).toContain('Seven')
        expect(passed.find('[value="7"]').exists()).toBe(true)
        expect(global.html()).toBe(passed.html())
      },
    )

    it.each(['BFormSelect', 'BFormDatalist'])(
      '%s: global `fields` can be paths, and a mixed list keeps its plain options',
      (name) => {
        const fields = { value: 'meta.id', text: 'meta.name' }
        const options = [{ meta: { id: 7, name: 'Seven' } }, 'other']
        const wrapper = mountWith(components[name]!, { ...base, options }, { [name]: { fields } })
        const found = wrapper.findAll('option')
        expect(found.map((el) => el.text())).toEqual(['Seven', 'other'])
        expect(found.map((el) => el.attributes('value'))).toEqual(['7', 'other'])
      },
    )

    it('BFormSelect: global `fields` for option groups render the same as the prop', () => {
      const fields = { label: 'title', options: 'children' }
      const options = [
        { title: 'Group', children: ['a', { value: 'b', text: 'B' }] },
        { value: 7, text: 'Seven', options: ['not a group'] },
      ]
      const passed = mountWith(BFormSelect, { ...base, options, fields })
      const global = mountWith(BFormSelect, { ...base, options }, { BFormSelect: { fields } })
      expect(passed.findAll('optgroup').map((el) => el.attributes('label'))).toEqual(['Group'])
      expect(passed.findAll('option').map((el) => el.text())).toEqual(['a', 'B', 'Seven'])
      expect(global.html()).toBe(passed.html())
    })

    it('follows a global default that changes', async () => {
      const defaults = ref<BvnComponentDefaults>({ BFormSelect: { disabled: true } })
      const wrapper = mount(BFormSelect, {
        props: base,
        global: { provide: { [defaultsKey as symbol]: defaults } },
      })
      expect(wrapper.attributes('disabled')).toBeDefined()
      defaults.value = { BFormSelect: { disabled: false } }
      await nextTick()
      expect(wrapper.attributes('disabled')).toBeUndefined()
    })

    it('hydrates without differences', async () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
      const error = vi.spyOn(console, 'error').mockImplementation(() => {})
      const defaults: BootstrapVueOptions['components'] = {
        BButton: { variant: null },
        BFormSelect: { disabled: true, state: false, fields: { value: 'id', text: 'name' } },
        BFormRadioGroup: { buttons: true, buttonVariant: null, fields: { value: 'id' } },
        BFormCheckboxGroup: { switches: true, stacked: true, fields: { text: 'name' } },
        BFormDatalist: { fields: { value: 'id', text: 'name' } },
      }
      const options = [{ id: 7, name: 'Seven', value: 1, text: 'One' }]
      const createApp = () =>
        createSSRApp({
          render: () => [
            h(BButton),
            ...Object.values(components).map((component) => h(component, { options })),
          ],
        }).use(createBootstrap({ components: defaults }))

      const container = document.createElement('div')
      container.innerHTML = await renderToString(createApp())
      const html = container.innerHTML
      expect(html).toContain('is-invalid')
      const app = createApp()
      app.mount(container)
      await nextTick()
      expect(container.innerHTML).toBe(html)
      expect(warn).not.toHaveBeenCalled()
      expect(error).not.toHaveBeenCalled()
      app.unmount()
      vi.restoreAllMocks()
    })
  })
})
