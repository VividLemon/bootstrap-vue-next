import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vite-plus/test'
import BTimeRangeField from './BTimeRangeField.vue'

describe('bTimeRangeField', () => {
  enableAutoUnmount(afterEach)

  it('renders with form-control class', () => {
    const wrapper = mount(BTimeRangeField)
    expect(wrapper.classes()).toContain('form-control')
    expect(wrapper.classes()).toContain('b-time-range-field')
  })

  it('renders time range segments', () => {
    const wrapper = mount(BTimeRangeField)
    const segments = wrapper.findAll('.b-time-range-field-segment, .b-time-range-field-literal')
    expect(segments.length).toBeGreaterThan(0)
  })

  it('renders a separator between start and end segments', () => {
    const wrapper = mount(BTimeRangeField)
    const separator = wrapper.find('.b-time-range-field-separator')
    expect(separator.exists()).toBe(true)
  })

  it.each([
    { name: 'disabled', props: { disabled: true }, expectedClass: 'disabled' },
    { name: 'readonly', props: { readonly: true }, expectedClass: 'readonly' },
    { name: 'valid', props: { state: true }, expectedClass: 'is-valid' },
    { name: 'invalid', props: { state: false }, expectedClass: 'is-invalid' },
  ])('applies $expectedClass class for $name state', ({ props, expectedClass }) => {
    const wrapper = mount(BTimeRangeField, { props })
    expect(wrapper.classes()).toContain(expectedClass)
  })

  it.each([
    { name: 'small', size: 'sm', expectedClass: 'form-control-sm' },
    { name: 'large', size: 'lg', expectedClass: 'form-control-lg' },
    { name: 'undefined', size: undefined, expectedClass: undefined },
  ])('handles $name size', ({ size, expectedClass }) => {
    const wrapper = mount(BTimeRangeField, { props: { size } })
    for (const sizeClass of ['form-control-sm', 'form-control-lg']) {
      expect(wrapper.classes().includes(sizeClass)).toBe(sizeClass === expectedClass)
    }
  })

  it('passes id prop to the underlying TimeRangeFieldRoot', () => {
    const wrapper = mount(BTimeRangeField, {
      props: { id: 'my-time-range-field' },
    })
    expect(wrapper.html()).toContain('my-time-range-field')
  })

  it('passes disabled attribute to root element', () => {
    const wrapper = mount(BTimeRangeField, {
      props: { disabled: true },
    })
    expect(wrapper.attributes('data-disabled')).toBeDefined()
  })

  it('passes readonly attribute to root element', () => {
    const wrapper = mount(BTimeRangeField, {
      props: { readonly: true },
    })
    expect(wrapper.attributes('data-readonly')).toBeDefined()
  })
})
