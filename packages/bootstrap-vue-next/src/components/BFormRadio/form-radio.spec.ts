import { afterEach, describe, expect, it } from 'vite-plus/test'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import { defineComponent, h, ref } from 'vue'
import BFormRadio from './BFormRadio.vue'
import BFormRadioGroup from './BFormRadioGroup.vue'
import { radioGroupKey } from '../../utils/keys'
import type { RadioValue } from '../../types/RadioTypes'

describe('form-radio', () => {
  enableAutoUnmount(afterEach)

  it('tag is div', () => {
    const wrapper = mount(BFormRadio)
    expect(wrapper.element.tagName).toBe('DIV')
  })

  it('has class form-field if prop plain and prop button are false', () => {
    const wrapper = mount(BFormRadio, {
      props: { plain: false, button: false },
      slots: {
        default: 'radio',
      },
    })
    expect(wrapper.classes()).toContain('form-field')
    expect(wrapper.classes()).not.toContain('form-check')
  })

  it('does not have class form-field if prop plain and prop button are true', () => {
    const wrapper = mount(BFormRadio, {
      props: { plain: true, button: true },
    })
    expect(wrapper.classes()).not.toContain('form-field')
  })

  it('does not have class form-field if prop plain false and prop button true', () => {
    const wrapper = mount(BFormRadio, {
      props: { plain: false, button: true },
      slots: { default: 'foo' },
    })
    expect(wrapper.classes()).not.toContain('form-field')
  })

  it('does not have class form-field if prop plain true and prop button false', () => {
    const wrapper = mount(BFormRadio, {
      props: { plain: true, button: false },
      slots: { default: 'foo' },
    })
    expect(wrapper.classes()).not.toContain('form-field')
  })

  it('does not have class form-field if default slot is empty', () => {
    const wrapper = mount(BFormRadio)
    expect(wrapper.classes()).not.toContain('form-field')
  })

  it('input has class radio-{size} when prop size', () => {
    const wrapper = mount(BFormRadio, {
      props: { size: 'lg' },
    })
    expect(wrapper.get('input').classes()).toContain('radio-lg')
    expect(wrapper.classes()).not.toContain('form-control-lg')
  })

  it('does not have a size class when size is undefined (default)', () => {
    const wrapper = mount(BFormRadio)
    expect(wrapper.get('input').classes()).not.toContain('radio-sm')
    expect(wrapper.get('input').classes()).not.toContain('radio-lg')
  })

  it('has input element', () => {
    const wrapper = mount(BFormRadio)
    const $input = wrapper.find('input')
    expect($input.exists()).toBe(true)
  })

  it('input element has attr id', () => {
    const wrapper = mount(BFormRadio)
    const $input = wrapper.get('input')
    expect($input.attributes('id')).toBeDefined()
  })

  it('input element attr id contains content from prop id', () => {
    const wrapper = mount(BFormRadio, {
      props: { id: 'foobar' },
    })
    const $input = wrapper.get('input')
    expect($input.attributes('id')).toBe('foobar')
  })

  it('input element has attr type to be radio', () => {
    const wrapper = mount(BFormRadio)
    const $input = wrapper.get('input')
    expect($input.attributes('type')).toBe('radio')
  })

  it('input element has class radio when prop plain and prop button are false', () => {
    const wrapper = mount(BFormRadio, {
      props: { plain: false, button: false },
    })
    const $input = wrapper.get('input')
    expect($input.classes()).toContain('radio')
    expect($input.classes()).not.toContain('form-check-input')
  })

  it('input element does not have class radio when prop plain true and prop button false', () => {
    const wrapper = mount(BFormRadio, {
      props: { plain: true, button: false },
    })
    expect(wrapper.get('input').classes()).not.toContain('radio')
  })

  it('input element does not have class radio when prop plain false and prop button true', () => {
    const wrapper = mount(BFormRadio, {
      props: { plain: false, button: true },
    })
    expect(wrapper.get('input').classes()).not.toContain('radio')
  })

  it('input element does not have class radio when prop plain and prop button are true', () => {
    const wrapper = mount(BFormRadio, {
      props: { plain: true, button: true },
    })
    expect(wrapper.get('input').classes()).not.toContain('radio')
  })

  it('input element has class radio when prop plain and prop button are undefined', () => {
    const wrapper = mount(BFormRadio, {
      props: { plain: undefined, button: undefined },
    })
    expect(wrapper.get('input').classes()).toContain('radio')
  })

  it('renders label.btn.btn-check wrapping the input when prop button is true', () => {
    const wrapper = mount(BFormRadio, {
      props: { button: true },
      slots: { default: 'foo' },
    })
    expect(wrapper.element.tagName).toBe('LABEL')
    expect(wrapper.classes()).toContain('btn')
    expect(wrapper.classes()).toContain('btn-check')
    const $input = wrapper.get('input')
    expect($input.element.parentElement).toBe(wrapper.element)
    expect($input.classes()).not.toContain('btn-check')
    expect(wrapper.findAll('label')).toHaveLength(1)
  })

  it('does not render label.btn-check when prop button is false', () => {
    const wrapper = mount(BFormRadio, {
      props: { button: false },
    })
    expect(wrapper.element.tagName).toBe('DIV')
    expect(wrapper.find('.btn-check').exists()).toBe(false)
  })

  it('does not render label.btn-check when prop button is undefined', () => {
    const wrapper = mount(BFormRadio, {
      props: { button: undefined },
    })
    expect(wrapper.find('.btn-check').exists()).toBe(false)
  })

  it.each([
    { name: 'true', disabled: true, expected: '' },
    { name: 'false', disabled: false, expected: undefined },
    { name: 'undefined', disabled: undefined, expected: undefined },
  ])(
    'input element attr disabled is $expected when prop disabled is $name',
    ({ disabled, expected }) => {
      const wrapper = mount(BFormRadio, {
        props: { disabled },
      })
      const $input = wrapper.get('input')
      expect($input.attributes('disabled')).toBe(expected)
    },
  )

  it.each([
    { name: 'name and required true', props: { required: true, name: 'foo' }, expected: '' },
    {
      name: 'empty name and required true',
      props: { required: true, name: '' },
      expected: undefined,
    },
    {
      name: 'undefined name and required true',
      props: { required: true, name: undefined },
      expected: undefined,
    },
    {
      name: 'name and required false',
      props: { required: false, name: 'foo' },
      expected: undefined,
    },
    {
      name: 'name and required undefined',
      props: { required: undefined, name: 'foo' },
      expected: undefined,
    },
  ])('input element attr required is $expected with $name', ({ props, expected }) => {
    const wrapper = mount(BFormRadio, { props })
    const $input = wrapper.get('input')
    expect($input.attributes('required')).toBe(expected)
  })

  it('input element has attr name to be prop name', () => {
    const wrapper = mount(BFormRadio, {
      props: { name: 'foobar' },
    })
    const $input = wrapper.get('input')
    expect($input.attributes('name')).toBe('foobar')
  })

  it('input element has attr name is undefined when prop name undefined', () => {
    const wrapper = mount(BFormRadio, {
      props: { name: undefined },
    })
    const $input = wrapper.get('input')
    expect($input.attributes('name')).toBeUndefined()
  })

  it('input element has attr form to be prop form', () => {
    const wrapper = mount(BFormRadio, {
      props: { form: 'foobar' },
    })
    const $input = wrapper.get('input')
    expect($input.attributes('form')).toBe('foobar')
  })

  it('input element has attr form is undefined when prop form undefined', () => {
    const wrapper = mount(BFormRadio, {
      props: { form: undefined },
    })
    const $input = wrapper.get('input')
    expect($input.attributes('form')).toBeUndefined()
  })

  it('input element has attr aria-label to be prop ariaLabel', () => {
    const wrapper = mount(BFormRadio, {
      props: { ariaLabel: 'foobar' },
    })
    const $input = wrapper.get('input')
    expect($input.attributes('aria-label')).toBe('foobar')
  })

  it('input element has attr aria-label is undefined when prop ariaLabel undefined', () => {
    const wrapper = mount(BFormRadio, {
      props: { ariaLabel: undefined },
    })
    const $input = wrapper.get('input')
    expect($input.attributes('aria-label')).toBeUndefined()
  })

  it('input element has attr aria-labelledby to be prop ariaLabelledby', () => {
    const wrapper = mount(BFormRadio, {
      props: { ariaLabelledby: 'foobar' },
    })
    const $input = wrapper.get('input')
    expect($input.attributes('aria-labelledby')).toBe('foobar')
  })

  it('input element has attr aria-labelledby is undefined when prop ariaLabelledby undefined', () => {
    const wrapper = mount(BFormRadio, {
      props: { ariaLabelledby: undefined },
    })
    const $input = wrapper.get('input')
    expect($input.attributes('aria-labelledby')).toBeUndefined()
  })

  it('input element has attr value to be prop value', () => {
    const wrapper = mount(BFormRadio, {
      props: { value: 'foobar' },
    })
    const $input = wrapper.get('input')
    expect($input.attributes('value')).toBe('foobar')
  })

  it('input element has attr value to be true when value is undefined', () => {
    const wrapper = mount(BFormRadio, {
      props: { value: undefined },
    })
    const $input = wrapper.get('input')
    expect($input.attributes('value')).toBe('true')
  })

  it('input element aria-required when prop name and prop required true', () => {
    const wrapper = mount(BFormRadio, {
      props: { name: 'foo', required: true },
    })
    const $input = wrapper.get('input')
    expect($input.attributes('aria-required')).toBe('true')
  })

  it('input element does not have aria-required when prop name is empty string and prop required true', () => {
    const wrapper = mount(BFormRadio, {
      props: { name: '', required: true },
    })
    const $input = wrapper.get('input')
    expect($input.attributes('aria-required')).toBeUndefined()
  })

  it('input element does not have aria-required when prop name and prop required false', () => {
    const wrapper = mount(BFormRadio, {
      props: { name: 'foo', required: false },
    })
    const $input = wrapper.get('input')
    expect($input.attributes('aria-required')).toBeUndefined()
  })

  it('has child label by default', () => {
    const wrapper = mount(BFormRadio)
    const $label = wrapper.find('label')
    expect($label.exists()).toBe(true)
  })

  it('does not have child label when prop plain is true', () => {
    const wrapper = mount(BFormRadio, {
      props: { plain: true },
    })
    const $label = wrapper.find('label')
    expect($label.exists()).toBe(false)
  })

  it('has child label when prop plain is false', () => {
    const wrapper = mount(BFormRadio, {
      props: { plain: false },
    })
    const $label = wrapper.find('label')
    expect($label.exists()).toBe(true)
  })

  it('has child label when prop plain is false but has default slot', () => {
    const wrapper = mount(BFormRadio, {
      props: { plain: false },
      slots: { default: 'foobar' },
    })
    const $label = wrapper.find('label')
    expect($label.exists()).toBe(true)
  })

  it('has child label when prop plain is true but has default slot', () => {
    const wrapper = mount(BFormRadio, {
      props: { plain: true },
      slots: { default: 'foobar' },
    })
    const $label = wrapper.find('label')
    expect($label.exists()).toBe(true)
  })

  it('child label has attr for to be defined by default', () => {
    const wrapper = mount(BFormRadio, {
      props: { plain: false },
    })
    const $label = wrapper.get('label')
    expect($label.attributes('for')).toBeDefined()
  })

  it('child label has attr for is prop id', () => {
    const wrapper = mount(BFormRadio, {
      props: { plain: false, id: 'foobar' },
    })
    const $label = wrapper.get('label')
    expect($label.attributes('for')).toBe('foobar')
  })

  it('child label attr for is same as input id', () => {
    const wrapper = mount(BFormRadio, {
      props: { plain: false },
    })
    const $label = wrapper.get('label')
    const $input = wrapper.get('input')
    const $labelFor = $label.attributes('for')
    const $inputId = $input.attributes('id')
    expect($labelFor).toBe($inputId)
  })

  it('child label does not have class focus by default', () => {
    const wrapper = mount(BFormRadio, {
      props: { plain: false },
    })
    const $label = wrapper.get('label')
    expect($label.classes()).not.toContain('focus')
  })

  it('child label removes class focus when input is blurred after focus', async () => {
    const wrapper = mount(BFormRadio, {
      props: { plain: false },
    })
    const $label = wrapper.get('label')
    const $input = wrapper.get('input')
    await $input.trigger('focus')
    await $input.trigger('blur')
    expect($label.classes()).not.toContain('focus')
  })

  it('child label has no class when prop plain and prop button are false', () => {
    const wrapper = mount(BFormRadio, {
      props: { plain: false, button: false },
    })
    const $label = wrapper.get('label')
    expect($label.classes()).toHaveLength(0)
  })

  it('child label does not have class form-check-label when prop plain true and prop button false', () => {
    const wrapper = mount(BFormRadio, {
      props: { plain: true, button: false },
      slots: { default: 'foo' },
    })
    const $label = wrapper.get('label')
    expect($label.classes()).not.toContain('form-check-label')
  })

  it('child label does not have class form-check-label when prop plain false and prop button true', () => {
    const wrapper = mount(BFormRadio, {
      props: { plain: false, button: true },
      slots: { default: 'foo' },
    })
    const $label = wrapper.get('label')
    expect($label.classes()).not.toContain('form-check-label')
  })

  it('child label does not have class form-check-label when prop plain and prop button are true', () => {
    const wrapper = mount(BFormRadio, {
      props: { plain: true, button: true },
      slots: { default: 'foo' },
    })
    const $label = wrapper.get('label')
    expect($label.classes()).not.toContain('form-check-label')
  })

  it('child label has class btn when prop button', () => {
    const wrapper = mount(BFormRadio, {
      props: { button: true, plain: false },
    })
    const $label = wrapper.get('label')
    expect($label.classes()).toContain('btn')
  })

  it('child label does not have class btn when prop button false', () => {
    const wrapper = mount(BFormRadio, {
      props: { button: false, plain: false },
    })
    const $label = wrapper.get('label')
    expect($label.classes()).not.toContain('btn')
  })

  it('child label has class btn-{type} when prop button and prop buttonVariant', () => {
    const wrapper = mount(BFormRadio, {
      props: { button: true, buttonColor: { theme: 'danger' }, plain: false },
    })
    const $label = wrapper.get('label')
    expect($label.classes()).toContain('theme-danger')
  })

  it('child label does not have class btn-{type} when prop button false and prop buttonVariant', () => {
    const wrapper = mount(BFormRadio, {
      props: { button: false, buttonColor: { theme: 'danger' }, plain: false },
    })
    const $label = wrapper.get('label')
    expect($label.classes()).not.toContain('theme-danger')
  })

  it('child label does not have class btn-{type} when prop button true and prop buttonVariant undefined', () => {
    const wrapper = mount(BFormRadio, {
      props: { button: true, buttonVariant: undefined, plain: false },
    })
    const $label = wrapper.get('label')
    expect($label.classes()).not.toContain('btn-undefined')
  })

  it('child label has class btn-{type} when prop button and prop size', () => {
    const wrapper = mount(BFormRadio, {
      props: { button: true, size: 'lg', plain: false },
    })
    const $label = wrapper.get('label')
    expect($label.classes()).toContain('btn-lg')
  })

  it('child label does not have class btn-{type} when prop button false and prop size', () => {
    const wrapper = mount(BFormRadio, {
      props: { button: false, size: 'lg', plain: false },
    })
    const $label = wrapper.get('label')
    expect($label.classes()).not.toContain('btn-lg')
  })

  it('child label does not have class btn-{type} when prop button true and prop size undefined', () => {
    const wrapper = mount(BFormRadio, {
      props: { button: true, size: undefined, plain: false },
    })
    const $label = wrapper.get('label')
    expect($label.classes()).not.toContain('btn-undefined')
  })

  it('child label does not have a btn size class when prop button true and size is undefined (default)', () => {
    const wrapper = mount(BFormRadio, {
      props: { button: true, plain: false },
    })
    const $label = wrapper.get('label')
    expect($label.classes()).not.toContain('btn-md')
    expect($label.classes()).not.toContain('btn-sm')
    expect($label.classes()).not.toContain('btn-lg')
  })

  it('child label has class active when value and modelValue are not the same', () => {
    const wrapper = mount(BFormRadio, {
      props: { plain: false, value: 'foo1', modelValue: 'foo' },
    })
    const $label = wrapper.get('label')
    expect($label.classes()).not.toContain('active')
  })

  it('child label renders default slot', () => {
    const wrapper = mount(BFormRadio, {
      slots: { default: 'foobar' },
    })
    const $label = wrapper.get('label')
    expect($label.text()).toBe('foobar')
  })

  describe('prop inheritance from parent group', () => {
    it('inherits buttonVariant from parent when not explicitly set', () => {
      const wrapper = mount(BFormRadioGroup, {
        props: {
          buttonColor: { theme: 'primary' },
          buttons: true,
        },
        slots: {
          default: '<BFormRadio value="1">Radio 1</BFormRadio>',
          option: () => {},
        },
        global: {
          components: { BFormRadio },
        },
      })
      const $radio = wrapper.findComponent(BFormRadio)
      const $label = $radio.get('label')
      expect($label.classes()).toContain('theme-primary')
      expect($label.classes()).not.toContain('theme-secondary')
    })

    it('child buttonVariant overrides parent buttonVariant when explicitly set', () => {
      const wrapper = mount(BFormRadioGroup, {
        props: {
          buttonColor: { theme: 'primary' },
          buttons: true,
        },
        slots: {
          default: '<BFormRadio value="1" :button-color="{theme: \'danger\'}">Radio 1</BFormRadio>',
          option: () => {},
        },
        global: {
          components: { BFormRadio },
        },
      })
      const $radio = wrapper.findComponent(BFormRadio)
      const $label = $radio.get('label')
      expect($label.classes()).toContain('theme-danger')
      expect($label.classes()).not.toContain('theme-primary')
    })

    it('inherits size from parent when not explicitly set', () => {
      const wrapper = mount(BFormRadioGroup, {
        props: {
          size: 'lg',
        },
        slots: {
          default: '<BFormRadio value="1">Radio 1</BFormRadio>',
          option: () => {},
        },
        global: {
          components: { BFormRadio },
        },
      })
      const $radio = wrapper.findComponent(BFormRadio)
      expect($radio.get('input').classes()).toContain('radio-lg')
    })

    it('child size overrides parent size when explicitly set', () => {
      const wrapper = mount(BFormRadioGroup, {
        props: {
          size: 'lg',
        },
        slots: {
          default: '<BFormRadio value="1" size="sm">Radio 1</BFormRadio>',
          option: () => {},
        },
        global: {
          components: { BFormRadio },
        },
      })
      const $radio = wrapper.findComponent(BFormRadio)
      expect($radio.get('input').classes()).toContain('radio-sm')
      expect($radio.get('input').classes()).not.toContain('radio-lg')
    })

    it('inherits state from parent when not explicitly set', () => {
      const wrapper = mount(BFormRadioGroup, {
        props: {
          state: false,
        },
        slots: {
          default: '<BFormRadio value="1">Radio 1</BFormRadio>',
          option: () => {},
        },
        global: {
          components: { BFormRadio },
        },
      })
      const $radio = wrapper.findComponent(BFormRadio)
      const $input = $radio.get('input')
      expect($input.classes()).toContain('is-invalid')
    })

    it('child state overrides parent state when explicitly set', () => {
      const wrapper = mount(BFormRadioGroup, {
        props: {
          state: false,
        },
        slots: {
          default: '<BFormRadio value="1" :state="true">Radio 1</BFormRadio>',
          option: () => {},
        },
        global: {
          components: { BFormRadio },
        },
      })
      const $radio = wrapper.findComponent(BFormRadio)
      const $input = $radio.get('input')
      expect($input.classes()).toContain('is-valid')
      expect($input.classes()).not.toContain('is-invalid')
    })

    it('inherits button prop from parent when not explicitly set', () => {
      const wrapper = mount(BFormRadioGroup, {
        props: {
          buttons: true,
        },
        slots: {
          default: '<BFormRadio value="1">Radio 1</BFormRadio>',
          option: () => {},
        },
        global: {
          components: { BFormRadio },
        },
      })
      const $radio = wrapper.findComponent(BFormRadio)
      expect($radio.element.tagName).toBe('LABEL')
      expect($radio.classes()).toContain('btn-check')
    })

    it('child can explicitly set button=false to override parent button=true', () => {
      const wrapper = mount(BFormRadioGroup, {
        props: {
          buttons: true,
        },
        slots: {
          default: '<BFormRadio value="1" :button="false">Radio 1</BFormRadio>',
          option: () => {},
        },
        global: {
          components: { BFormRadio },
        },
      })
      const $radio = wrapper.findComponent(BFormRadio)
      const $input = $radio.get('input')
      expect($radio.classes()).not.toContain('btn-check')
      expect($input.classes()).toContain('radio')
    })

    it('inherits plain prop from parent when not explicitly set', () => {
      const wrapper = mount(BFormRadioGroup, {
        props: {
          plain: true,
        },
        slots: {
          default: '<BFormRadio value="1">Radio 1</BFormRadio>',
          option: () => {},
        },
        global: {
          components: { BFormRadio },
        },
      })
      const $radio = wrapper.findComponent(BFormRadio)
      expect($radio.classes()).not.toContain('form-field')
    })

    it('child can explicitly set plain=false to override parent plain=true', () => {
      const wrapper = mount(BFormRadioGroup, {
        props: {
          plain: true,
        },
        slots: {
          default: '<BFormRadio value="1" :plain="false">Radio 1</BFormRadio>',
          option: () => {},
        },
        global: {
          components: { BFormRadio },
        },
      })
      const $radio = wrapper.findComponent(BFormRadio)
      expect($radio.classes()).toContain('form-field')
    })

    it('uses default values when neither parent nor child provide value', () => {
      const wrapper = mount(BFormRadioGroup, {
        props: {
          buttons: true,
        },
        slots: {
          default: '<BFormRadio value="1">Radio 1</BFormRadio>',
          option: () => {},
        },
        global: {
          components: { BFormRadio },
        },
      })
      const $radio = wrapper.findComponent(BFormRadio)
      const $label = $radio.get('label')
      // Default buttonVariant should be 'secondary'
      expect($label.classes()).toContain('theme-secondary')
      // Default size is undefined which doesn't add a class
      expect($label.classes()).not.toContain('btn-sm')
      expect($label.classes()).not.toContain('btn-lg')
    })
  })

  describe('model behavior', () => {
    it('emits update:modelValue with value when clicked', async () => {
      const wrapper = mount(BFormRadio, {
        props: { modelValue: undefined, value: 'foo' },
        attachTo: document.body,
      })
      await wrapper.find('input').setValue()
      expect(wrapper.emitted('update:modelValue')).toBeDefined()
      expect(wrapper.emitted('update:modelValue')?.length).toBe(1)
      expect(wrapper.emitted('update:modelValue')?.[0][0]).toBe('foo')
    })

    it('emits update:modelValue with default value true when no value prop', async () => {
      const wrapper = mount(BFormRadio, {
        props: { modelValue: undefined },
        attachTo: document.body,
      })
      await wrapper.find('input').setValue()
      expect(wrapper.emitted('update:modelValue')).toBeDefined()
      expect(wrapper.emitted('update:modelValue')?.[0][0]).toBe(true)
    })

    it('radio is checked when modelValue matches value', () => {
      const wrapper = mount(BFormRadio, {
        props: { modelValue: 'foo', value: 'foo' },
      })
      const $input = wrapper.get('input')
      expect(($input.element as HTMLInputElement).checked).toBe(true)
    })

    it('radio is not checked when modelValue does not match value', () => {
      const wrapper = mount(BFormRadio, {
        props: { modelValue: 'bar', value: 'foo' },
      })
      const $input = wrapper.get('input')
      expect(($input.element as HTMLInputElement).checked).toBe(false)
    })

    it('radio becomes checked when modelValue changes to match value', async () => {
      const wrapper = mount(BFormRadio, {
        props: { modelValue: 'bar', value: 'foo' },
      })
      const $input = wrapper.get('input')
      expect(($input.element as HTMLInputElement).checked).toBe(false)
      await wrapper.setProps({ modelValue: 'foo' })
      expect(($input.element as HTMLInputElement).checked).toBe(true)
    })
  })

  describe('state validation classes on input', () => {
    it.each([
      { state: true, valid: true, invalid: false },
      { state: false, valid: false, invalid: true },
      { state: null, valid: false, invalid: false },
      { state: undefined, valid: false, invalid: false },
    ])('input validation classes when state is $state', ({ state, valid, invalid }) => {
      const wrapper = mount(BFormRadio, {
        props: { state },
      })
      const $input = wrapper.get('input')
      expect($input.classes().includes('is-valid')).toBe(valid)
      expect($input.classes().includes('is-invalid')).toBe(invalid)
    })
  })

  describe('exposed methods', () => {
    it('exposes element ref', () => {
      const wrapper = mount(BFormRadio, {
        attachTo: document.body,
      })
      expect(wrapper.vm.element).toBeDefined()
    })

    it('exposes focus method', () => {
      const wrapper = mount(BFormRadio, {
        attachTo: document.body,
      })
      expect(typeof wrapper.vm.focus).toBe('function')
    })

    it('exposes blur method', () => {
      const wrapper = mount(BFormRadio, {
        attachTo: document.body,
      })
      expect(typeof wrapper.vm.blur).toBe('function')
    })
  })

  describe('radio group injection', () => {
    it('inherits disabled from injected parent group', () => {
      const wrapper = mount(BFormRadio, {
        props: { value: 'a' },
        slots: { default: 'A' },
        global: {
          provide: {
            [radioGroupKey as symbol]: {
              modelValue: ref<RadioValue>(null),
              buttonVariant: ref('solid'),
              buttonColor: ref({ theme: 'secondary' as const }),
              form: ref(undefined),
              name: ref('test-group'),
              state: ref(undefined),
              plain: ref(false),
              size: ref(undefined),
              required: ref(false),
              buttons: ref(false),
              disabled: ref(true),
            },
          },
        },
      })
      const $input = wrapper.get('input')
      expect($input.attributes('disabled')).toBe('')
    })

    it('inherits name from injected parent group', () => {
      const wrapper = mount(BFormRadio, {
        props: { value: 'a' },
        slots: { default: 'A' },
        global: {
          provide: {
            [radioGroupKey as symbol]: {
              modelValue: ref<RadioValue>(null),
              buttonVariant: ref('solid'),
              buttonColor: ref({ theme: 'secondary' as const }),
              form: ref(undefined),
              name: ref('parent-name'),
              state: ref(undefined),
              plain: ref(false),
              size: ref(undefined),
              required: ref(false),
              buttons: ref(false),
              disabled: ref(false),
            },
          },
        },
      })
      const $input = wrapper.get('input')
      expect($input.attributes('name')).toBe('parent-name')
    })

    it('inherits form from injected parent group', () => {
      const wrapper = mount(BFormRadio, {
        props: { value: 'a' },
        slots: { default: 'A' },
        global: {
          provide: {
            [radioGroupKey as symbol]: {
              modelValue: ref<RadioValue>(null),
              buttonVariant: ref('solid'),
              buttonColor: ref({ theme: 'secondary' as const }),
              form: ref('parent-form'),
              name: ref('test-group'),
              state: ref(undefined),
              plain: ref(false),
              size: ref(undefined),
              required: ref(false),
              buttons: ref(false),
              disabled: ref(false),
            },
          },
        },
      })
      const $input = wrapper.get('input')
      expect($input.attributes('form')).toBe('parent-form')
    })

    it('inherits required from injected parent group', () => {
      const wrapper = mount(BFormRadio, {
        props: { value: 'a' },
        slots: { default: 'A' },
        global: {
          provide: {
            [radioGroupKey as symbol]: {
              modelValue: ref<RadioValue>(null),
              buttonVariant: ref('solid'),
              buttonColor: ref({ theme: 'secondary' as const }),
              form: ref(undefined),
              name: ref('test-group'),
              state: ref(undefined),
              plain: ref(false),
              size: ref(undefined),
              required: ref(true),
              buttons: ref(false),
              disabled: ref(false),
            },
          },
        },
      })
      const $input = wrapper.get('input')
      expect($input.attributes('required')).toBe('')
    })

    it('child prop overrides parent name when explicitly set', () => {
      const wrapper = mount(BFormRadio, {
        props: { value: 'a', name: 'child-name' },
        slots: { default: 'A' },
        global: {
          provide: {
            [radioGroupKey as symbol]: {
              modelValue: ref<RadioValue>(null),
              buttonVariant: ref('solid'),
              buttonColor: ref({ theme: 'secondary' as const }),
              form: ref(undefined),
              name: ref('parent-name'),
              state: ref(undefined),
              plain: ref(false),
              size: ref(undefined),
              required: ref(false),
              buttons: ref(false),
              disabled: ref(false),
            },
          },
        },
      })
      const $input = wrapper.get('input')
      expect($input.attributes('name')).toBe('child-name')
    })

    it('child prop overrides parent form when explicitly set', () => {
      const wrapper = mount(BFormRadio, {
        props: { value: 'a', form: 'child-form' },
        slots: { default: 'A' },
        global: {
          provide: {
            [radioGroupKey as symbol]: {
              modelValue: ref<RadioValue>(null),
              buttonVariant: ref('solid'),
              buttonColor: ref({ theme: 'secondary' as const }),
              form: ref('parent-form'),
              name: ref('test-group'),
              state: ref(undefined),
              plain: ref(false),
              size: ref(undefined),
              required: ref(false),
              buttons: ref(false),
              disabled: ref(false),
            },
          },
        },
      })
      const $input = wrapper.get('input')
      expect($input.attributes('form')).toBe('child-form')
    })

    it('uses parent modelValue when in a group', () => {
      const parentModelValue = ref<RadioValue>('a')
      const wrapper = mount(BFormRadio, {
        props: { value: 'a' },
        slots: { default: 'A' },
        global: {
          provide: {
            [radioGroupKey as symbol]: {
              modelValue: parentModelValue,
              buttonVariant: ref('solid'),
              buttonColor: ref({ theme: 'secondary' as const }),
              form: ref(undefined),
              name: ref('test-group'),
              state: ref(undefined),
              plain: ref(false),
              size: ref(undefined),
              required: ref(false),
              buttons: ref(false),
              disabled: ref(false),
            },
          },
        },
      })
      const $input = wrapper.get('input')
      expect(($input.element as HTMLInputElement).checked).toBe(true)
    })

    it('radio is unchecked when value is not parent modelValue', () => {
      const parentModelValue = ref<RadioValue>('b')
      const wrapper = mount(BFormRadio, {
        props: { value: 'a' },
        slots: { default: 'A' },
        global: {
          provide: {
            [radioGroupKey as symbol]: {
              modelValue: parentModelValue,
              buttonVariant: ref('solid'),
              buttonColor: ref({ theme: 'secondary' as const }),
              form: ref(undefined),
              name: ref('test-group'),
              state: ref(undefined),
              plain: ref(false),
              size: ref(undefined),
              required: ref(false),
              buttons: ref(false),
              disabled: ref(false),
            },
          },
        },
      })
      const $input = wrapper.get('input')
      expect(($input.element as HTMLInputElement).checked).toBe(false)
    })
  })

  describe('attrs forwarding', () => {
    it('forwards extra attributes to input element', () => {
      const wrapper = mount(BFormRadio, {
        attrs: { 'data-custom': 'test' },
      })
      const $input = wrapper.get('input')
      expect($input.attributes('data-custom')).toBe('test')
    })
  })

  describe('v6 color, description and card', () => {
    it('renders the color as a .theme-* class on the input', () => {
      const wrapper = mount(BFormRadio, {
        props: { id: 'c1', color: { theme: 'success' } },
        slots: { default: 'Label' },
      })
      expect(wrapper.get('input').classes()).toContain('theme-success')
    })

    it('lays out a description in .form-field-content with .form-text', () => {
      const wrapper = mount(BFormRadio, {
        props: { id: 'c1', description: 'More about it' },
        slots: { default: 'Label' },
      })
      const content = wrapper.get('.form-field > .form-field-content')
      expect(content.get('label').attributes('for')).toBe('c1')
      const text = content.get('.form-text')
      expect(text.text()).toBe('More about it')
      expect(text.attributes('id')).toBe('c1-description')
      expect(wrapper.get('input').attributes('aria-describedby')).toBe('c1-description')
    })

    it('takes the description from its slot', () => {
      const wrapper = mount(BFormRadio, {
        props: { id: 'c1' },
        slots: { default: 'Label', description: '<em>Slot text</em>' },
      })
      expect(wrapper.get('.form-field-content .form-text em').text()).toBe('Slot text')
    })

    it('has no description markup without one', () => {
      const wrapper = mount(BFormRadio, { props: { id: 'c1' }, slots: { default: 'Label' } })
      expect(wrapper.find('.form-field-content').exists()).toBe(false)
      expect(wrapper.get('input').attributes('aria-describedby')).toBeUndefined()
    })

    it('renders .form-field-card with card', () => {
      const wrapper = mount(BFormRadio, { props: { card: true }, slots: { default: 'Label' } })
      expect(wrapper.classes()).toEqual(['form-field', 'form-field-card'])
    })
  })

  // Slots are not reactive: the slot checks must run during render to follow a parent that adds or
  // removes the default slot after mount (`<template v-if="…" #default>`)
  describe('default slot added or removed after mount', () => {
    const Parent = defineComponent({
      props: {
        show: { type: Boolean, default: false },
        plain: { type: Boolean, default: false },
        button: { type: Boolean, default: false },
        card: { type: Boolean, default: false },
        inGroup: { type: Boolean, default: false },
      },
      setup(props) {
        return () => {
          const check = h(
            BFormRadio,
            { plain: props.plain, button: props.button, card: props.card, value: 'a' },
            props.show ? { default: () => 'Label' } : {},
          )
          return props.inGroup ? h(BFormRadioGroup, null, { default: () => check }) : check
        }
      },
    })
    const root = (wrapper: ReturnType<typeof mount>) => wrapper.findComponent(BFormRadio)

    it('adds and removes .form-field and .form-field-card with the slot', async () => {
      const wrapper = mount(Parent, { props: { card: true } })
      expect(root(wrapper).classes()).toEqual([])
      await wrapper.setProps({ show: true })
      expect(root(wrapper).classes()).toEqual(['form-field', 'form-field-card'])
      expect(root(wrapper).get('label').text()).toBe('Label')
      await wrapper.setProps({ show: false })
      expect(root(wrapper).classes()).toEqual([])
      expect(root(wrapper).get('label').text()).toBe('')
    })

    it('starts with the slot and drops .form-field when it is removed', async () => {
      const wrapper = mount(Parent, { props: { show: true } })
      expect(root(wrapper).classes()).toEqual(['form-field'])
      await wrapper.setProps({ show: false })
      expect(root(wrapper).classes()).toEqual([])
    })

    it('adds and removes the label in plain mode', async () => {
      const wrapper = mount(Parent, { props: { plain: true } })
      expect(root(wrapper).find('label').exists()).toBe(false)
      await wrapper.setProps({ show: true })
      expect(root(wrapper).get('label').text()).toBe('Label')
      expect(root(wrapper).classes()).toEqual([])
      await wrapper.setProps({ show: false })
      expect(root(wrapper).find('label').exists()).toBe(false)
    })

    it('keeps button mode classes when the slot changes', async () => {
      const wrapper = mount(Parent, { props: { button: true } })
      const before = root(wrapper).classes()
      expect(before).toContain('btn-check')
      await wrapper.setProps({ show: true })
      expect(root(wrapper).classes()).toEqual(before)
      expect(root(wrapper).text()).toBe('Label')
    })

    it('follows the slot inside a group', async () => {
      const wrapper = mount(Parent, { props: { inGroup: true } })
      expect(root(wrapper).classes()).toEqual([])
      await wrapper.setProps({ show: true })
      expect(root(wrapper).classes()).toEqual(['form-field'])
      await wrapper.setProps({ show: false })
      expect(root(wrapper).classes()).toEqual([])
    })
  })

  it('plain mode without a label still renders the description it points to', () => {
    const wrapper = mount(BFormRadio, {
      props: { plain: true, description: 'Details', ariaLabel: 'Name' },
    })
    const describedby = wrapper.get('input').attributes('aria-describedby')
    expect(describedby).toBeTruthy()
    const description = wrapper.get('.form-text')
    expect(description.attributes('id')).toBe(describedby)
    expect(description.text()).toBe('Details')
    expect(wrapper.find('label').exists()).toBe(false)
  })
})
