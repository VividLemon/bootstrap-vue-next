import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vite-plus/test'
import { type Component, h } from 'vue'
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
import type { BootstrapVueOptions } from '../types/BootstrapVueOptions'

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
})
