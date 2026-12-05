import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vite-plus/test'
import BTbody from './BTbody.vue'

describe('tbody', () => {
  enableAutoUnmount(afterEach)

  it('renders a tbody element', () => {
    const wrapper = mount(BTbody)
    expect(wrapper.element.tagName).toBe('TBODY')
  })

  it('renders default slot content', () => {
    const wrapper = mount(BTbody, {
      slots: { default: 'foobar' },
    })
    expect(wrapper.text()).toBe('foobar')
  })

  it('renders HTML slot content', () => {
    const wrapper = mount(BTbody, {
      slots: { default: '<tr><td>Content</td></tr>' },
    })
    expect(wrapper.find('tr').exists()).toBe(true)
    expect(wrapper.find('td').text()).toBe('Content')
  })

  it('renders empty when no slot is provided', () => {
    const wrapper = mount(BTbody)
    expect(wrapper.text()).toBe('')
  })

  it('has class theme-{type} when prop theme is set', () => {
    const wrapper = mount(BTbody, {
      props: { color: { theme: 'primary' } },
    })
    expect(wrapper.classes()).toContain('theme-primary')
  })

  it('does not have theme class when theme is null', () => {
    const wrapper = mount(BTbody, {
      props: { color: { theme: null } },
    })
    expect(wrapper.classes().join(' ')).not.toMatch(/theme-/)
  })

  it('does not have theme class by default', () => {
    const wrapper = mount(BTbody)
    expect(wrapper.classes().join(' ')).not.toMatch(/theme-/)
  })

  it('theme class is reactive', async () => {
    const wrapper = mount(BTbody, {
      props: { color: { theme: 'primary' } },
    })
    expect(wrapper.classes()).toContain('theme-primary')
    await wrapper.setProps({ color: { theme: 'secondary' } })
    expect(wrapper.classes()).not.toContain('theme-primary')
    expect(wrapper.classes()).toContain('theme-secondary')
  })

  it('theme class is removed when theme is set to undefined', async () => {
    const wrapper = mount(BTbody, {
      props: { color: { theme: 'primary' } },
    })
    expect(wrapper.classes()).toContain('theme-primary')
    await wrapper.setProps({ color: { theme: undefined } })
    expect(wrapper.classes()).not.toContain('theme-primary')
  })

  it.each([
    'primary',
    'secondary',
    'success',
    'danger',
    'warning',
    'info',
    'accent',
    'inverse',
  ] as const)('has class theme-%s when theme is set', (theme) => {
    const wrapper = mount(BTbody, {
      props: { color: { theme } },
    })
    expect(wrapper.classes()).toContain(`theme-${theme}`)
  })
})
