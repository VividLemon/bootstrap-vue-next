import { linkProps } from '../../utils/linkProps'
import {
  type ComponentReference,
  type EmitRecord,
  type PropRecord,
  type SlotRecord,
  StyleKind,
} from '../../types'
import type { BLinkEmits, BLinkProps, BLinkSlots } from 'bootstrap-vue-next'

export default {
  load: (): ComponentReference => ({
    BLink: {
      styleSpec: { kind: StyleKind.Tag, value: 'a, router-link' },
      props: {
        ...linkProps,
        hoverLift: {
          type: 'boolean',
          default: false,
          description:
            'Lifts the link and deepens its shadow on hover and keyboard focus (`hover-lift`). An inline link only gets the shadow: also add `d-inline-block`, or set `icon`. Tune it with the `--bs-hover-lift-*` CSS variables. A disabled link does not lift',
        },
      } satisfies PropRecord<keyof BLinkProps>,
      emits: {
        click: {
          description: 'Emitted when the link is clicked',
          args: {
            value: {
              type: 'MouseEvent',
              description: 'Native click event',
            },
          },
        },
      } satisfies EmitRecord<keyof BLinkEmits>,
      slots: {
        default: {
          description: 'Content to place in the link',
        },
      } satisfies SlotRecord<keyof BLinkSlots>,
    },
  }),
}
