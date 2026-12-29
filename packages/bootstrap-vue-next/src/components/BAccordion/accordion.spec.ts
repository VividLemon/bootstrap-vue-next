import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vite-plus/test'
import { defineComponent, h, nextTick, ref } from 'vue'
import { renderToString } from 'vue/server-renderer'
import BAccordion from './BAccordion.vue'
import BAccordionItem from './BAccordionItem.vue'

const nativeToggle = async (el: Element, open: boolean) => {
  // happy-dom dispatches `toggle` synchronously when `open` changes (browsers do it async)
  ;(el as HTMLDetailsElement).open = open
  await nextTick()
}

const items = (ids: string[] = ['a', 'b', 'c']) =>
  ids.map((id) => h(BAccordionItem, { id, title: id }, { default: () => `body ${id}` }))

const isOpen = (wrapper: ReturnType<typeof mount>, id: string) =>
  (wrapper.get(`#${id}`).element as HTMLDetailsElement).open

describe('accordion', () => {
  enableAutoUnmount(afterEach)

  describe('markup', () => {
    it('renders div.accordion', () => {
      const wrapper = mount(BAccordion)
      expect(wrapper.element.tagName).toBe('DIV')
      expect(wrapper.classes()).toEqual(['accordion'])
    })

    it('uses the id prop', () => {
      const wrapper = mount(BAccordion, { props: { id: 'acc' } })
      expect(wrapper.attributes('id')).toBe('acc')
    })

    it('flush adds accordion-flush', () => {
      const wrapper = mount(BAccordion, { props: { flush: true } })
      expect(wrapper.classes()).toContain('accordion-flush')
    })

    it('gap adds accordion-gap', () => {
      const wrapper = mount(BAccordion, { props: { gap: true } })
      expect(wrapper.classes()).toContain('accordion-gap')
    })

    it('size sm adds accordion-sm, no size adds nothing', async () => {
      const wrapper = mount(BAccordion, { props: { size: 'sm' } })
      expect(wrapper.classes()).toContain('accordion-sm')
      await wrapper.setProps({ size: undefined })
      expect(wrapper.classes()).toEqual(['accordion'])
    })

    it('color theme adds theme class', () => {
      const wrapper = mount(BAccordion, { props: { color: { theme: 'primary' } } })
      expect(wrapper.classes()).toContain('theme-primary')
    })

    it('noTransition sets the transition tokens inline', () => {
      const wrapper = mount(BAccordion, { props: { noTransition: true } })
      expect(wrapper.attributes('style')).toContain('--bs-accordion-panel-transition-duration: 0s')
    })
  })

  describe('name', () => {
    it('items share the accordion id as name', () => {
      const wrapper = mount(BAccordion, { props: { id: 'acc' }, slots: { default: () => items() } })
      const names = wrapper.findAll('details').map((d) => d.attributes('name'))
      expect(names).toEqual(['acc', 'acc', 'acc'])
    })

    it('name prop overrides the generated name', () => {
      const wrapper = mount(BAccordion, {
        props: { id: 'acc', name: 'group' },
        slots: { default: () => items() },
      })
      expect(wrapper.get('details').attributes('name')).toBe('group')
    })

    it('free omits the name', () => {
      const wrapper = mount(BAccordion, {
        props: { free: true },
        slots: { default: () => items() },
      })
      expect(wrapper.get('details').attributes('name')).toBeUndefined()
    })
  })

  describe('exclusive v-model', () => {
    it('opens the item matching modelValue', () => {
      const wrapper = mount(BAccordion, {
        props: { modelValue: 'b' },
        slots: { default: () => items() },
      })
      expect(isOpen(wrapper, 'a')).toBe(false)
      expect(isOpen(wrapper, 'b')).toBe(true)
      expect(isOpen(wrapper, 'c')).toBe(false)
    })

    it('changing modelValue moves the open item', async () => {
      const wrapper = mount(BAccordion, {
        props: { modelValue: 'a' },
        slots: { default: () => items() },
      })
      await wrapper.setProps({ modelValue: 'c' })
      expect(isOpen(wrapper, 'a')).toBe(false)
      expect(isOpen(wrapper, 'c')).toBe(true)
      await wrapper.setProps({ modelValue: undefined })
      expect(isOpen(wrapper, 'c')).toBe(false)
    })

    it('a native toggle updates the model', async () => {
      const wrapper = mount(BAccordion, { slots: { default: () => items() } })
      await nativeToggle(wrapper.get('#b').element, true)
      expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['b'])
    })

    it('native exclusivity closing a sibling keeps a single id', async () => {
      const wrapper = mount(BAccordion, {
        props: { modelValue: 'a' },
        slots: { default: () => items() },
      })
      // The browser closes "a" and opens "b"; both toggle events arrive in either order
      await nativeToggle(wrapper.get('#a').element, false)
      await nativeToggle(wrapper.get('#b').element, true)
      expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['b'])
    })

    it('closing the open item clears the model', async () => {
      const wrapper = mount(BAccordion, {
        props: { modelValue: 'a' },
        slots: { default: () => items() },
      })
      await nativeToggle(wrapper.get('#a').element, false)
      expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([undefined])
    })

    it('opening an item while another is open replaces the id', async () => {
      const Parent = defineComponent({
        setup() {
          const open = ref<string | readonly string[] | undefined>('a')
          return () =>
            h(
              BAccordion,
              {
                modelValue: open.value,
                'onUpdate:modelValue': (v: typeof open.value) => (open.value = v),
              },
              { default: () => items() },
            )
        },
      })
      const wrapper = mount(Parent)
      await nativeToggle(wrapper.get('#c').element, true)
      await nextTick()
      expect(isOpen(wrapper, 'c')).toBe(true)
      expect(isOpen(wrapper, 'a')).toBe(false)
    })

    it('the model decides over the open prop of an item', () => {
      const wrapper = mount(BAccordion, {
        props: { modelValue: 'a' },
        slots: {
          default: () => [
            h(BAccordionItem, { id: 'a', open: false }),
            h(BAccordionItem, { id: 'b', open: true }),
          ],
        },
      })
      expect(isOpen(wrapper, 'a')).toBe(true)
      expect(isOpen(wrapper, 'b')).toBe(false)
      expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    })

    it('model-value without a listener is only the initial state: items still open and close', async () => {
      const wrapper = mount(() => h(BAccordion, { modelValue: 'a' }, { default: () => items() }))
      const openIds = () => wrapper.findAll('details[open]').map((d) => d.attributes('id'))
      expect(openIds()).toEqual(['a'])
      await nativeToggle(wrapper.get('#b').element, true)
      await nextTick()
      expect(openIds()).toEqual(['b'])
      await nativeToggle(wrapper.get('#b').element, false)
      await nextTick()
      expect(openIds()).toEqual([])
    })

    it('puts an item back when the parent does not accept the change', async () => {
      const wrapper = mount(() =>
        h(
          BAccordion,
          { modelValue: 'a', 'onUpdate:modelValue': () => {} },
          { default: () => items() },
        ),
      )
      const isItemOpen = (id: string) => (wrapper.get(`#${id}`).element as HTMLDetailsElement).open
      await nativeToggle(wrapper.get('#a').element, false)
      await nextTick()
      expect(isItemOpen('a')).toBe(true)
      await nativeToggle(wrapper.get('#b').element, true)
      await nextTick()
      expect(isItemOpen('b')).toBe(false)
    })

    it('opens only the first id of an array model, and emits it as one id', () => {
      const wrapper = mount(BAccordion, {
        props: { modelValue: ['b', 'c'] },
        slots: { default: () => items() },
      })
      expect(['a', 'b', 'c'].map((id) => isOpen(wrapper, id))).toEqual([false, true, false])
      expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['b'])
    })

    it('opens only the first id when the model changes to an array', async () => {
      const wrapper = mount(BAccordion, {
        props: { modelValue: 'a' },
        slots: { default: () => items() },
      })
      await wrapper.setProps({ modelValue: ['c', 'b'] })
      expect(['a', 'b', 'c'].map((id) => isOpen(wrapper, id))).toEqual([false, false, true])
      expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['c'])
    })
  })

  describe('free v-model', () => {
    it('opens every listed item', () => {
      const wrapper = mount(BAccordion, {
        props: { free: true, modelValue: ['a', 'c'] },
        slots: { default: () => items() },
      })
      expect(isOpen(wrapper, 'a')).toBe(true)
      expect(isOpen(wrapper, 'b')).toBe(false)
      expect(isOpen(wrapper, 'c')).toBe(true)
    })

    it('native toggles add and remove ids', async () => {
      const wrapper = mount(BAccordion, {
        props: { free: true, modelValue: ['a'] },
        slots: { default: () => items() },
      })
      await nativeToggle(wrapper.get('#b').element, true)
      expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([['a', 'b']])
    })

    it('closing the last open item emits an empty array', async () => {
      const wrapper = mount(BAccordion, {
        props: { free: true, modelValue: ['a'] },
        slots: { default: () => items() },
      })
      await nativeToggle(wrapper.get('#a').element, false)
      expect(wrapper.emitted('update:modelValue')).toEqual([[[]]])
    })

    it('an undefined model emits nothing on mount, then an array, then an empty array', async () => {
      const wrapper = mount(BAccordion, {
        props: { free: true, modelValue: undefined },
        slots: { default: () => items() },
      })
      await nextTick()
      expect(wrapper.findAll('details[open]')).toHaveLength(0)
      expect(wrapper.emitted('update:modelValue')).toBeUndefined()
      await nativeToggle(wrapper.get('#a').element, true)
      await nativeToggle(wrapper.get('#a').element, false)
      expect(wrapper.emitted('update:modelValue')).toEqual([[['a']], [[]]])
    })

    it('keeps a key that no item has when the last open item closes', async () => {
      const wrapper = mount(BAccordion, {
        props: { free: true, modelValue: ['zzz', 'a'] },
        slots: { default: () => items() },
      })
      await nativeToggle(wrapper.get('#a').element, false)
      expect(wrapper.emitted('update:modelValue')).toEqual([[['zzz']]])
    })

    it('switching free off with an empty array clears the model', async () => {
      const wrapper = mount(BAccordion, {
        props: { free: true, modelValue: [] },
        slots: { default: () => items() },
      })
      expect(wrapper.emitted('update:modelValue')).toBeUndefined()
      await wrapper.setProps({ free: false })
      expect(wrapper.emitted('update:modelValue')).toEqual([[undefined]])
    })

    it('switching free on wraps the id in an array', async () => {
      const wrapper = mount(BAccordion, {
        props: { modelValue: 'a' },
        slots: { default: () => items() },
      })
      await wrapper.setProps({ free: true })
      expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([['a']])
    })

    it('switching free off keeps the first id', async () => {
      const wrapper = mount(BAccordion, {
        props: { free: true, modelValue: ['b', 'c'] },
        slots: { default: () => items() },
      })
      await wrapper.setProps({ free: false })
      expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['b'])
    })
  })

  describe('selection by key', () => {
    const keyed = (values: readonly (string | number | undefined)[]) =>
      values.map((value, i) =>
        h(BAccordionItem, { id: `k${i}`, value, title: `T${i}` }, { default: () => `body ${i}` }),
      )

    it('the model holds item values', async () => {
      const wrapper = mount(BAccordion, {
        props: { modelValue: 'two' },
        slots: { default: () => keyed(['one', 'two']) },
      })
      expect(isOpen(wrapper, 'k1')).toBe(true)
      expect(isOpen(wrapper, 'k0')).toBe(false)
      await nativeToggle(wrapper.get('#k0').element, true)
      expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['one'])
    })

    it('accepts number values', async () => {
      const wrapper = mount(BAccordion, {
        props: { modelValue: [1, 3], free: true },
        slots: { default: () => keyed([1, 2, 3]) },
      })
      expect([0, 1, 2].map((i) => isOpen(wrapper, `k${i}`))).toEqual([true, false, true])
      await nativeToggle(wrapper.get('#k1').element, true)
      expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([[1, 3, 2]])
    })

    it('an item without value is keyed by its id', async () => {
      const wrapper = mount(BAccordion, {
        props: { modelValue: 'k1' },
        slots: { default: () => keyed(['one', undefined]) },
      })
      expect(isOpen(wrapper, 'k1')).toBe(true)
      await wrapper.setProps({ modelValue: 'one' })
      expect(isOpen(wrapper, 'k0')).toBe(true)
      expect(isOpen(wrapper, 'k1')).toBe(false)
    })

    it('the id does not open an item that has a value', () => {
      const wrapper = mount(BAccordion, {
        props: { modelValue: 'k0' },
        slots: { default: () => keyed(['one']) },
      })
      expect(isOpen(wrapper, 'k0')).toBe(false)
    })

    it('treats a changed key on the open item like an unknown key: the item closes', async () => {
      const value = ref('one')
      const wrapper = mount(
        defineComponent(
          () => () =>
            h(BAccordion, { modelValue: 'one' }, () => [
              h(BAccordionItem, { id: 'k0', value: value.value }, () => 'body'),
            ]),
        ),
      )
      expect(isOpen(wrapper, 'k0')).toBe(true)
      value.value = 'renamed'
      await nextTick()
      expect(isOpen(wrapper, 'k0')).toBe(false)
    })

    it('the value never becomes a DOM id', () => {
      const wrapper = mount(BAccordion, { slots: { default: () => keyed(['one']) } })
      expect(wrapper.get('details').attributes('id')).toBe('k0')
    })
  })

  describe('lazy', () => {
    it('lazy is inherited by items', async () => {
      const wrapper = mount(BAccordion, {
        props: { lazy: true },
        slots: { default: () => items() },
      })
      expect(wrapper.get('#a .accordion-body').text()).toBe('')
      await nativeToggle(wrapper.get('#a').element, true)
      expect(wrapper.get('#a .accordion-body').text()).toBe('body a')
    })
  })

  describe('ssr', () => {
    it('renders exactly one open item for an exclusive model', async () => {
      const html = await renderToString(
        h(BAccordion, { id: 'acc', modelValue: 'b' }, { default: () => items() }),
      )
      expect(html.match(/<details[^>]*\sopen/g)).toHaveLength(1)
      expect(html).toMatch(/<details[^>]*id="b"[^>]*\sopen|<details[^>]*\sopen[^>]*id="b"/)
      expect(html).toContain('name="acc"')
    })

    it('renders only the first id of an array model as open', async () => {
      const html = await renderToString(
        h(BAccordion, { id: 'acc', modelValue: ['b', 'c'] }, { default: () => items() }),
      )
      expect(html.match(/<details[^>]*\sopen/g)).toHaveLength(1)
      expect(html).toMatch(/<details[^>]*id="b"[^>]*\sopen|<details[^>]*\sopen[^>]*id="b"/)
    })
  })
})
