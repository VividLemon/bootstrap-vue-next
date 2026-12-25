import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vite-plus/test'
import { h, nextTick } from 'vue'
import BNav from './BNav.vue'
import BNavbar from '../BNavbar/BNavbar.vue'
import BNavbarNav from '../BNavbar/BNavbarNav.vue'
import BNavItemMenu from './BNavItemMenu.vue'
import BMenu from '../BMenu/BMenu.vue'
import BMenuItem from '../BMenu/BMenuItem.vue'
import BSubmenu from '../BMenu/BSubmenu.vue'

const flush = async (frames = 3) => {
  for (let i = 0; i < frames; i++) {
    await nextTick()
    await new Promise((resolve) => requestAnimationFrame(() => resolve(undefined)))
  }
  await nextTick()
}

const items = () => [
  h(BMenuItem, null, () => 'One'),
  h(BSubmenu, { id: 'sub', text: 'More' }, () => [h(BMenuItem, null, () => 'Nested')]),
  h(BMenuItem, null, () => 'Two'),
]

const mountItem = (props: Record<string, unknown> = {}, attrs: Record<string, unknown> = {}) =>
  mount(BNavItemMenu, {
    props: { id: 'n', text: 'Nav', ...props },
    attrs,
    slots: { default: items },
    attachTo: document.body,
  })

const focused = () => document.activeElement?.textContent

describe('nav-item-menu', () => {
  enableAutoUnmount(afterEach)

  describe('markup', () => {
    it('renders li.nav-item without v5 dropdown classes', () => {
      const wrapper = mountItem()
      expect(wrapper.element.tagName).toBe('LI')
      expect(wrapper.classes()).toEqual(['nav-item'])
    })

    it('renders a button.nav-link toggle and a sibling .menu inside the li', () => {
      const wrapper = mountItem()
      expect(wrapper.findComponent(BMenu).exists()).toBe(true)
      const toggle = wrapper.get('button#n')
      expect(toggle.classes()).toEqual(['nav-link'])
      expect(toggle.attributes('type')).toBe('button')
      expect(toggle.text()).toBe('Nav')
      expect(toggle.attributes('aria-expanded')).toBe('false')
      expect(toggle.attributes('aria-controls')).toBe('n-menu')
      expect(toggle.attributes('aria-haspopup')).toBeUndefined()
      const menu = toggle.element.nextElementSibling
      expect(menu?.classList.contains('menu')).toBe(true)
      expect(menu?.id).toBe('n-menu')
      expect(menu?.parentElement).toBe(wrapper.element)
    })

    it('renders inside a BNav as ul.nav > li.nav-item', () => {
      const wrapper = mount(BNav, {
        props: { tabs: true },
        slots: { default: () => h(BNavItemMenu, { text: 'Nav' }, items) },
      })
      expect(wrapper.element.tagName).toBe('UL')
      expect(wrapper.get('ul.nav.nav-tabs > li.nav-item > button.nav-link + .menu').exists()).toBe(
        true,
      )
    })

    it('puts fallthrough attrs on the li', () => {
      const wrapper = mountItem({}, { class: 'from-attrs', 'data-x': '1' })
      expect(wrapper.classes()).toEqual(['nav-item', 'from-attrs'])
      expect(wrapper.attributes('data-x')).toBe('1')
      expect(wrapper.get('button').classes()).toEqual(['nav-link'])
    })

    it('merges toggleAttrs into the toggle without losing its own attributes', () => {
      const wrapper = mountItem({
        toggleAttrs: { class: 'from-toggle', 'aria-label': 'Open', 'aria-controls': 'other' },
      })
      const toggle = wrapper.get('button')
      expect(toggle.classes()).toEqual(['from-toggle', 'nav-link'])
      expect(toggle.attributes('aria-label')).toBe('Open')
      expect(toggle.attributes('aria-controls')).toBe('n-menu')
    })

    it('merges menuAttrs into the menu', () => {
      const wrapper = mountItem({ menuAttrs: { class: 'from-menu', 'data-y': '2' } })
      const menu = wrapper.get('.menu')
      expect(menu.classes()).toContain('from-menu')
      expect(menu.classes()).toContain('menu')
      expect(menu.attributes('data-y')).toBe('2')
    })

    it('renders the button-content slot', () => {
      const wrapper = mount(BNavItemMenu, { slots: { 'button-content': 'Custom' } })
      expect(wrapper.get('button').text()).toBe('Custom')
    })

    it('passes the menu props on to BMenu', () => {
      const wrapper = mountItem({
        placement: 'bottom-end',
        autoClose: 'outside',
        display: 'static',
      })
      const menu = wrapper.findComponent(BMenu)
      expect(menu.props('placement')).toBe('bottom-end')
      expect(menu.props('autoClose')).toBe('outside')
      expect(menu.props('display')).toBe('static')
      expect(menu.props()).not.toHaveProperty('toggleAttrs')
    })

    it('opts into ARIA menu roles through menuAttrs', () => {
      const wrapper = mountItem({ menuAttrs: { role: 'menu' } })
      expect(wrapper.get('button#n').attributes('aria-haspopup')).toBe('menu')
      expect(wrapper.get('.menu').attributes('role')).toBe('menu')
    })

    it('renders the default slot with the show/hide scope', () => {
      const wrapper = mount(BNavItemMenu, {
        props: { id: 'x' },
        slots: { default: `<template #default="{id}">content {{ id }}</template>` },
      })
      expect(wrapper.get('.menu').text()).toBe('content x')
    })
  })

  describe('show and hide', () => {
    it('adds .show to the li, the toggle and the menu while open', async () => {
      const wrapper = mountItem()
      await wrapper.get('button#n').trigger('click')
      await flush()
      expect(wrapper.classes()).toContain('show')
      expect(wrapper.get('button#n').classes()).toContain('show')
      expect(wrapper.get('button#n').attributes('aria-expanded')).toBe('true')
      expect(wrapper.get('.menu').classes()).toContain('show')
      expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([true])
      expect(wrapper.emitted('show')).toHaveLength(1)
      expect(wrapper.emitted('shown')).toHaveLength(1)

      await wrapper.get('button#n').trigger('click')
      await flush()
      expect(wrapper.classes()).not.toContain('show')
      expect(wrapper.get('.menu').classes()).not.toContain('show')
      expect(wrapper.emitted('hidden')).toHaveLength(1)
    })

    it('follows v-model', async () => {
      const wrapper = mountItem({ modelValue: false })
      await wrapper.setProps({ modelValue: true })
      await flush()
      expect(wrapper.classes()).toContain('show')
      expect(wrapper.get('.menu').classes()).toContain('show')
    })

    it('closes on an item click', async () => {
      const wrapper = mountItem({ modelValue: true })
      await flush()
      await wrapper.findAll('.menu-item')[0].trigger('click')
      await flush()
      expect(wrapper.classes()).not.toContain('show')
      expect(wrapper.emitted('hide')?.[0]?.[0]).toMatchObject({ trigger: 'item' })
    })

    it('disables the toggle and cannot be opened by v-model', async () => {
      const wrapper = mountItem({ disabled: true, modelValue: false })
      expect(wrapper.get('button#n').attributes('disabled')).toBeDefined()
      await wrapper.setProps({ modelValue: true })
      await flush()
      expect(wrapper.classes()).not.toContain('show')
      expect(wrapper.get('.menu').classes()).not.toContain('show')
    })

    it('cannot be opened by the keyboard, show() or toggle() while disabled', async () => {
      const wrapper = mountItem({ disabled: true })
      const vm = wrapper.vm as unknown as {
        show: () => Promise<unknown>
        toggle: () => Promise<unknown>
      }
      expect(await vm.show()).toBe('show-prevented')
      expect(await vm.toggle()).toBe(false)
      expect(wrapper.emitted('toggle')).toBeUndefined()
      await wrapper.get('button#n').trigger('keydown', { key: 'ArrowDown' })
      await flush()
      expect(wrapper.classes()).not.toContain('show')
      expect(wrapper.emitted('show')).toBeUndefined()
    })

    it('renders closed when it is disabled and v-model is true', () => {
      const wrapper = mountItem({ disabled: true, modelValue: true })
      expect(wrapper.classes()).not.toContain('show')
      expect(wrapper.get('.menu').classes()).not.toContain('show')
    })

    it('emits toggle once per toggle click, and preventing it keeps the menu closed', async () => {
      const wrapper = mountItem({
        onToggle: (event: { preventDefault: () => void }) => event.preventDefault(),
      })
      await wrapper.get('button#n').trigger('click')
      await flush()
      expect(wrapper.emitted('toggle')).toHaveLength(1)
      expect(wrapper.emitted('toggle-prevented')).toHaveLength(1)
      expect(wrapper.classes()).not.toContain('show')
    })

    it('closes when it becomes disabled', async () => {
      const wrapper = mountItem({ modelValue: true })
      await flush()
      await wrapper.setProps({ disabled: true })
      await flush()
      expect(wrapper.classes()).not.toContain('show')
      expect(wrapper.emitted('update:modelValue')).toEqual([[false]])
      expect(wrapper.emitted('hidden')?.[0]?.[0]).toMatchObject({ trigger: 'disabled' })
    })

    it('exposes show, hide, toggle and update', async () => {
      const wrapper = mountItem()
      const vm = wrapper.vm as unknown as {
        show: () => Promise<unknown>
        hide: () => Promise<unknown>
        toggle: () => Promise<unknown>
        update: () => void
      }
      expect(typeof vm.update).toBe('function')
      await vm.show()
      await flush()
      expect(wrapper.classes()).toContain('show')
      await vm.hide()
      await flush()
      expect(wrapper.classes()).not.toContain('show')
      await vm.toggle()
      await flush()
      expect(wrapper.classes()).toContain('show')
    })
  })

  describe('keyboard and submenus', () => {
    it('ArrowDown on the toggle opens and focuses the first item; Escape returns focus', async () => {
      const wrapper = mountItem()
      await wrapper.get('button#n').trigger('keydown', { key: 'ArrowDown' })
      await flush()
      expect(wrapper.classes()).toContain('show')
      expect(focused()).toBe('One')
      await wrapper.findAll('.menu-item')[0].trigger('keydown', { key: 'Escape' })
      await flush()
      expect(wrapper.classes()).not.toContain('show')
      expect(document.activeElement).toBe(wrapper.get('button#n').element)
    })

    it('opens a BSubmenu from the keyboard and keeps the nav menu open', async () => {
      const wrapper = mountItem({ modelValue: true })
      await flush()
      const trigger = wrapper.get('#sub')
      ;(trigger.element as HTMLElement).focus()
      await trigger.trigger('keydown', { key: 'ArrowRight' })
      await flush()
      expect(trigger.element.parentElement?.classList.contains('show')).toBe(true)
      expect(focused()).toBe('Nested')
      expect(wrapper.classes()).toContain('show')
    })

    it('passes submenuTriggers to its submenus', async () => {
      const wrapper = mountItem({ modelValue: true, submenuTriggers: null })
      await flush()
      await wrapper.get('#sub').trigger('click')
      await flush()
      expect(wrapper.get('#sub').element.parentElement?.classList.contains('show')).toBe(false)
    })

    it('closes its open submenus when it hides', async () => {
      const wrapper = mountItem({ modelValue: true })
      await flush()
      await wrapper.get('#sub').trigger('click')
      await flush()
      expect(wrapper.get('#sub').element.parentElement?.classList.contains('show')).toBe(true)
      await wrapper.setProps({ modelValue: false })
      await flush()
      expect(wrapper.get('#sub').element.parentElement?.classList.contains('show')).toBe(false)
    })
  })

  // v6 alpha.2 `menu.ts` has no navbar exception: Floating UI positions navbar menus in both the
  // expanded and the collapsed (drawer) layout, and the menu stays next to its toggle
  describe('inside a navbar', () => {
    const mountInNavbar = (props: Record<string, unknown> = {}) =>
      mount(BNavbar, {
        props: { expand: 'md' },
        attrs: { 'data-bs-theme': 'dark' },
        slots: {
          default: () =>
            h(BNavbarNav, null, () =>
              h(BNavItemMenu, { id: 'n', text: 'Nav', ...props }, { default: items }),
            ),
        },
        attachTo: document.body,
      })

    it('renders nav.navbar > ul.navbar-nav > li.nav-item > button.nav-link + .menu', () => {
      const wrapper = mountInNavbar()
      const li = wrapper.get('nav.navbar ul.navbar-nav > li.nav-item')
      expect(li.get(':scope > button.nav-link').attributes('aria-controls')).toBe('n-menu')
      expect(li.get(':scope > .menu').attributes('id')).toBe('n-menu')
      expect(li.find('[data-bs-theme]').exists()).toBe(false)
    })

    it('positions the menu with Floating UI, not static display', async () => {
      const wrapper = mountInNavbar({ modelValue: true })
      await flush()
      const menu = wrapper.get('.menu')
      expect(menu.attributes('data-bs-display')).toBeUndefined()
      expect(menu.attributes('data-bs-placement')).toBe('bottom-start')
      expect((menu.element as HTMLElement).style.position).toBe('absolute')
    })

    it('keeps display="static" as an opt-out', async () => {
      const wrapper = mountInNavbar({ modelValue: true, display: 'static' })
      await flush()
      const menu = wrapper.get('.menu')
      expect(menu.attributes('data-bs-display')).toBe('static')
      expect(menu.attributes('data-bs-placement')).toBeUndefined()
    })
  })
})
