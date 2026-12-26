import type { BAppProps, BAppSlots } from 'bootstrap-vue-next'
import type { ComponentReference, PropRecord, SlotRecord } from '../../types'

export default {
  load: (): ComponentReference => ({
    BApp: {
      props: {
        defaults: {
          type: 'BvnComponentDefaults | Ref<BvnComponentDefaults>',
          default: undefined,
          description:
            'Default props per component. Set only the props you want to change. Can be a plain object or a ref.',
        },
        mergeDefaults: {
          type: 'boolean | ((oldDefaults: BvnComponentDefaults, newDefaults: BvnComponentDefaults) => BvnComponentDefaults)',
          default: false,
          description:
            'If `true`, performs a shallow merge with existing defaults (if `false`, replaces them). If a function, it receives (oldDefaults, newDefaults) and must return the merged defaults.',
        },
        noOrchestrator: {
          type: 'boolean',
          default: false,
          description:
            'If `true`, disables the orchestration layer (Modal/Toast/Popover controllers) inside BApp.',
        },
        appendToast: {
          type: 'boolean',
          default: false,
          description: 'Appends toast notifications to the end of the list instead of beginning.',
        },
        teleportTo: {
          type: 'string | Element | null | undefined',
          default: null,
          description:
            'Specifies the element to which the toasts, modals and popovers should be teleported. This is useful if you want to move them to a different part of the DOM.',
        },
      } satisfies PropRecord<keyof BAppProps>,
      emits: {},
      slots: {
        default: {
          description: 'App content.',
        },
      } satisfies SlotRecord<keyof BAppSlots>,
    },
  }),
}
