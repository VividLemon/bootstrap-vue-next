import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vite-plus/test'
import BAspect from './BAspect.vue'

describe('aspect', () => {
  enableAutoUnmount(afterEach)

  it('tag is div by default', () => {
    const wrapper = mount(BAspect)
    expect(wrapper.element.tagName).toBe('DIV')
  })

  it('tag is tag prop and reactive', async () => {
    const wrapper = mount(BAspect, { props: { tag: 'span' } })
    expect(wrapper.element.tagName).toBe('SPAN')
    await wrapper.setProps({ tag: 'div' })
    expect(wrapper.element.tagName).toBe('DIV')
  })

  it('renders one element with the v6 ratio class and no legacy sizer', () => {
    const wrapper = mount(BAspect, { slots: { default: '<p>content</p>' } })
    expect(wrapper.classes()).toEqual(['ratio-1x1'])
    expect(wrapper.find('.b-aspect-sizer').exists()).toBe(false)
    expect(wrapper.find('.b-aspect-content').exists()).toBe(false)
    expect(wrapper.element.children[0]?.tagName).toBe('P')
  })

  it.each([
    ['4:3', 'ratio-4x3'],
    ['16/9', 'ratio-16x9'],
    ['21x9', 'ratio-21x9'],
    [16 / 9, 'ratio-16x9'],
    [1, 'ratio-1x1'],
    ['auto', 'ratio-auto'],
  ] as const)('maps aspect %s to the named class %s', (aspect, cls) => {
    const wrapper = mount(BAspect, { props: { aspect } })
    expect(wrapper.classes()).toEqual([cls])
    expect(wrapper.attributes('style')).toBeUndefined()
  })

  it('sets --bs-ratio for any other ratio', async () => {
    const wrapper = mount(BAspect, { props: { aspect: '3:2' } })
    expect(wrapper.classes()).toEqual(['ratio-custom'])
    expect(wrapper.attributes('style')).toContain('--bs-ratio: 3 / 2')
    await wrapper.setProps({ aspect: 1.5 })
    expect(wrapper.attributes('style')).toContain('--bs-ratio: 1.5 / 1')
  })
})
