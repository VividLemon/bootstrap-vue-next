import type { BChipEmits, BChipProps, BChipSlots } from 'bootstrap-vue-next'
import {
  type ComponentReference,
  type EmitRecord,
  type PropRecord,
  type SlotRecord,
  StyleKind,
} from '../../types'
import { pick } from '../../utils/objectUtils'
import { buildCommonProps } from '../../utils/commonProps'

export default {
  load: (): ComponentReference => ({
    BChip: {
      styleSpec: { kind: StyleKind.BootstrapClass, value: '.chip' },
      props: {
        ...pick(buildCommonProps(), ['disabled', 'id', 'tag']),
        active: {
          type: 'boolean',
          default: false,
          description: 'Renders the selected (solid) style',
        },
        color: {
          type: 'ColorExtendables | null',
          default: undefined,
          description: 'Color object; `theme` recolors the chip',
        },
        dismissLabel: {
          type: 'string',
          default: 'Remove',
          description: 'Accessible label of the dismiss button',
        },
        dismissible: {
          type: 'boolean',
          default: false,
          description: 'Renders a dismiss button that emits `remove`',
        },
        value: {
          type: 'string',
          default: undefined,
          description:
            'The chip value: default content, `data-bs-chip-value` and the `remove` payload',
        },
      } satisfies PropRecord<keyof BChipProps>,
      emits: {
        remove: {
          description: 'Emitted when the dismiss button is clicked',
          args: {
            value: {
              type: 'string | undefined',
              description: 'The `value` prop (`undefined` without one)',
            },
            event: { type: 'MouseEvent', description: 'The click event' },
          },
        },
      } satisfies EmitRecord<keyof BChipEmits>,
      slots: {
        default: { description: 'Chip content (defaults to `value`)' },
        'dismiss-icon': { description: 'Content of the dismiss button' },
        icon: { description: 'Leading icon, wrapped in `.chip-icon`' },
        img: {
          description:
            'Leading image. Bind `props` on it (`<img v-bind="props" src="...">`) for the `.chip-img` class',
          scope: {
            props: {
              type: 'ChipImgProps',
              description: 'Bind with `v-bind="props"` on the image',
            },
          },
        },
      } satisfies SlotRecord<keyof BChipSlots>,
    },
  }),
}
