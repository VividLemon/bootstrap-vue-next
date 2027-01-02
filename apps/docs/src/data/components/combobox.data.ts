import type { BComboboxEmits, BComboboxProps, BComboboxSlots } from 'bootstrap-vue-next'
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
import { menuProps } from '../../utils/menuCommon'
import { clickToggleEmit, showHideEmits, showHideProps } from '../../utils/showHideData'

const optionScope = {
  type: 'ComboboxOption',
  description:
    'The normalized option: `value`, `text`, `disabled`, `description`, `group` (its group label) and `custom` (a value added with `allow-custom`)',
} as const

export default {
  load: (): ComponentReference => ({
    BCombobox: {
      styleSpec: { kind: StyleKind.BootstrapClass, value: '.combobox-input, .combobox-toggle' },
      props: {
        ...pick(
          buildCommonProps({
            options: {
              type: 'Options (readonly (object | string | number | boolean)[])',
              description:
                'The options: strings, numbers, or objects with `value`, `text`, `disabled` and `description` keys (see `fields`). `{label, options}` objects are groups',
            },
            placeholder: {
              description:
                'Hint shown in the input, or in `.combobox-value` (`.combobox-placeholder`) of the button combobox, while nothing is selected',
            },
            id: { description: 'Id of the input (or of the toggle button), for a `<label for>`' },
          }),
          [
            'ariaInvalid',
            'autofocus',
            'disabled',
            'fields',
            'form',
            'id',
            'name',
            'options',
            'placeholder',
            'required',
            'size',
            'state',
          ],
        ),
        ...pick(menuProps, ['boundary', 'offset', 'placement', 'teleportTo']),
        noTransition: showHideProps.noTransition,
        allowCustom: {
          type: 'boolean',
          default: false,
          description:
            'Accepts typed values that match no option (Enter, `separator`, `create-on-blur`). Typed text that matches an option value or text selects that option. Widens the `v-model` type by `string`. Editable combobox only',
        },
        button: {
          type: 'boolean',
          default: false,
          description:
            'Renders the button combobox (`button.form-control.combobox-toggle`) instead of the editable input. Add `search` for a search input in its menu',
        },
        createOnBlur: {
          type: 'boolean',
          default: false,
          description: 'With `allow-custom`, adds the typed text when the input loses focus',
        },
        dismissLabel: {
          type: 'string',
          default: 'Remove',
          description:
            "Accessible label prefix of each chip's dismiss button, rendered as '{dismissLabel} {text}'",
        },
        filter: {
          type: 'false | ((option: ComboboxOption, query: string) => boolean)',
          default: undefined,
          description:
            'Which options match the query. The default matches the text and description, case-insensitively. `false` shows every option, to filter them yourself (for example on a server) from `v-model:query`',
        },
        inputAttrs: {
          type: 'Readonly<AttrsValue>',
          default: undefined,
          description:
            'Attributes for the editable input. Fallthrough attributes also go to the input (the toggle button of the button combobox)',
        },
        modelValue: {
          type: 'Value | Value[] | null',
          default: null,
          description:
            "The selected value, or `null` when nothing is selected; an array with `multiple`. `Value` is the type of the options' values, plus `string` with `allow-custom`",
        },
        maxItems: {
          type: 'number | null',
          default: undefined,
          description: 'The most values `multiple` accepts',
        },
        menuAttrs: {
          type: 'Readonly<AttrsValue>',
          default: undefined,
          description:
            'Attributes for the `.menu` listbox, for example an `aria-label` (`role="listbox"` is set). `class` and `style` merge with the component\'s own',
        },
        multiple: {
          type: 'boolean',
          default: false,
          description:
            'Selects several values: the `v-model` is an array. The editable combobox shows them as chips in a `.combobox-control`; the button combobox shows `multiple-text`',
        },
        multipleText: {
          type: '(count: number) => string',
          default: '(count) => `${count} selected`',
          description:
            'The value text of a button combobox with more than one value, and the text the editable combobox announces after a change',
        },
        noResultsText: {
          type: 'string',
          default: 'No results found',
          description:
            'Shown in `.combobox-no-results` when the search matches nothing. An empty string shows nothing',
        },
        open: {
          type: 'boolean',
          default: false,
          description:
            'Whether the menu is open (`v-model:open`). Setting it emits the cancelable `show` / `hide` events; a refused change (prevented, or opening while `disabled`) is written back',
        },
        search: {
          type: 'boolean',
          default: false,
          description:
            'Adds a `.combobox-search` input to the menu of the button combobox. The editable combobox always filters as you type',
        },
        searchAttrs: {
          type: 'Readonly<AttrsValue>',
          default: undefined,
          description: 'Attributes for the search input of the button combobox',
        },
        searchNormalize: {
          type: 'boolean',
          default: false,
          description: 'Ignores diacritics when filtering (`e` matches `é`)',
        },
        searchPlaceholder: {
          type: 'string',
          default: 'Search…',
          description: 'Placeholder and accessible label of the search input',
        },
        separator: {
          type: 'string | null',
          default: undefined,
          description:
            'With `allow-custom`, typing or pasting this text splits it into several values. Commas stay part of a value by default',
        },
      } satisfies PropRecord<keyof BComboboxProps>,
      emits: {
        'update:model-value': {
          description: 'Emitted when the value changes',
          args: {
            value: {
              type: 'Value | Value[] | null',
              description: 'The selected value (`null` when none), or the values with `multiple`',
            },
          },
        },
        'update:query': {
          description: 'Emitted when the query changes (the typed text, or the search input)',
          args: { value: { type: 'string', description: 'The query' } },
        },
        'update:open': {
          description: 'Emitted when the menu opens or closes',
          args: { value: { type: 'boolean', description: 'Whether the menu is open' } },
        },
        ...showHideEmits,
        toggle: clickToggleEmit,
        add: {
          description:
            'Emitted before a value is added. Call `event.preventDefault()` to reject it',
          args: {
            value: { type: 'Value', description: 'The value' },
            event: { type: 'BvEvent', description: 'Cancelable event' },
          },
        },
        change: {
          description: 'Emitted after the value changed',
          args: { value: { type: 'Value | Value[] | null', description: 'The new value' } },
        },
        remove: {
          description:
            'Emitted before a value is removed (a chip, a deselected option, or editing a selected value). Call `event.preventDefault()` to keep it',
          args: {
            value: { type: 'Value', description: 'The value' },
            event: { type: 'BvEvent', description: 'Cancelable event' },
          },
        },
        select: {
          description:
            'Emitted when the chip selection changes (`multiple`), also when it is cleared because the values changed from outside',
          args: { labels: { type: 'string[]', description: 'The texts of the selected chips' } },
        },
      } satisfies EmitRecord<
        keyof BComboboxEmits | 'update:model-value' | 'update:query' | 'update:open'
      >,
      slots: {
        option: {
          description:
            'Content of an option. The `.menu-item-check` icon stays after it. Default: the text, or the text and its description in `.menu-item-content`',
          scope: {
            option: optionScope,
            selected: { type: 'boolean', description: 'Whether the option is selected' },
            active: {
              type: 'boolean',
              description: 'Whether the option is highlighted from the keyboard (editable)',
            },
          },
        },
        value: {
          description: 'Content of `.combobox-value` in the button combobox',
          scope: {
            selected: { type: 'ComboboxOption[]', description: 'The selected options' },
          },
        },
        caret: {
          description:
            'Replaces the caret icon of the button combobox. Bind `props` on your icon (`<span v-bind="props">`) for the `.combobox-caret` class, which turns it while the menu is open',
          scope: {
            props: {
              type: 'ComboboxCaretProps',
              description: 'Bind with `v-bind="props"` on the icon: `class` and `aria-hidden`',
            },
          },
        },
        'no-results': {
          description: 'Content of `.combobox-no-results`',
          scope: { query: { type: 'string', description: 'The query' } },
        },
        chip: {
          description:
            'Replaces a chip of the editable `multiple` combobox. Bind `props` on the chip element (`<BChip v-bind="props">`) so keyboard navigation and selection find it',
          scope: {
            option: optionScope,
            index: { type: 'number', description: 'Position in the model' },
            selected: { type: 'boolean', description: 'Whether the chip is selected' },
            remove: { type: '() => boolean', description: 'Removes the value' },
            props: {
              type: 'ComboboxChipProps',
              description:
                'Bind with `v-bind="props"` on the chip element: `data-bs-chip-value`, `tabindex`, `aria-pressed` and a `mousedown` listener (Shift+click selects chips, not their text)',
            },
          },
        },
        'dismiss-icon': {
          description: "Content of each chip's dismiss button",
          scope: {
            option: optionScope,
            index: { type: 'number', description: "The chip's position" },
          },
        },
      } satisfies SlotRecord<keyof BComboboxSlots>,
      exposed: {
        add: {
          type: '(value: Value | string) => boolean',
          description:
            'Selects the option with this value or text, or with `allow-custom` adds the text as a value',
        },
        blur: { type: '() => void', description: 'Blurs the input (or the toggle)' },
        clear: { type: '() => void', description: 'Removes every value' },
        focus: { type: '() => void', description: 'Focuses the input (or the toggle)' },
        hide: { type: '() => Promise<boolean | string>', description: 'Closes the menu' },
        remove: { type: '(value: Value) => boolean', description: 'Removes a value' },
        show: { type: '() => Promise<boolean | string>', description: 'Opens the menu' },
        toggle: {
          type: '() => Promise<boolean | string>',
          description: 'Toggles the menu. Emits the cancelable `toggle` event first',
        },
      } satisfies ExposedRecord,
    },
  }),
}
