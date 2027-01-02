// The component calls are the assertions: each must type-check, or fail where `@ts-expect-error` says so
/* oxlint-disable vitest/expect-expect */
import { describe, expectTypeOf, it } from 'vite-plus/test'
import BTable from '../components/BTable/BTable.vue'
import BTableLite from '../components/BTable/BTableLite.vue'
import type { BTableLiteProps, BTableProps } from './ComponentProps'

type User = { id: number; email: string }
const items: User[] = []
const ids: number[] = []
const emails: string[] = []
const fieldName = 'id' as string

describe('what selectedItems and expandedItems hold', () => {
  it('is typed in the props interfaces', () => {
    type Selected<Key extends string | ((user: User) => string | number) | undefined> = NonNullable<
      BTableProps<User, Key>['selectedItems']
    >
    expectTypeOf<Selected<undefined>>().toEqualTypeOf<readonly User[]>()
    expectTypeOf<Selected<'id'>>().toEqualTypeOf<readonly number[]>()
    expectTypeOf<Selected<(user: User) => string>>().toEqualTypeOf<readonly string[]>()
    expectTypeOf<Selected<'address.city'>>().toEqualTypeOf<readonly unknown[]>()
    expectTypeOf<Selected<string>>().toEqualTypeOf<readonly unknown[]>()
    expectTypeOf<NonNullable<BTableLiteProps<User, 'id'>['expandedItems']>>().toEqualTypeOf<
      readonly number[]
    >()
  })

  it('is the items without a key', () => {
    BTable({ items, selectedItems: items, expandedItems: items })
    BTableLite({ items, expandedItems: items })
    BTable({ items: ['a'], selectedItems: ['a'] })
    // @ts-expect-error `User | undefined`, with `noUncheckedIndexedAccess`
    BTable({ items, selectedItems: [items[0]] })
    // @ts-expect-error keys without a primary key
    BTable({ items, selectedItems: ids })
    // @ts-expect-error keys without a primary key
    BTableLite({ items, expandedItems: ids })
  })

  it('is the values of a field name', () => {
    BTable({ items, primaryKey: 'id', selectedItems: ids, expandedItems: ids })
    BTableLite({ items, primaryKey: 'id', expandedItems: ids })
    // @ts-expect-error items with a primary key
    BTable({ items, primaryKey: 'id', selectedItems: items })
    // @ts-expect-error the values of another field
    BTable({ items, primaryKey: 'id', expandedItems: emails })
    // @ts-expect-error items with a primary key
    BTableLite({ items, primaryKey: 'id', expandedItems: items })
  })

  it('is what a function with a typed parameter returns', () => {
    BTable({ items, primaryKey: (user: User) => user.email, selectedItems: emails })
    BTable({ items, primaryKey: (user: User) => user.id, selectedItems: ids })
    // @ts-expect-error the values of another field
    BTable({ items, primaryKey: (user: User) => user.email, selectedItems: ids })
  })

  it('is unknown for dotted paths and names only known at runtime', () => {
    BTable({ items, primaryKey: 'address.city', selectedItems: ids, expandedItems: emails })
    BTable({ items, primaryKey: fieldName, selectedItems: ids, expandedItems: emails })
  })

  it('accepts an inline function without a parameter type', () => {
    BTable({ items, primaryKey: (user) => user.email })
    BTableLite({ items, primaryKey: (user) => user.id })
  })
})
