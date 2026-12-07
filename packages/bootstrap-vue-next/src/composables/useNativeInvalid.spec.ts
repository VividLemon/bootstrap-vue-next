import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vite-plus/test'
import { h } from 'vue'
import BForm from '../components/BForm/BForm.vue'
import BFormInput from '../components/BFormInput/BFormInput.vue'
import BFormSelect from '../components/BFormSelect/BFormSelect.vue'

const mountForm = async (validate: boolean | 'valid', inputProps: Record<string, unknown> = {}) => {
  const wrapper = mount(BForm, {
    props: { validate },
    slots: {
      default: () => [
        h(BFormInput, { id: 'name', required: true, ...inputProps }),
        h(BFormSelect, { id: 'pick', required: true, options: ['', 'a'] }),
      ],
    },
    attachTo: document.body,
  })
  // The listeners attach once the controls are mounted
  await flushPromises()
  return wrapper
}

const input = () => document.getElementById('name') as HTMLInputElement

describe('aria-invalid from native validation in a BForm with validate', () => {
  enableAutoUnmount(afterEach)

  it('stays unset before any interaction', async () => {
    await mountForm(true)
    expect(input().hasAttribute('aria-invalid')).toBe(false)
  })

  it('marks a control the browser reports invalid on submit, and every invalid one', async () => {
    const wrapper = await mountForm(true)
    ;(wrapper.element as HTMLFormElement).checkValidity()
    await flushPromises()
    expect(input().getAttribute('aria-invalid')).toBe('true')
    expect(document.getElementById('pick')?.getAttribute('aria-invalid')).toBe('true')
  })

  it('runs validation on submit of a novalidate form', async () => {
    const wrapper = mount(BForm, {
      props: { validate: true, novalidate: true },
      slots: { default: () => [h(BFormInput, { id: 'name', required: true })] },
      attachTo: document.body,
    })
    await flushPromises()
    wrapper.element.dispatchEvent(new Event('submit', { cancelable: true }))
    await flushPromises()
    expect(input().getAttribute('aria-invalid')).toBe('true')
  })

  it('marks on blur while invalid and clears on input once fixed', async () => {
    await mountForm(true)
    input().dispatchEvent(new Event('blur'))
    await flushPromises()
    expect(input().getAttribute('aria-invalid')).toBe('true')
    input().value = 'Jane'
    input().dispatchEvent(new Event('input'))
    await flushPromises()
    expect(input().hasAttribute('aria-invalid')).toBe(false)
  })

  it('clears on form reset', async () => {
    const wrapper = await mountForm(true)
    input().dispatchEvent(new Event('blur'))
    await flushPromises()
    wrapper.element.dispatchEvent(new Event('reset'))
    await flushPromises()
    expect(input().hasAttribute('aria-invalid')).toBe(false)
  })

  it("lets the control's own non-null state win", async () => {
    await mountForm(true, { state: true })
    input().dispatchEvent(new Event('blur'))
    await flushPromises()
    expect(input().hasAttribute('aria-invalid')).toBe(false)
  })

  it('does nothing without validate', async () => {
    await mountForm(false)
    input().dispatchEvent(new Event('blur'))
    await flushPromises()
    expect(input().hasAttribute('aria-invalid')).toBe(false)
  })

  it('does nothing outside a BForm', async () => {
    const wrapper = mount(BFormInput, { props: { required: true }, attachTo: document.body })
    await flushPromises()
    wrapper.element.dispatchEvent(new Event('blur'))
    await flushPromises()
    expect(wrapper.attributes('aria-invalid')).toBeUndefined()
  })
})
