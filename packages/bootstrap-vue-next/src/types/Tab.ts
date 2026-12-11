import type { Slot } from 'vue'
import type { AttrsValue } from './AnyValuedAttributes'

export interface TabType {
  internalId: string
  id: string
  title?: string
  buttonId: string
  disabled: boolean
  hash?: boolean
  titleComponent?: Slot
  titleItemAttrs?: Readonly<AttrsValue>
  titleLinkAttrs?: Readonly<AttrsValue>
  onClick?: (event: Event) => void
  navLinkAttrs?: Readonly<AttrsValue>
}
