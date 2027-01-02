import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vite-plus/test'
import { nextTick, ref } from 'vue'
import BTable from './BTable.vue'
import type { BTableSortBy } from '../../types'

/**
 * `select-mode="range"`: the anchor and the clicked row are both positions in the filtered and sorted
 * rows of all pages, so a range can span pages
 */
describe('BTable range selection', () => {
  enableAutoUnmount(afterEach)

  type Row = { id: string; group: string }
  const row = (id: string, group = 'x'): Row => ({ id, group })
  const rows = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i'].map((id) => row(id))

  const mountTable = (props: Record<string, unknown> = {}) => {
    const selected = ref<readonly unknown[]>([])
    const wrapper = mount(BTable, {
      props: {
        items: rows,
        fields: ['id'],
        selectable: true,
        selectMode: 'range' as const,
        perPage: 3,
        currentPage: 2,
        selectedItems: selected.value,
        'onUpdate:selectedItems': (value: readonly unknown[]) => {
          selected.value = value
          wrapper.setProps({ selectedItems: value })
        },
        ...props,
      },
    })
    return {
      wrapper,
      /** The ids in the model */
      ids: () =>
        selected.value.map((value) =>
          typeof value === 'object' && value !== null ? (value as Row).id : value,
        ),
      /** The text of the rows shown as selected */
      shown: () => wrapper.findAll('tbody tr.selected').map((tr) => tr.text()),
      /** Clicks the nth row on the page, from 1 */
      click: async (n: number, mods: MouseEventInit = {}) => {
        wrapper.findAll('tbody tr')[n - 1]?.element.dispatchEvent(new MouseEvent('click', mods))
        await nextTick()
      },
    }
  }

  const shift = { shiftKey: true }
  const ctrlShift = { shiftKey: true, ctrlKey: true }
  const metaShift = { shiftKey: true, metaKey: true }

  describe.each<[string, { primaryKey?: string }]>([
    ['without primary-key', {}],
    ['with primary-key', { primaryKey: 'id' }],
  ])('%s', (_, key) => {
    it.each([
      [2, ['d', 'e', 'f']],
      [3, ['g', 'h', 'i']],
    ])('selects down and up on page %i', async (currentPage, page) => {
      const [first, second, third] = page
      const t = mountTable({ ...key, currentPage })
      await t.click(1)
      await t.click(2, shift)
      expect(t.ids()).toEqual([first, second])

      await t.click(3)
      await t.click(2, shift)
      expect(t.ids()).toEqual([second, third])
      // The anchor stays, so the same range grows
      await t.click(1, shift)
      expect(t.ids()).toEqual([first, second, third])
      expect(t.shown()).toEqual(page)
    })

    it.each([
      ['Ctrl', ctrlShift],
      ['Cmd', metaShift],
    ])('adds the range with %s + Shift', async (_name, mods) => {
      const t = mountTable({ ...key, perPage: 4 }) // e f g h
      await t.click(1)
      await t.click(4, { ctrlKey: true })
      await t.click(3, mods)
      expect(t.ids()).toEqual(['e', 'h', 'g'])
      expect(t.shown()).toEqual(['e', 'g', 'h'])
    })

    it('follows the sorted order', async () => {
      const t = mountTable({
        ...key,
        fields: [{ key: 'id', sort: true }],
        sortBy: [{ key: 'id', order: 'desc' }] as BTableSortBy[],
      }) // f e d
      await t.click(1)
      await t.click(2, shift)
      expect(t.ids()).toEqual(['f', 'e'])
      await t.click(3)
      await t.click(2, shift)
      expect(t.ids()).toEqual(['e', 'd'])
    })

    it('keeps the anchor when sorting leaves its row on the page', async () => {
      const t = mountTable({
        ...key,
        fields: [{ key: 'id', sort: true }],
        sortBy: [{ key: 'id', order: 'asc' }] as BTableSortBy[],
      }) // d e f
      await t.click(1)
      await t.wrapper.setProps({ sortBy: [{ key: 'id', order: 'desc' }] }) // f e d
      await t.click(2, shift)
      expect(t.ids()).toEqual(['e', 'd'])
    })

    it('follows the filtered rows', async () => {
      const items = rows.map(({ id }, i) => row(id, i % 2 === 0 ? 'keep' : 'drop')) // a c e g i
      const t = mountTable({
        ...key,
        items,
        filter: 'keep',
        filterable: ['group'],
        perPage: 2,
      }) // e g
      await t.click(1)
      await t.click(2, shift)
      expect(t.ids()).toEqual(['e', 'g'])
      await t.click(2)
      await t.click(1, shift)
      expect(t.ids()).toEqual(['e', 'g'])
    })

    it('selects across pages, in both directions', async () => {
      const t = mountTable({ ...key, currentPage: 1 })
      await t.click(2) // b
      await t.wrapper.setProps({ currentPage: 3 })
      await t.click(2, shift) // h
      expect(t.ids()).toEqual(['b', 'c', 'd', 'e', 'f', 'g', 'h'])
      expect(t.shown()).toEqual(['g', 'h'])
      // The anchor stays on page 1, so the same range shrinks
      await t.wrapper.setProps({ currentPage: 2 })
      expect(t.shown()).toEqual(['d', 'e', 'f'])
      await t.click(1, shift) // d
      expect(t.ids()).toEqual(['b', 'c', 'd'])

      await t.click(3) // f
      await t.wrapper.setProps({ currentPage: 1 })
      await t.click(3, shift) // c
      expect(t.ids()).toEqual(['c', 'd', 'e', 'f'])
    })

    it.each([
      ['Ctrl', ctrlShift],
      ['Cmd', metaShift],
    ])('adds a range across pages with %s + Shift', async (_name, mods) => {
      const t = mountTable({ ...key, currentPage: 1 })
      await t.click(1) // a
      await t.click(3, { ctrlKey: true }) // c
      await t.wrapper.setProps({ currentPage: 2 })
      await t.click(2, mods) // e
      expect(t.ids()).toEqual(['a', 'c', 'd', 'e'])
    })

    it('selects across pages in the sorted order, also when sorted after the first click', async () => {
      const t = mountTable({
        ...key,
        fields: [{ key: 'id', sort: true }],
        sortBy: [{ key: 'id', order: 'desc' }] as BTableSortBy[],
        currentPage: 1,
      }) // i h g | f e d | c b a
      await t.click(3) // g
      await t.wrapper.setProps({ currentPage: 2 })
      await t.click(2, shift)
      expect(t.ids()).toEqual(['g', 'f', 'e'])

      await t.wrapper.setProps({ sortBy: [{ key: 'id', order: 'asc' }] }) // a b c | d e f | g h i
      await t.click(3, shift) // f
      expect(t.ids()).toEqual(['f', 'g'])
    })

    it('leaves filtered out rows out of a range across pages', async () => {
      const t = mountTable({
        ...key,
        items: rows.map(({ id }, i) => row(id, i % 2 === 0 ? 'keep' : 'drop')),
        filter: 'keep',
        filterable: ['group'],
        perPage: 2,
        currentPage: 1,
      }) // a c | e g | i
      await t.click(2) // c
      await t.wrapper.setProps({ currentPage: 3 })
      await t.click(1, shift) // i
      expect(t.ids()).toEqual(['c', 'e', 'g', 'i'])
    })

    it.each([
      ['Ctrl', ctrlShift],
      ['Cmd', metaShift],
    ])(
      'toggles the clicked row with %s + Shift when there is no anchor yet',
      async (_name, mods) => {
        const t = mountTable({ ...key, selectedItems: key.primaryKey ? ['e'] : [rows[4]] })
        await t.click(2, mods) // e
        expect(t.ids()).toEqual([])
        await t.click(3, mods)
        expect(t.ids()).toEqual(['f'])
      },
    )

    it('still has the anchor after paging away and back', async () => {
      const t = mountTable({ ...key, currentPage: 1 })
      await t.click(1)
      await t.wrapper.setProps({ currentPage: 2 })
      await t.wrapper.setProps({ currentPage: 1 })
      await t.click(2, shift)
      expect(t.ids()).toEqual(['a', 'b'])
    })

    it('selects only the clicked row when the anchor is filtered out', async () => {
      const t = mountTable({ ...key, filterable: ['id'], currentPage: 1 })
      await t.click(1) // a
      await t.wrapper.setProps({ filterFunction: (item: Row) => item.id !== 'a', filter: 'x' })
      await t.click(3, shift)
      expect(t.ids()).toEqual(['d'])
    })

    it('works on the page a provider returns', async () => {
      const t = mountTable({
        ...key,
        items: undefined,
        // New objects on every call, like a server response
        provider: ({ currentPage, perPage }: { currentPage: number; perPage: number }) =>
          rows.slice((currentPage - 1) * perPage, currentPage * perPage).map((r) => ({ ...r })),
      })
      await nextTick()
      await nextTick()
      expect(t.wrapper.findAll('tbody tr').map((tr) => tr.text())).toEqual(['d', 'e', 'f'])
      await t.click(3)
      await t.click(2, shift)
      expect(t.ids()).toEqual(['e', 'f'])

      await t.wrapper.setProps({ currentPage: 3 })
      await nextTick()
      await nextTick()
      expect(t.wrapper.findAll('tbody tr').map((tr) => tr.text())).toEqual(['g', 'h', 'i'])
      await t.click(2, shift)
      expect(t.ids()).toEqual(['h'])
    })

    it('works when a provider leaves paging to the table', async () => {
      const t = mountTable({
        ...key,
        items: undefined,
        provider: () => rows,
        noProviderPaging: true,
      })
      await nextTick()
      await nextTick()
      await t.click(1)
      await t.click(2, shift)
      expect(t.ids()).toEqual(['d', 'e'])
    })
  })

  it('starts at the clicked row when an equal primitive is on the page or an earlier one', async () => {
    const t = mountTable({ items: ['a', 'z', 'a', 'b', 'a', 'c'], fields: [], perPage: 4 })
    await t.wrapper.setProps({ currentPage: 1 })
    await t.click(3) // the second a
    await t.click(4, shift)
    expect(t.ids()).toEqual(['a', 'b'])

    await t.wrapper.setProps({ currentPage: 2 }) // a c
    await t.click(1)
    await t.click(2, shift)
    expect(t.ids()).toEqual(['a', 'c'])
  })

  it('emits the index on the page', async () => {
    const t = mountTable()
    await t.click(1)
    await t.click(2, shift)
    expect(t.wrapper.emitted('row-clicked')?.map(([e]) => (e as { index: number }).index)).toEqual([
      0, 1,
    ])
    expect(t.wrapper.emitted('row-selected')).toEqual([[rows[3]], [rows[4]]])
  })
})
