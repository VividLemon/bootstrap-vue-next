import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vite-plus/test'
import BTable from './BTable.vue'
import BTableLite from './BTableLite.vue'
import BTableSimple from './BTableSimple.vue'
import BTbody from './BTbody.vue'
import BTfoot from './BTfoot.vue'
import BThead from './BThead.vue'

enableAutoUnmount(afterEach)

const items = [{ a: 1 }]
const divider = 'table-group-divider'

describe.each([
  ['BTable', BTable],
  ['BTableLite', BTableLite],
  ['BTableSimple', BTableSimple],
])('%s card', (_, component) => {
  /** The table and the element around it, if there is one */
  const mountTable = (props: Record<string, unknown>) => {
    const wrapper = mount(component as typeof BTableSimple, { props })
    return { table: wrapper.get('table'), around: wrapper.find('div') }
  }

  it('is off by default, without an element around the table', () => {
    const { table, around } = mountTable({})
    expect(around.exists()).toBe(false)
    expect(table.classes()).not.toContain('table-card')
  })

  it('goes on an element around the table', () => {
    const { table, around } = mountTable({ card: true })
    expect(around.classes()).toEqual(['table-card'])
    expect(table.element.parentElement).toBe(around.element)
    expect(table.classes()).not.toContain('table-card')
  })

  it.each([
    [{ responsive: true }, 'table-responsive'],
    [{ responsive: 'md' }, 'md:table-responsive'],
    [{ stacked: true }, 'table-responsive'],
    [{ stickyHeader: true }, 'b-table-sticky-header'],
  ])('shares that element with %o', (props, className) => {
    const { table, around } = mountTable({ card: true, ...props })
    expect(around.classes()).toEqual(['table-card', className])
    expect(table.element.parentElement).toBe(around.element)
  })
})

describe.each([
  ['BThead', BThead],
  ['BTbody', BTbody],
  ['BTfoot', BTfoot],
])('%s groupDivider', (_, component) => {
  it('adds the class', async () => {
    const wrapper = mount(component as typeof BTbody)
    expect(wrapper.classes()).not.toContain(divider)
    await wrapper.setProps({ groupDivider: true })
    expect(wrapper.classes()).toContain(divider)
  })
})

describe.each([
  ['BTable', BTable],
  ['BTableLite', BTableLite],
])('%s groupDivider', (_, component) => {
  const sections = (props: Record<string, unknown>) => {
    const wrapper = mount(component as typeof BTableLite, {
      props: { items, footClone: true, ...props },
    })
    return ['thead', 'tbody', 'tfoot'].filter((tag) => wrapper.get(tag).classes(divider))
  }

  it('is set per section', () => {
    expect(sections({})).toEqual([])
    expect(sections({ tbody: { groupDivider: true } })).toEqual(['tbody'])
    expect(sections({ tfoot: { groupDivider: true } })).toEqual(['tfoot'])
  })

  it('falls back from tfoot to thead, like the other keys', () => {
    expect(sections({ thead: { groupDivider: true } })).toEqual(['thead', 'tfoot'])
    expect(sections({ thead: { groupDivider: true }, tfoot: { groupDivider: false } })).toEqual([
      'thead',
    ])
  })
})
