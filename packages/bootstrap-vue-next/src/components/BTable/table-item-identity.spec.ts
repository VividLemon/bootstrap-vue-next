import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vite-plus/test'
import { h, isReactive, nextTick, reactive, ref, type Ref, shallowRef, toRaw } from 'vue'
import BTable from './BTable.vue'
import BTableLite from './BTableLite.vue'

// A deep `ref` hands back reactive proxies of the items it holds. Rows must be recognized whether
// the items and the model hold the plain objects or proxies of them

type Row = { id: number; name: string }
type Tracker = {
  add: (item: unknown) => void
  remove: (item: unknown) => void
  has: (item: unknown) => boolean
  set: (items: readonly unknown[]) => void
  setAll: () => void
  clear: () => void
  toggle: (item: unknown) => void
}
/** The slot functions, by their names before and after the `expansion` and `selection` groups */
type Scope = {
  item: unknown
  toggleExpansion?: () => void
  selectRow?: () => void
  unselectRow?: () => void
  expansion?: { toggle: () => void }
  selection?: { select: () => void; unselect: () => void }
}

const makeRows = (): Row[] => ['a', 'b', 'c', 'd'].map((name, id) => ({ id, name }))
const nameOf = (item: unknown) =>
  typeof item === 'object' && item !== null ? (item as Row).name : String(item)
/** With a primary key, the row events carry the key */
const eventNameOf = (item: unknown) => (typeof item === 'number' ? 'abcd'[item] : nameOf(item))

const models = [
  ['ref', (value: unknown[]) => ref(value) as Ref<unknown[]>],
  ['shallowRef', (value: unknown[]) => shallowRef(value) as Ref<unknown[]>],
] as const
const itemKinds = [
  ['plain', (): unknown[] => makeRows(), undefined],
  ['plain', (): unknown[] => makeRows(), 'id'],
  ['reactive', (): unknown[] => reactive(makeRows()), undefined],
  ['reactive', (): unknown[] => reactive(makeRows()), 'id'],
  ['primitive', (): unknown[] => ['a', 'b', 'c', 'd'], undefined],
] as const
const cases = models.flatMap(([modelName, makeModel]) =>
  itemKinds.map(([itemsName, makeItems, primaryKey]) => ({
    title: `${modelName}, ${itemsName} items, primary-key ${primaryKey}`,
    makeModel,
    makeItems,
    primaryKey,
  })),
)

type Options = {
  component?: unknown
  items: unknown[]
  selected?: Ref<unknown[]>
  expanded?: Ref<unknown[]>
  props?: Record<string, unknown>
}
const mountTable = ({ component = BTable, items, selected, expanded, props }: Options) => {
  const events: string[] = []
  const wrapper = mount({
    render: () =>
      h(
        component as never,
        {
          ref: 'table',
          items,
          ...(typeof items[0] === 'object' ? { fields: ['name'] } : {}),
          ...(selected && {
            selectable: true,
            selectedItems: selected.value,
            'onUpdate:selectedItems': (value: unknown[]) => {
              selected.value = value
            },
          }),
          onRowSelected: (item: unknown) => events.push(`+${eventNameOf(item)}`),
          onRowUnselected: (item: unknown) => events.push(`-${eventNameOf(item)}`),
          ...(expanded && {
            expandedItems: expanded.value,
            'onUpdate:expandedItems': (value: unknown[]) => {
              expanded.value = value
            },
          }),
          ...props,
        } as never,
        {
          'cell()': (scope: Scope) => [
            h('b', nameOf(scope.item)),
            h('button', {
              class: 'expand',
              onClick: scope.expansion?.toggle ?? scope.toggleExpansion,
            }),
            h('button', { class: 'select', onClick: scope.selection?.select ?? scope.selectRow }),
            h('button', {
              class: 'unselect',
              onClick: scope.selection?.unselect ?? scope.unselectRow,
            }),
          ],
          'row-expansion': ({ item }: Scope) => h('i', nameOf(item)),
        } as never,
      ),
  })
  const table = wrapper.vm.$refs.table as { selection: Tracker; expansion: Tracker }
  const row = (index: number) => wrapper.findAll('tr').filter((tr) => tr.find('b').exists())[index]
  return {
    table,
    events,
    clickRow: (index: number, keys: MouseEventInit = {}) => row(index)?.trigger('click', keys),
    press: (name: string, index: number) => row(index)?.get(`.${name}`).trigger('click'),
    /** The rows shown as selected */
    selectedRows: () =>
      wrapper
        .findAll('tr.selected')
        .filter((tr) => tr.find('b').exists())
        .map((tr) => tr.get('b').text())
        .join(''),
    expandedRows: () =>
      wrapper
        .findAll('i')
        .map((el) => el.text())
        .join(''),
  }
}

describe('table item identity', () => {
  enableAutoUnmount(afterEach)

  describe.each(cases)('selection: $title', ({ makeModel, makeItems, primaryKey }) => {
    const setup = (props: Record<string, unknown> = {}) => {
      const items = makeItems()
      const selected = makeModel([])
      const result = mountTable({ items, selected, props: { primaryKey, ...props } })
      /** What is shown, and how many items the model holds */
      const state = () => `${result.selectedRows()} ${selected.value.length}`
      return { ...result, items, selected, state }
    }

    it('clicks select and unselect rows in multi mode', async () => {
      const { clickRow, state, events } = setup()
      await clickRow(0)
      await clickRow(1)
      await clickRow(2)
      expect(state()).toBe('abc 3')
      await clickRow(1)
      expect(state()).toBe('ac 2')
      await clickRow(0)
      await clickRow(2)
      expect(state()).toBe(' 0')
      expect(events).toEqual(['+a', '+b', '+c', '-b', '-a', '-c'])
    })

    it('clicks replace and unselect the row in single mode', async () => {
      const { clickRow, state, events } = setup({ selectMode: 'single' })
      await clickRow(0)
      await clickRow(1)
      expect(state()).toBe('b 1')
      await clickRow(1)
      expect(state()).toBe(' 0')
      expect(events).toEqual(['+a', '-a', '+b', '-b'])
    })

    it('clicks work in range mode with Ctrl, Shift and both', async () => {
      const { clickRow, state } = setup({ selectMode: 'range' })
      await clickRow(0)
      await clickRow(2, { ctrlKey: true })
      expect(state()).toBe('ac 2')
      await clickRow(3, { ctrlKey: true, shiftKey: true })
      expect(state()).toBe('acd 3')
      await clickRow(0, { ctrlKey: true })
      expect(state()).toBe('cd 2')
      await clickRow(1, { shiftKey: true })
      expect(state()).toBe('bc 2')
      await clickRow(3)
      expect(state()).toBe('d 1')
    })

    it('the slot functions select and unselect their row', async () => {
      const { press, state } = setup()
      await press('select', 0)
      await press('select', 1)
      await press('select', 1)
      expect(state()).toBe('ab 2')
      await press('unselect', 0)
      expect(state()).toBe('b 1')
      await press('unselect', 1)
      expect(state()).toBe(' 0')
    })

    it.each([
      ['as passed', (item: unknown) => item],
      ['raw', (item: unknown) => toRaw(item)],
      ['a proxy', (item: unknown) => (typeof item === 'object' ? reactive(item as Row) : item)],
    ])('the exposed methods take an item %s', async (_name, form) => {
      const { table, items, state } = setup()
      const [a, b] = items.map(form)
      table.selection.add(a)
      await nextTick()
      table.selection.add(b)
      await nextTick()
      table.selection.add(a)
      await nextTick()
      expect(state()).toBe('ab 2')
      expect([table.selection.has(a), table.selection.has(items[0])]).toEqual([true, true])
      table.selection.remove(a)
      await nextTick()
      expect(state()).toBe('b 1')
      table.selection.set([a])
      await nextTick()
      expect(state()).toBe('a 1')
      table.selection.setAll()
      await nextTick()
      expect(state()).toBe('abcd 4')
      table.selection.remove(b)
      await nextTick()
      expect(state()).toBe('acd 3')
      table.selection.clear()
      await nextTick()
      expect(state()).toBe(' 0')
    })
  })

  describe.each(
    cases.flatMap((entry) => [
      { ...entry, component: BTable, name: 'BTable' },
      { ...entry, component: BTableLite, name: 'BTableLite' },
    ]),
  )('expansion: $name, $title', ({ component, makeModel, makeItems, primaryKey }) => {
    const setup = (initial: number[] = []) => {
      const items = makeItems()
      const expanded = makeModel(initial.map((index) => (primaryKey ? index : items[index])))
      const result = mountTable({ component, items, expanded, props: { primaryKey } })
      const state = () => `${result.expandedRows()} ${expanded.value.length}`
      return { ...result, items, state }
    }

    it('expanding a row keeps the others expanded, and each collapses', async () => {
      const { press, state } = setup([2])
      expect(state()).toBe('c 1')
      await press('expand', 0)
      expect(state()).toBe('ac 2')
      await press('expand', 1)
      expect(state()).toBe('abc 3')
      await press('expand', 2)
      await press('expand', 0)
      expect(state()).toBe('b 1')
      await press('expand', 1)
      expect(state()).toBe(' 0')
    })

    it('the exposed methods take raw items and proxies', async () => {
      const { table, items, state } = setup([2])
      const [a] = items
      table.expansion.add(toRaw(a))
      await nextTick()
      expect(state()).toBe('ac 2')
      expect(table.expansion.has(a)).toBe(true)
      table.expansion.toggle(typeof a === 'object' ? reactive(a as Row) : a)
      await nextTick()
      expect(state()).toBe('c 1')
      table.expansion.setAll()
      await nextTick()
      table.expansion.remove(toRaw(a))
      await nextTick()
      expect(state()).toBe('bcd 3')
    })
  })

  it.each(itemKinds)(
    'works without a model: %s items (%#)',
    async (_name, makeItems, primaryKey) => {
      const items = makeItems()
      const { table, clickRow, press, selectedRows, expandedRows, events } = mountTable({
        items,
        props: { primaryKey, selectable: true },
      })
      await clickRow(0)
      await clickRow(1)
      expect(selectedRows()).toBe('ab')
      await clickRow(0)
      expect(selectedRows()).toBe('b')
      table.selection.remove(toRaw(items[1]))
      await nextTick()
      expect(selectedRows()).toBe('')
      expect(events).toEqual(['+a', '+b', '-a', '-b'])
      await press('expand', 2)
      await press('expand', 0)
      expect(expandedRows()).toBe('ac')
      await press('expand', 2)
      expect(expandedRows()).toBe('a')
    },
  )

  it.each([
    ['proxies, for plain items', true],
    ['plain objects, for reactive items', false],
  ])('finds rows when a plain array holds %s', async (_name, proxiesInModel) => {
    const rows = makeRows()
    const proxies = reactive(rows)
    const items = proxiesInModel ? rows : proxies
    const other = proxiesInModel ? proxies : rows
    const selected = shallowRef<unknown[]>([other[0], other[1]])
    const { selectedRows, clickRow, events } = mountTable({ items, selected })
    expect(selectedRows()).toBe('ab')
    await clickRow(0)
    expect(selectedRows()).toBe('b')
    expect(selected.value).toHaveLength(1)
    expect(events).toEqual(['-a'])
  })

  it('emits no row events when only the form of the items changes', async () => {
    const items = makeRows()
    const selected = shallowRef<unknown[]>([items[0]])
    const { events, selectedRows } = mountTable({ items, selected })
    selected.value = [reactive(items[0] as Row), items[1]]
    await nextTick()
    expect(selectedRows()).toBe('ab')
    expect(events).toEqual(['+b'])
  })

  it('sees an item added in place to a plain array', () => {
    const items = makeRows()
    const list: unknown[] = [items[0]]
    const { table } = mountTable({ items, selected: shallowRef(list) })
    expect(table.selection.has(items[1])).toBe(false)
    list.push(items[1])
    expect(table.selection.has(items[1])).toBe(true)
  })

  it('adds the item as the table got it, not a copy or proxy', async () => {
    const items = makeRows()
    const selected = shallowRef<unknown[]>([])
    const { clickRow } = mountTable({ items, selected })
    await clickRow(0)
    await clickRow(1)
    expect(selected.value.map((item) => isReactive(item))).toEqual([false, false])
    expect(selected.value[0]).toBe(items[0])
  })
})
