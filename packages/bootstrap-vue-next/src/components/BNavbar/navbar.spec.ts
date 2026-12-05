import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vite-plus/test'
import { defineComponent, h, inject } from 'vue'
import BNavbar from './BNavbar.vue'
import { navbarInjectionKey } from '../../utils/keys'

describe('navbar', () => {
  enableAutoUnmount(afterEach)

  it('contains static class navbar', () => {
    const wrapper = mount(BNavbar)
    expect(wrapper.classes()).toContain('navbar')
  })

  it('tag is nav by default', () => {
    const wrapper = mount(BNavbar)
    expect(wrapper.element.tagName).toBe('NAV')
  })

  it('tag is changed when tag prop is set', async () => {
    const wrapper = mount(BNavbar, {
      props: { tag: 'div' },
    })
    expect(wrapper.element.tagName).toBe('DIV')
  })

  it('does not contain role attribute on default', () => {
    const wrapper = mount(BNavbar)
    expect(wrapper.attributes('navigation')).toBeUndefined()
  })

  it('has class navbar-expand by default', () => {
    const wrapper = mount(BNavbar)
    expect(wrapper.classes()).toContain('navbar-expand')
  })

  it('maps expand to v6 navbar-expand classes', async () => {
    const wrapper = mount(BNavbar, { props: { expand: 'sm' } })
    expect(wrapper.classes()).toContain('sm:navbar-expand')
    expect(wrapper.classes()).not.toContain('navbar-expand')
    await wrapper.setProps({ expand: true })
    expect(wrapper.classes()).toContain('navbar-expand')
    await wrapper.setProps({ expand: undefined })
    expect(wrapper.classes()).toContain('navbar-expand')
    await wrapper.setProps({ expand: false })
    expect(wrapper.classes().some((c) => c.includes('navbar-expand'))).toBe(false)
  })

  it.each(['sm', 'md', 'lg', 'xl', '2xl'] as const)(
    'renders %s:navbar-expand for expand="%s" and no v5 class',
    (bp) => {
      const wrapper = mount(BNavbar, { props: { expand: bp } })
      expect(wrapper.classes()).toContain(`${bp}:navbar-expand`)
      expect(wrapper.classes()).not.toContain(`navbar-expand-${bp}`)
    },
  )

  it('has class navbar-translucent when translucent', async () => {
    const wrapper = mount(BNavbar)
    expect(wrapper.classes()).not.toContain('navbar-translucent')
    await wrapper.setProps({ translucent: true })
    expect(wrapper.classes()).toContain('navbar-translucent')
  })

  it('contains role navigation when is not tag nav', () => {
    const wrapper = mount(BNavbar, {
      props: {
        tag: 'div',
      },
    })
    expect(wrapper.attributes('role')).toBe('navigation')
  })

  it('does not contain role attribute when tag is nav', () => {
    const wrapper = mount(BNavbar, {
      props: { tag: 'nav' },
    })
    expect(wrapper.attributes('role')).toBeUndefined()
  })

  it('renders no d-print class (print prop removed)', () => {
    const wrapper = mount(BNavbar)
    expect(wrapper.classes()).not.toContain('d-print')
  })

  it('contains class sticky when prop sticky is set', async () => {
    const wrapper = mount(BNavbar, {
      props: { sticky: 'top' },
    })
    expect(wrapper.classes()).toContain('sticky-top')
    await wrapper.setProps({ sticky: 'bottom' })
    expect(wrapper.classes()).toContain('sticky-bottom')
    expect(wrapper.classes()).not.toContain('sticky-top')
    await wrapper.setProps({ sticky: undefined })
    expect(wrapper.classes()).not.toContain('sticky-bottom')
  })

  it('contains class theme when prop theme is set', async () => {
    const wrapper = mount(BNavbar, {
      props: { color: { theme: 'primary' } },
    })
    expect(wrapper.classes()).toContain('theme-primary')
    await wrapper.setProps({ color: { theme: 'danger' } })
    expect(wrapper.classes()).toContain('theme-danger')
    expect(wrapper.classes()).not.toContain('theme-primary')
    await wrapper.setProps({ color: { theme: undefined } })
    expect(wrapper.classes()).not.toContain('theme-danger')
  })

  it('contains class fixed when prop fixed is set', async () => {
    const wrapper = mount(BNavbar, {
      props: { fixed: 'top' },
    })
    expect(wrapper.classes()).toContain('fixed-top')
    await wrapper.setProps({ fixed: 'bottom' })
    expect(wrapper.classes()).toContain('fixed-bottom')
    expect(wrapper.classes()).not.toContain('fixed-top')
    await wrapper.setProps({ fixed: undefined })
    expect(wrapper.classes()).not.toContain('fixed-bottom')
  })

  it('contains a container-fluid on div child by default', () => {
    const wrapper = mount(BNavbar)
    const $div = wrapper.get('div')
    expect($div.classes()).toContain('container-fluid')
  })

  it('contains a container on div child when container prop is true', () => {
    const wrapper = mount(BNavbar, {
      props: { container: true },
    })
    const $div = wrapper.get('div')
    expect($div.classes()).toContain('container')
  })

  it('does not have div child when container prop is false', () => {
    const wrapper = mount(BNavbar, {
      props: { container: false },
    })
    const $div = wrapper.find('div')
    expect($div.exists()).toBe(false)
  })

  it('contains {breakpoint}:container class when container prop is a breakpoint', async () => {
    const wrapper = mount(BNavbar, { props: { container: 'sm' } })
    expect(wrapper.get('div').classes()).toContain('sm:container')
    await wrapper.setProps({ container: 'md' })
    expect(wrapper.get('div').classes()).toContain('md:container')
    await wrapper.setProps({ container: 'lg' })
    expect(wrapper.get('div').classes()).toContain('lg:container')
    await wrapper.setProps({ container: 'xl' })
    expect(wrapper.get('div').classes()).toContain('xl:container')
    await wrapper.setProps({ container: '2xl' })
    expect(wrapper.get('div').classes()).toContain('2xl:container')
    expect(wrapper.get('div').classes()).not.toContain('container')
  })

  it('renders default slot content when container prop is false', () => {
    const wrapper = mount(BNavbar, {
      props: { container: false },
      slots: { default: 'foobar' },
    })
    expect(wrapper.text()).toBe('foobar')
  })

  it('renders default slot content in container child when container prop is Truthy', () => {
    const wrapper = mount(BNavbar, {
      props: { container: true },
      slots: { default: 'foobar' },
    })
    const $div = wrapper.get('div')
    expect($div.text()).toBe('foobar')
  })

  it('renders default slot content in container child', () => {
    const wrapper = mount(BNavbar, {
      slots: { default: 'foobar' },
    })
    const $div = wrapper.get('div')
    expect($div.text()).toBe('foobar')
  })

  it('provides navbarInjectionKey to children', () => {
    const captured: { tag?: unknown } = {}

    const ChildComponent = defineComponent({
      setup() {
        const navbar = inject(navbarInjectionKey, null)
        captured.tag = navbar?.tag?.value
        return () => h('span')
      },
    })

    mount(BNavbar, {
      slots: { default: () => h(ChildComponent) },
    })

    expect(captured.tag).toBe('nav')
  })

  it('provides updated tag value via navbarInjectionKey', () => {
    const captured: { tag?: unknown } = {}

    const ChildComponent = defineComponent({
      setup() {
        const navbar = inject(navbarInjectionKey, null)
        captured.tag = navbar?.tag?.value
        return () => h('span')
      },
    })

    mount(BNavbar, {
      props: { tag: 'div' },
      slots: { default: () => h(ChildComponent) },
    })

    expect(captured.tag).toBe('div')
  })
})
