import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vite-plus/test'
import { type Component, h } from 'vue'
import BCombobox from '../components/BCombobox/BCombobox.vue'
import BFormCheckboxGroup from '../components/BFormCheckbox/BFormCheckboxGroup.vue'
import BFormField from '../components/BFormField/BFormField.vue'
import BFormRadioGroup from '../components/BFormRadio/BFormRadioGroup.vue'
import BFormSelect from '../components/BFormSelect/BFormSelect.vue'
import BPopover from '../components/BPopover/BPopover.vue'
import { createBootstrap } from '../plugins/createBootstrap'
import type { BvnComponentDefaults } from '../types/BootstrapVueOptions'

/** Mounts `component` in an app with the global defaults `components` */
const mountWith = (
  component: Component,
  props: Record<string, unknown> = {},
  components: BvnComponentDefaults = {},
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
})
