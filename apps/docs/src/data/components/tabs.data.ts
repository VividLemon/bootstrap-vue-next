import type { BTabEmits, BTabProps, BTabsEmits, BTabsProps, BTabsSlots } from 'bootstrap-vue-next'
import {
  type ComponentReference,
  type EmitRecord,
  type PropRecord,
  type SlotRecord,
  StyleKind,
} from '../../types'
import { pick } from '../../utils/objectUtils'
import { buildCommonProps } from '../../utils/commonProps'
import { showHideProps } from '../../utils/showHideData'

export default {
  load: (): ComponentReference => ({
    BTabs: {
      sourcePath: '/BTabs/BTabs.vue',
      props: {
        ...pick(buildCommonProps(), ['id', 'tag']),
        activeNavLinkAttrs: {
          type: 'Readonly<AttrsValue>',
          default: undefined,
          description:
            "Attributes for the active tab's control button (`.nav-link`). `class` and `style` merge with the component's own.",
        },
        activeTabAttrs: {
          type: 'Readonly<AttrsValue>',
          default: undefined,
          description:
            "Attributes for the active tab pane. `class` and `style` merge with the component's own.",
        },
        align: {
          type: 'AlignmentJustifyContent',
          default: undefined,
          description:
            "Aligns the nav items: 'start', 'end', 'center', 'between', 'around', or 'evenly'.",
        },
        card: {
          type: 'boolean',
          default: false, // TODO item not in string format
          description: 'Applies styles for tabs placed within a `BCard` component.',
        },
        contentAttrs: {
          type: 'Readonly<AttrsValue>',
          default: undefined,
          description:
            "Attributes for the `.tab-content` wrapper. `class` and `style` merge with the component's own.",
        },
        end: {
          type: 'boolean',
          default: false, // TODO item not in string format
          description:
            'Positions tab controls at the bottom (horizontal tabs) or right (vertical tabs).',
        },
        fill: {
          type: 'boolean',
          default: false, // TODO item not in string format
          description:
            'Proportionately fills horizontal space with nav items, with varying widths.',
        },
        hash: {
          type: "boolean | 'write'",
          default: false,
          description:
            "Bootstrap's `data-bs-hash` for every pane: after mount and on `hashchange`, activates the tab whose pane `id` is the URL fragment (through the model, so `activate-tab` can cancel it). `'write'` also replaces the URL fragment with the `id` of each newly active pane",
        },
        inactiveNavLinkAttrs: {
          type: 'Readonly<AttrsValue>',
          default: undefined,
          description:
            "Attributes for inactive tab control buttons (`.nav-link`). `class` and `style` merge with the component's own.",
        },
        inactiveTabAttrs: {
          type: 'Readonly<AttrsValue>',
          default: undefined,
          description:
            "Attributes for inactive tab panes. `class` and `style` merge with the component's own.",
        },
        justified: {
          type: 'boolean',
          default: false, // TODO item not in string format
          description: 'Fills horizontal space with nav items, each having equal width.',
        },
        lazy: {
          type: 'boolean',
          default: false, // TODO item not in string format
          description: 'Lazily renders tab contents when shown.',
        },
        modelValue: {
          type: 'SelectionKey',
          default: undefined,
          description:
            "The active tab's key (`v-model`): its `value`, else its `id` (a tab without either gets a generated id, which the model emits). With no value, an unknown key or a disabled tab, the first enabled tab is shown. A key set before any tab exists is kept until the tabs come",
        },
        navAttrs: {
          type: 'Readonly<AttrsValue>',
          default: undefined,
          description:
            "Attributes for the tablist (`ul.nav`). `class` and `style` merge with the component's own.",
        },
        navLinkAttrs: {
          type: 'Readonly<AttrsValue>',
          default: undefined,
          description:
            "Attributes for every tab control button (`.nav-link`). `class` and `style` merge with the component's own.",
        },
        navWrapperAttrs: {
          type: 'Readonly<AttrsValue>',
          default: undefined,
          description:
            "Attributes for the element that wraps the tab controls. `class` and `style` merge with the component's own.",
        },
        noTransition: {
          type: 'boolean',
          default: false, // TODO item not in string format
          description:
            'Disables the fade-in of the newly active tab pane (adds `tab-pane-instant` to each pane).',
        },
        noKeyNav: {
          type: 'boolean',
          default: false, // TODO item not in string format
          description: 'Disables keyboard navigation for the tab controls.',
        },
        noNavStyle: {
          type: 'boolean',
          default: false, // TODO item not in string format
          description: 'Disables tab styling for the tab controls.',
        },
        pills: {
          type: 'boolean',
          default: false, // TODO item not in string format
          description: 'Renders nav items as pill buttons.',
        },
        small: {
          type: 'boolean',
          default: false, // TODO item not in string format
          description: 'Renders the nav with a smaller size.',
        },
        underline: {
          type: 'boolean',
          default: false, // TODO item not in string format
          description: 'Renders the active nav item with an underline.',
        },
        tabAttrs: {
          type: 'Readonly<AttrsValue>',
          default: undefined,
          description:
            "Attributes for every tab pane. `class` and `style` merge with the component's own.",
        },
        vertical: {
          type: 'boolean',
          default: false, // TODO item not in string format
          description:
            'Renders the tab controls vertically (`flex-column`, or `nav-pills-vertical` with `pills`).',
        },
      } satisfies PropRecord<keyof BTabsProps>,
      emits: {
        'update:model-value': {
          description: "Emitted when the active tab changes, providing the active tab's key.",
          args: {
            value: {
              type: 'SelectionKey',
              description: "The active tab's `value`, else its `id`.",
            },
          },
        },
        'activate-tab': {
          description:
            'Emitted before BTabs activates a tab itself (click, keyboard, the URL hash). Cancelable. A `v-model` change from the parent and the fallback to the first enabled tab do not emit it',
          args: {
            value: {
              type: '{newValue: SelectionKey; prevValue: SelectionKey | null; event: BvEvent}',
              description:
                "Object payload with the activating tab's key, the previous tab's key (`null` when no tab was active) and the cancelable BvEvent. A key is the tab's `value`, else its `id`.",
            },
          },
        },
      } satisfies EmitRecord<keyof BTabsEmits | 'update:model-value'>,
      slots: {
        default: {
          description: 'Content (tabs) for the tabs element.',
        },
        empty: {
          description: 'Content to render when no tabs are present.',
        },
        'tabs-end': {
          description: 'Additional tab buttons without content, placed after content tab buttons.',
        },
        'tabs-start': {
          description: 'Additional tab buttons without content, placed before content tab buttons.',
        },
      } satisfies SlotRecord<keyof BTabsSlots>,
    },
    BTab: {
      styleSpec: { kind: StyleKind.OverrideClass, value: '.tab-pane' },
      sourcePath: '/BTabs/BTab.vue',
      props: {
        ...pick(showHideProps, ['lazy', 'unmountLazy']),
        ...pick(buildCommonProps(), ['disabled', 'id', 'tag', 'title']),
        buttonId: {
          type: 'string',
          default: undefined,
          description:
            "Use a specific ID for this tab's tab control button. If not provided, one will automatically be generated",
        },
        hash: {
          type: "boolean | 'write'",
          default: false,
          description:
            "Bootstrap's `data-bs-hash` for this pane only: activates the tab when the URL fragment is the pane's `id`. `'write'` also replaces the URL fragment with the `id` when the tab is activated",
        },
        noBody: {
          type: 'boolean',
          default: false,
          description:
            "When the parent b-tabs has the 'card' prop set, do not render a card-body wrapper",
        },
        value: {
          type: 'SelectionKey',
          default: undefined,
          description:
            "The key the BTabs `v-model` holds when this tab is active (`string | number`). Without it, the tab's `id` is the key. Unique within its BTabs",
        },
        titleItemAttrs: {
          type: 'Readonly<AttrsValue>',
          default: undefined,
          description:
            "Attributes to apply to the tab's control `li` element. `class` and `style` merge with the component's own",
        },
        titleLinkAttrs: {
          type: 'Readonly<AttrsValue>',
          default: undefined,
          description:
            "Attributes to apply to the tab's control button (`.nav-link`). `class` and `style` merge with the component's own",
        },
      } satisfies PropRecord<keyof BTabProps>,
      emits: {
        click: {
          description:
            "Emitted when the tab's button is clicked, before the tab is activated. `preventDefault()` keeps the tab from being activated. Not emitted for a disabled tab",
          args: {
            value: {
              type: 'MouseEvent',
              description: 'Native click event object',
            },
          },
        },
      } satisfies EmitRecord<keyof BTabEmits>,
    },
  }),
}
