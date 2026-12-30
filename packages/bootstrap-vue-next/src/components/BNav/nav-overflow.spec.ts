import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test'
import { defineComponent, h, nextTick, onMounted, ref } from 'vue'
import BNav from './BNav.vue'
import BNavItem from './BNavItem.vue'
import BNavItemMenu from './BNavItemMenu.vue'
import BNavOverflow from './BNavOverflow.vue'
import BNavText from './BNavText.vue'
import BNavbarNav from '../BNavbar/BNavbarNav.vue'
import BMenuItem from '../BMenu/BMenuItem.vue'
import type { ShowHideSlotsData } from '../../types'

// jsdom has no layout: the wrapper's width is `wrapperWidth`, every nav item is 100px wide and the
// More item 60px
let wrapperWidth = 1000
const ITEM = 100
const MORE = 60

const flush = async (frames = 3) => {
  for (let i = 0; i < frames; i++) {
    await nextTick()
    await new Promise((resolve) => requestAnimationFrame(() => resolve(undefined)))
  }
  await nextTick()
}

const resize = async (width: number) => {
  wrapperWidth = width
  window.dispatchEvent(new Event('resize'))
  await flush()
}

beforeEach(() => {
  wrapperWidth = 1000
  // happy-dom's ResizeObserver never fires: measure on window `resize` (the fallback) instead
  vi.stubGlobal('ResizeObserver', undefined)
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockImplementation(function (
    this: HTMLElement,
  ) {
    return this.classList.contains('nav-overflow') ? wrapperWidth : 0
  })
  vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockImplementation(function (
    this: HTMLElement,
  ) {
    if (this.classList.contains('nav-overflow-item')) return MORE
    if (this.classList.contains('nav-item')) return ITEM
    return 0
  })
})
afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

const labels = ['One', 'Two', 'Three', 'Four', 'Five']

const mountOverflow = (
  props: Record<string, unknown> = {},
  items: () => ReturnType<typeof h>[] = () =>
    labels.map((label) => h(BNavItem, { href: `#${label}` }, () => label)),
  slots: Record<string, () => unknown> = {},
) =>
  mount(BNavOverflow, {
    props,
    slots: { default: () => h(BNav, { pills: true }, items), ...slots },
    attachTo: document.body,
  })

const navItems = (wrapper: ReturnType<typeof mountOverflow>) =>
  wrapper.findAll('ul.nav > li.nav-item:not(.nav-overflow-item)')
const hidden = (wrapper: ReturnType<typeof mountOverflow>) =>
  navItems(wrapper)
    .filter((li) => li.attributes('data-bs-nav-overflow') === 'true')
    .map((li) => li.text())
const moreItem = (wrapper: ReturnType<typeof mountOverflow>) => wrapper.get('li.nav-overflow-item')
const menuCopies = (wrapper: ReturnType<typeof mountOverflow>) =>
  wrapper.findAll('.nav-overflow-menu > *').map((el) => el.text())

describe('nav-overflow', () => {
  enableAutoUnmount(afterEach)

  describe('markup', () => {
    it('renders div.nav-overflow > ul.nav with the More item at its end', async () => {
      const wrapper = mountOverflow()
      await flush()
      expect(wrapper.element.tagName).toBe('DIV')
      expect(wrapper.classes()).toContain('nav-overflow')
      expect(wrapper.classes()).toContain('nav-overflow-initialized')
      const nav = wrapper.get('div.nav-overflow > ul.nav.nav-pills')
      const last = nav.element.lastElementChild!
      expect(last.className).toBe('nav-item nav-overflow-item d-none')
      const toggle = moreItem(wrapper).get('button')
      expect(toggle.classes()).toEqual(['nav-link', 'nav-overflow-toggle'])
      expect(toggle.attributes('type')).toBe('button')
      expect(toggle.attributes('aria-expanded')).toBe('false')
      expect(toggle.find('.nav-overflow-icon svg').exists()).toBe(true)
      expect(toggle.get('.nav-overflow-text').text()).toBe('More')
      expect(moreItem(wrapper).find('.nav-overflow-menu.menu').exists()).toBe(true)
    })

    it('fallthrough attrs go to the wrapper', () => {
      const wrapper = mount(BNavOverflow, {
        attrs: { id: 'w', class: 'extra' },
        slots: { default: () => h(BNav) },
      })
      expect(wrapper.attributes('id')).toBe('w')
      expect(wrapper.classes()).toContain('extra')
    })

    it('leaves BNav unchanged outside BNavOverflow', () => {
      const wrapper = mount(BNav, { slots: { default: () => h(BNavItem, () => 'One') } })
      expect(wrapper.find('.nav-overflow-item').exists()).toBe(false)
      expect(wrapper.get('li').attributes('data-bs-nav-overflow')).toBeUndefined()
    })

    it('keep adds .nav-overflow-keep to the li', () => {
      const wrapper = mount(BNav, {
        slots: {
          default: () => [
            h(BNavItem, { keep: true }, () => 'One'),
            h(BNavItemMenu, { keep: true, text: 'Menu' }),
          ],
        },
      })
      expect(wrapper.findAll('li.nav-overflow-keep')).toHaveLength(2)
    })

    it('only the first nav binds: a nested nav renders no More item', async () => {
      const wrapper = mountOverflow({}, () => [
        h(BNavItem, null, () => 'One'),
        h('li', [h(BNav, null, () => h(BNavItem, null, () => 'Inner'))]),
      ])
      await flush()
      expect(wrapper.findAll('.nav-overflow-item')).toHaveLength(1)
    })

    it('warns about a second nav, which does not bind', async () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
      const nav = (label: string) => h(BNav, null, () => h(BNavItem, null, () => label))
      const wrapper = mount(BNavOverflow, { slots: { default: () => [nav('One'), nav('Two')] } })
      await flush()
      expect(wrapper.findAll('.nav-overflow-item')).toHaveLength(1)
      expect(warn).toHaveBeenCalledOnce()
      expect(warn.mock.calls[0]?.[0]).toContain('BNavOverflow')
    })

    it('binds the nav that replaces the bound one', async () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
      const tabs = ref(false)
      const wrapper = mount(BNavOverflow, {
        slots: {
          default: () =>
            h(BNav, { key: String(tabs.value), tabs: tabs.value }, () =>
              labels.map((label) => h(BNavItem, null, () => label)),
            ),
        },
        attachTo: document.body,
      })
      await resize(350)
      tabs.value = true
      await flush()
      expect(wrapper.find('.nav-tabs').exists()).toBe(true)
      expect(hidden(wrapper)).toEqual(['Three', 'Four', 'Five'])
      expect(warn).not.toHaveBeenCalled()
    })

    it('BNavbarNav binds and adds .nav', async () => {
      const wrapper = mount(BNavOverflow, {
        slots: {
          default: () => h(BNavbarNav, null, () => labels.map((l) => h(BNavItem, () => l))),
        },
        attachTo: document.body,
      })
      await flush()
      expect(wrapper.get('ul').classes()).toEqual(['navbar-nav', 'nav'])
      await resize(300)
      expect(hidden(wrapper)).toEqual(['Three', 'Four', 'Five'])
    })
  })

  describe('measuring', () => {
    it('shows every item and hides the More item when everything fits', async () => {
      const wrapper = mountOverflow()
      await flush()
      expect(hidden(wrapper)).toEqual([])
      expect(moreItem(wrapper).classes()).toContain('d-none')
      expect(menuCopies(wrapper)).toEqual([])
    })

    it('moves the items past the space left by the More item into the menu', async () => {
      const wrapper = mountOverflow()
      await flush()
      // 5 × 100 > 350, and 350 − 60 leaves room for two items
      await resize(350)
      expect(hidden(wrapper)).toEqual(['Three', 'Four', 'Five'])
      expect(moreItem(wrapper).classes()).not.toContain('d-none')
      expect(menuCopies(wrapper)).toEqual(['Three', 'Four', 'Five'])
      await resize(1000)
      expect(hidden(wrapper)).toEqual([])
      expect(menuCopies(wrapper)).toEqual([])
    })

    it('counts the nav column-gap and the wrapper padding', async () => {
      const getComputedStyle = window.getComputedStyle
      vi.spyOn(window, 'getComputedStyle').mockImplementation((el, pseudo) => {
        const style = getComputedStyle(el, pseudo)
        if ((el as HTMLElement).classList.contains('nav')) {
          return { ...style, columnGap: '10px' } as CSSStyleDeclaration
        }
        if ((el as HTMLElement).classList.contains('nav-overflow')) {
          return {
            ...style,
            paddingInlineStart: '20px',
            paddingInlineEnd: '20px',
          } as CSSStyleDeclaration
        }
        return style
      })
      const wrapper = mountOverflow()
      await flush()
      // 5 × 110 − 10 = 540 fits in 580 − 40
      await resize(580)
      expect(hidden(wrapper)).toEqual([])
      // 540 > 530 − 40; 490 + 10 − 70 = 430 leaves room for three items (330)
      await resize(530)
      expect(hidden(wrapper)).toEqual(['Four', 'Five'])
    })

    it('never overflows keep items, and takes their width off first', async () => {
      const wrapper = mountOverflow({}, () =>
        labels.map((label, i) => h(BNavItem, { keep: i === 4 }, () => label)),
      )
      await flush()
      await resize(350)
      // 350 − 100 (Five) − 60 leaves room for one item
      expect(hidden(wrapper)).toEqual(['Two', 'Three', 'Four'])
    })

    it('threshold keeps at least that many items visible', async () => {
      const wrapper = mountOverflow({ threshold: 3 })
      await flush()
      await resize(250)
      expect(hidden(wrapper)).toEqual(['Four', 'Five'])
    })

    it.each([
      [700, 600],
      ['md', 700],
    ])('collapseBelow %s moves everything but keep items below the width', async (value, width) => {
      const wrapper = mountOverflow({ collapseBelow: value }, () =>
        labels.map((label, i) => h(BNavItem, { keep: i === 0 }, () => label)),
      )
      await flush()
      await resize(width)
      expect(hidden(wrapper)).toEqual(['Two', 'Three', 'Four', 'Five'])
      await resize(1000)
      expect(hidden(wrapper)).toEqual([])
    })

    it('ignores BNavText and non-item children, which count as fixed', async () => {
      const wrapper = mountOverflow({}, () => [
        h(BNavItem, null, () => 'One'),
        h(BNavText, null, () => 'Text'),
        h(BNavItem, null, () => 'Two'),
      ])
      await flush()
      await resize(100)
      expect(menuCopies(wrapper)).toEqual(['One', 'Two'])
      expect(wrapper.get('.navbar-text').attributes('data-bs-nav-overflow')).toBeUndefined()
    })

    it('measures again when items change, in DOM order', async () => {
      const show = ref(false)
      const wrapper = mountOverflow({}, () => [
        ...(show.value ? [h(BNavItem, { key: 'zero' }, () => 'Zero')] : []),
        ...labels.map((label) => h(BNavItem, { key: label }, () => label)),
      ])
      await flush()
      await resize(550)
      expect(hidden(wrapper)).toEqual([])
      show.value = true
      await flush()
      expect(hidden(wrapper)).toEqual(['Four', 'Five'])
      expect(menuCopies(wrapper)).toEqual(['Four', 'Five'])
    })

    it('measures with a ResizeObserver on the wrapper when there is one', async () => {
      let callback: (() => void) | undefined
      const observe = vi.fn<(element: Element) => void>()
      vi.stubGlobal(
        'ResizeObserver',
        class {
          constructor(cb: () => void) {
            callback = cb
          }
          observe = observe
          disconnect = vi.fn<() => void>()
        },
      )
      const wrapper = mountOverflow()
      await flush()
      expect(observe).toHaveBeenCalledWith(wrapper.element)
      wrapperWidth = 350
      callback?.()
      await flush()
      expect(hidden(wrapper)).toEqual(['Three', 'Four', 'Five'])
    })

    it('exposes update()', async () => {
      const wrapper = mountOverflow()
      await flush()
      wrapperWidth = 350
      ;(wrapper.vm as unknown as { update: () => void }).update()
      await flush()
      expect(hidden(wrapper)).toEqual(['Three', 'Four', 'Five'])
    })

    it('emits overflow on every measurement with overflowed items, as v6', async () => {
      const wrapper = mountOverflow()
      await flush()
      expect(wrapper.emitted('overflow')).toBeUndefined()
      await resize(350)
      await resize(340)
      const payload = [{ overflowCount: 3, visibleCount: 2 }]
      expect(wrapper.emitted('overflow')).toEqual([payload, payload])
      await resize(1000)
      expect(wrapper.emitted('overflow')).toHaveLength(2)
    })

    it('counts the More item in the first measurement', async () => {
      wrapperWidth = 350
      const wrapper = mountOverflow()
      await flush()
      expect(hidden(wrapper)).toEqual(['Three', 'Four', 'Five'])
      expect(wrapper.emitted('overflow')).toEqual([[{ overflowCount: 3, visibleCount: 2 }]])
    })
  })

  describe('More menu', () => {
    it('copies link props, active and disabled into menu items', async () => {
      const wrapper = mountOverflow({}, () => [
        h(BNavItem, null, () => 'One'),
        h(
          BNavItem,
          { href: '/two', active: true, linkAttrs: { id: 'x', title: 't' } },
          () => 'Two',
        ),
        h(BNavItem, { disabled: true }, () => 'Three'),
      ])
      await flush()
      await resize(250)
      const copies = wrapper.findAll('.nav-overflow-menu > .menu-item')
      expect(copies.map((c) => c.text())).toEqual(['Two', 'Three'])
      expect(copies[0]!.element.tagName).toBe('A')
      expect(copies[0]!.attributes('href')).toBe('/two')
      expect(copies[0]!.attributes('title')).toBe('t')
      expect(copies[0]!.attributes('id')).toBeUndefined()
      expect(copies[0]!.classes()).toContain('active')
      expect(copies[0]!.attributes('aria-current')).toBe('true')
      expect(copies[1]!.classes()).toContain('disabled')
      expect(copies[1]!.attributes('aria-disabled')).toBe('true')
    })

    it('a copy click emits the item click and closes the menu', async () => {
      const onClick = vi.fn<(event: MouseEvent) => void>()
      const wrapper = mountOverflow({}, () => [
        h(BNavItem, null, () => 'One'),
        h(BNavItem, { onClick }, () => 'Two'),
      ])
      await flush()
      await resize(100)
      await moreItem(wrapper).get('.nav-overflow-toggle').trigger('click')
      await flush()
      expect(moreItem(wrapper).classes()).toContain('show')
      await wrapper.findAll('.nav-overflow-menu > .menu-item')[1]!.trigger('click')
      await flush()
      expect(onClick).toHaveBeenCalledOnce()
      expect(moreItem(wrapper).get('.nav-overflow-toggle').attributes('aria-expanded')).toBe(
        'false',
      )
    })

    it('a BNavItemMenu becomes a submenu of the More menu, its own menu content unmounted', async () => {
      const wrapper = mountOverflow({}, () => [
        h(BNavItem, null, () => 'One'),
        h(BNavItemMenu, { text: 'Products', show: true, modelValue: true }, () => [
          h(BMenuItem, { href: '#a' }, () => 'Laptops'),
        ]),
      ])
      await flush()
      const original = navItems(wrapper)[1]!
      expect(original.find('.menu').text()).toBe('Laptops')
      await resize(100)
      expect(original.attributes('data-bs-nav-overflow')).toBe('true')
      expect(original.classes()).not.toContain('show')
      expect(original.get('.nav-link').attributes('aria-expanded')).toBe('false')
      expect(original.find('.menu').text()).toBe('')
      const submenu = wrapper.get('.nav-overflow-menu > .submenu')
      expect(submenu.get(':scope > button.menu-item').text()).toBe('Products')
      expect(submenu.get(':scope > .menu').text()).toBe('Laptops')
      await resize(1000)
      expect(wrapper.find('.nav-overflow-menu > .submenu').exists()).toBe(false)
      expect(original.find('.menu').text()).toBe('Laptops')
    })

    it("an overflowed BNavItemMenu's slot scope is about its submenu", async () => {
      let scope!: ShowHideSlotsData
      const wrapper = mountOverflow({}, () => [
        h(BNavItem, null, () => 'One'),
        h(BNavItemMenu, { text: 'Products' }, (data: ShowHideSlotsData) => {
          scope = data
          return h('span', 'content')
        }),
      ])
      await flush()
      await resize(100)
      await moreItem(wrapper).get('.nav-overflow-toggle').trigger('click')
      await flush()
      const more = wrapper.get('.nav-overflow-menu')
      const submenu = more.get('.submenu')
      expect(more.classes()).toContain('show')
      expect(scope.visible).toBe(false)
      expect(scope.active).toBe(false)
      expect(submenu.get(':scope > .menu-item').attributes('id')).toBe(scope.id)

      expect(await scope.show()).toBe(true)
      await flush()
      expect(submenu.classes()).toContain('show')
      expect(scope.visible).toBe(true)

      expect(await scope.hide('mine')).toBe('mine')
      await flush()
      expect(submenu.classes()).not.toContain('show')
      expect(scope.visible).toBe(false)
      expect(more.classes()).toContain('show')

      await scope.toggle()
      await flush()
      expect(scope.visible).toBe(true)
      await scope.toggle()
      await flush()
      expect(scope.visible).toBe(false)
      expect(more.classes()).toContain('show')
    })

    it("a disabled BNavItemMenu's submenu can't be shown from its slot scope", async () => {
      let scope!: ShowHideSlotsData
      const wrapper = mountOverflow({}, () => [
        h(BNavItem, null, () => 'One'),
        h(BNavItemMenu, { text: 'Products', disabled: true }, (data: ShowHideSlotsData) => {
          scope = data
          return h('span', 'content')
        }),
      ])
      await flush()
      await resize(100)
      expect(await scope.show()).toBe('show-prevented')
      expect(await scope.toggle()).toBe(false)
      await flush()
      expect(wrapper.get('.nav-overflow-menu > .submenu').classes()).not.toContain('show')
    })

    it('a BNavItemMenu button-content slot is the submenu trigger', async () => {
      const wrapper = mountOverflow({}, () => [
        h(BNavItem, null, () => 'One'),
        h(
          BNavItemMenu,
          { disabled: true },
          { 'button-content': () => h('b', 'Custom'), default: () => 'x' },
        ),
      ])
      await flush()
      await resize(100)
      const trigger = wrapper.get('.nav-overflow-menu > .submenu > button')
      expect(trigger.html()).toContain('<b>Custom</b>')
      expect(trigger.attributes('disabled')).toBeDefined()
    })

    it('moreText, iconPlacement, more-icon and button-content', async () => {
      const wrapper = mountOverflow({ moreText: 'All', iconPlacement: 'end' })
      await flush()
      const spans = () =>
        moreItem(wrapper)
          .findAll('.nav-overflow-toggle > span')
          .map((s) => s.classes()[0])
      expect(spans()).toEqual(['nav-overflow-text', 'nav-overflow-icon'])
      expect(moreItem(wrapper).get('.nav-overflow-text').text()).toBe('All')

      await wrapper.setProps({ moreText: '' })
      expect(spans()).toEqual(['nav-overflow-icon'])
      expect(moreItem(wrapper).get('button').attributes('aria-label')).toBe('More')

      const custom = mountOverflow({}, undefined, {
        'more-icon': () => h('i', { class: 'my-icon' }),
      })
      await flush()
      expect(custom.find('.nav-overflow-icon > i.my-icon').exists()).toBe(true)

      const content = mountOverflow({ moreText: '' }, undefined, {
        'button-content': ({ overflowCount }: { overflowCount: number }) =>
          `+${overflowCount}` as unknown as ReturnType<typeof h>,
      } as Record<string, () => unknown>)
      await flush()
      await resize(350)
      const toggle = moreItem(content).get('button')
      expect(toggle.text()).toBe('+3')
      expect(toggle.attributes('aria-label')).toBeUndefined()
    })

    it('menuPlacement, menuStrategy, menuAttrs and toggleAttrs', async () => {
      const wrapper = mountOverflow({
        menuPlacement: 'top-start',
        menuStrategy: 'fixed',
        menuAttrs: { class: 'extra', 'data-x': '1' },
        toggleAttrs: { 'aria-label': 'Show more links' },
      })
      await flush()
      const menu = wrapper.get('.nav-overflow-menu')
      expect(menu.classes()).toEqual(expect.arrayContaining(['extra', 'nav-overflow-menu', 'menu']))
      expect(menu.attributes('data-x')).toBe('1')
      expect(moreItem(wrapper).get('button').attributes('aria-label')).toBe('Show more links')
      const props = wrapper.findComponent({ name: 'BMenu' }).props()
      expect(props.placement).toBe('top-start')
      expect(props.strategy).toBe('fixed')
    })

    it('every measurement closes the More menu, as v6', async () => {
      const wrapper = mountOverflow()
      await flush()
      await resize(350)
      await moreItem(wrapper).get('button').trigger('click')
      await flush()
      expect(moreItem(wrapper).get('button').attributes('aria-expanded')).toBe('true')
      await resize(340)
      expect(hidden(wrapper)).toEqual(['Three', 'Four', 'Five'])
      expect(moreItem(wrapper).get('button').attributes('aria-expanded')).toBe('false')
    })
  })

  describe('focus', () => {
    it('a focused item that overflows hands focus to the More toggle', async () => {
      const wrapper = mountOverflow()
      await flush()
      ;(navItems(wrapper)[4]!.get('.nav-link').element as HTMLElement).focus()
      await resize(350)
      expect(document.activeElement).toBe(moreItem(wrapper).get('button').element)
    })

    it('a focused copy whose item comes back hands focus to the item', async () => {
      const wrapper = mountOverflow()
      await flush()
      await resize(350)
      await moreItem(wrapper).get('button').trigger('click')
      await flush()
      const copy = wrapper.findAll('.nav-overflow-menu > .menu-item')[0]!
      ;(copy.element as HTMLElement).focus()
      await resize(1000)
      expect(document.activeElement).toBe(navItems(wrapper)[2]!.get('.nav-link').element)
    })

    it('a focused copy that stays overflowed hands focus to the toggle', async () => {
      const wrapper = mountOverflow()
      await flush()
      await resize(350)
      await moreItem(wrapper).get('button').trigger('click')
      await flush()
      ;(wrapper.findAll('.nav-overflow-menu > .menu-item')[2]!.element as HTMLElement).focus()
      await resize(450)
      expect(document.activeElement).toBe(moreItem(wrapper).get('button').element)
    })

    it('a measurement that changes nothing hands focus from the closed menu to the toggle', async () => {
      const wrapper = mountOverflow({}, () => [
        ...labels.map((label) => h(BNavItem, null, () => label)),
        h(BNavItemMenu, { text: 'Menu' }, () => h(BMenuItem, null, () => 'Inner')),
      ])
      await resize(350)
      await moreItem(wrapper).get('button').trigger('click')
      await flush()
      ;(wrapper.get('.nav-overflow-menu > .submenu > button').element as HTMLElement).focus()
      await resize(340)
      expect(document.activeElement).toBe(moreItem(wrapper).get('button').element)
    })

    it('a focused submenu copy whose item comes back hands focus to the item', async () => {
      const wrapper = mountOverflow({}, () => [
        h(BNavItem, null, () => 'One'),
        h(BNavItemMenu, { text: 'Menu' }, () => h(BMenuItem, null, () => 'Inner')),
      ])
      await resize(190)
      await moreItem(wrapper).get('button').trigger('click')
      await flush()
      ;(wrapper.get('.nav-overflow-menu > .submenu > button').element as HTMLElement).focus()
      await resize(1000)
      expect(document.activeElement).toBe(navItems(wrapper)[1]!.get('.nav-link').element)
    })
  })

  describe('slots that change', () => {
    const icon = () => h('i', { class: 'mine' })

    it('a copy follows its item when the parent re-renders, without remounting', async () => {
      const mounted = vi.fn<() => void>()
      const Content = defineComponent({
        props: { text: { type: String, default: '' } },
        setup: (props) => {
          onMounted(mounted)
          return () => props.text
        },
      })
      const text = ref('old')
      const Parent = defineComponent({
        setup: () => () => {
          // Captured by the slot functions, as `v-for` does
          const value = text.value
          return h(BNavOverflow, null, () =>
            h(BNav, null, () => [
              h(BNavItem, null, () => h(Content, { text: value })),
              h(BNavItemMenu, null, {
                'button-content': () => `menu ${value}`,
                default: () => h(BMenuItem, null, () => `inner ${value}`),
              }),
            ]),
          )
        },
      })
      wrapperWidth = 10
      const wrapper = mount(Parent, { attachTo: document.body })
      await flush()
      const menu = () => wrapper.get('.nav-overflow-menu').text()
      expect(menu()).toBe('oldmenu oldinner old')
      const count = mounted.mock.calls.length
      await moreItem(wrapper as never)
        .get('button')
        .trigger('click')
      text.value = 'new'
      await flush()
      expect(menu()).toBe('newmenu newinner new')
      expect(mounted).toHaveBeenCalledTimes(count)
      // Not a measurement, so the open menu stays open
      expect(moreItem(wrapper as never).classes()).toContain('show')
    })

    it('copies follow slots swapped, added and removed in a compiled template', async () => {
      const items = ref([{ id: 1, text: 'old' }])
      const custom = ref(false)
      wrapperWidth = 10
      const wrapper = mount(
        defineComponent({
          components: { BMenuItem, BNav, BNavItem, BNavItemMenu, BNavOverflow },
          setup: () => ({ items, custom }),
          template: `<BNavOverflow><BNav>
            <BNavItem v-for="item in items" :key="item.id">{{ item.text }}</BNavItem>
            <BNavItem><template v-if="custom" #default>added</template></BNavItem>
            <BNavItemMenu v-for="item in items" :key="item.id" text="text">
              <template v-if="custom" #button-content>button {{ item.text }}</template>
              <template #default><BMenuItem>inner {{ item.text }}</BMenuItem></template>
            </BNavItemMenu>
          </BNav></BNavOverflow>`,
        }),
        { attachTo: document.body },
      )
      await flush()
      const copies = () =>
        wrapper.findAll('.nav-overflow-menu .menu-item').map((copy) => copy.text())
      expect(copies()).toEqual(['old', '', 'text', 'inner old'])
      items.value = [{ id: 1, text: 'new' }]
      await flush()
      expect(copies()).toEqual(['new', '', 'text', 'inner new'])
      custom.value = true
      await flush()
      expect(copies()).toEqual(['new', 'added', 'button new', 'inner new'])
      custom.value = false
      await flush()
      expect(copies()).toEqual(['new', '', 'text', 'inner new'])
    })

    it('more-icon can be added later', async () => {
      const custom = ref(false)
      const wrapper = mount(
        defineComponent({
          setup: () => () =>
            h(BNavOverflow, null, {
              default: () => h(BNav, null, () => h(BNavItem, null, () => 'One')),
              ...(custom.value ? { 'more-icon': icon } : {}),
            }),
        }),
        { attachTo: document.body },
      )
      await flush()
      expect(wrapper.find('.mine').exists()).toBe(false)
      custom.value = true
      await flush()
      expect(wrapper.find('.nav-overflow-icon > .mine').exists()).toBe(true)
    })

    it('the More item stays last when items are added, and follows a new nav element', async () => {
      const count = ref(1)
      const tag = ref('ul')
      const wrapper = mount(BNavOverflow, {
        slots: {
          default: () =>
            h(BNav, { tag: tag.value }, () =>
              Array.from({ length: count.value }, (_, i) => h(BNavItem, { key: i }, () => `${i}`)),
            ),
        },
        attachTo: document.body,
      })
      await flush()
      count.value = 3
      await flush()
      const last = () => wrapper.get('.nav').element.lastElementChild?.className
      expect(wrapper.findAll('.nav > li')).toHaveLength(4)
      expect(last()).toContain('nav-overflow-item')
      tag.value = 'ol'
      await flush()
      expect(wrapper.findAll('ol.nav > li')).toHaveLength(4)
      expect(last()).toContain('nav-overflow-item')
    })
  })
})
