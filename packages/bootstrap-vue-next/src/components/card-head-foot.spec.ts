import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vite-plus/test'
import BCardHeadFoot from './BCardHeadFoot.vue'

describe('card-head-foot', () => {
  enableAutoUnmount(afterEach)

  it('tag is div by default', () => {
    const wrapper = mount(BCardHeadFoot)
    expect(wrapper.element.tagName).toBe('DIV')
  })

  it('tag is prop tag', () => {
    const wrapper = mount(BCardHeadFoot, {
      props: { tag: 'span' },
    })
    expect(wrapper.element.tagName).toBe('SPAN')
  })

  it('tag reacts to prop changes', async () => {
    const wrapper = mount(BCardHeadFoot, {
      props: { tag: 'div' },
    })
    expect(wrapper.element.tagName).toBe('DIV')
    await wrapper.setProps({ tag: 'section' })
    expect(wrapper.element.tagName).toBe('SECTION')
  })

  it.each([
    {
      name: 'theme',
      initialProps: { color: { theme: 'primary' } },
      updatedProps: { color: { theme: 'danger' } },
      initialClass: 'theme-primary',
      updatedClass: 'theme-danger',
    },
    {
      name: 'foreground',
      initialProps: { color: { fg: 'primary' } },
      updatedProps: { color: { fg: 'emphasis-danger' } },
      initialClass: 'fg-primary',
      updatedClass: 'fg-emphasis-danger',
    },
    {
      name: 'background',
      initialProps: { color: { bg: 'primary' } },
      updatedProps: { color: { bg: 'subtle-danger' } },
      initialClass: 'bg-primary',
      updatedClass: 'bg-subtle-danger',
    },
    {
      name: 'border',
      initialProps: { color: { border: 'primary' } },
      updatedProps: { color: { border: 'danger' } },
      initialClass: 'border-primary',
      updatedClass: 'border-danger',
    },
  ])(
    'updates $name color classes reactively',
    async ({ initialProps, updatedProps, initialClass, updatedClass }) => {
      const wrapper = mount(BCardHeadFoot, { props: initialProps })
      expect(wrapper.classes()).toContain(initialClass)
      await wrapper.setProps(updatedProps)
      expect(wrapper.classes()).toContain(updatedClass)
      expect(wrapper.classes()).not.toContain(initialClass)
      await wrapper.setProps({ color: undefined })
      expect(wrapper.classes()).not.toContain(updatedClass)
    },
  )

  it('all color classes can coexist', () => {
    const wrapper = mount(BCardHeadFoot, {
      props: {
        color: { theme: 'primary', fg: 'danger', bg: 'success', border: 'warning' },
      },
    })
    expect(wrapper.classes()).toContain('theme-primary')
    expect(wrapper.classes()).toContain('fg-danger')
    expect(wrapper.classes()).toContain('bg-success')
    expect(wrapper.classes()).toContain('border-warning')
  })

  it('renders default slot', () => {
    const wrapper = mount(BCardHeadFoot, {
      slots: { default: 'foobar' },
    })
    expect(wrapper.text()).toBe('foobar')
  })

  it('renders default slot with HTML content', () => {
    const wrapper = mount(BCardHeadFoot, {
      slots: { default: '<span class="custom">head foot content</span>' },
    })
    const $span = wrapper.find('.custom')
    expect($span.exists()).toBe(true)
    expect($span.text()).toBe('head foot content')
  })

  it('renders prop text', () => {
    const wrapper = mount(BCardHeadFoot, {
      props: { text: 'foobar' },
    })
    expect(wrapper.text()).toBe('foobar')
  })

  it('renders prop text reactively', async () => {
    const wrapper = mount(BCardHeadFoot, {
      props: { text: 'foobar' },
    })
    expect(wrapper.text()).toBe('foobar')
    await wrapper.setProps({ text: 'changed' })
    expect(wrapper.text()).toBe('changed')
  })

  it('renders default slot over prop text', () => {
    const wrapper = mount(BCardHeadFoot, {
      props: { text: 'props' },
      slots: { default: 'slots' },
    })
    expect(wrapper.text()).toBe('slots')
  })

  it('renders empty when no text or slot', () => {
    const wrapper = mount(BCardHeadFoot)
    expect(wrapper.text()).toBe('')
  })
})
