import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vite-plus/test'
import BPlaceholderButton from './BPlaceholderButton.vue'
import BPlaceholder from './BPlaceholder.vue'

describe('placeholder-button', () => {
  enableAutoUnmount(afterEach)

  it('is aria-disabled and hidden from assistive technology', () => {
    const wrapper = mount(BPlaceholderButton)
    expect(wrapper.attributes('aria-hidden')).toBe('true')
    expect(wrapper.get('.placeholder').attributes('aria-disabled')).toBe('true')
  })

  it('is BPlaceholder', () => {
    const wrapper = mount(BPlaceholderButton)
    const $placeholder = wrapper.findComponent(BPlaceholder)
    expect($placeholder.exists()).toBe(true)
  })

  it('BPlaceholder has class btn', () => {
    const wrapper = mount(BPlaceholderButton)
    expect(wrapper.find('.placeholder').classes()).toContain('btn')
  })

  it('BPlaceholder has class disabled', () => {
    const wrapper = mount(BPlaceholderButton)
    expect(wrapper.find('.placeholder').classes()).toContain('disabled')
  })

  it('BPlaceholder has classes btn-solid and theme-primary by default', () => {
    const wrapper = mount(BPlaceholderButton)
    expect(wrapper.find('.placeholder').classes()).toContain('btn-solid')
    expect(wrapper.find('.placeholder').classes()).toContain('theme-primary')
  })

  it('BPlaceholder has classes btn-solid and theme-{type} when prop theme', () => {
    const wrapper = mount(BPlaceholderButton, {
      props: { color: { theme: 'danger' } },
    })
    expect(wrapper.find('.placeholder').classes()).toContain('btn-solid')
    expect(wrapper.find('.placeholder').classes()).toContain('theme-danger')
  })

  it('BPlaceholder has prop tag to be div by default', () => {
    const wrapper = mount(BPlaceholderButton)
    const $placeholder = wrapper.getComponent(BPlaceholder)
    expect($placeholder.props('tag')).toBe('div')
  })

  it('BPlaceholder has prop tag to be prop tag', () => {
    const wrapper = mount(BPlaceholderButton, {
      props: { tag: 'span' },
    })
    const $placeholder = wrapper.getComponent(BPlaceholder)
    expect($placeholder.props('tag')).toBe('span')
  })

  it('BPlaceholder has prop width to be div by default', () => {
    const wrapper = mount(BPlaceholderButton)
    const $placeholder = wrapper.getComponent(BPlaceholder)
    expect($placeholder.props('width')).toBeUndefined()
  })

  it('BPlaceholder has prop width to be prop width', () => {
    const wrapper = mount(BPlaceholderButton, {
      props: { width: 1000 },
    })
    const $placeholder = wrapper.getComponent(BPlaceholder)
    expect($placeholder.props('width')).toBe(1000)
  })

  it('BPlaceholder has prop cols to be 12 by default', () => {
    const wrapper = mount(BPlaceholderButton)
    const $placeholder = wrapper.getComponent(BPlaceholder)
    expect($placeholder.props('cols')).toBe(12)
  })

  it('BPlaceholder has prop cols to be prop cols', () => {
    const wrapper = mount(BPlaceholderButton, {
      props: { cols: 6 },
    })
    const $placeholder = wrapper.getComponent(BPlaceholder)
    expect($placeholder.props('cols')).toBe(6)
  })

  it('BPlaceholder has prop animation to be div by default', () => {
    const wrapper = mount(BPlaceholderButton)
    const $placeholder = wrapper.getComponent(BPlaceholder)
    expect($placeholder.props('animation')).toBeUndefined()
  })

  it('BPlaceholder has prop animation to be prop animation', () => {
    const wrapper = mount(BPlaceholderButton, {
      props: { animation: 'glow' },
    })
    const $placeholder = wrapper.getComponent(BPlaceholder)
    expect($placeholder.props('animation')).toBe('glow')
  })
})
