import { describe, expectTypeOf, it } from 'vite-plus/test'
import type {
  BDialogEmits,
  BDrawerEmits,
  BMenuEmits,
  BPopoverEmits,
  showHideEmits,
} from './ComponentEmits'
import type {
  BDialogHideTrigger,
  BDrawerHideTrigger,
  BMenuHideTrigger,
  BPopoverHideTrigger,
  HideTrigger,
} from './HideTriggers'

type TriggerOf<
  Emits extends showHideEmits<string>,
  Name extends 'hide' | 'hidden',
> = Emits[Name][0]['trigger']
/** The known triggers left in a union with `(string & {})`. `never` for a plain `string` */
type Known<T, Triggers extends string> = Extract<T, Triggers>

describe('hide triggers', () => {
  it('keeps the known triggers of each component on hide and hidden', () => {
    expectTypeOf<
      Known<TriggerOf<BPopoverEmits, 'hide'>, BPopoverHideTrigger>
    >().toEqualTypeOf<BPopoverHideTrigger>()
    expectTypeOf<
      Known<TriggerOf<BDialogEmits, 'hidden'>, BDialogHideTrigger>
    >().toEqualTypeOf<BDialogHideTrigger>()
    expectTypeOf<
      Known<TriggerOf<BDrawerEmits, 'hide'>, BDrawerHideTrigger>
    >().toEqualTypeOf<BDrawerHideTrigger>()
    expectTypeOf<
      Known<TriggerOf<BMenuEmits, 'hidden'>, BMenuHideTrigger>
    >().toEqualTypeOf<BMenuHideTrigger>()
    expectTypeOf<
      Known<TriggerOf<showHideEmits, 'hide'>, HideTrigger>
    >().toEqualTypeOf<HideTrigger>()
  })

  it('accepts any other string, as hide(trigger) does', () => {
    expectTypeOf<string>().toExtend<TriggerOf<BPopoverEmits, 'hide'>>()
  })
})
