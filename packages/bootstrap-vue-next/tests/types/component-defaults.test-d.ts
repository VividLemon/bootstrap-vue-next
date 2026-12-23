import { describe, expectTypeOf, it } from 'vite-plus/test'
import type { BAppProps, BootstrapVueOptions, BvnComponentDefaults } from '../../src/types'
import type { BvnComponentProps, PartialComponentProps } from '../../src/types/BootstrapVueOptions'

// Stands in for a component with a required prop: no component has one yet
type Components = {
  BOne: { id: string; disabled?: boolean }
  BTwo: { value: number }
}
type Defaults = PartialComponentProps<Components>

describe('component defaults', () => {
  it('sets one default without the required props of that component', () => {
    expectTypeOf<{ BOne: { disabled: true } }>().toExtend<Defaults>()
    expectTypeOf<{ BOne: { disabled: true } }>().not.toExtend<Partial<Components>>()
    expectTypeOf<Defaults>().toEqualTypeOf<{
      BOne?: { id?: string; disabled?: boolean }
      BTwo?: { value?: number }
    }>()
  })

  it('still checks the type of each default', () => {
    expectTypeOf<{ BOne: { disabled: 'yes' } }>().not.toExtend<Defaults>()
    expectTypeOf<{ BButton: { size: 1 } }>().not.toExtend<BvnComponentDefaults>()
  })

  it('is what BApp and createBootstrap take', () => {
    expectTypeOf<BvnComponentDefaults>().toEqualTypeOf<PartialComponentProps<BvnComponentProps>>()
    type AppDefaults = NonNullable<BAppProps['defaults']>
    type PluginDefaults = NonNullable<BootstrapVueOptions['components']>
    expectTypeOf<AppDefaults['BImg']>().toEqualTypeOf<BvnComponentDefaults['BImg']>()
    expectTypeOf<PluginDefaults['BImg']>().toEqualTypeOf<BvnComponentDefaults['BImg']>()
    expectTypeOf<{ BButton: { size: 'lg' }; global: { noTransition: true } }>().toExtend<
      AppDefaults & PluginDefaults
    >()
  })
})
