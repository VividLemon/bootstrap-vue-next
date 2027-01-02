import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vite-plus/test'
import { h, ref } from 'vue'
import BSpinner from '../BSpinner/BSpinner.vue'
import BButton from './BButton.vue'
import type { ButtonSpinnerProps } from '../../types'
import BLink from '../BLink/BLink.vue'
import BInputGroup from '../BInputGroup/BInputGroup.vue'
import { defaultsKey } from '../../utils/keys'

describe('button', () => {
  enableAutoUnmount(afterEach)

  it('has static class btn', () => {
    const wrapper = mount(BButton)
    expect(wrapper.classes()).toContain('btn')
  })

  it('has tag button by default', () => {
    const wrapper = mount(BButton)
    expect(wrapper.element.tagName).toBe('BUTTON')
  })

  it('has default classes btn-solid and theme-secondary', () => {
    const wrapper = mount(BButton)
    expect(wrapper.classes()).toContain('btn-solid')
    expect(wrapper.classes()).toContain('theme-secondary')
  })

  it('does not have a size class by default', () => {
    const wrapper = mount(BButton)
    expect(wrapper.classes()).not.toContain('btn-md')
    expect(wrapper.classes()).not.toContain('btn-sm')
    expect(wrapper.classes()).not.toContain('btn-lg')
  })

  it('is blink if prop to', () => {
    const wrapper = mount(BButton, {
      props: { to: '/abc' },
    })
    const $blink = wrapper.findComponent(BLink)
    expect($blink.exists()).toBe(true)
  })

  it('is tag a if prop href', () => {
    const wrapper = mount(BButton, {
      props: { href: '/abc' },
    })
    expect(wrapper.element.tagName).toBe('A')
  })

  it('is correct tag with prop tag', () => {
    const wrapper = mount(BButton, {
      props: { tag: 'div' },
    })
    expect(wrapper.element.tagName).toBe('DIV')
  })

  it('is blink if prop to and prop href', () => {
    const wrapper = mount(BButton, {
      props: { to: '/abc', href: '/abc' },
    })
    const $blink = wrapper.findComponent(BLink)
    expect($blink.exists()).toBe(true)
  })

  it('is blink if prop to and prop href and prop tag', () => {
    const wrapper = mount(BButton, {
      props: { to: '/abc', href: '/abc', tag: 'div' },
    })
    const $blink = wrapper.findComponent(BLink)
    expect($blink.exists()).toBe(true)
  })

  it('is tag a if prop href and prop tag', () => {
    const wrapper = mount(BButton, {
      props: { href: '/abc', tag: 'div' },
    })
    expect(wrapper.element.tagName).toBe('A')
  })

  it('is blink if prop to and prop tag', () => {
    const wrapper = mount(BButton, {
      props: { to: '/abc', tag: 'div' },
    })
    const $blink = wrapper.findComponent(BLink)
    expect($blink.exists()).toBe(true)
  })

  it('has class btn-{variant} when prop variant', async () => {
    const wrapper = mount(BButton, {
      props: { variant: 'outline' },
    })
    expect(wrapper.classes()).toContain('btn-outline')
    expect(wrapper.classes()).not.toContain('btn-solid')
    await wrapper.setProps({ variant: 'subtle' })
    expect(wrapper.classes()).not.toContain('btn-outline')
    expect(wrapper.classes()).toContain('btn-subtle')
  })

  it('applies styled as a modifier separately from the variant', () => {
    const wrapper = mount(BButton, {
      props: { variant: 'outline', styled: true },
    })
    expect(wrapper.classes()).toContain('btn-outline')
    expect(wrapper.classes()).toContain('btn-styled')
  })

  it('has class theme-{theme} when prop theme', async () => {
    const wrapper = mount(BButton, {
      props: { color: { theme: 'primary' } },
    })
    expect(wrapper.classes()).toContain('theme-primary')
    expect(wrapper.classes()).not.toContain('theme-secondary')
    await wrapper.setProps({ color: { theme: 'danger' } })
    expect(wrapper.classes()).toContain('theme-danger')
    expect(wrapper.classes()).not.toContain('theme-primary')
  })

  it('does not have btn-{variant} class when variant is null', () => {
    const wrapper = mount(BButton, {
      props: { variant: null },
    })
    expect(wrapper.classes()).not.toContain('btn-solid')
    expect(wrapper.classes()).not.toContain('btn-null')
  })

  it('does not have theme class when theme is null', () => {
    const wrapper = mount(BButton, {
      props: { color: { theme: null } },
    })
    expect(wrapper.classes()).not.toContain('theme-secondary')
    expect(wrapper.classes()).not.toContain('theme-null')
  })

  it('has class btn-{type} when prop size', async () => {
    const wrapper = mount(BButton, {
      props: { size: 'sm' },
    })
    expect(wrapper.classes()).toContain('btn-sm')
    await wrapper.setProps({ size: undefined })
    expect(wrapper.classes()).not.toContain('btn-sm')
  })

  it('has class active when prop active', async () => {
    const wrapper = mount(BButton, {
      props: { active: true },
    })
    expect(wrapper.classes()).toContain('active')
    await wrapper.setProps({ active: false })
    expect(wrapper.classes()).not.toContain('active')
  })

  it('has class active when prop pressed', async () => {
    const wrapper = mount(BButton, {
      props: { pressed: true },
    })
    expect(wrapper.classes()).toContain('active')
    await wrapper.setProps({ pressed: false })
    expect(wrapper.classes()).not.toContain('active')
  })

  it('has class rounded-pill when prop pill', async () => {
    const wrapper = mount(BButton, {
      props: { pill: true },
    })
    expect(wrapper.classes()).toContain('rounded-pill')
    await wrapper.setProps({ pill: false })
    expect(wrapper.classes()).not.toContain('rounded-pill')
  })

  it('has class rounded-0 when prop squared', async () => {
    const wrapper = mount(BButton, {
      props: { squared: true },
    })
    expect(wrapper.classes()).toContain('rounded-0')
    await wrapper.setProps({ squared: false })
    expect(wrapper.classes()).not.toContain('rounded-0')
  })

  it('has class disabled when prop disabled', async () => {
    const wrapper = mount(BButton, {
      props: { disabled: true },
    })
    expect(wrapper.classes()).toContain('disabled')
    await wrapper.setProps({ disabled: false })
    expect(wrapper.classes()).not.toContain('disabled')
  })

  it('has aria-disabled true when prop href is # and prop disabled', () => {
    const wrapper = mount(BButton, {
      props: { href: '#', disabled: true },
    })
    expect(wrapper.attributes('aria-disabled')).toBe('true')
  })

  it('renders a disabled link button like BLink: no href, tabindex -1, aria-disabled', async () => {
    const wrapper = mount(BButton, {
      props: { href: '/abc', disabled: true },
    })
    expect(wrapper.element.tagName).toBe('A')
    expect(wrapper.attributes('href')).toBeUndefined()
    expect(wrapper.attributes('tabindex')).toBe('-1')
    expect(wrapper.attributes('aria-disabled')).toBe('true')
    await wrapper.setProps({ disabled: false })
    expect(wrapper.attributes('href')).toBe('/abc')
    expect(wrapper.attributes('tabindex')).toBeUndefined()
    expect(wrapper.attributes('aria-disabled')).toBeUndefined()
  })

  it('has aria-disabled if prop to and prop disabled', () => {
    const wrapper = mount(BButton, {
      props: { to: '/abc', disabled: true },
    })
    expect(wrapper.attributes('aria-disabled')).toBe('true')
  })

  it('does not have aria-disabled when tag is button and prop disabled', () => {
    const wrapper = mount(BButton, {
      props: { disabled: true },
    })
    expect(wrapper.attributes('aria-disabled')).toBeUndefined()
  })

  it('has aria-disabled when non-standard tag and prop disabled', () => {
    const wrapper = mount(BButton, {
      props: { disabled: true, tag: 'div' },
    })
    expect(wrapper.attributes('aria-disabled')).toBe('true')
  })

  it('has attr aria-pressed when prop pressed', async () => {
    const wrapper = mount(BButton, {
      props: { pressed: true },
    })
    expect(wrapper.attributes('aria-pressed')).toBe('true')
    await wrapper.setProps({ pressed: false })
    expect(wrapper.attributes('aria-pressed')).toBe('false')
    await wrapper.setProps({ pressed: undefined })
    expect(wrapper.attributes('aria-pressed')).toBeUndefined()
  })

  it('has attr autocomplete when prop pressed', async () => {
    const wrapper = mount(BButton, {
      props: { pressed: true },
    })
    expect(wrapper.attributes('autocomplete')).toBe('off')
    await wrapper.setProps({ pressed: false })
    expect(wrapper.attributes('autocomplete')).toBe('off')
    await wrapper.setProps({ pressed: undefined })
    expect(wrapper.attributes('autocomplete')).toBeUndefined()
  })

  it('has attr disabled when is button and prop disabled', async () => {
    const wrapper = mount(BButton, {
      props: { disabled: true },
    })
    expect(wrapper.attributes('disabled')).toBe('')
    await wrapper.setProps({ disabled: false })
    expect(wrapper.attributes('disabled')).toBeUndefined()
  })

  it('does not have attr disabled when prop disabled but has prop href', () => {
    const wrapper = mount(BButton, {
      props: { disabled: true, href: '/abc' },
    })
    expect(wrapper.attributes('disabled')).toBeUndefined()
  })

  it('does not have attr disabled when prop disabled but has prop to', () => {
    const wrapper = mount(BButton, {
      props: { disabled: true, to: '/abc' },
    })
    expect(wrapper.attributes('disabled')).toBeUndefined()
  })

  it('does not have attr disabled when prop disabled but does not have tag button', () => {
    const wrapper = mount(BButton, {
      props: { disabled: true, tag: 'div' },
    })
    expect(wrapper.attributes('disabled')).toBeUndefined()
  })

  it('has attr href when prop href', async () => {
    const wrapper = mount(BButton, {
      props: { href: '/abc' },
    })
    expect(wrapper.attributes('href')).toBe('/abc')
    await wrapper.setProps({ href: undefined })
    expect(wrapper.attributes('href')).toBeUndefined()
  })

  it('passes rel prop to BLink when prop rel and prop to', () => {
    const wrapper = mount(BButton, {
      props: { to: '/abc', rel: 'foobar' },
    })
    const $blink = wrapper.getComponent(BLink)
    expect($blink.props('rel')).toBe('foobar')
  })

  it('has attr rel when prop rel and prop href', async () => {
    const wrapper = mount(BButton, {
      props: { href: '/abc', rel: 'foobar' },
    })
    expect(wrapper.attributes('rel')).toBe('foobar')
    await wrapper.setProps({ href: undefined })
    expect(wrapper.attributes('rel')).toBeUndefined()
  })

  it('does not have attr rel when not href or to', () => {
    const wrapper = mount(BButton, {
      props: { rel: 'foobar' },
    })
    expect(wrapper.attributes('rel')).toBeUndefined()
  })

  it('has attr role as button when non standard tag', () => {
    const wrapper = mount(BButton, {
      props: { tag: 'div' },
    })
    expect(wrapper.attributes('role')).toBe('button')
  })

  it('has attr role as button when prop href', () => {
    const wrapper = mount(BButton, {
      props: { href: '/abc' },
    })
    expect(wrapper.attributes('role')).toBe('button')
  })

  it('has attr role as button when prop to', () => {
    const wrapper = mount(BButton, {
      props: { to: '/abc' },
    })
    expect(wrapper.attributes('role')).toBe('button')
  })

  it('does not have attr role by default', () => {
    const wrapper = mount(BButton)
    expect(wrapper.attributes('role')).toBeUndefined()
  })

  it('has prop target when prop to and prop target', () => {
    const wrapper = mount(BButton, {
      props: { to: '/abc', target: '_blank' },
    })
    expect(wrapper.attributes('target')).toBe('_blank')
  })

  it('has prop target when prop href and prop target', () => {
    const wrapper = mount(BButton, {
      props: { href: '/abc', target: '_blank' },
    })
    expect(wrapper.attributes('target')).toBe('_blank')
  })

  it('does not have attr target when not link', () => {
    const wrapper = mount(BButton, {
      props: { target: '_blank' },
    })
    expect(wrapper.attributes('target')).toBeUndefined()
  })

  it('has attr type button by default', () => {
    const wrapper = mount(BButton)
    expect(wrapper.attributes('type')).toBe('button')
  })

  it('has attr type when prop type', async () => {
    const wrapper = mount(BButton)
    expect(wrapper.attributes('type')).toBe('button')
    await wrapper.setProps({ type: 'submit' })
    expect(wrapper.attributes('type')).toBe('submit')
    await wrapper.setProps({ type: 'reset' })
    expect(wrapper.attributes('type')).toBe('reset')
  })

  it('does not have attr type when prop type and prop tag', () => {
    const wrapper = mount(BButton, {
      props: { type: 'submit', tag: 'div' },
    })
    expect(wrapper.attributes('type')).toBeUndefined()
  })

  it('does not have attr type when prop type and prop to', () => {
    const wrapper = mount(BButton, {
      props: { type: 'submit', to: '/abc' },
    })
    expect(wrapper.attributes('type')).toBeUndefined()
  })

  it('does not have attr type when prop type and prop href', () => {
    const wrapper = mount(BButton, {
      props: { type: 'submit', href: '/abc' },
    })
    expect(wrapper.attributes('type')).toBeUndefined()
  })

  it('passes to to BLink when prop to', () => {
    const wrapper = mount(BButton, {
      props: { to: '/abc' },
    })
    expect(wrapper.getComponent(BLink).props('to')).toBe('/abc')
    // `to` is a prop of the link, never an HTML attribute
    expect(wrapper.attributes('to')).toBeUndefined()
  })

  it('passes to to BLink when prop href and prop to', () => {
    const wrapper = mount(BButton, {
      props: { href: '/abc', to: '/def' },
    })
    expect(wrapper.getComponent(BLink).props('to')).toBe('/def')
    // `to` is a prop of the link, never an HTML attribute
    expect(wrapper.attributes('to')).toBeUndefined()
  })

  it('passes to to BLink when prop to and prop tag', () => {
    const wrapper = mount(BButton, {
      props: { tag: 'div', to: '/def' },
    })
    expect(wrapper.getComponent(BLink).props('to')).toBe('/def')
    // `to` is a prop of the link, never an HTML attribute
    expect(wrapper.attributes('to')).toBeUndefined()
  })

  it('does not have attr to by default', () => {
    const wrapper = mount(BButton)
    expect(wrapper.attributes('to')).toBeUndefined()
  })

  it('has activeClass when prop activeClass and prop to', () => {
    const wrapper = mount(BButton, {
      props: { to: '/abc', activeClass: 'foobar' },
    })
    const $blink = wrapper.getComponent(BLink)
    expect($blink.props('activeClass')).toBe('foobar')
  })

  it('has nested prop routerComponentName when prop routerComponentName and prop to', () => {
    const wrapper = mount(BButton, {
      props: { to: '/abc', routerComponentName: 'foobar' },
    })
    const $blink = wrapper.getComponent(BLink)
    expect($blink.props('routerComponentName')).toBe('foobar')
  })

  it('emits click when clicked', async () => {
    const wrapper = mount(BButton)
    await wrapper.trigger('click')
    expect(wrapper.emitted()).toHaveProperty('click')
  })

  it('click emit value is MouseEvent', async () => {
    const wrapper = mount(BButton)
    await wrapper.trigger('click')
    const $emitted = wrapper.emitted('click') ?? []
    expect($emitted[0][0] instanceof MouseEvent).toBe(true)
  })

  it('click does not emit event when disabled', async () => {
    const wrapper = mount(BButton, {
      props: { disabled: true },
    })
    await wrapper.trigger('click')
    expect(wrapper.emitted('click')).toBeUndefined()
  })

  it('emits update:pressed when prop pressed', async () => {
    const wrapper = mount(BButton, {
      props: { pressed: true },
    })
    await wrapper.trigger('click')
    expect(wrapper.emitted()).toHaveProperty('update:pressed')
  })

  it('emit update:pressed value is opposite of prop pressed', async () => {
    const wrapper = mount(BButton, {
      props: { pressed: true },
    })
    await wrapper.trigger('click')
    const $emitted = wrapper.emitted('update:pressed') ?? []
    expect($emitted[0][0]).toBe(false)
  })

  it('emit update:pressed value is true when pressed is false', async () => {
    const wrapper = mount(BButton, {
      props: { pressed: false },
    })
    await wrapper.trigger('click')
    const $emitted = wrapper.emitted('update:pressed') ?? []
    expect($emitted[0][0]).toBe(true)
  })

  it('does not emit update:pressed when prop pressed and prop disabled', async () => {
    const wrapper = mount(BButton, {
      props: { pressed: true, disabled: true },
    })
    await wrapper.trigger('click')
    expect(wrapper.emitted('update:pressed')).toBeUndefined()
  })

  it('does not emit update:pressed when pressed is undefined', async () => {
    const wrapper = mount(BButton)
    await wrapper.trigger('click')
    expect(wrapper.emitted('update:pressed')).toBeUndefined()
  })

  it('emits both click and update:pressed when prop pressed and clicked', async () => {
    const wrapper = mount(BButton, {
      props: { pressed: true },
    })
    await wrapper.trigger('click')
    expect(wrapper.emitted()).toHaveProperty('click')
    expect(wrapper.emitted()).toHaveProperty('update:pressed')
  })

  it('renders default slot', () => {
    const wrapper = mount(BButton, {
      slots: { default: 'foobar' },
    })
    expect(wrapper.text()).toBe('foobar')
  })

  it('renders HTML content in default slot', () => {
    const wrapper = mount(BButton, {
      slots: { default: '<strong>bold</strong>' },
    })
    expect(wrapper.find('strong').exists()).toBe(true)
    expect(wrapper.find('strong').text()).toBe('bold')
  })

  it('does not show default slot when loading', () => {
    const wrapper = mount(BButton, {
      props: { loading: true },
      slots: { default: 'foobar' },
    })
    expect(wrapper.text()).not.toContain('foobar')
  })

  it('shows loadingText when loading and not loadingFill', () => {
    const wrapper = mount(BButton, {
      props: { loading: true },
    })
    expect(wrapper.text()).toContain('Loading...')
  })

  it('shows custom loadingText when loading', () => {
    const wrapper = mount(BButton, {
      props: { loading: true, loadingText: 'Please wait...' },
    })
    expect(wrapper.text()).toContain('Please wait...')
  })

  it('does not show loadingText directly when loadingFill', () => {
    const wrapper = mount(BButton, {
      props: { loading: true, loadingFill: true },
    })
    const textNodes = wrapper.element.childNodes
    let hasDirectText = false
    textNodes.forEach((node) => {
      if (node.nodeType === Node.TEXT_NODE && node.textContent?.trim() === 'Loading...') {
        hasDirectText = true
      }
    })
    expect(hasDirectText).toBe(false)
  })

  it('contains BSpinner when loading', () => {
    const wrapper = mount(BButton, {
      props: { loading: true },
    })
    const $spinner = wrapper.findComponent(BSpinner)
    expect($spinner.exists()).toBe(true)
  })

  it('does not contain BSpinner when not loading', () => {
    const wrapper = mount(BButton)
    const $spinner = wrapper.findComponent(BSpinner)
    expect($spinner.exists()).toBe(false)
  })

  it('BSpinner has small true when size is not lg', () => {
    const wrapper = mount(BButton, {
      props: { loading: true },
    })
    const $spinner = wrapper.getComponent(BSpinner)
    expect($spinner.props('small')).toBe(true)
  })

  it('BSpinner has small true when size is sm', () => {
    const wrapper = mount(BButton, {
      props: { loading: true, size: 'sm' },
    })
    const $spinner = wrapper.getComponent(BSpinner)
    expect($spinner.props('small')).toBe(true)
  })

  it('BSpinner has small false when size is lg', () => {
    const wrapper = mount(BButton, {
      props: { loading: true, size: 'lg' },
    })
    const $spinner = wrapper.getComponent(BSpinner)
    expect($spinner.props('small')).toBe(false)
  })

  it('BSpinner small reacts to size change', async () => {
    const wrapper = mount(BButton, {
      props: { loading: true, size: 'sm' },
    })
    const $spinner = wrapper.getComponent(BSpinner)
    expect($spinner.props('small')).toBe(true)
    await wrapper.setProps({ size: 'lg' })
    expect($spinner.props('small')).toBe(false)
  })

  it('hides the loading text visually when loadingFill, next to a spinner without a label', () => {
    const wrapper = mount(BButton, {
      props: { loading: true, loadingFill: true, loadingText: 'Wait...' },
    })
    const hidden = wrapper.findAll('.visually-hidden')
    expect(hidden).toHaveLength(1)
    expect(hidden[0]!.text()).toBe('Wait...')
    expect(wrapper.text()).toBe('Wait...')
    const $spinner = wrapper.getComponent(BSpinner)
    expect($spinner.props('label')).toBeUndefined()
    expect($spinner.attributes('aria-hidden')).toBe('true')
  })

  it('has no hidden text when not loadingFill: the loading text is visible', () => {
    const wrapper = mount(BButton, {
      props: { loading: true, loadingFill: false },
    })
    expect(wrapper.find('.visually-hidden').exists()).toBe(false)
    expect(wrapper.getComponent(BSpinner).props('label')).toBeUndefined()
  })

  it('keeps the hidden loading text with a custom loading-spinner slot when loadingFill', () => {
    const wrapper = mount(BButton, {
      props: { loading: true, loadingFill: true, loadingText: 'Saving' },
      slots: { 'loading-spinner': '<i class="custom-spinner" aria-hidden="true" />' },
    })
    expect(wrapper.find('.custom-spinner').exists()).toBe(true)
    expect(wrapper.findComponent(BSpinner).exists()).toBe(false)
    expect(wrapper.get('.visually-hidden').text()).toBe('Saving')
  })

  it('loading slot overrides default loading content', () => {
    const wrapper = mount(BButton, {
      props: { loading: true },
      slots: { loading: 'custom loading...' },
    })
    expect(wrapper.text()).toBe('custom loading...')
    expect(wrapper.text()).not.toContain('Loading...')
    const $spinner = wrapper.findComponent(BSpinner)
    expect($spinner.exists()).toBe(false)
  })

  it('loading-spinner slot overrides default BSpinner', () => {
    const wrapper = mount(BButton, {
      props: { loading: true },
      slots: { 'loading-spinner': '<div class="custom-spinner">spinning</div>' },
    })
    const $spinner = wrapper.findComponent(BSpinner)
    expect($spinner.exists()).toBe(false)
    const $custom = wrapper.find('.custom-spinner')
    expect($custom.exists()).toBe(true)
    expect($custom.text()).toBe('spinning')
  })

  it('shows loadingText alongside loading-spinner slot when not loadingFill', () => {
    const wrapper = mount(BButton, {
      props: { loading: true },
      slots: { 'loading-spinner': '<span class="custom-spinner" />' },
    })
    expect(wrapper.text()).toContain('Loading...')
    expect(wrapper.find('.custom-spinner').exists()).toBe(true)
  })

  it('shows default slot when loading is false', () => {
    const wrapper = mount(BButton, {
      props: { loading: false },
      slots: { default: 'click me' },
    })
    expect(wrapper.text()).toBe('click me')
  })

  it('switches from loading to default slot content', async () => {
    const wrapper = mount(BButton, {
      props: { loading: true },
      slots: { default: 'click me', loading: 'loading...' },
    })
    expect(wrapper.text()).toBe('loading...')
    await wrapper.setProps({ loading: false })
    expect(wrapper.text()).toBe('click me')
  })

  it('has class btn-link when variant is link', () => {
    const wrapper = mount(BButton, {
      props: { variant: 'link' },
    })
    expect(wrapper.classes()).toContain('btn-link')
  })

  it('has classes btn-link and theme-info when variant is link and theme is info', () => {
    const wrapper = mount(BButton, {
      props: { variant: 'link', color: { theme: 'info' } },
    })
    expect(wrapper.classes()).toContain('btn-link')
    expect(wrapper.classes()).toContain('theme-info')
  })

  it.each(['xs', 'sm', 'lg'] as const)('has class btn-%s when prop size is %s', (size) => {
    const wrapper = mount(BButton, { props: { size } })
    expect(wrapper.classes()).toContain(`btn-${size}`)
  })

  it('does not have class input-group-btn outside an input group', () => {
    const wrapper = mount(BButton)
    expect(wrapper.classes()).not.toContain('input-group-btn')
  })

  it('has class input-group-btn inside a BInputGroup, as a button and as a link', () => {
    const wrapper = mount(BInputGroup, {
      slots: {
        default: () => [h(BButton, { id: 'button' }), h(BButton, { id: 'link', href: '#foo' })],
      },
    })
    expect(wrapper.get('#button').classes()).toContain('input-group-btn')
    expect(wrapper.get('#link').classes()).toContain('input-group-btn')
    // Bootstrap's rule is `.input-group > .input-group-btn`
    expect(wrapper.get('#button').element.parentElement).toBe(wrapper.element)
  })

  it.each([
    [
      { loadingFill: true, size: 'lg' },
      { small: false, label: undefined },
    ],
    [{ loadingFill: false }, { small: true, label: undefined }],
  ] as const)('loading-spinner slot gets the spinner props under props: %o', (props, expected) => {
    const wrapper = mount(BButton, {
      props: { loading: true, loadingText: 'Saving', ...props },
      slots: {
        'loading-spinner': (scope: { props: ButtonSpinnerProps }) =>
          h(BSpinner, { ...scope.props, type: 'grow' }),
      },
    })
    expect(wrapper.getComponent(BSpinner).props()).toMatchObject({ ...expected, type: 'grow' })
    // Once, not again inside the spinner
    expect(wrapper.text()).toBe('Saving')
  })

  it('does not have class hover-lift by default', () => {
    const wrapper = mount(BButton)
    expect(wrapper.classes()).not.toContain('hover-lift')
  })

  it.each([{}, { href: '#foo' }, { to: '/foo' }, { tag: 'div' }])(
    'has class hover-lift exactly once when hoverLift: %o',
    (props) => {
      const wrapper = mount(BButton, { props: { ...props, hoverLift: true } })
      const classes = wrapper.attributes('class')?.split(' ') ?? []
      expect(classes.filter((name) => name === 'hover-lift')).toHaveLength(1)
      expect(wrapper.attributes('hover-lift')).toBeUndefined()
    },
  )

  it('a button that renders BLink ignores the hoverLift default of BLink', () => {
    const wrapper = mount(BButton, {
      props: { to: '/foo' },
      global: { provide: { [defaultsKey as symbol]: ref({ BLink: { hoverLift: true } }) } },
    })
    expect(wrapper.getComponent(BLink).classes()).not.toContain('hover-lift')
  })
})
