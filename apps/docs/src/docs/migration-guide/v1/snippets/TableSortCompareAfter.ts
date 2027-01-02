import type { TableField } from 'bootstrap-vue-next'

interface Person {
  name: string
  age: number
}

// #region snippet
const fields: TableField<Person>[] = [
  {
    key: 'name',
    sortable: true,
    // Set on one field, so the other columns keep the default sorting
    sortCompare: (a, b) => a.name.localeCompare(b.name, 'de', { sensitivity: 'base' }),
  },
  { key: 'age', sortable: true },
]
// #endregion snippet

export { fields }
