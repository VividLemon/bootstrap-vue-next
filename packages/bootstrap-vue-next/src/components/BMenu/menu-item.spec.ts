import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { h, ref } from 'vue'
import BMenuItem from './BMenuItem.vue'
import BLink from '../BLink/BLink.vue'
import type { MenuItemIconProps } from '../../types'
import { menuInjectionKey } from '../../utils/keys'

const provideMenu = () => {
  const itemClick = vi.fn<(event: Event) => void>()
  return {
    itemClick,
    provide: {
      [menuInjectionKey as symbol]: {
        id: ref('m'),
        show: () => Promise.resolve(true),
        hide: () => Promise.resolve(true),
        toggle: () => Promise.resolve(true),
        visible: ref(true),
        itemClick,
        ariaMenu: ref(false),
        submenuTriggers: ref(['click', 'hover']),
        submenuDelay: ref({ show: 0, hide: 100 }),
      },
    },
  }
}

describe('menu-item', () => {
  enableAutoUnmount(afterEach)

  it('renders button.menu-item with type button and no li or role', () => {
    const wrapper = mount(BMenuItem, { slots: { default: 'Action' } })
    expect(wrapper.element.tagName).toBe('BUTTON')
    expect(wrapper.classes()).toContain('menu-item')
    expect(wrapper.attributes('type')).toBe('button')
    expect(wrapper.attributes('role')).toBeUndefined()
    expect(wrapper.text()).toBe('Action')
  })

  it('renders the text prop', () => {
    const wrapper = mount(BMenuItem, { props: { text: 'From prop' } })
    expect(wrapper.text()).toBe('From prop')
  })

  it('renders a link with href or to', () => {
    const wrapper = mount(BMenuItem, { props: { href: '/x' } })
    expect(wrapper.findComponent(BLink).exists()).toBe(true)
    expect(wrapper.element.tagName).toBe('A')
    expect(wrapper.attributes('href')).toBe('/x')
    expect(wrapper.classes()).toContain('menu-item')
    expect(wrapper.attributes('type')).toBeUndefined()
  })

  it('puts fallthrough attrs on the item', () => {
    const wrapper = mount(BMenuItem, { attrs: { class: 'custom', 'data-x': '1' } })
    expect(wrapper.classes()).toContain('custom')
    expect(wrapper.classes()).toContain('menu-item')
    expect(wrapper.attributes('data-x')).toBe('1')
  })

  it('marks active items with .active and aria-current', () => {
    const wrapper = mount(BMenuItem, { props: { active: true } })
    expect(wrapper.classes()).toContain('active')
    expect(wrapper.attributes('aria-current')).toBe('true')
  })

  it('disables a button item', () => {
    const wrapper = mount(BMenuItem, { props: { disabled: true } })
    expect(wrapper.classes()).toContain('disabled')
    expect(wrapper.attributes('disabled')).toBeDefined()
    expect(wrapper.attributes('aria-disabled')).toBe('true')
  })

  it('adds the theme class from color', () => {
    const wrapper = mount(BMenuItem, { props: { color: { theme: 'danger' } } })
    expect(wrapper.classes()).toContain('theme-danger')
  })

  it('renders the check mark only when selected is set, and .selected when true', () => {
    expect(mount(BMenuItem).find('.menu-item-check').exists()).toBe(false)
    const unselected = mount(BMenuItem, { props: { selected: false } })
    expect(unselected.find('svg.menu-item-check').exists()).toBe(true)
    expect(unselected.classes()).not.toContain('selected')
    const selected = mount(BMenuItem, { props: { selected: true } })
    expect(selected.classes()).toContain('selected')
    expect(selected.get('svg.menu-item-check').attributes('aria-hidden')).toBe('true')
  })

  it('exposes the selected state to assistive technology', async () => {
    const wrapper = mount(BMenuItem, { props: { selected: true } })
    expect(wrapper.attributes('aria-pressed')).toBe('true')
    await wrapper.setProps({ selected: false })
    expect(wrapper.attributes('aria-pressed')).toBe('false')
    await wrapper.setProps({ selected: undefined })
    expect(wrapper.attributes('aria-pressed')).toBeUndefined()
  })

  it('uses aria-checked for checkbox and radio menu item roles', () => {
    const wrapper = mount(BMenuItem, {
      props: { selected: true },
      attrs: { role: 'menuitemradio' },
    })
    expect(wrapper.attributes('aria-checked')).toBe('true')
    expect(wrapper.attributes('aria-pressed')).toBeUndefined()
  })

  it('wraps content and description in .menu-item-content', () => {
    const wrapper = mount(BMenuItem, {
      props: { description: 'Details' },
      slots: { default: 'Label' },
    })
    const content = wrapper.get('.menu-item-content')
    expect(content.text()).toContain('Label')
    expect(content.get('small.menu-item-description').text()).toBe('Details')
  })

  it('uses the description slot', () => {
    const wrapper = mount(BMenuItem, { slots: { description: 'Slot details' } })
    expect(wrapper.get('.menu-item-description').text()).toBe('Slot details')
  })

  it('renders the icon slot before the content', () => {
    const wrapper = mount(BMenuItem, {
      slots: { icon: () => h('svg', { class: 'menu-item-icon' }), default: 'Label' },
    })
    expect(wrapper.element.firstElementChild?.classList.contains('menu-item-icon')).toBe(true)
  })

  it('emits click and reports the click to the menu', async () => {
    const { itemClick, provide } = provideMenu()
    const wrapper = mount(BMenuItem, { global: { provide } })
    await wrapper.trigger('click')
    expect(wrapper.emitted('click')).toHaveLength(1)
    expect(itemClick).toHaveBeenCalledOnce()
    expect(itemClick.mock.calls[0]?.[0]).toBeInstanceOf(MouseEvent)
  })

  it('does not emit or hide when a disabled link is clicked', async () => {
    const { itemClick, provide } = provideMenu()
    const wrapper = mount(BMenuItem, { props: { href: '/x', disabled: true }, global: { provide } })
    await wrapper.trigger('click')
    expect(wrapper.emitted('click')).toBeUndefined()
    expect(itemClick).not.toHaveBeenCalled()
  })

  it('icon slot gets the class and aria-hidden under props', () => {
    const wrapper = mount(BMenuItem, {
      slots: { icon: ({ props }: { props: MenuItemIconProps }) => h('svg', props) },
    })
    const icon = wrapper.get('svg')
    expect(icon.classes()).toEqual(['menu-item-icon'])
    expect(icon.attributes('aria-hidden')).toBe('true')
  })
})
