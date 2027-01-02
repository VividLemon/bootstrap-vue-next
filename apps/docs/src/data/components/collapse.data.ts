import type { BCollapseEmits, BCollapseProps, BCollapseSlots } from 'bootstrap-vue-next'
import type {
  ComponentReference,
  EmitRecord,
  ExposedRecord,
  PropRecord,
  SlotRecord,
  SlotScopeReference,
} from '../../types'
import { pick } from '../../utils/objectUtils'
import { bvTriggerableEventArg, showHideEmits, showHideProps } from '../../utils/showHideData'
import { buildCommonProps } from '../../utils/commonProps'

const sharedSlotsScope: SlotScopeReference = {
  hide: {
    type: '() => void',
    description: "Hides the collapse and fires the 'hide' event",
  },
  id: {
    type: 'string',
    description: 'The id of the collapse element',
  },
  show: {
    type: '() => void',
    description: "Shows the collapse and fires the 'show' event",
  },
  toggle: {
    type: '() => void',
    description: "Toggles the collapse and fires the 'hide' or 'show' event, as appropriate",
  },
  visible: {
    type: '() => void',
    description: 'Visible state of the collapse. `true` if the collapse is visible',
  },
} as const

export default {
  load: (): ComponentReference => ({
    BCollapse: {
      props: {
        ...showHideProps,
        ...pick(buildCommonProps(), ['id', 'tag']),
        hash: {
          type: "boolean | 'write'",
          default: false,
          description:
            "Bootstrap's `data-bs-hash`: after mount and on `hashchange`, shows the collapse when the URL fragment is its `id` (through `show()`, so the `show` event can cancel it). Never hides. `'write'` also replaces the URL fragment with the `id` when it opens, and removes it when it closes",
        },
        horizontal: {
          type: 'boolean',
          default: false, // TODO item not in string format
          description: 'When set, collapses horizontally instead of vertically',
        },
      } satisfies PropRecord<keyof BCollapseProps>,
      emits: {
        ...showHideEmits,
        'update:model-value': {
          description: 'Used to update the v-model', // TODO similar content to BAlert/update:model-value (similar description)
          args: {
            value: {
              type: 'boolean',
              description: 'Will be true if the collapse is visible',
            },
          },
        },
        toggle: {
          description: 'Emitted when collapse has started to toggle',
          args: {
            value: bvTriggerableEventArg,
          },
        },
      } satisfies EmitRecord<keyof BCollapseEmits | 'update:model-value'>,
      slots: {
        default: {
          description: 'The content shown and hidden by the collapse',
          scope: sharedSlotsScope,
        },
        footer: {
          description:
            'Used to create custom toggles for your collapsible content. Placed directly below the content',
          scope: {
            ...sharedSlotsScope,
            props: {
              type: 'CollapseToggleProps',
              description:
                'Bind with `v-bind="props"` on the element that toggles the collapse: `onClick`, `aria-expanded` and `aria-controls`',
            },
          },
        },
        header: {
          description:
            'Used to create custom toggles for your collapsible content. Placed directly above the content',
          scope: {
            ...sharedSlotsScope,
            props: {
              type: 'CollapseToggleProps',
              description:
                'Bind with `v-bind="props"` on the element that toggles the collapse: `onClick`, `aria-expanded` and `aria-controls`',
            },
          },
        },
      } satisfies SlotRecord<keyof BCollapseSlots>,
      exposed: {
        show: {
          type: '() => Promise<boolean | string>',
          description:
            "Shows the collapse. Resolves `true` after 'shown', `'show-prevented'` when prevented, or `false` when interrupted by a newer show/hide",
        },
        hide: {
          type: '(trigger?: string) => Promise<boolean | string>',
          description:
            "Hides the collapse. Resolves with the trigger (or `''`) after 'hidden', `'hide-prevented'` when prevented, or `false` when interrupted by a newer show/hide",
        },
        toggle: {
          type: '() => Promise<boolean | string>',
          description: 'Toggles the visibility of the collapse',
        },
        visible: {
          type: 'Readonly<Ref<boolean>>',
          description:
            'Whether the collapse is (being) shown. Changes when a show/hide starts, before its transition',
        },
      } satisfies ExposedRecord,
    },
  }),
}
