import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { createSSRApp, defineComponent, h, nextTick } from 'vue'
import { renderToString } from 'vue/server-renderer'
import type { FormFloatingLabelControlProps } from '../../types'
import BFormInput from '../BFormInput/BFormInput.vue'
import BFormFloatingLabel from './BFormFloatingLabel.vue'

type Scope = { props: FormFloatingLabelControlProps }

/** A floating label whose default slot renders a BFormInput bound with the slot's `props` */
const mountWithInput = (props: Record<string, unknown>) =>
  mount(BFormFloatingLabel, {
    props,
    slots: { default: ({ props: control }: Scope) => h(BFormInput, { ...control }) },
  })

describe('form-floating-label', () => {
  enableAutoUnmount(afterEach)

  it('renders form-floating-always with alwaysFloat', async () => {
    const wrapper = mount(BFormFloatingLabel)
    expect(wrapper.classes()).not.toContain('form-floating-always')
    await wrapper.setProps({ alwaysFloat: true })
    expect(wrapper.classes()).toEqual(['form-floating', 'form-floating-always'])
  })

  it('tag is div', () => {
    const wrapper = mount(BFormFloatingLabel)
    expect(wrapper.element.tagName).toBe('DIV')
  })

  it('has static class form-floating', () => {
    const wrapper = mount(BFormFloatingLabel)
    expect(wrapper.classes()).toContain('form-floating')
  })

  it('renders default slot', () => {
    const wrapper = mount(BFormFloatingLabel, {
      slots: { default: 'foobar' },
    })
    expect(wrapper.text()).toContain('foobar')
  })

  it('renders default slot with HTML content', () => {
    const wrapper = mount(BFormFloatingLabel, {
      slots: { default: '<input id="test" type="text" />' },
    })
    expect(wrapper.find('input#test').exists()).toBe(true)
  })

  it('has child label', () => {
    const wrapper = mount(BFormFloatingLabel)
    const $label = wrapper.find('label')
    expect($label.exists()).toBe(true)
  })

  it('points the label at a generated id by default', () => {
    const wrapper = mount(BFormFloatingLabel)
    expect(wrapper.get('label').attributes('for')).toBeTruthy()
  })

  it('hands the generated id to the control through the slot props', () => {
    const wrapper = mountWithInput({ label: 'Email' })
    const id = wrapper.get('input').attributes('id')
    expect(id).toBeTruthy()
    expect(wrapper.get('label').attributes('for')).toBe(id)
  })

  it('generates a different id for each instance', () => {
    const wrapper = mount({
      render: () => [h(BFormFloatingLabel), h(BFormFloatingLabel)],
    })
    const [first, second] = wrapper.findAll('label')
    expect(first.attributes('for')).not.toBe(second.attributes('for'))
  })

  it('labelFor wins over the generated id, on the label and in the slot props', async () => {
    const wrapper = mountWithInput({ labelFor: 'foobar' })
    expect(wrapper.get('label').attributes('for')).toBe('foobar')
    expect(wrapper.get('input').attributes('id')).toBe('foobar')
    await wrapper.setProps({ labelFor: undefined })
    const id = wrapper.get('input').attributes('id')
    expect(id).not.toBe('foobar')
    expect(wrapper.get('label').attributes('for')).toBe(id)
  })

  it('hydrates the generated id without a mismatch', async () => {
    const App = defineComponent({
      render: () =>
        h(
          BFormFloatingLabel,
          { label: 'Email' },
          { default: ({ props }: Scope) => h(BFormInput, { ...props }) },
        ),
    })
    const container = document.createElement('div')
    container.innerHTML = await renderToString(createSSRApp(App))
    const serverId = container.querySelector('input')?.id
    expect(serverId).toBeTruthy()
    expect(container.querySelector('label')?.htmlFor).toBe(serverId)

    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    const app = createSSRApp(App)
    app.mount(container)
    await nextTick()
    expect(warn).not.toHaveBeenCalled()
    expect(error).not.toHaveBeenCalled()
    expect(container.querySelector('input')?.id).toBe(serverId)
    app.unmount()
    warn.mockRestore()
    error.mockRestore()
  })

  it('child label renders slot label', () => {
    const wrapper = mount(BFormFloatingLabel, {
      slots: { label: 'foobar', default: 'slots' },
    })
    const $label = wrapper.get('label')
    expect($label.text()).toBe('foobar')
  })

  it('child label renders slot label with HTML content', () => {
    const wrapper = mount(BFormFloatingLabel, {
      slots: { label: '<span id="label-content">My label</span>', default: 'slots' },
    })
    const $label = wrapper.get('label')
    expect($label.find('span#label-content').exists()).toBe(true)
    expect($label.text()).toBe('My label')
  })

  it('child label renders props label', () => {
    const wrapper = mount(BFormFloatingLabel, {
      props: { label: 'foobar' },
    })
    const $label = wrapper.get('label')
    expect($label.text()).toBe('foobar')
  })

  it('child label is reactive to prop label', async () => {
    const wrapper = mount(BFormFloatingLabel, {
      props: { label: 'initial' },
    })
    const $label = wrapper.get('label')
    expect($label.text()).toBe('initial')
    await wrapper.setProps({ label: 'updated' })
    expect($label.text()).toBe('updated')
  })

  it('child label is empty when neither label prop nor label slot provided', () => {
    const wrapper = mount(BFormFloatingLabel)
    const $label = wrapper.get('label')
    expect($label.text()).toBe('')
  })

  it('child label prefers to render slot label over prop label', () => {
    const wrapper = mount(BFormFloatingLabel, {
      props: { label: 'props' },
      slots: { label: 'slots', default: 'slots' },
    })
    const $label = wrapper.get('label')
    expect($label.text()).toBe('slots')
  })

  it('renders in the correct order', () => {
    const wrapper = mount(BFormFloatingLabel, {
      slots: { default: 'default', label: 'label' },
    })
    // Bootstrap v6 places the label before the control
    expect(wrapper.text()).toBe('labeldefault')
  })

  it('renders the label before the control', () => {
    const wrapper = mount(BFormFloatingLabel, {
      props: { label: 'Email', labelFor: 'email' },
      slots: { default: '<input id="email" class="form-control" />' },
    })
    const { children } = wrapper.element
    expect(children[0].tagName).toBe('LABEL')
    expect(children[1].tagName).toBe('INPUT')
  })
})
