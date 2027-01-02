import { computed, inject, type MaybeRef, onScopeDispose, type Ref, shallowRef } from 'vue'
import { orchestratorRegistryKey, type OrchestratorStoreObject } from '../../utils/keys'
import type {
  ComponentController,
  ControllerKey,
  OrchestratorItemHandle,
  PopoverOrchestratorArrayValue,
  PopoverOrchestratorCreateOptions,
  PopoverOrchestratorCreateParamBase,
  TooltipOrchestratorArrayValue,
  TooltipOrchestratorCreateOptions,
  TooltipOrchestratorCreateParamBase,
} from '../../types'
import { BPopover, BTooltip } from '../../components'
import {
  addItem,
  buildController,
  getOrchestratorControllerId,
  toItemHandle,
} from '../orchestratorShared'

/** What `usePopover().get(id)` and `usePopover().list()` return */
export type PopoverHandle =
  | (OrchestratorItemHandle<PopoverOrchestratorArrayValue['props']> & {
      readonly tooltip: false
    })
  | (OrchestratorItemHandle<TooltipOrchestratorArrayValue['props']> & {
      readonly tooltip: true
    })

export const usePopover = () => {
  const orchestratorRegistry = inject(orchestratorRegistryKey, null)
  if (!orchestratorRegistry)
    throw new Error(
      'usePopover() must be called within setup(), and BApp, useRegistry or plugin must be installed/provided.',
    )
  const { store, _isOrchestratorInstalled } = orchestratorRegistry

  /**
   * Create a popover or tooltip
   * @param obj The popover or tooltip props
   * @param tooltip If true, create a tooltip, otherwise create a popover
   * @param options What renders the item (`component`, `slots`) and library options
   * (`resolveOnHide`), read once
   * @returns {PromiseWithController<typeof BPopover | typeof BTooltip, PopoverOrchestratorCreateParam>} A split promise/controller object
   */
  // Uses `function` declarations (rather than generic arrow functions assigned to consts) so
  // that TypeScript preserves per-call generic inference when these are returned as part of
  // `usePopover()`'s inferred return object.
  function create<
    T extends PopoverOrchestratorCreateParamBase = PopoverOrchestratorCreateParamBase,
  >(
    obj: MaybeRef<T>,
    tooltip?: false,
    options?: Readonly<PopoverOrchestratorCreateOptions>,
  ): ComponentController<typeof BPopover, Ref<PopoverOrchestratorArrayValue>>
  function create<
    T extends TooltipOrchestratorCreateParamBase = TooltipOrchestratorCreateParamBase,
  >(
    obj: MaybeRef<T>,
    tooltip: true,
    options?: Readonly<TooltipOrchestratorCreateOptions>,
  ): ComponentController<typeof BTooltip, Ref<TooltipOrchestratorArrayValue>>
  function create(
    obj: MaybeRef<PopoverOrchestratorCreateParamBase | TooltipOrchestratorCreateParamBase>,
    tooltip = false,
    options: Readonly<PopoverOrchestratorCreateOptions | TooltipOrchestratorCreateOptions> = {},
  ) {
    if (!_isOrchestratorInstalled.value)
      throw new Error('The BApp component must be mounted to use the popover controller')

    const { component = tooltip ? BTooltip : BPopover, slots, ...createOptions } = options
    // Shallow: the caller's object is read as it is, not turned into a deep reactive proxy. A
    // `ref` passed in is used as is, so it binds both ways
    const resolvedProps = shallowRef(obj)
    const type = tooltip ? 'tooltip' : 'popover'
    const pickedItems = store.value[type]
    const { htmlAttributeId, storeId } = getOrchestratorControllerId(resolvedProps.value.id)

    const { controller, fns } = buildController<
      typeof BPopover | typeof BTooltip,
      OrchestratorStoreObject['popover'] | OrchestratorStoreObject['tooltip']
    >(storeId, pickedItems, { createOptions })

    const value = computed<PopoverOrchestratorArrayValue>({
      get: () => {
        const props = resolvedProps.value

        return {
          component,
          slots,
          id: storeId,
          fns,
          props: {
            ...props,
            id: htmlAttributeId,
          },
        }
      },
      set: (v) => {
        resolvedProps.value = {
          ...resolvedProps.value,
          ...v.props,
        }
      },
    })

    addItem(pickedItems, storeId, value, createOptions.signal)

    onScopeDispose(async () => {
      await controller[Symbol.asyncDispose]()
    }, true)

    return controller
  }

  function tooltip<
    T extends TooltipOrchestratorCreateParamBase = TooltipOrchestratorCreateParamBase,
  >(obj: MaybeRef<T>, options?: Readonly<TooltipOrchestratorCreateOptions>) {
    return create(obj, true, options)
  }

  function popover<
    T extends PopoverOrchestratorCreateParamBase = PopoverOrchestratorCreateParamBase,
  >(obj: MaybeRef<T>, options?: Readonly<PopoverOrchestratorCreateOptions>) {
    return create(obj, false, options)
  }

  const toHandle = (
    id: ControllerKey,
    item: Ref<PopoverOrchestratorArrayValue> | Ref<TooltipOrchestratorArrayValue>,
    isTooltip: boolean,
  ): PopoverHandle => Object.assign(toItemHandle(id, item), { tooltip: isTooltip }) as PopoverHandle

  /**
   * Finds a popover or tooltip made with `popover()`, `tooltip()` or `create()`
   * @returns a read-only handle, `null` when there is none
   */
  const get = (id: ControllerKey): PopoverHandle | null => {
    const popoverItem = store.value.popover.get(id)
    if (popoverItem) return toHandle(id, popoverItem, false)
    const tooltipItem = store.value.tooltip.get(id)
    return tooltipItem ? toHandle(id, tooltipItem, true) : null
  }

  /**
   * Every popover, then every tooltip, made through the composable and not destroyed yet, in
   * creation order. Reactive when called in an effect
   */
  const list = (): PopoverHandle[] => [
    ...Array.from(store.value.popover, ([id, item]) => toHandle(id, item, false)),
    ...Array.from(store.value.tooltip, ([id, item]) => toHandle(id, item, true)),
  ]

  return {
    _isOrchestratorInstalled,
    create,
    popover,
    tooltip,
    get,
    list,
  }
}
