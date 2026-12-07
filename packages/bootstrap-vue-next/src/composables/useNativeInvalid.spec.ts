import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vite-plus/test'
import { h } from 'vue'
import BForm from '../components/BForm/BForm.vue'
import BFormInput from '../components/BFormInput/BFormInput.vue'
import BFormSelect from '../components/BFormSelect/BFormSelect.vue'
import BFormCheckbox from '../components/BFormCheckbox/BFormCheckbox.vue'
import BFormCheckboxGroup from '../components/BFormCheckbox/BFormCheckboxGroup.vue'
import BFormRadio from '../components/BFormRadio/BFormRadio.vue'
import BFormRadioGroup from '../components/BFormRadio/BFormRadioGroup.vue'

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

enableAutoUnmount(afterEach)

describe('aria-invalid from native validation in a BForm with validate', () => {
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

describe('aria-invalid for checkboxes and radios in a BForm with validate', () => {
  const mountChecks = async (children: () => ReturnType<typeof h>[]) => {
    const wrapper = mount(BForm, {
      props: { validate: true, novalidate: true },
      slots: { default: children },
      attachTo: document.body,
    })
    await flushPromises()
    return wrapper
  }
  const submit = async (wrapper: ReturnType<typeof mount>) => {
    wrapper.element.dispatchEvent(new Event('submit', { cancelable: true }))
    await flushPromises()
  }
  const el = (id: string) => document.getElementById(id) as HTMLInputElement

  it('marks a required checkbox on submit and clears it once checked', async () => {
    const wrapper = await mountChecks(() => [
      h(BFormCheckbox, { id: 'agree', name: 'agree', required: true }, () => 'Agree'),
    ])
    expect(el('agree').hasAttribute('aria-invalid')).toBe(false)
    await submit(wrapper)
    expect(el('agree').getAttribute('aria-invalid')).toBe('true')
    el('agree').click()
    await flushPromises()
    expect(el('agree').hasAttribute('aria-invalid')).toBe(false)
    wrapper.element.dispatchEvent(new Event('reset'))
    await flushPromises()
    expect(el('agree').hasAttribute('aria-invalid')).toBe(false)
  })

  it("lets a checkbox's non-null state win", async () => {
    const wrapper = await mountChecks(() => [
      h(BFormCheckbox, { id: 'agree', name: 'agree', required: true, state: true }, () => 'Agree'),
    ])
    await submit(wrapper)
    expect(el('agree').hasAttribute('aria-invalid')).toBe(false)
  })

  it('marks each required checkbox of a checkbox group on its input', async () => {
    const wrapper = await mountChecks(() => [
      h(BFormCheckboxGroup, { id: 'cg', name: 'cg', required: true, options: ['a', 'b'] }),
    ])
    await submit(wrapper)
    const inputs = Array.from(document.querySelectorAll<HTMLInputElement>('#cg input'))
    expect(inputs.every((i) => i.getAttribute('aria-invalid') === 'true')).toBe(true)
    expect(el('cg').hasAttribute('aria-invalid')).toBe(false)
  })

  it('marks a required radio group on the radiogroup, not on the radios', async () => {
    const wrapper = await mountChecks(() => [
      h(BFormRadioGroup, { id: 'rg', name: 'rg', required: true, options: ['a', 'b'] }),
    ])
    await submit(wrapper)
    expect(el('rg').getAttribute('aria-invalid')).toBe('true')
    const radios = Array.from(document.querySelectorAll<HTMLInputElement>('#rg input'))
    expect(radios.some((r) => r.hasAttribute('aria-invalid'))).toBe(false)
    radios[1]!.click()
    await flushPromises()
    expect(el('rg').hasAttribute('aria-invalid')).toBe(false)
  })

  it('marks a radio group left by focus while invalid', async () => {
    await mountChecks(() => [
      h(BFormRadioGroup, { id: 'rg', name: 'rg', required: true, options: ['a', 'b'] }),
    ])
    const radio = document.querySelector<HTMLInputElement>('#rg input')!
    radio.dispatchEvent(new FocusEvent('focusout', { bubbles: true }))
    await flushPromises()
    expect(el('rg').getAttribute('aria-invalid')).toBe('true')
  })

  it("lets a radio group's state or ariaInvalid win", async () => {
    const wrapper = await mountChecks(() => [
      h(BFormRadioGroup, { id: 'rg', name: 'rg', required: true, options: ['a'], state: true }),
      h(BFormRadioGroup, {
        id: 'rg2',
        name: 'rg2',
        required: true,
        options: ['a'],
        ariaInvalid: false,
      }),
    ])
    await submit(wrapper)
    expect(el('rg').hasAttribute('aria-invalid')).toBe(false)
    expect(el('rg2').getAttribute('aria-invalid')).toBe('false')
  })

  it('marks a standalone required radio on its input', async () => {
    const wrapper = await mountChecks(() => [
      h(BFormRadio, { id: 'solo', name: 'solo', required: true, value: 'x' }, () => 'Solo'),
    ])
    await submit(wrapper)
    expect(el('solo').getAttribute('aria-invalid')).toBe('true')
  })
})
