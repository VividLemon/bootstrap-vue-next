import { describe, expectTypeOf, it } from 'vite-plus/test'
import type { BTableLiteSlots, BTableSlots } from './ComponentSlots'

type Item = { name: string }
type Scope<Slot> = Slot extends (props: infer Props) => unknown ? Props : never

describe('table slots', () => {
  it('types isFoot as boolean in head slots, which foot-clone also renders in the footer', () => {
    expectTypeOf<Scope<BTableSlots<Item>['head(name)']>['isFoot']>().toEqualTypeOf<boolean>()
    expectTypeOf<Scope<BTableSlots<Item>['head()']>['isFoot']>().toEqualTypeOf<boolean>()
    expectTypeOf<Scope<BTableLiteSlots<Item>['head(name)']>['isFoot']>().toEqualTypeOf<boolean>()
    expectTypeOf<Scope<BTableLiteSlots<Item>['head()']>['isFoot']>().toEqualTypeOf<boolean>()
  })

  it('has custom-body on BTableLite only', () => {
    expectTypeOf<BTableLiteSlots<Item>>().toHaveProperty('custom-body')
    expectTypeOf<BTableSlots<Item>>().not.toHaveProperty('custom-body')
  })
})
