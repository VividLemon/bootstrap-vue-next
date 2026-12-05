import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vite-plus/test'
import BNavForm from './BNavForm.vue'
import BForm from '../BForm/BForm.vue'

describe('nav-form', () => {
  enableAutoUnmount(afterEach)

  it('contains li', () => {
    const wrapper = mount(BNavForm)
    const $li = wrapper.find('li')
    expect($li.exists()).toBe(true)
  })

  it('contains static class d-flex flex-row align-items-center flex-wrap', () => {
    const wrapper = mount(BNavForm)
    const $li = wrapper.get('li')
    expect($li.classes()).toContain('d-flex')
    expect($li.classes()).toContain('flex-row')
    expect($li.classes()).toContain('align-items-center')
    expect($li.classes()).toContain('flex-wrap')
  })

  it('contains bform', () => {
    const wrapper = mount(BNavForm)
    const $bform = wrapper.findComponent(BForm)
    expect($bform.exists()).toBe(true)
  })

  it('bform renders default slot', () => {
    const wrapper = mount(BNavForm, {
      slots: { default: 'foobar' },
    })
    const $bform = wrapper.getComponent(BForm)
    expect($bform.text()).toBe('foobar')
  })

  it('bform to have prop floating when prop floating', () => {
    const wrapper = mount(BNavForm, {
      props: { floating: true },
    })
    const $bform = wrapper.findComponent(BForm)
    expect($bform.props('floating')).toBe(true)
  })

  it('bform to have attribute role when prop role', () => {
    const wrapper = mount(BNavForm, {
      props: { role: 'abc' },
    })
    const $bform = wrapper.findComponent(BForm)
    expect($bform.attributes('role')).toBe('abc')
  })

  it('bform to have prop id when prop id', () => {
    const wrapper = mount(BNavForm, {
      props: { id: 'abc' },
    })
    const $bform = wrapper.findComponent(BForm)
    expect($bform.props('id')).toBe('abc')
  })

  it('bform to have prop novalidate when prop novalidate', () => {
    const wrapper = mount(BNavForm, {
      props: { novalidate: true },
    })
    const $bform = wrapper.findComponent(BForm)
    expect($bform.props('novalidate')).toBe(true)
  })

  it('bform to have prop validate when prop validate', () => {
    const wrapper = mount(BNavForm, {
      props: { validate: 'valid' },
    })
    const $bform = wrapper.findComponent(BForm)
    expect($bform.props('validate')).toBe('valid')
    expect($bform.attributes('data-bs-validate')).toBe('valid')
  })

  it('bform merges prop formAttrs', () => {
    const wrapper = mount(BNavForm, {
      props: { formAttrs: { class: 'custom-form-class', style: { color: 'red' }, 'data-x': 'y' } },
    })
    const $bform = wrapper.findComponent(BForm)
    expect($bform.classes()).toContain('custom-form-class')
    expect($bform.classes()).toContain('d-flex')
    expect($bform.attributes('style')).toContain('color: red')
    expect($bform.attributes('data-x')).toBe('y')
  })

  it('bform receives both fallthrough attrs and prop formAttrs', () => {
    const wrapper = mount(BNavForm, {
      attrs: { class: 'li-class', 'data-a': 'a' },
      props: { formAttrs: { 'data-b': 'b' } },
    })
    const $bform = wrapper.findComponent(BForm)
    expect($bform.attributes('data-a')).toBe('a')
    expect($bform.attributes('data-b')).toBe('b')
    expect(wrapper.get('li').classes()).toContain('li-class')
  })

  it('keeps id and role from formAttrs when the matching props are unset', () => {
    const wrapper = mount(BNavForm, {
      props: { formAttrs: { id: 'search-form', role: 'search' } },
    })
    const $form = wrapper.get('form')
    expect($form.attributes('id')).toBe('search-form')
    expect($form.attributes('role')).toBe('search')
  })

  it('lets formAttrs win over the matching id and role props', () => {
    const wrapper = mount(BNavForm, {
      props: { id: 'prop-id', role: 'form', formAttrs: { id: 'attrs-id', role: 'search' } },
    })
    const $form = wrapper.get('form')
    expect($form.attributes('id')).toBe('attrs-id')
    expect($form.attributes('role')).toBe('search')
  })

  it('uses the id and role props when formAttrs does not set them', () => {
    const wrapper = mount(BNavForm, {
      props: { id: 'prop-id', role: 'search', formAttrs: { 'data-x': 'y' } },
    })
    const $form = wrapper.get('form')
    expect($form.attributes('id')).toBe('prop-id')
    expect($form.attributes('role')).toBe('search')
  })

  it('emits submit event when form is submitted', async () => {
    const wrapper = mount(BNavForm)
    const $bform = wrapper.findComponent(BForm)
    await $bform.trigger('submit')
    expect(wrapper.emitted('submit')).toBeDefined()
  })

  it('li receives attributes from wrapperAttrs prop', () => {
    const wrapper = mount(BNavForm, {
      props: { wrapperAttrs: { 'data-test': 'testvalue' } },
    })
    const $li = wrapper.get('li')
    expect($li.attributes('data-test')).toBe('testvalue')
  })

  it('li includes class from attrs', () => {
    const wrapper = mount(BNavForm, {
      attrs: { class: 'custom-li-class' },
    })
    const $li = wrapper.get('li')
    expect($li.classes()).toContain('custom-li-class')
  })

  it('non-class attrs are passed to BForm', () => {
    const wrapper = mount(BNavForm, {
      attrs: { 'data-custom': 'myvalue' },
    })
    const $bform = wrapper.findComponent(BForm)
    expect($bform.attributes('data-custom')).toBe('myvalue')
  })
})
