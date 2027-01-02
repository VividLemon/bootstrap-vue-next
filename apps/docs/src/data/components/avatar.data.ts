import type {
  BAvatarEmits,
  BAvatarGroupProps,
  BAvatarGroupSlots,
  BAvatarProps,
  BAvatarSlots,
} from 'bootstrap-vue-next'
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
    BAvatar: {
      styleSpec: { kind: StyleKind.OverrideClass, value: '.avatar' },
      props: {
        ...pick(
          buildCommonProps({
            color: {
              type: 'ColorExtendables | null',
              default: undefined,
              description:
                'Colors the avatar with one object: `theme` renders `theme-*`, `bg` renders `bg-*` and `fg` renders `fg-*`. Without a color the avatar uses the neutral `--bs-avatar-bg`. See [Color variants](/docs/reference/color-variants)',
            },
          }),
          ['color'],
        ),
        alt: {
          type: 'string',
          default: "''",
          description:
            'Value for the `alt` attribute of the image rendered by `src`. The empty default marks the image as decorative',
        },
        size: {
          type: 'AvatarSize',
          default: undefined,
          description:
            "Avatar size: `'xs'`, `'sm'`, `'lg'` or `'xl'` renders `.avatar-{size}`. For any other size, set the `--bs-avatar-size` CSS variable. A parent `BAvatarGroup` `size` wins",
        },
        src: {
          type: 'string',
          default: undefined,
          description:
            'Image URL. Renders `<img class="avatar-img">`; falls back to the default slot or `text` and emits `img-error` when the image fails to load',
        },
        status: {
          type: 'AvatarStatus',
          default: undefined,
          description:
            "Renders a status indicator (`.avatar-status.status-{status}`): `'online'`, `'offline'`, `'busy'` or `'away'`",
        },
        statusLabel: {
          type: 'string',
          default: undefined,
          description:
            'Accessible label (`aria-label`) of the status indicator. Defaults to the capitalized `status`',
        },
        text: {
          type: 'string',
          default: undefined,
          description: 'Short text (initials) to render when there is no image or default slot',
        },
        variant: {
          type: 'AvatarVariant | null',
          default: undefined,
          description: "Avatar style: `'subtle'` renders `.avatar-subtle`",
        },
      } satisfies PropRecord<keyof BAvatarProps>,
      emits: {
        'img-error': {
          description: 'Emitted when the `src` image fails to load',
          args: {
            'img-error': {
              description: 'The native error event of the image',
              type: 'Event',
            },
          },
        },
      } satisfies EmitRecord<keyof BAvatarEmits>,
      slots: {
        default: {
          description:
            'Text content such as an icon or SVG. Replaces `text`; the image (`img` slot or `src`) wins over it',
        },
        img: {
          description:
            'A custom image (`srcset`, `loading`, another image component). Wins over `src`. Bind `props` on it: `<img v-bind="props" src="...">`',
          scope: {
            props: {
              type: 'AvatarImgProps',
              description: 'Bind with `v-bind="props"` on the image for the `.avatar-img` class',
            },
          },
        },
      } satisfies SlotRecord<keyof BAvatarSlots>,
    },
    BAvatarGroup: {
      styleSpec: { kind: StyleKind.OverrideClass, value: '.avatar-stack' },
      props: {
        overlap: {
          type: 'Numberish',
          default: 0.3,
          description:
            'Overlap of the child avatars as a fraction of their size, between `0` (none) and `1`. Set as `--bs-avatar-stack-spacing` on each child avatar',
        },
        size: {
          type: 'AvatarSize',
          default: undefined,
          description:
            "Size of the child avatars: `'xs'`, `'sm'`, `'lg'` or `'xl'` renders `.avatar-stack-{size}`, which wins over their own `size`",
        },
        tag: {
          type: 'string',
          default: 'div',
          description: 'Specify the HTML tag to render instead of the default tag',
        },
      } satisfies PropRecord<keyof BAvatarGroupProps>,
      slots: {
        default: {
          description: 'The avatars of the group. They must be direct children',
        },
      } satisfies SlotRecord<keyof BAvatarGroupSlots>,
    },
  }),
}
