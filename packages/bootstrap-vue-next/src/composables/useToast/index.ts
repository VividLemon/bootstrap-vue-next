import { computed, inject, type MaybeRef, onScopeDispose, type Ref, shallowRef, toRaw } from 'vue'
import {
  orchestratorRegistryKey,
  type OrchestratorStoreObject,
  showHideRegistryKey,
} from '../../utils/keys'
import type { ContainerPosition } from '../../types/Alignment'
import type {
  ComponentController,
  ControllerKey,
  OrchestratorItemHandle,
  ToastOrchestratorArrayValue,
  ToastOrchestratorCreateOptions,
  ToastOrchestratorCreateParamBase,
} from '../../types'
import {
  addItem,
  buildController,
  getOrchestratorControllerId,
  toItemHandle,
} from '../orchestratorShared'
import { BToast } from '../../components'
import { warn } from '../../utils/console'

const posDefault: ContainerPosition = 'top-end'

/** What `useToast().get(id)` and `useToast().list()` return */
export type ToastHandle = OrchestratorItemHandle<ToastOrchestratorArrayValue['props']>

let hasWarnedPreMount = false

export const useToast = () => {
  const orchestratorRegistry = inject(orchestratorRegistryKey, null)
  if (!orchestratorRegistry)
    throw new Error(
      'useToast() must be called within setup(), and BApp, useRegistry or plugin must be installed/provided.',
    )
  const { store, _isToastAppend, _isOrchestratorInstalled } = orchestratorRegistry
  const showHideRegistry = inject(showHideRegistryKey, null)

  /**
   * @returns {ComponentController<typeof BToast, ToastOrchestratorParam>}
   */
  // Uses a `function` declaration (rather than a generic arrow function assigned to a const) so
  // that TypeScript preserves per-call generic inference when `create` is returned as part of
  // `useToast()`'s inferred return object.
  function create<
    ComponentProps extends Record<string, unknown> = Record<string, unknown>,
    T extends ToastOrchestratorCreateParamBase<ComponentProps> =
      ToastOrchestratorCreateParamBase<ComponentProps>,
  >(
    obj: MaybeRef<T> = {} as T,
    options: Readonly<ToastOrchestratorCreateOptions> = {},
  ): ComponentController<typeof BToast, Ref<ToastOrchestratorArrayValue>> {
    // The store is reactive, so a toast created before any BOrchestrator mounts renders once one
    // does. That is legitimate (a router guard can run before the first render), so only warn, and
    // only once: an SSR server builds a new registry per request, so anything finer would repeat
    if (!_isOrchestratorInstalled.value && !hasWarnedPreMount) {
      hasWarnedPreMount = true
      warn(
        'useToast',
        'A toast was created before any BOrchestrator mounted. It will render once one does. Make sure BApp, or a BOrchestrator, is mounted.',
      )
    }

    const { component = BToast, slots, ...createOptions } = options
    // Shallow: the caller's object is read as it is, not turned into a deep reactive proxy. A
    // `ref` passed in is used as is, so it binds both ways
    const resolvedProps = shallowRef(obj)
    const toastItems = store.value.toast
    const { htmlAttributeId, storeId } = getOrchestratorControllerId(resolvedProps.value.id)

    const { controller, fns } = buildController<typeof BToast, OrchestratorStoreObject['toast']>(
      storeId,
      toastItems,
      { createOptions },
    )

    const value = computed<ToastOrchestratorArrayValue>({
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
            position: props.position || posDefault,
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

    addItem(toastItems, storeId, value)

    onScopeDispose(async () => {
      await controller[Symbol.asyncDispose]()
    }, true)

    return controller
  }

  /**
   * Hides a mounted BToast that registered itself under `id`. Going through the component, rather
   * than through the store, is what lets the trigger flow through the regular hide cycle
   *
   * @returns whether a toast was found
   */
  const hideRegisteredInstance = (id: ControllerKey, trigger?: string): boolean => {
    // The show/hide registry is keyed by the html id, symbols never reach it
    if (typeof id !== 'string') return false
    const instances = showHideRegistry?.values.value.get(id)?.instances
    if (!instances) return false
    // Every show/hide component shares this registry, so an id may resolve to a BCollapse or a
    // BDialog. Only toasts are ours to hide. Newest first, the way the registry's getActive does
    for (let i = instances.length - 1; i >= 0; i--) {
      const instance = instances[i]
      // The registry is deeply reactive, so the type reads back as a proxy
      if (!instance || toRaw(instance.component.type) !== BToast) continue
      instance.hide(trigger, true)
      return true
    }
    return false
  }

  /**
   * Hides a toast that lives in the orchestrator store through its controller, which also covers
   * toasts that the orchestrator has yet to render and toasts rendered through a custom
   * `component`
   */
  const hideStoreItem = (item: Ref<ToastOrchestratorArrayValue>, trigger?: string): void => {
    item.value.fns.hide(trigger)
  }

  /**
   * Hide all toasts
   * @param trigger - The trigger to hide all toasts
   */
  const hideAll = (trigger?: string): void => {
    for (const item of store.value.toast.values()) {
      hideStoreItem(item, trigger)
    }
  }

  /**
   * Hide a toast
   * @param trigger - The trigger to hide the toast
   * @param id - The id of the toast to hide, when omitted every toast is hidden
   */
  const hide = (trigger?: string, id?: ControllerKey): void => {
    if (id === undefined) {
      hideAll(trigger)
      return
    }
    const item = store.value.toast.get(id)
    if (item) {
      hideStoreItem(item, trigger)
      return
    }
    // Not created through the composable, it could still be a BToast declared in a template
    hideRegisteredInstance(id, trigger)
  }

  /**
   * Finds a toast made with `create()`
   * @returns a read-only handle, `null` when there is none
   */
  const get = (id: ControllerKey): ToastHandle | null => {
    const item = store.value.toast.get(id)
    return item ? toItemHandle(id, item) : null
  }

  /**
   * Every toast made with `create()` and not destroyed yet, in creation order. Reactive when
   * called in an effect (`computed(() => list().length)`)
   */
  const list = (): ToastHandle[] =>
    Array.from(store.value.toast, ([id, item]) => toItemHandle(id, item))

  return {
    _isToastAppend,
    _isOrchestratorInstalled,
    create,
    get,
    list,
    hide,
    hideAll,
  }
}
