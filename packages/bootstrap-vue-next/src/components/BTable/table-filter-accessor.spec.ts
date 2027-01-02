import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { h } from 'vue'
import BTable from './BTable.vue'
import type { TableField } from '../../types'

type Person = { id: number; name: { first: string; last: string }; email: string; born: string }

/** The built-in filter searches what a field's `accessor` returns, which is what the cell shows */
describe('BTable filtering by accessor', () => {
  enableAutoUnmount(afterEach)

  const items: Person[] = [
    { id: 1, name: { first: 'Charlie', last: 'Brown' }, email: 'cb@example.com', born: 'raw-1' },
    { id: 2, name: { first: 'Alice', last: 'Smith' }, email: 'as@example.com', born: 'raw-2' },
  ]
  const fullName: TableField<Person> = {
    key: 'full_name',
    accessor: ({ name }) => `${name.first} ${name.last}`,
  }
  const mountTable = (props: Record<string, unknown>, slots = {}) =>
    mount(BTable, { props: { items, fields: [fullName], ...props }, slots })
  const shown = (props: Record<string, unknown>) =>
    mountTable(props)
      .findAll('tbody tr')
      .map((row) => row.text())

  it('finds the text of an accessor function', () => {
    expect(shown({ filter: 'alice smith' })).toEqual(['Alice Smith'])
    expect(shown({ filter: 'alice smith', filterable: ['full_name'] })).toEqual(['Alice Smith'])
  })

  it('finds the value of a string accessor by the key of its field', () => {
    const fields = [{ key: 'contact', accessor: 'email' }]
    expect(shown({ fields, filter: 'as@', filterable: ['contact'] })).toEqual(['as@example.com'])
  })

  it('does not search the raw value under the key of a field with an accessor', () => {
    const fields = [{ key: 'born', accessor: ({ id }: Person) => `year ${id}` }]
    expect(shown({ fields, filter: 'raw-2' })).toEqual([])
    expect(shown({ fields, filter: 'year 2' })).toEqual(['year 2'])
  })

  it('finds the displayed text of a Date', () => {
    const fields = [{ key: 'born', accessor: ({ id }: Person) => new Date(2026, id - 1, 15) }]
    expect(shown({ fields, filter: 'Feb 15 2026' })).toEqual([String(new Date(2026, 1, 15))])
  })

  it('skips null and undefined', () => {
    const accessor = ({ id }: Person) => (id === 1 ? null : undefined)
    const fields = [{ key: 'born', accessor }]
    expect(shown({ fields, filter: 'nul', filterable: ['born'] })).toEqual([])
    expect(shown({ fields, filter: 'undef', filterable: ['born'] })).toEqual([])
  })

  it('leaves out a field that is not in filterable or starts with an underscore', () => {
    expect(shown({ filter: 'alice smith', filterable: ['id'] })).toEqual([])
    expect(shown({ fields: [{ ...fullName, key: '_name' }], filter: 'alice smith' })).toEqual([])
  })

  it('passes the value of the accessor to filterByFormatted', () => {
    const filterByFormatted = ({ value }: { value: unknown }) => String(value).replace(' ', '_')
    const fields = [{ ...fullName, filterByFormatted }]
    expect(shown({ fields, filter: 'alice_smith' })).toEqual(['Alice Smith'])
  })

  it('runs the accessor for the filter at most once per item, and not again on a re-render', async () => {
    const accessor = vi.fn<(item: Person) => string>(({ name }) => `${name.first} ${name.last}`)
    const many = Array.from({ length: 50 }, (_, id) => ({ ...(items[0] as Person), id }))
    // No row matches, so every call is the filter's
    const wrapper = mountTable(
      { items: many, fields: [{ key: 'full_name', accessor }], filter: 'nobody' },
      { 'cell(full_name)': ({ value }: { value: unknown }) => h('b', String(value)) },
    )
    expect(accessor).toHaveBeenCalledTimes(50)
    await wrapper.setProps({ striped: true })
    expect(accessor).toHaveBeenCalledTimes(50)
  })

  it('does not run the accessor for a filterFunction', () => {
    const accessor = vi.fn<(item: Person) => string>(({ name }) => name.first)
    const filterFunction = vi.fn<() => boolean>(() => false)
    expect(
      shown({ fields: [{ key: 'full_name', accessor }], filter: 'a', filterFunction }),
    ).toEqual([])
    expect(accessor).not.toHaveBeenCalled()
  })
})
