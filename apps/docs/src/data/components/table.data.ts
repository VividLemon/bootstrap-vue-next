import {
  type BTableEmits,
  type BTableLiteEmits,
  type BTableLiteProps,
  type BTableLiteSlots,
  type BTableProps,
  type BTableSimpleProps,
  type BTableSimpleSlots,
  type BTableSlots,
  type BTbodyProps,
  type BTbodySlots,
  type BTdProps,
  type BTdSlots,
  type BTfootProps,
  type BTfootSlots,
  type BTheadProps,
  type BTheadSlots,
  type BThProps,
  type BThSlots,
  type BTrProps,
  type BTrSlots,
} from 'bootstrap-vue-next'
import {
  type ComponentReference,
  defaultPropSectionSymbol,
  type EmitArgReference,
  type EmitRecord,
  type ExposedRecord,
  type PropRecord,
  type SlotRecord,
  type SlotScopeReference,
  StyleKind,
} from '../../types'
import { omit, pick } from '../../utils/objectUtils'
import { buildCommonProps, colorBorderProp } from '../../utils/commonProps'
import { containerQueryNote } from '../../utils/containerQueries'

export default {
  load: (): ComponentReference => {
    const sectionProps = {
      ...pick(buildCommonProps(), ['color']),
      groupDivider: {
        type: 'boolean',
        default: false,
        description:
          'Adds a thicker border above the section, to divide it from the one before (`table-group-divider`)',
      },
    } as const satisfies PropRecord

    const tableRowEventArgs = <const T extends string>(action: T) =>
      ({
        value: {
          type: 'TableRowEventObject<Item>',
          description: `Object payload with the row item, index, and event for the row ${action}`,
        },
      }) satisfies EmitArgReference

    const rowExpansionScope: SlotScopeReference = {
      expansion: {
        type: 'TableRowExpansion',
        description:
          'The row\'s expansion: `visible` (whether it is expanded), `toggle()`, and `props` for the button that expands it (`aria-expanded`, `aria-controls` and `onClick`; bind with `v-bind="expansion.props"`)',
      },
    } as const

    const rowSelectionScope: SlotScopeReference = {
      selection: {
        type: 'TableRowSelection',
        description:
          "The row's selection: `selected`, `select()`, `unselect()` and `toggle()`. Only does something when the table is `selectable`",
      },
    } as const

    const allRowsSelectionScope: SlotScopeReference = {
      allRowsSelected: {
        type: 'boolean',
        description:
          "Whether every item that `selectAllRows` selects is selected (the filtered items on all pages). `false` for an empty table and when the table isn't selectable",
      },
      clearSelected: {
        type: '() => void',
        description: 'Unselect all rows (applicable if the table is in selectable mode)',
      },
      selectAllRows: {
        type: '() => void',
        description: 'Select all rows (applicable if the table is in selectable mode)',
      },
    } as const

    const endRowScope: SlotScopeReference = {
      columns: {
        type: 'number',
        description: 'The number of columns in the table',
      },
      fields: {
        type: 'TableField<Item>[]',
        description: 'The normalized fields definition array (in the array of objects format)',
      },
    } as const

    const BTableSimple = {
      slots: {
        default: {
          description: 'Content to place in the table',
        },
      } satisfies SlotRecord<keyof BTableSimpleSlots>,
      props: {
        ...pick(buildCommonProps(colorBorderProp), ['color', 'id']),
        bordered: {
          type: 'boolean',
          default: false,
          description: 'Adds borders to all the cells and headers',
        },
        borderless: {
          type: 'boolean',
          default: false,
          description: 'Removes all borders from cells',
        },
        captionTop: {
          type: 'boolean',
          default: false,
          description: 'When set, the table caption will appear above the table',
        },
        card: {
          type: 'boolean',
          default: false,
          description:
            'Gives the table a border with rounded corners (`table-card`, on the element around the table)',
        },
        fixed: {
          type: 'boolean',
          default: false,
          description:
            'Makes all columns equal width (fixed layout table). Will speed up rendering for large tables. Column widths can be set via CSS or colgroup',
        },
        hover: {
          type: 'boolean',
          default: false,
          description: 'Enables hover styling on rows',
        },
        noBorderCollapse: {
          type: 'boolean',
          default: false,
          description:
            "Disable's the collapsing of table borders. Useful when table has sticky headers or columns",
        },
        outlined: {
          type: 'boolean',
          default: false,
          description: 'Adds an outline border to the table element',
        },
        responsive: {
          type: 'boolean | Breakpoint',
          default: false,
          description:
            "Makes the table responsive in width, adding a horizontal scrollbar. Set to true for always responsive (`table-responsive`) or set to one of the breakpoints to switch from responsive to normal: 'sm', 'md', 'lg', 'xl', '2xl' (`responsive=\"md\"` renders `md:table-responsive`)",
        },
        small: {
          type: 'boolean',
          default: false,
          description: 'Renders the table with smaller cell padding',
        },
        stacked: {
          type: 'boolean | Breakpoint',
          default: false,
          description: `Place the table in Bootstrap's stacked mode. Set to true for always stacked (\`table-stacked\`), or set to one of the breakpoints to stack the table only while its container is narrower than it: 'sm', 'md', 'lg', 'xl', '2xl' (\`stacked="md"\` renders \`md:table-stacked\`). ${containerQueryNote}. A stacked table is wrapped in a \`table-responsive\` query container and its body cells get \`data-cell\` labels`,
        },
        stickyHeader: {
          type: 'boolean | Numberish',
          default: false,
          description:
            'Makes the table header sticky. Set to true for a maximum height 300px tall table, or set to any valid CSS height (including units). Inputting a number type is converted to px height',
        },
        striped: {
          type: 'boolean',
          default: false,
          description: 'Applies striping to the tbody rows',
        },
        stripedColumns: {
          type: 'boolean',
          default: false,
          description: 'Applies striping to the table columns',
        },
        tableAttrs: {
          type: 'Readonly<AttrsValue>',
          default: undefined,
          description:
            'Attributes to apply to the table element. `class` and `style` are merged with the table classes',
        },
      } satisfies PropRecord<keyof BTableSimpleProps>,
    } as const

    const BTableLite = {
      props: {
        align: {
          type: 'VerticalAlign',
          default: undefined,
        },
        caption: {
          type: 'string',
          default: undefined,
          description: 'Text string to place in the caption element',
        },
        detailsTdAttrs: {
          type: 'Readonly<AttrsValue>',
          default: undefined,
          description:
            'Attributes (including `class` and `style`) to apply to the td element in the details row',
        },
        fieldColumnAttrs: {
          type: '((field: TableField) => AttrsValue) | Readonly<AttrsValue>',
          default: undefined,
          description:
            'Attributes (including `class` and `style`) to apply to every header and footer th element. Pass a function to compute them per field',
        },
        fields: {
          type: 'TableFieldRaw[]',
          default: '() => []',
          description: 'Array of field names or array of field definition objects',
        },
        footClone: {
          type: 'boolean',
          default: false,
          description: 'Enable the footer of the table, and clone the header content by default',
        },
        items: {
          type: 'readonly Item[]',
          default: '() => []',
        },
        modelValue: {
          type: 'any',
          default: undefined,
        },
        expandedItems: {
          type: 'readonly TableTrackedItem<Item, PrimaryKey>[]',
          default: '() => []',
          description:
            'Array of the items that are currently expanded (have their row-expansion slot visible), or of their keys when a primary-key is provided. Use v-model:expanded-items to bind this. With a primary-key, expansion state persists across item array updates',
        },
        primaryKey: {
          type: 'string | ((item: Item) => string | number)',
          default: undefined,
          description:
            'Name of a table field that contains a guaranteed unique value per row. For row expansion and selection to persist across item updates. Also speeds up table rendering and enables proper item tracking.',
        },
        thead: {
          type: 'TableHeadSection',
          default: undefined,
          description:
            'The table head: `attrs` (attributes, including `class` and `style`, for the `<thead>` element), `trAttrs` (attributes for its row), `color` and `rowColor` (color objects for the section and its row: `theme`, `bg`, `fg`), `groupDivider` (a thicker border above the section)',
        },
        tfoot: {
          type: 'TableHeadSection',
          default: undefined,
          description:
            'The table foot (shown with `foot-clone`): `attrs` (attributes, including `class` and `style`, for the `<tfoot>` element), `trAttrs` (attributes for its row), `color` and `rowColor` (color objects for the section and its row: `theme`, `bg`, `fg`), `groupDivider` (a thicker border above the section). Each key left out falls back to the matching `thead` key',
        },
        tbody: {
          type: 'TableBodySection<Item>',
          default: undefined,
          description:
            'The table body: `attrs` (attributes, including `class` and `style`, for the `<tbody>` element), `trAttrs` (attributes for every body row; pass a function `(item, type) => AttrsValue` to compute them per row and row type) and `groupDivider` (a thicker border above the section)',
        },
      } satisfies PropRecord,
      slots: {
        'bottom-row': {
          description: 'Fixed bottom row slot for user supplied B-TD cells. Optionally Scoped',
          scope: endRowScope,
        },
        'cell({key})': {
          description:
            'Default scoped slot for custom data rendering of field data. See docs for scoped data',
          scope: {
            ...rowExpansionScope,
            field: {
              type: 'TableField<Item>',
              description: "The field's normalized definition object (from the fields prop)",
            },
            index: {
              type: 'number',
              description: "The row's index (zero-based) with respect to the displayed rows",
            },
            item: {
              type: 'Item',
              description: "The row's item data object",
            },
            items: {
              type: 'readonly Item[]',
              description: 'Array of items that are currently being displayed',
            },
            unformatted: {
              type: 'unknown',
              description:
                "The raw value for this key in the item record (null or undefined if a virtual column), before being passed to the field's formatter function",
            },
            value: {
              type: 'unknown',
              description:
                "The value for this key in the record (null or undefined if a virtual column), or the output of the field's formatter function",
            },
          },
        },
        'custom-foot': {
          description:
            'Custom footer content slot for user supplied B-TR, B-TH, B-TD. Optionally Scoped',
          scope: {
            fields: {
              type: 'TableField<Item>[]',
              description:
                'The normalized fields definition array (in the array of objects format)',
            },
            items: {
              type: 'readonly Item[]',
              description: 'Array of items that are currently being displayed',
            },
            columns: {
              type: 'number',
              description: 'The number of columns in the table',
            },
          },
        },
        'foot({key})': {
          description:
            "Scoped slot for custom rendering of field footer. '{key}' is the field's key name. See docs for scoped footer",
          scope: {
            column: {
              type: 'LiteralUnion<keyof Item>',
              description: "The field's key value",
            },
            field: {
              type: 'TableField<Item>',
              description: "The field's normalized definition object (from the fields prop)",
            },
            isFoot: {
              type: 'true',
              description: 'Used to distinguish foot when falling back to head()',
            },
            label: {
              type: 'string | undefined',
              description: "The field's label value",
            },
          },
        },
        'head({key})': {
          description:
            "Scoped slot for custom rendering of field header. '{key}' is the field's key name",
          scope: {
            column: {
              type: 'LiteralUnion<keyof Item>',
              description: "The field's key value",
            },
            field: {
              type: 'TableField<Item>',
              description: "The field's normalized definition object (from the fields prop)",
            },
            isFoot: {
              type: 'boolean',
              description: 'Will be true if the slot is being rendered in the table footer',
            },
            label: {
              type: 'string | undefined',
              description: "The field's label value",
            },
          },
        },
        'row-expansion': {
          description:
            'Scoped slot for optional rendering additional record expansion. See docs for Row expansion support',
          scope: {
            fields: {
              type: 'TableField<Item>[]',
              description:
                'The normalized fields definition array (in the array of objects format)',
            },
            index: {
              type: 'number',
              description: "The item's row index number (with respect to the displayed item rows)",
            },
            item: {
              type: 'Item',
              description: "The entire row's record data object",
            },
            ...rowExpansionScope,
          },
        },
        'table-caption': {
          description: "Content to display in the table's caption element",
        },
        'thead-top': {
          description:
            'Slot above the column headers in the `thead` element for user-supplied B-TR with B-TH/B-TD. Optionally scoped',
          scope: {
            columns: {
              type: 'number',
              description: 'The number of columns in the table',
            },
            fields: {
              type: 'TableField<Item>[]',
              description:
                'The normalized fields definition array (in the array of objects format)',
            },
          },
        },
        'table-colgroup': {
          description: 'Slot for user supplied `<colgroup>` element',
          scope: {
            fields: {
              type: 'TableField<Item>[]',
              description:
                'The normalized fields definition array (in the array of objects format)',
            },
          },
        },
        'top-row': {
          description: 'Fixed top row slot for user supplied B-TD cells. Optionally scoped',
          scope: endRowScope,
        },
        'thead-sub': {
          scope: undefined,
          description: undefined,
        },
        'custom-body': {
          scope: undefined,
          description: undefined,
        },
      } satisfies SlotRecord<keyof BTableLiteSlots<unknown>>,
      emits: {
        'head-clicked': {
          description:
            "Emitted when a header or footer cell is clicked. Not applicable for 'custom-foot' slot",
          args: {
            value: {
              type: 'TableHeadClickedEventObject<Item>',
              description:
                'Object payload containing the key, field definition, native event, and whether the click originated from the footer.',
            },
          },
        },
        'row-clicked': {
          description: 'Emitted when a row is clicked',
          args: tableRowEventArgs('being clicked'),
        },
        'row-contextmenu': {
          description: 'Emitted when a context menu is displayed for a row',
          args: tableRowEventArgs('showing the context menu'),
        },
        'row-dblclicked': {
          description: 'Emitted when a row is double clicked',
          args: tableRowEventArgs('being double clicked'),
        },
        'row-hovered': {
          description: 'Emitted when a row is hovered',
          args: tableRowEventArgs('being hovered'),
        },
        'row-unhovered': {
          description: 'Emitted when a row is unhovered',
          args: tableRowEventArgs('being unhovered'),
        },
        'row-middle-clicked': {
          description: 'Emitted when a row is middle clicked',
          args: tableRowEventArgs('being middle clicked'),
        },
      } satisfies EmitRecord<keyof BTableLiteEmits<unknown>>,
    } as const

    const BTable = {
      emits: {
        ...BTableLite.emits,
        filtered: {
          description: 'Emitted when local filtering causes a change in the number of items',
          args: {
            value: {
              type: 'Item[]',
              description: 'Array of items after filtering (before local pagination occurs)',
            },
          },
        },
        'row-selected': {
          description: 'Emitted when a row is selected',
          args: {
            value: {
              type: 'Item',
              description: 'Item that is selected',
            },
          },
        },
        'row-unselected': {
          description: 'Emitted when a row is unselected',
          args: {
            value: {
              type: 'Item',
              description: 'Item that is unselected',
            },
          },
        },
        'update:sort-by': {
          description:
            'Emitted when the `sortBy` model is changed and represents the current sort state',
          args: {
            value: {
              type: 'BTableSortBy[] | undefined',
              description: 'New sortBy model value',
            },
          },
        },
        sorted: {
          description:
            'Updated when the user clicks a sortable column heading and represents the column click and the sort state (`asc`, `desc`, or undefined)',
          args: {
            value: {
              description: '',
              type: 'BTableSortBy',
            },
          },
        },
        change: {
          args: undefined,
          description: undefined,
        },
        'update:busy': {
          args: undefined,
          description: undefined,
        },
        'update:selected-items': {
          args: undefined,
          description: undefined,
        },
        'update:current-page': {
          args: undefined,
          description: 'When bound this will reset the current page to 1 on filter changes',
        },
        'context-changed': {
          description:
            'Emitted when the table context changes (filter, sortBy, currentPage, or perPage)',
          args: {
            value: {
              type: 'BTableProviderContext',
              description:
                'Object containing the current context: filter, sortBy, currentPage, perPage',
            },
          },
        },
      } satisfies EmitRecord<
        | keyof BTableEmits<unknown>
        | 'update:sort-by'
        | 'update:busy'
        | 'update:selected-items'
        | 'update:current-page'
      >,
      props: {
        busy: {
          type: 'boolean',
          default: false,
          description:
            'When set, forces the table into the busy state. Automatically set when an items provider function is being called',
        },
        currentPage: {
          type: 'Numberish',
          default: 1,
          description:
            'The current page number to display when the table is paginated. Starting from 1 and up. If bound to a v-model, filter changes will automatically set this to 1',
        },
        debounce: {
          type: 'Numberish',
          default: 0,
          description:
            'Delay in milliseconds before calling the provider after prop changes. Set to 0 for immediate execution (default). Useful for debouncing rapid filter changes.',
        },
        debounceMaxWait: {
          type: 'Numberish',
          default: Number.NaN,
          description:
            'Maximum time in milliseconds to wait before forcing a provider call, even if changes are still occurring. Use with debounce to ensure provider is eventually called.',
        },
        filter: {
          type: 'string',
          default: undefined,
          description:
            'Criteria for filtering. Only string values are supported. Use filterFunction prop for complex filtering including RegExp.',
        },
        filterFunction: {
          type: '(item: Readonly<Item>, filter: string | undefined) => boolean',
          default: undefined,
          description:
            'Function called once per item during filtering, gets passed the current item being filtered. See docs for details.',
        },
        filterable: {
          type: 'string[]',
          default: undefined,
          description: 'Array of fields to include when filtering.',
        },
        empty: {
          type: '{ text?: string; filteredText?: string }',
          default: {
            text: 'There are no records to show',
            filteredText: 'There are no records matching your request',
          },
          description:
            'Text to display when there are no items: `text` when the `items` array is empty, `filteredText` when filtering leaves no items. Keys left out keep their default',
        },
        initialSortDirection: {
          type: 'BTableInitialSortDirection',
          default: 'asc',
          description:
            "Default initial sort direction for all sortable columns that don't specify their own initialSortDirection. Can be 'asc' for ascending, 'desc' for descending, or 'last' to maintain the direction of the previously sorted column.",
        },
        showEmpty: {
          type: 'boolean',
          default: false,
          description: 'Show the empty text when no items are present in the `items` array',
        },
        multisort: {
          type: 'boolean',
          default: false,
        },
        mustSort: {
          type: 'boolean',
          default: false,
          description:
            "Sorting cannot be cleared by clicking a sorted column; it cycles between ascending and descending. A field's `sort.must` overrides this for that column",
        },
        noLocalSorting: {
          type: 'boolean',
          default: false,
        },
        noFooterSorting: {
          type: 'boolean',
          default: false,
          description:
            'When set, disables sorting when clicking the footer of a sortable column. Sorting remains available via the column header',
        },
        noProvider: {
          type: 'NoProviderTypes[]',
          default: undefined,
          description:
            'Alternate way to set provider functionality, equivalent to using no-provider-filtering, no-provider-paging, and no-provider-sorting',
        },
        noProviderFiltering: {
          type: 'boolean',
          default: false,
          description:
            'When set, uses internal filtering to filter the data. Otherwise the provider is expected to perform the filtering',
        },
        noProviderPaging: {
          type: 'boolean',
          default: false,
          description:
            'When set, uses internal paging to paginate the data. Otherwise the items provider is expected to perform the paging',
        },
        noProviderSorting: {
          type: 'boolean',
          default: false,
          description:
            'When set, uses internal sorting to sort the data. Otherwise the items provider is expected to perform the sorting',
        },
        noSelectOnClick: {
          type: 'boolean',
          default: false,
          description: 'Do not select row when clicked',
        },
        noSortableIcon: {
          type: 'boolean',
          default: false,
        },
        sortIconLeft: {
          type: 'boolean',
          default: false,
          description:
            'Position the sort icon on the left side of the table header cell instead of the right',
        },
        perPage: {
          type: 'Numberish',
          default: Number.POSITIVE_INFINITY,
        },
        provider: {
          type: 'BTableProvider',
          default: undefined,
        },
        selectable: {
          type: 'boolean',
          default: false,
          description: 'When set, places the table body rows in selectable mode',
        },
        selectedItems: {
          type: 'readonly TableTrackedItem<Item, PrimaryKey>[]',
          default: '() => []',
          description:
            'Array of the currently selected items, or of their keys when a primary-key is provided. Use v-model:selected-items to bind this. With a primary-key, selection state persists across item array updates',
        },
        selectHead: {
          type: 'boolean | string',
          default: true,
        },
        selectionColor: {
          type: 'ColorExtendables',
          default: { theme: 'primary' },
          description:
            'Color object for selected rows: `theme`, `bg`, `fg` keys. Keys left out (or `undefined`) keep the default; `null` clears it. See [Prefixed color objects](/docs/reference/color-variants#prefixed-color-objects)',
        },
        selectMode: {
          type: "'multi' | 'single' | 'range'",
          default: 'multi',
          description:
            "The selectable mode for the table when 'selectable' is set. Possible values: 'single', 'multi' or 'range'",
        },
        sortCompare: {
          type: 'BTableSortByComparerFunction',
          default: undefined,
          description:
            'A global comparison function for sorting table fields. Field-level sortCompare takes precedence over this table-level setting. The function signature is (a: T, b: T, key: string) => number.',
        },
        sortBy: {
          type: 'BTableSortBy[]',
          default: undefined,
          description: 'Model representing the current sort state',
        },
        sortNullLast: {
          type: 'boolean',
          default: false,
          description:
            'When set, null and undefined values will always be sorted to the end of the list, regardless of sort direction. Only applies to the internal sort routine (not custom sortCompare functions)',
        },
        labels: {
          type: '{ sortAsc?: string; sortDesc?: string; sortClear?: string }',
          default: {
            sortAsc: 'Click to sort ascending',
            sortDesc: 'Click to sort descending',
            sortClear: 'Click to clear sorting',
          },
          description:
            'Visually hidden labels for a sortable column header, for when clicking will sort ascending (`sortAsc`), sort descending (`sortDesc`) or clear sorting (`sortClear`). Keys left out keep their default',
        },
        stickySelect: {
          type: 'boolean',
          default: false,
        },
      } satisfies PropRecord<
        Exclude<
          keyof BTableProps<unknown>,
          keyof BTableSimpleProps | keyof BTableLiteProps<unknown>
        >
      >,
      slots: {
        // BTable fills `custom-body` itself, for the busy and empty rows
        ...omit(BTableLite.slots, ['custom-body']),
        // BTable adds row selection to the scopes of these BTableLite slots
        'thead-top': {
          ...BTableLite.slots['thead-top'],
          scope: { ...BTableLite.slots['thead-top'].scope, ...allRowsSelectionScope },
        },
        'row-expansion': {
          ...BTableLite.slots['row-expansion'],
          scope: { ...BTableLite.slots['row-expansion'].scope, ...rowSelectionScope },
        },
        'head({key})': {
          ...BTableLite.slots['head({key})'],
          scope: { ...BTableLite.slots['head({key})'].scope, ...allRowsSelectionScope },
        },
        'foot({key})': {
          ...BTableLite.slots['foot({key})'],
          scope: { ...BTableLite.slots['foot({key})'].scope, ...allRowsSelectionScope },
        },
        'cell({key})': {
          ...BTableLite.slots['cell({key})'],
          scope: { ...BTableLite.slots['cell({key})'].scope, ...rowSelectionScope },
        },
        empty: {
          description:
            'Content to display when no items are present in the `items` array. Optionally scoped',
          scope: {
            empty: {
              type: '{ text: string; filteredText: string }',
              description:
                'The resolved `empty` prop: its `text` and `filteredText`, with their defaults',
            },
            fields: {
              type: 'TableField<Item>[]',
              description:
                'The normalized fields definition array (in the array of objects format)',
            },
            items: {
              type: 'Item[] | null',
              description: 'The items array.',
            },
          },
        },
        'empty-filtered': {
          description:
            'Content to display when no items are present in the filtered `items` array. Optionally scoped',
          scope: {
            empty: {
              type: '{ text: string; filteredText: string }',
              description:
                'The resolved `empty` prop: its `text` and `filteredText`, with their defaults',
            },
            fields: {
              type: 'TableField<Item>[]',
              description:
                'The normalized fields definition array (in the array of objects format)',
            },
            items: {
              type: 'Item[]',
              description: 'The items array.',
            },
          },
        },
        'table-busy': {
          description: 'Optional slot to place loading message when table is in the busy state',
        },
      } satisfies SlotRecord<keyof BTableSlots<unknown>>,
    } as const

    return {
      BTable: {
        props: {
          [defaultPropSectionSymbol]: BTable.props,
          'BTableLite Props': BTableLite.props,
          'BTableSimple Props': BTableSimple.props,
        },
        emits: BTable.emits,
        slots: BTable.slots,
        exposed: {
          expansion: {
            type: 'object',
            description: 'Object containing expansion state methods and expandedItems ref',
            properties: {
              add: {
                type: '(item: Item) => void',
                description: 'Adds an item to the expanded items',
              },
              remove: {
                type: '(item: Item) => void',
                description: 'Removes an item from the expanded items',
              },
              set: {
                type: '(items: readonly Item[]) => void',
                description: 'Sets the expanded items to the provided items',
              },
              setAll: {
                type: '() => void',
                description: 'Sets the expanded items to all items',
              },
              clear: {
                type: '() => void',
                description: 'Clears all expanded items',
              },
              has: {
                type: '(item: Item) => boolean',
                description: 'Checks if an item is in the expanded items',
              },
              get: {
                type: '(item: Item) => unknown',
                description: 'Gets the item from the items prop, using the primary key if provided',
              },
              getFromPrimaryKey: {
                type: '(primaryKey: unknown) => unknown',
                description:
                  'Gets the item from the internal "computed items" representation when using the primary key. This is used to get the object reference of the item from the items when using the primary key, since the items are stored as the primary key value rather than the item itself. If no primaryKey is used, it will return undefined',
              },
              resolvedItems: {
                type: 'ComputedRef<readonly unknown[]>',
                description:
                  "A computed array of items resolved from their primary key values against the table's internal computed dataset. When a primaryKey is configured, expansion mechanisms may store only the primary key values. This property provides the corresponding full item objects by resolving those keys against the current internal items representation. If no primaryKey is used, this will mirror the expandedItems array. Note: Only items currently present in the internal computed dataset can be resolved. Keys that do not match an available item will be ignored",
              },
              toggle: {
                type: '(item: Item) => void',
                description: 'Toggles the expansion state for the given item',
              },
              isActivated: {
                type: 'ComputedRef<boolean>',
                description: 'Whether the expansion tracker is activated (has any expanded items)',
              },
              expandedItems: {
                type: 'Readonly<Ref<readonly TableTrackedItem<Item, PrimaryKey>[]>>',
                description: 'Readonly ref of the currently expanded items',
              },
            },
          },
          selection: {
            type: 'object',
            description: 'Object containing selection state methods and selectedItems ref',
            properties: {
              add: {
                type: '(item: Item) => void',
                description: 'Adds an item to the selected items',
              },
              remove: {
                type: '(item: Item) => void',
                description: 'Removes an item from the selected items',
              },
              set: {
                type: '(items: readonly Item[]) => void',
                description: 'Sets the selected items to the provided items',
              },
              setAll: {
                type: '() => void',
                description: 'Sets the selected items to all items',
              },
              clear: {
                type: '() => void',
                description: 'Clears all selected items',
              },
              has: {
                type: '(item: Item) => boolean',
                description: 'Checks if an item is in the selected items',
              },
              get: {
                type: '(item: Item) => unknown',
                description: 'Gets the item from the items prop, using the primary key if provided',
              },
              getFromPrimaryKey: {
                type: '(primaryKey: unknown) => unknown',
                description:
                  'Gets the item from the internal "computed items" representation when using the primary key. This is used to get the object reference of the item from the items when using the primary key, since the items are stored as the primary key value rather than the item itself. If no primaryKey is used, it will return undefined',
              },
              resolvedItems: {
                type: 'ComputedRef<readonly unknown[]>',
                description:
                  "A computed array of items resolved from their primary key values against the table's internal computed dataset. When a primaryKey is configured, selection mechanisms may store only the primary key values. This property provides the corresponding full item objects by resolving those keys against the current internal items representation. If no primaryKey is used, this will mirror the selectedItems array. Note: Only items currently present in the internal computed dataset can be resolved. Keys that do not match an available item will be ignored",
              },
              handleRowSelection: {
                type: '(obj: {item: Item; index: number; shiftClicked?: boolean; ctrlClicked?: boolean; metaClicked?: boolean}) => void',
                description: 'Handles row selection based on selection mode and modifier keys',
              },
              isActivated: {
                type: 'ComputedRef<boolean>',
                description: 'Whether the selection tracker is activated (has any selected items)',
              },
              selectedItems: {
                type: 'Readonly<Ref<readonly TableTrackedItem<Item, PrimaryKey>[]>>',
                description: 'Readonly ref of the currently selected items',
              },
            },
          },
          items: {
            type: 'ComputedRef<unknown[]>',
            description: 'Computed ref of the table items',
          },
          displayItems: {
            type: 'ComputedRef<unknown[]>',
            description:
              'Computed ref of the currently displayed table items after filtering and pagination',
          },
          getStringValue: {
            type: '(key: string, item: unknown) => string',
            description: 'Function to get the string value of an item field',
          },
          refresh: {
            type: '() => Promise<void>',
            description: 'Function to refresh the table data (calls the items provider if present)',
          },
        } satisfies ExposedRecord,
      },
      BTableLite: {
        props: {
          [defaultPropSectionSymbol]: BTableLite.props,
          'BTableSimple Props': BTableSimple.props,
        },
        emits: BTableLite.emits,
        slots: BTableLite.slots,
        exposed: {
          expansion: {
            type: 'object',
            description: 'Object containing expansion state methods and expandedItems ref',
            properties: {
              add: {
                type: '(item: Item) => void',
                description: 'Adds an item to the expanded items',
              },
              remove: {
                type: '(item: Item) => void',
                description: 'Removes an item from the expanded items',
              },
              set: {
                type: '(items: readonly Item[]) => void',
                description: 'Sets the expanded items to the provided items',
              },
              setAll: {
                type: '() => void',
                description: 'Sets the expanded items to all items',
              },
              clear: {
                type: '() => void',
                description: 'Clears all expanded items',
              },
              has: {
                type: '(item: Item) => boolean',
                description: 'Checks if an item is in the expanded items',
              },
              get: {
                type: '(item: Item) => unknown',
                description: 'Gets the item from the items prop, using the primary key if provided',
              },
              getFromPrimaryKey: {
                type: '(primaryKey: unknown) => unknown',
                description:
                  'Gets the item from the internal "computed items" representation when using the primary key. This is used to get the object reference of the item from the items when using the primary key, since the items are stored as the primary key value rather than the item itself. If no primaryKey is used, it will return undefined',
              },
              resolvedItems: {
                type: 'ComputedRef<readonly unknown[]>',
                description:
                  "A computed array of items resolved from their primary key values against the table's internal computed dataset. When a primaryKey is configured, expansion mechanisms may store only the primary key values. This property provides the corresponding full item objects by resolving those keys against the current internal items representation. If no primaryKey is used, this will mirror the expandedItems array. Note: Only items currently present in the internal computed dataset can be resolved. Keys that do not match an available item will be ignored",
              },
              toggle: {
                type: '(item: Item) => void',
                description: 'Toggles the expansion state for the given item',
              },
              isActivated: {
                type: 'ComputedRef<boolean>',
                description: 'Whether the expansion tracker is activated (has any expanded items)',
              },
              expandedItems: {
                type: 'Readonly<Ref<readonly TableTrackedItem<Item, PrimaryKey>[]>>',
                description: 'Readonly ref of the currently expanded items',
              },
            },
          },
        } satisfies ExposedRecord,
      },
      BTableSimple: {
        props: BTableSimple.props,
        slots: BTableSimple.slots,
      },
      BTbody: {
        styleSpec: { kind: StyleKind.Tag, value: 'tbody' },
        props: sectionProps satisfies PropRecord<keyof BTbodyProps>,
        slots: {
          default: {
            description: 'Content to place in the tbody',
          },
        } satisfies SlotRecord<keyof BTbodySlots>,
      },
      BTd: {
        styleSpec: { kind: StyleKind.Tag, value: 'td' },
        props: {
          ...pick(buildCommonProps(), ['color']),
          colspan: {
            type: 'Numberish',
            default: undefined,
            description: 'Number of columns this cell spans',
          },
          rowspan: {
            type: 'Numberish',
            default: undefined,
            description: 'Number of rows this cell spans',
          },
          stickyColumn: {
            type: 'boolean',
            default: false,
            description:
              'If this will be a sticky column. Must be set on all cells in this column. Table must be in sticky-header or responsive mode to work',
          },
        } satisfies PropRecord<keyof BTdProps>,
        slots: {
          default: {
            description: 'Content to place in the td',
          },
        } satisfies SlotRecord<keyof BTdSlots>,
      },
      BTfoot: {
        styleSpec: { kind: StyleKind.Tag, value: 'tfoot' },
        props: sectionProps satisfies PropRecord<keyof BTfootProps>,
        slots: {
          default: {
            description: 'Content to place in the tfoot',
          },
        } satisfies SlotRecord<keyof BTfootSlots>,
      },
      BTh: {
        styleSpec: { kind: StyleKind.Tag, value: 'th' },
        props: {
          ...pick(buildCommonProps(), ['color']),
          colspan: {
            type: 'Numberish',
            default: undefined,
          },
          rowspan: {
            type: 'Numberish',
            default: undefined,
          },
          stickyColumn: {
            type: 'boolean',
            default: false,
            description:
              'If this will be a sticky colum. Must be set on all cells in this column. table must be in sticky-header or responsive mode to work',
          },
          scope: {
            type: 'TableThScope',
            default: undefined,
            description: 'Scope of the header cell. Can be one of: col, row, colgroup, rowgroup',
          },
        } satisfies PropRecord<keyof BThProps>,
        slots: {
          default: {
            description: 'Content to place in the th',
          },
        } satisfies SlotRecord<keyof BThSlots>,
      },
      BThead: {
        styleSpec: { kind: StyleKind.Tag, value: 'thead' },
        props: sectionProps satisfies PropRecord<keyof BTheadProps>,
        emits: {},
        slots: {
          default: {
            description: '',
            scope: {},
          },
        } satisfies SlotRecord<keyof BTheadSlots>,
      },
      BTr: {
        styleSpec: { kind: StyleKind.Tag, value: 'tr' },
        props: {
          ...pick(buildCommonProps(), ['color']),
        } satisfies PropRecord<keyof BTrProps>,
        emits: {},
        slots: {
          default: {
            description: '',
            scope: {},
          },
        } satisfies SlotRecord<keyof BTrSlots>,
      },
    }
  },
}
