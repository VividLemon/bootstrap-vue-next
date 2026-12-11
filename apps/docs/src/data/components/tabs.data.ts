import type {
  BTabProps,
  BTabsEmits,
  BTabsExposes,
  BTabsProps,
  BTabsSlots,
} from 'bootstrap-vue-next'
import {
  type ComponentReference,
  type EmitRecord,
  type ExposedRecord,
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
          type: 'boolean',
          default: false,
          description:
            "Bootstrap's `data-bs-hash` for every pane: after mount and on `hashchange`, activates the tab whose pane `id` is the URL fragment (through the model, so `activate-tab` can cancel it). Never writes the URL",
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
          type: 'string',
          default: undefined,
          description:
            'The `id` of the active tab (`v-model`). A tab without an `id` gets a generated one, which the model emits. With no value, an unknown id or a disabled tab, the first enabled tab is shown (a `BTab` with `active` set wins). An id set before any tab exists is kept until the tabs come',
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
          description: 'Emitted when the active tab changes, providing the ID of the active tab.', // TODO similar content to BAlert/update:model-value (similar purpose)
          args: {
            value: {
              type: 'string',
              description: 'The ID of the currently active tab.',
            },
          },
        },
        'activate-tab': {
          description:
            'Emitted before BTabs activates a tab itself (click, keyboard, the exposed methods, `BTab` `active` / `activate()` after mount, the URL hash). Cancelable. A `v-model` change from the parent and the fallback to the first enabled tab do not emit it',
          args: {
            value: {
              type: '{newTabId: string; prevTabId: string; newTabIndex: number; prevTabIndex: number; event: BvEvent}',
              description:
                'Object payload with the activating tab id, the previous tab id, their positions (informational; `-1` when there is no previous tab) and the cancelable BvEvent.',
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
      exposed: {
        next: {
          type: '() => boolean',
          description:
            'Activates the next enabled tab (through `activate-tab`). Returns `false` when no tab was activated',
        },
        prev: {
          type: '() => boolean',
          description:
            'Activates the previous enabled tab. Returns `false` when no tab was activated',
        },
        first: {
          type: '() => boolean',
          description: 'Activates the first enabled tab. Returns `false` when no tab was activated',
        },
        last: {
          type: '() => boolean',
          description: 'Activates the last enabled tab. Returns `false` when no tab was activated',
        },
      } satisfies ExposedRecord<keyof BTabsExposes>,
    },
    BTab: {
      styleSpec: { kind: StyleKind.OverrideClass, value: '.tab-pane' },
      sourcePath: '/BTabs/BTab.vue',
      props: {
        ...pick(showHideProps, ['lazy', 'unmountLazy']),
        ...pick(buildCommonProps(), ['active', 'disabled', 'id', 'tag', 'title']),
        buttonId: {
          type: 'string',
          default: undefined,
          description:
            "Use a specific ID for this tab's tab control button. If not provided, one will automatically be generated",
        },
        hash: {
          type: 'boolean',
          default: false,
          description:
            "Bootstrap's `data-bs-hash` for this pane only: activates the tab when the URL fragment is the pane's `id`. Never writes the URL",
        },
        noBody: {
          type: 'boolean',
          default: false,
          description:
            "When the parent b-tabs has the 'card' prop set, do not render a card-body wrapper",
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
      exposed: {
        activate: {
          type: '() => void',
          description:
            'Activates the tab (through the `BTabs` `activate-tab` event). When refused, the `active` model goes back to `false`',
        },
        deactivate: {
          type: '() => void',
          description:
            'Deactivates the tab: the first other enabled tab becomes active. When refused, the `active` model goes back to `true`',
        },
      } satisfies ExposedRecord,
    },
  }),
}
