import { inject, provide, type Ref, ref } from 'vue'
import {
  breadcrumbGlobalIndexKey,
  breadcrumbRegistryKey,
  dialogStackKey,
  type RegisterShowHideInstances,
  type RegisterShowHideMapValue,
  type RegisterShowHideValue,
  showHideRegistryKey,
} from '../../utils/keys'
import { _newDialogStack } from '../useDialogStack'
import type { BreadcrumbItemRaw } from '../../types/BreadcrumbTypes'

export const useRegistry = () => {
  const showHideStorage = inject(showHideRegistryKey, null)
  if (!showHideStorage) {
    provide(showHideRegistryKey, _newShowHideRegistry())
  }

  const dialogStack = inject(dialogStackKey, null)
  if (!dialogStack) {
    provide(dialogStackKey, _newDialogStack())
  }

  const breadcrumb = inject(breadcrumbRegistryKey, null)
  if (!breadcrumb) {
    const items = ref<Record<string, BreadcrumbItemRaw[]>>({
      [breadcrumbGlobalIndexKey]: [],
    })
    const reset = (key: string = breadcrumbGlobalIndexKey) => {
      items.value[key] = []
    }

    provide(breadcrumbRegistryKey, { items, reset })
  }
}

export const _newShowHideRegistry = (): RegisterShowHideValue => {
  const values: Ref<Map<string, RegisterShowHideInstances>> = ref(new Map())

  const add = (entry: RegisterShowHideMapValue) => {
    const holder = values.value.get(entry.id)
    if (holder) {
      holder.instances.push(entry)
      return
    }
    const instances = [entry]
    values.value.set(entry.id, {
      instances,
      // The last mounted instance (most recent)
      getActive: () => instances.at(-1),
    })
  }

  const remove = (entry: RegisterShowHideMapValue) => {
    const holder = values.value.get(entry.id)
    const index = holder?.instances.indexOf(entry) ?? -1
    if (!holder || index === -1) return
    // In place: `getActive` reads this array
    holder.instances.splice(index, 1)
    if (holder.instances.length === 0) values.value.delete(entry.id)
  }

  const register = (entry: RegisterShowHideMapValue) => {
    add(entry)
    return { unregister: () => remove(entry) }
  }

  const updateId = (entry: RegisterShowHideMapValue, newId: string) => {
    if (!values.value.get(entry.id)?.instances.includes(entry)) return
    remove(entry)
    entry.id = newId
    add(entry)
  }

  return { register, updateId, values }
}
