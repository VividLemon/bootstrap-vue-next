import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { h } from 'vue'
import BOverlay from './BOverlay.vue'
import type { OverlaySpinnerProps } from '../../types'
import BSpinner from '../BSpinner/BSpinner.vue'

describe('overlay', () => {
  enableAutoUnmount(afterEach)

  it('tag is default div', () => {
    const wrapper = mount(BOverlay)
    expect(wrapper.element.tagName).toBe('DIV')
  })

  it('tag is prop wrapTag', () => {
    const wrapper = mount(BOverlay, {
      props: { wrapTag: 'span' },
    })
    expect(wrapper.element.tagName).toBe('SPAN')
  })

  it('has static class b-overlay-wrap', () => {
    const wrapper = mount(BOverlay)
    expect(wrapper.classes()).toContain('b-overlay-wrap')
  })

  it('has static class position-relative', () => {
    const wrapper = mount(BOverlay)
    expect(wrapper.classes()).toContain('position-relative')
  })

  it('has attr aria-busy when prop show', async () => {
    const wrapper = mount(BOverlay, {
      props: { show: true },
    })
    expect(wrapper.attributes('aria-busy')).toBe('true')
    await wrapper.setProps({ show: false })
    expect(wrapper.attributes('aria-busy')).toBeUndefined()
  })

  it('renders default slot', () => {
    const wrapper = mount(BOverlay, {
      slots: { default: 'foobar' },
    })
    expect(wrapper.text()).toBe('foobar')
  })

  it('renders the overlay when prop show true', () => {
    const wrapper = mount(BOverlay, {
      props: { show: true },
    })
    const $div = wrapper.find('.b-overlay')
    expect($div.exists()).toBe(true)
  })

  it('does not render the overlay when prop show false', () => {
    const wrapper = mount(BOverlay, {
      props: { show: false },
    })
    const $div = wrapper.find('.b-overlay')
    expect($div.exists()).toBe(false)
  })

  it('overlay is tag overlayTag', () => {
    const wrapper = mount(BOverlay, {
      props: { show: true, overlayTag: 'small' },
    })
    const $small = wrapper.find('small')
    expect($small.exists()).toBe(true)
  })

  it('overlay is tag overlayTag has static class b-overlay', () => {
    const wrapper = mount(BOverlay, {
      props: { show: true, overlayTag: 'small' },
    })
    const $small = wrapper.get('small')
    expect($small.classes()).toContain('b-overlay')
  })

  it('overlay has static class b-overlay', () => {
    const wrapper = mount(BOverlay, {
      props: { show: true },
    })
    const $div = wrapper.get('.b-overlay')
    expect($div.classes()).toContain('b-overlay')
  })

  it('overlay has class position-fixed when prop noWrap true and prop fixed true', () => {
    const wrapper = mount(BOverlay, {
      props: { show: true, noWrap: true, fixed: true },
    })
    const $div = wrapper.get('.b-overlay')
    expect($div.classes()).toContain('position-fixed')
  })

  it('overlay does not have class position-fixed when prop noWrap false and prop fixed true', () => {
    const wrapper = mount(BOverlay, {
      props: { show: true, noWrap: false, fixed: true },
    })
    const $div = wrapper.get('.b-overlay')
    expect($div.classes()).not.toContain('position-fixed')
  })

  it('overlay does not have class position-fixed when prop noWrap true and prop fixed false', () => {
    const wrapper = mount(BOverlay, {
      props: { show: true, noWrap: true, fixed: false },
    })
    const $div = wrapper.get('.b-overlay')
    expect($div.classes()).not.toContain('position-fixed')
  })

  it('overlay does not have class position-fixed when prop noWrap false and prop fixed false', () => {
    const wrapper = mount(BOverlay, {
      props: { show: true, noWrap: false, fixed: false },
    })
    const $div = wrapper.get('.b-overlay')
    expect($div.classes()).not.toContain('position-fixed')
  })

  it('overlay has class position-absolute when prop noWrap false', () => {
    const wrapper = mount(BOverlay, {
      props: { show: true, noWrap: false },
    })
    const $div = wrapper.get('.b-overlay')
    expect($div.classes()).toContain('position-absolute')
  })

  it('overlay has class position-absolute when prop fixed false', () => {
    const wrapper = mount(BOverlay, {
      props: { show: true, fixed: false },
    })
    const $div = wrapper.get('.b-overlay')
    expect($div.classes()).toContain('position-absolute')
  })

  it('overlay has class position-absolute when prop fixed true and prop noWrap false', () => {
    const wrapper = mount(BOverlay, {
      props: { show: true, noWrap: false, fixed: true },
    })
    const $div = wrapper.get('.b-overlay')
    expect($div.classes()).toContain('position-absolute')
  })

  it('overlay has class position-absolute when prop fixed false and prop noWrap true', () => {
    const wrapper = mount(BOverlay, {
      props: { show: true, noWrap: true, fixed: false },
    })
    const $div = wrapper.get('.b-overlay')
    expect($div.classes()).toContain('position-absolute')
  })

  it('overlay does not have class position-absolute when prop noWrap true and prop fixed true', () => {
    const wrapper = mount(BOverlay, {
      props: { show: true, noWrap: true, fixed: true },
    })
    const $div = wrapper.get('.b-overlay')
    expect($div.classes()).not.toContain('position-absolute')
  })

  it('overlay has style z-index: 10; by default', () => {
    const wrapper = mount(BOverlay, {
      props: { show: true },
    })
    const $div = wrapper.get('.b-overlay')
    expect($div.attributes('style')).toContain('z-index: 10;')
  })

  it('overlay has style z-index: 5; when prop zIndex is 5', () => {
    const wrapper = mount(BOverlay, {
      props: { show: true, zIndex: 5 },
    })
    const $div = wrapper.get('.b-overlay')
    expect($div.attributes('style')).toContain('z-index: 5;')
  })

  it('overlay has style z-index: 5; when prop zIndex is string 5', () => {
    const wrapper = mount(BOverlay, {
      props: { show: true, zIndex: '5' },
    })
    const $div = wrapper.get('.b-overlay')
    expect($div.attributes('style')).toContain('z-index: 5;')
  })

  it('overlay has style z-index: 10; when prop zIndex is 0', () => {
    const wrapper = mount(BOverlay, {
      props: { show: true, zIndex: 0 },
    })
    const $div = wrapper.get('.b-overlay')
    expect($div.attributes('style')).toContain('z-index: 10;')
  })

  it('overlay has static style top: 0px;', () => {
    const wrapper = mount(BOverlay, {
      props: { show: true },
    })
    const $div = wrapper.get('.b-overlay')
    expect($div.attributes('style')).toContain('top: 0px;')
  })

  it('overlay has static style bottom: 0px;', () => {
    const wrapper = mount(BOverlay, {
      props: { show: true },
    })
    const $div = wrapper.get('.b-overlay')
    expect($div.attributes('style')).toContain('bottom: 0px;')
  })

  it('overlay has static style left: 0px;', () => {
    const wrapper = mount(BOverlay, {
      props: { show: true },
    })
    const $div = wrapper.get('.b-overlay')
    expect($div.attributes('style')).toContain('left: 0px;')
  })

  it('overlay has static style right: 0px;', () => {
    const wrapper = mount(BOverlay, {
      props: { show: true },
    })
    const $div = wrapper.get('.b-overlay')
    expect($div.attributes('style')).toContain('right: 0px;')
  })

  it('emits click when the overlay is clicked', async () => {
    const wrapper = mount(BOverlay, {
      props: { show: true },
    })
    const $div = wrapper.get('.b-overlay')
    await $div.trigger('click')
    expect(wrapper.emitted()).toHaveProperty('click')
  })

  it('click event value is instanceof MouseEvent when the overlay is clicked', async () => {
    const wrapper = mount(BOverlay, {
      props: { show: true },
    })
    const $div = wrapper.get('.b-overlay')
    await $div.trigger('click')
    const emitted = wrapper.emitted('click') ?? []
    expect(emitted[0][0] instanceof MouseEvent).toBe(true)
  })

  it('overlay has further child div', async () => {
    const wrapper = mount(BOverlay, {
      props: { show: true },
    })
    const $div = wrapper.get('.b-overlay')
    const $second = $div.find('div')
    expect($second.exists()).toBe(true)
  })

  it('overlay first child div has class position-absolute', async () => {
    const wrapper = mount(BOverlay, {
      props: { show: true },
    })
    const $div = wrapper.get('.b-overlay')
    const $second = $div.get('div')
    expect($second.classes()).toContain('position-absolute')
  })

  it('overlay first child div has class rounded when prop rounded true', async () => {
    const wrapper = mount(BOverlay, {
      props: { show: true, rounded: true },
    })
    const $div = wrapper.get('.b-overlay')
    const $second = $div.get('div')
    expect($second.classes()).toContain('rounded')
  })

  it('overlay first child div does not have any rounded* class when prop rounded false', async () => {
    const wrapper = mount(BOverlay, {
      props: { show: true, rounded: false },
    })
    const $div = wrapper.get('.b-overlay')
    const $second = $div.get('div')
    expect($second.classes().find((str) => str.startsWith('rounded'))).toBeUndefined()
  })

  it('overlay first child div has class bg-{bg} when prop bg', async () => {
    const wrapper = mount(BOverlay, {
      props: { show: true, color: { bg: 'info' } },
    })
    const $div = wrapper.get('.b-overlay')
    const $second = $div.get('div')
    expect($second.classes()).toContain('bg-info')
  })

  it('overlay first child div has class bg-body by default', async () => {
    const wrapper = mount(BOverlay, {
      props: { show: true },
    })
    const $div = wrapper.get('.b-overlay')
    const $second = $div.get('div')
    expect($second.classes()).toContain('bg-body')
  })

  it('overlay first child div has class bg-body when bgColor empty string', async () => {
    const wrapper = mount(BOverlay, {
      props: { show: true, bgCss: '' },
    })
    const $div = wrapper.get('.b-overlay')
    const $second = $div.get('div')
    expect($second.classes()).toContain('bg-body')
  })

  it('overlay first child div does not have class bg-{bg} when prop bg but also prop bgColor', async () => {
    const wrapper = mount(BOverlay, {
      props: { show: true, bgCss: 'red', color: { bg: 'info' } },
    })
    const $div = wrapper.get('.b-overlay')
    const $second = $div.get('div')
    expect($second.classes()).not.toContain('bg-info')
  })

  //
  it('overlay first child div has static style top: 0px;', () => {
    const wrapper = mount(BOverlay, {
      props: { show: true },
    })
    const $div = wrapper.get('.b-overlay')
    const $second = $div.get('div')
    expect($second.attributes('style')).toContain('top: 0px;')
  })

  it('overlay first child div has static style bottom: 0px;', () => {
    const wrapper = mount(BOverlay, {
      props: { show: true },
    })
    const $div = wrapper.get('.b-overlay')
    const $second = $div.get('div')
    expect($second.attributes('style')).toContain('bottom: 0px;')
  })

  it('overlay first child div has static style left: 0px;', () => {
    const wrapper = mount(BOverlay, {
      props: { show: true },
    })
    const $div = wrapper.get('.b-overlay')
    const $second = $div.get('div')
    expect($second.attributes('style')).toContain('left: 0px;')
  })

  it('overlay first child div has static style right: 0px;', () => {
    const wrapper = mount(BOverlay, {
      props: { show: true },
    })
    const $div = wrapper.get('.b-overlay')
    const $second = $div.get('div')
    expect($second.attributes('style')).toContain('right: 0px;')
  })

  it('overlay first child div has style opacity: 0.85; by defaault', () => {
    const wrapper = mount(BOverlay, {
      props: { show: true },
    })
    const $div = wrapper.get('.b-overlay')
    const $second = $div.get('div')
    expect($second.attributes('style')).toContain('opacity: 0.85;')
  })

  it('overlay first child div has style opacity: {num}; when prop opacity', () => {
    const wrapper = mount(BOverlay, {
      props: { show: true, opacity: 0.5 },
    })
    const $div = wrapper.get('.b-overlay')
    const $second = $div.get('div')
    expect($second.attributes('style')).toContain('opacity: 0.5;')
  })

  it('overlay first child div has style background-color: {type}; prop bgColor', () => {
    const wrapper = mount(BOverlay, {
      props: { show: true, bgCss: 'red' },
    })
    const $div = wrapper.get('.b-overlay')
    const $second = $div.get('div')
    expect($second.attributes('style')).toContain('background-color: red;')
  })

  it('overlay first child div does not have style background-color when prop bgColor is empty string', () => {
    const wrapper = mount(BOverlay, {
      props: { show: true, bgCss: '' },
    })
    const $div = wrapper.get('.b-overlay')
    const $second = $div.get('div')
    expect($second.attributes('style')).not.toContain('background-color')
  })

  it('overlay first child div does not have style background-color by default', () => {
    const wrapper = mount(BOverlay, {
      props: { show: true },
    })
    const $div = wrapper.get('.b-overlay')
    const $second = $div.get('div')
    expect($second.attributes('style')).not.toContain('background-color')
  })

  it('overlay first child div does not have style backdrop-filter when blur is empty string', () => {
    const wrapper = mount(BOverlay, {
      props: { show: true, blur: '' },
    })
    const $div = wrapper.get('.b-overlay')
    const $second = $div.get('div')
    expect($second.attributes('style')).not.toBe('backdrop-filter')
  })

  it('overlay has second child div', () => {
    const wrapper = mount(BOverlay, {
      props: { show: true },
    })
    const $div = wrapper.get('.b-overlay')
    const [, $third] = $div.findAll('div')
    expect($third.exists()).toBe(true)
  })

  it('overlay second child div has static class position-absolute', () => {
    const wrapper = mount(BOverlay, {
      props: { show: true },
    })
    const $div = wrapper.get('.b-overlay')
    const [, $third] = $div.findAll('div')
    expect($third.classes()).toContain('position-absolute')
  })

  it('overlay second child div has position styles when prop noCenter', () => {
    const wrapper = mount(BOverlay, {
      props: { show: true, noCenter: true },
    })
    const $div = wrapper.get('.b-overlay')
    const [, $third] = $div.findAll('div')
    expect($third.attributes('style')).toContain('top: 0px;')
    expect($third.attributes('style')).toContain('bottom: 0px;')
    expect($third.attributes('style')).toContain('left: 0px;')
    expect($third.attributes('style')).toContain('right: 0px;')
  })

  it('overlay second child div has custom position styles when prop noCenter false', () => {
    const wrapper = mount(BOverlay, {
      props: { show: true, noCenter: false },
    })
    const $div = wrapper.get('.b-overlay')
    const [, $third] = $div.findAll('div')
    expect($third.attributes('style')).toContain('top: 50%;')
    expect($third.attributes('style')).toContain('left: 50%;')
    expect($third.attributes('style')).toContain('transform: translateX(-50%) translateY(-50%);')
  })

  it('overlay second child div renders slot overlay', () => {
    const wrapper = mount(BOverlay, {
      props: { show: true },
      slots: { overlay: 'foobar' },
    })
    const $div = wrapper.get('.b-overlay')
    const [, $third] = $div.findAll('div')
    expect($third.text()).toBe('foobar')
  })

  it('renders both slot overlay and slot foobar correctly', () => {
    const wrapper = mount(BOverlay, {
      props: { show: true },
      slots: { overlay: 'overlay', default: 'default' },
    })
    expect(wrapper.text()).toBe('defaultoverlay')
  })

  it('overlay second child div renders a BSpinner by default', () => {
    const wrapper = mount(BOverlay, {
      props: { show: true },
    })
    const $div = wrapper.get('.b-overlay')
    const [, $third] = $div.findAll('div')
    const $spinner = $third.findComponent(BSpinner)
    expect($spinner.exists()).toBe(true)
  })

  it('overlay second child div BSpinner is given prop type to be prop spinnerType', () => {
    const wrapper = mount(BOverlay, {
      props: { show: true, spinner: { type: 'grow' } },
    })
    const $div = wrapper.get('.b-overlay')
    const [, $third] = $div.findAll('div')
    const $spinner = $third.getComponent(BSpinner)
    expect($spinner.props('type')).toBe('grow')
  })

  it('overlay second child div BSpinner is given prop theme', () => {
    const wrapper = mount(BOverlay, {
      props: { show: true, spinner: { color: { theme: 'danger' } } },
    })
    const $div = wrapper.get('.b-overlay')
    const [, $third] = $div.findAll('div')
    const $spinner = $third.getComponent(BSpinner)
    expect($spinner.props('color')?.theme).toBe('danger')
  })

  it('overlay second child div BSpinner is given prop small', () => {
    const wrapper = mount(BOverlay, {
      props: { show: true, spinner: { small: true } },
    })
    const $div = wrapper.get('.b-overlay')
    const [, $third] = $div.findAll('div')
    const $spinner = $third.getComponent(BSpinner)
    expect($spinner.props('small')).toBe(true)
  })

  it('overlay second child div does not render BSpinner when prop noSpinner', () => {
    const wrapper = mount(BOverlay, {
      props: { show: true, noSpinner: true },
    })
    const $div = wrapper.get('.b-overlay')
    const [, $third] = $div.findAll('div')
    const $spinner = $third.findComponent(BSpinner)
    expect($spinner.exists()).toBe(false)
  })

  it('overlay second child div renders BSpinner when noSpinner is false', () => {
    const wrapper = mount(BOverlay, {
      props: { show: true, noSpinner: false },
    })
    const $div = wrapper.get('.b-overlay')
    const [, $third] = $div.findAll('div')
    const $spinner = $third.findComponent(BSpinner)
    expect($spinner.exists()).toBe(true)
  })

  it('does not have class b-overlay-wrap when prop noWrap is true', () => {
    const wrapper = mount(BOverlay, {
      props: { noWrap: true },
    })
    expect(wrapper.classes()).not.toContain('b-overlay-wrap')
  })

  it('has class b-overlay-wrap when prop noWrap is false', () => {
    const wrapper = mount(BOverlay, {
      props: { noWrap: false },
    })
    expect(wrapper.classes()).toContain('b-overlay-wrap')
  })

  it('overlay first child div has class rounded-top when prop roundedTop is true', () => {
    const wrapper = mount(BOverlay, {
      props: { show: true, roundedSides: { top: true } },
    })
    const $div = wrapper.get('.b-overlay')
    const $second = $div.get('div')
    expect($second.classes()).toContain('rounded-top')
  })

  it('overlay first child div has class rounded-bottom when prop roundedBottom is true', () => {
    const wrapper = mount(BOverlay, {
      props: { show: true, roundedSides: { bottom: true } },
    })
    const $div = wrapper.get('.b-overlay')
    const $second = $div.get('div')
    expect($second.classes()).toContain('rounded-bottom')
  })

  it('overlay first child div has class rounded-start when prop roundedStart is true', () => {
    const wrapper = mount(BOverlay, {
      props: { show: true, roundedSides: { start: true } },
    })
    const $div = wrapper.get('.b-overlay')
    const $second = $div.get('div')
    expect($second.classes()).toContain('rounded-start')
  })

  it('overlay first child div has class rounded-end when prop roundedEnd is true', () => {
    const wrapper = mount(BOverlay, {
      props: { show: true, roundedSides: { end: true } },
    })
    const $div = wrapper.get('.b-overlay')
    const $second = $div.get('div')
    expect($second.classes()).toContain('rounded-end')
  })

  describe('native show / hide', () => {
    it('renders an initially shown overlay at once, with class show and without class fade', () => {
      const wrapper = mount(BOverlay, { props: { show: true } })
      const $overlay = wrapper.get('.b-overlay')
      expect($overlay.classes()).toContain('show')
      expect($overlay.classes()).not.toContain('fade')
    })

    it('emits shown after mount when initially shown, and adds class fade', async () => {
      const wrapper = mount(BOverlay, { props: { show: true } })
      await vi.waitFor(() => expect(wrapper.emitted('shown')).toHaveLength(1))
      expect(wrapper.get('.b-overlay').classes()).toEqual(expect.arrayContaining(['fade', 'show']))
    })

    it('does not emit shown or hidden when never shown', async () => {
      const wrapper = mount(BOverlay)
      await new Promise((resolve) => setTimeout(resolve, 30))
      expect(wrapper.emitted('shown')).toBeUndefined()
      expect(wrapper.emitted('hidden')).toBeUndefined()
    })

    it('mounts the overlay with classes fade and show when shown, then emits shown', async () => {
      const wrapper = mount(BOverlay)
      await wrapper.setProps({ show: true })
      const $overlay = wrapper.get('.b-overlay')
      expect($overlay.classes()).toEqual(expect.arrayContaining(['fade', 'show']))
      expect(wrapper.attributes('aria-busy')).toBe('true')
      await vi.waitFor(() => expect(wrapper.emitted('shown')).toHaveLength(1))
    })

    it('removes class show on hide, then unmounts after hidden', async () => {
      const wrapper = mount(BOverlay, { props: { show: true } })
      await vi.waitFor(() => expect(wrapper.emitted('shown')).toBeDefined())
      await wrapper.setProps({ show: false })
      expect(wrapper.attributes('aria-busy')).toBeUndefined()
      const $overlay = wrapper.get('.b-overlay')
      expect($overlay.classes()).toContain('fade')
      expect($overlay.classes()).not.toContain('show')
      await vi.waitFor(() => expect(wrapper.emitted('hidden')).toHaveLength(1))
      expect(wrapper.find('.b-overlay').exists()).toBe(false)
    })

    it('never has class fade with prop noTransition', async () => {
      const wrapper = mount(BOverlay, { props: { noTransition: true } })
      await wrapper.setProps({ show: true })
      expect(wrapper.get('.b-overlay').classes()).not.toContain('fade')
      await vi.waitFor(() => expect(wrapper.emitted('shown')).toHaveLength(1))
      expect(wrapper.get('.b-overlay').classes()).not.toContain('fade')
      await wrapper.setProps({ show: false })
      await vi.waitFor(() => expect(wrapper.emitted('hidden')).toHaveLength(1))
      expect(wrapper.find('.b-overlay').exists()).toBe(false)
    })

    it('a show during the fade-out keeps the overlay and emits no hidden', async () => {
      const wrapper = mount(BOverlay, { props: { show: true } })
      await vi.waitFor(() => expect(wrapper.emitted('shown')).toHaveLength(1))
      await wrapper.setProps({ show: false })
      await wrapper.setProps({ show: true })
      await vi.waitFor(() => expect(wrapper.emitted('shown')).toHaveLength(2))
      expect(wrapper.emitted('hidden')).toBeUndefined()
      expect(wrapper.get('.b-overlay').classes()).toContain('show')
    })

    it('fades the overlay itself with prop noWrap', async () => {
      const wrapper = mount(BOverlay, { props: { noWrap: true } })
      await wrapper.setProps({ show: true })
      expect(wrapper.find('.b-overlay-wrap').exists()).toBe(false)
      expect(wrapper.get('.b-overlay').classes()).toEqual(expect.arrayContaining(['fade', 'show']))
      await vi.waitFor(() => expect(wrapper.emitted('shown')).toHaveLength(1))
    })

    it('emits shown and hidden without a payload', async () => {
      const wrapper = mount(BOverlay, { props: { show: true } })
      await vi.waitFor(() => expect(wrapper.emitted('shown')).toBeDefined())
      await wrapper.setProps({ show: false })
      await vi.waitFor(() => expect(wrapper.emitted('hidden')).toBeDefined())
      expect(wrapper.emitted('shown')?.[0]).toEqual([])
      expect(wrapper.emitted('hidden')?.[0]).toEqual([])
      expect(Object.keys(wrapper.emitted())).not.toContain('show')
      expect(Object.keys(wrapper.emitted())).not.toContain('hide')
    })
  })

  it('overlay slot gets the spinner props under props', () => {
    const wrapper = mount(BOverlay, {
      props: { show: true, spinner: { type: 'grow', small: true, color: { theme: 'primary' } } },
      slots: {
        overlay: (scope: { props: OverlaySpinnerProps }) => {
          expect(Object.keys(scope)).toEqual(['props'])
          return h(BSpinner, { ...scope.props, id: 'mine' })
        },
      },
    })
    const spinner = wrapper.getComponent(BSpinner)
    expect(spinner.attributes('id')).toBe('mine')
    expect(spinner.props()).toMatchObject({
      type: 'grow',
      small: true,
      color: { theme: 'primary' },
    })
  })
})
