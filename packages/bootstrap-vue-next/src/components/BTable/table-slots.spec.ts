import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { defineComponent, nextTick, ref } from 'vue'
import BTable from './BTable.vue'
import BTableLite from './BTableLite.vue'

enableAutoUnmount(afterEach)

const items = [{ name: 'Ann', age: 40 }]
const fields = [
  { key: 'name', sort: true },
  { key: 'age', sort: false },
]

describe('BTable slots that appear and disappear after mount', () => {
  // Compiled templates, as in an app: only the `v-if` tells Vue that the slots can change
  const mountTable = (slot: string) => {
    const show = ref(false)
    const wrapper = mount(
      defineComponent({
        components: { BTable },
        setup: () => ({ show, items, fields }),
        template: `
          <BTable :items :fields foot-clone>
            <template v-if="show" #[\`${slot}\`]="{ field }">custom {{ field.key }}</template>
          </BTable>`,
      }),
    )
    return { show, wrapper }
  }

  it.each([
    ['cell(name)', 'tbody td', ['Ann', '40'], ['custom name', '40']],
    ['cell()', 'tbody td', ['Ann', '40'], ['custom name', 'custom age']],
    ['foot(age)', 'tfoot th', ['Name', 'Age'], ['Name', 'custom age']],
    ['foot()', 'tfoot th', ['Name', 'Age'], ['custom name', 'custom age']],
    ['head(age)', 'thead th', ['Name', 'Age'], ['Name', 'custom age']],
    ['head()', 'thead th', ['Name', 'Age'], ['custom name', 'custom age']],
  ])('%s', async (slot, selector, before, after) => {
    const { show, wrapper } = mountTable(slot)
    const texts = () =>
      wrapper.findAll(selector).map((el) => el.text().replace(/\s*Click to sort ascending$/, ''))
    expect(texts()).toEqual(before)
    show.value = true
    await nextTick()
    expect(texts()).toEqual(after)
    show.value = false
    await nextTick()
    expect(texts()).toEqual(before)
  })

  it('renders each cell slot once per table render', async () => {
    const cell = vi.fn<(scope: { value: unknown }) => string>(({ value }) => String(value))
    const wrapper = mount(BTable, {
      props: {
        items: Array.from({ length: 50 }, (_, i) => ({ name: `n${i}`, age: i })),
        fields,
      },
      slots: { 'cell()': cell },
    })
    expect(cell).toHaveBeenCalledTimes(100)
    await wrapper.setProps({ small: true })
    expect(cell).toHaveBeenCalledTimes(200)
  })
})

describe('BTable sort hint', () => {
  const hints = (wrapper: ReturnType<typeof mount>, section: string) =>
    wrapper
      .findAll(`${section} th`)
      .map((th) => th.findAll('.visually-hidden').map((el) => el.text()))
  const once = [['Click to sort ascending'], []]

  it.each([
    ['no slot', {}],
    ['head(key)', { 'head(name)': '<b>custom</b>', 'head(age)': '<b>custom</b>' }],
    ['head()', { 'head()': '<b>custom</b>' }],
    ['foot(key)', { 'foot(name)': '<b>custom</b>', 'foot(age)': '<b>custom</b>' }],
    ['foot()', { 'foot()': '<b>custom</b>' }],
    ['head() and foot()', { 'head()': '<b>custom</b>', 'foot()': '<b>custom</b>' }],
  ])('is there once in the header and the cloned footer with %s', (_, slots) => {
    const wrapper = mount(BTable, { props: { items, fields, footClone: true }, slots })
    expect(hints(wrapper, 'thead')).toEqual(once)
    expect(hints(wrapper, 'tfoot')).toEqual(once)
  })

  it('comes after the content of the slot and follows the sort state', async () => {
    const wrapper = mount(BTable, {
      props: { items, fields, sortBy: [{ key: 'name', order: 'asc' as const }] },
      slots: { 'head(name)': '<b>custom</b>' },
    })
    const th = wrapper.get('thead th')
    expect(th.get('b').element.nextElementSibling).toBe(th.get('.visually-hidden').element)
    expect(th.get('.visually-hidden').text()).toBe('Click to sort descending')
  })

  it.each([
    ['the default content', {}],
    ['head()', { 'head()': '<b>custom</b>' }],
    ['foot()', { 'foot()': '<b>custom</b>' }],
  ])('is not in a footer that does not sort, with %s', (_, slots) => {
    const wrapper = mount(BTable, {
      props: { items, fields, footClone: true, noFooterSorting: true },
      slots,
    })
    expect(hints(wrapper, 'thead')).toEqual(once)
    expect(hints(wrapper, 'tfoot')).toEqual([[], []])
  })
})

describe.each([
  ['BTable', BTable],
  ['BTableLite', BTableLite],
])('%s head() slot with foot-clone', (_, component) => {
  it('gets isFoot: true in the footer', () => {
    const wrapper = mount(component as typeof BTableLite, {
      props: { items, fields: ['name'], footClone: true },
      slots: { 'head(name)': ({ isFoot }: { isFoot: boolean }) => `isFoot: ${isFoot}` },
    })
    expect(wrapper.get('thead th').text()).toBe('isFoot: false')
    expect(wrapper.get('tfoot th').text()).toBe('isFoot: true')
  })
})
