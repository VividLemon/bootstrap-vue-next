import type { Slot } from 'vue'
import type { AttrsValue } from './AnyValuedAttributes'

/**
 * The key a parent's `v-model` uses to select one of its children: the child's `value`, else its
 * `id`. Compared with `===`
 */
export type SelectionKey = string | number

export interface TabType {
  internalId: string
  id: string
  /** `false` when `id` was generated */
  hasExplicitId?: boolean
  /** The key the BTabs `v-model` holds: the tab's `value`, else its `id` */
  value: SelectionKey
  title?: string
  buttonId: string
  disabled: boolean
  hash?: boolean | 'write'
  titleComponent?: Slot
  titleItemAttrs?: Readonly<AttrsValue>
  titleLinkAttrs?: Readonly<AttrsValue>
  /** Emits the BTab's `click` */
  onClick: (event: MouseEvent) => void
  navLinkAttrs?: Readonly<AttrsValue>
}
