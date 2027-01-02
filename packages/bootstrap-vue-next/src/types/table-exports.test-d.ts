import { expectTypeOf, it } from 'vite-plus/test'
import type { BTableProps, BTableSortByComparerFunction } from '.'

it('exports the type of sortCompare', () => {
  expectTypeOf<NonNullable<BTableProps<{ id: number }>['sortCompare']>>().toEqualTypeOf<
    BTableSortByComparerFunction<{ id: number }>
  >()
})
