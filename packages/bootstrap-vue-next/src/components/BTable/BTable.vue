<template>
  <BTableLite v-bind="computedLiteProps" v-model:expanded-items="liteExpandedItems">
    <template v-if="slots['table-colgroup']" #table-colgroup="scope">
      <slot name="table-colgroup" v-bind="scope" />
    </template>
    <template v-if="slots['thead-top']" #thead-top="scope">
      <slot
        name="thead-top"
        v-bind="scope"
        :all-rows-selected="allRowsSelected"
        :clear-selected="selectedItemsController.clear"
        :select-all-rows="selectedItemsController.setAll"
        :fields="computedFields"
      />
    </template>
    <template v-if="slots['thead-sub']" #thead-sub="scope">
      <slot name="thead-sub" v-bind="scope" :fields="computedFields" />
    </template>
    <template v-if="slots['top-row']" #top-row="scope">
      <slot name="top-row" v-bind="scope" :fields="computedFields" />
    </template>
    <template v-if="slots['row-expansion']" #row-expansion="scope">
      <slot
        name="row-expansion"
        v-bind="scope"
        :fields="computedFields"
        :selection="getRowSelection(scope.expansion, scope.item)"
      />
    </template>
    <template v-if="slots['bottom-row']" #bottom-row="scope">
      <slot name="bottom-row" v-bind="scope" :fields="computedFields" />
    </template>
    <template v-if="slots['custom-foot']" #custom-foot="scope">
      <slot name="custom-foot" v-bind="scope" :fields="computedFields" />
    </template>
    <template v-if="slots['table-caption']" #table-caption>
      <slot name="table-caption" />
    </template>
    <template v-for="name in getCellSlotNames()" #[name]="scope">
      <slot :name v-bind="scope" :selection="getRowSelection(scope.expansion, scope.item)" />
    </template>
    <template v-for="name in getFootSlotNames()" :key="name" #[name]="scope">
      <slot
        :name
        v-bind="scope"
        :all-rows-selected="allRowsSelected"
        :select-all-rows="selectedItemsController.setAll"
        :clear-selected="selectedItemsController.clear"
      />
      <span v-if="showSortLabel(scope.field, scope.isFoot)" class="visually-hidden">{{
        getSortLabel(scope.field)
      }}</span>
    </template>

    <template
      v-for="field in computedFields"
      :key="field.key"
      #[`head(${String(field.key)})`]="scope"
    >
      <slot
        :name="
          slots[`head(${String(field.key)})`]
            ? (`head(${String(field.key)})` as 'head()')
            : 'head()'
        "
        v-bind="scope"
        :all-rows-selected="allRowsSelected"
        :select-all-rows="selectedItemsController.setAll"
        :clear-selected="selectedItemsController.clear"
      >
        {{ getTableFieldHeadLabel(field) }}
      </slot>
      <span v-if="showSortLabel(field, scope.isFoot)" class="visually-hidden">{{
        getSortLabel(field)
      }}</span>
    </template>
    <template #custom-body="scope">
      <BTr
        v-if="busyModel && slots['table-busy']"
        class="b-table-busy-slot"
        v-bind="callTbodyTrAttrs(null, 'table-busy')"
      >
        <BTd :colspan="scope.fields.length">
          <slot name="table-busy" />
        </BTd>
      </BTr>

      <BTr v-else-if="showEmptyRow" class="b-table-empty-row">
        <BTd :colspan="computedFields.length">
          <div role="alert" aria-live="polite">
            <div class="text-center my-2">
              <slot v-if="showEmptyFiltered" name="empty-filtered" v-bind="emptySlotScope">
                {{ computedEmpty.filteredText }}
              </slot>
              <slot v-else name="empty" v-bind="emptySlotScope">
                {{ computedEmpty.text }}
              </slot>
            </div>
          </div>
        </BTd>
      </BTr>
    </template>
  </BTableLite>
</template>

<script
  setup
  lang="ts"
  generic="
    Item,
    KeyName extends string | undefined = undefined,
    KeyValue extends string | number = never
  "
>
import { resolvePartColor, toColorClasses } from '../../composables/useThemeClasses'
import { useToNumber } from '@vueuse/core'
import { computed, mergeProps, readonly, type Ref, toRaw, toRef, watch } from 'vue'
import BTableLite from './BTableLite.vue'
import BTd from './BTd.vue'
import BTr from './BTr.vue'
import type {
  BTableEmits,
  BTableLiteEmits,
  BTableProps,
  BTableSlots,
  CamelCase,
  TableRowExpansion,
  TableRowSelection,
  TableTrackedItem,
} from '../../types'
import { type TableField, type TableFieldRaw, type TableRowType } from '../../types'
import { useDefaults } from '../../composables/useDefaults'
import { pick } from '../../utils/object'
import { bTableLiteProps, bTableSimpleProps, getTableFieldHeadLabel } from '../../utils/tableUtils'
import { useId } from '../../composables/useId'
import {
  useTableKeyboardNavigationInjector,
  useTableMapper,
  useTableProvider,
  useTableSelectedItems,
  useTableSort,
} from '../../composables/useTableHelpers'
import { toRawSet, useItemExpansion } from '../../composables/useTableLiteHelpers'
import { isFieldMustSort, type TableInferredPrimaryKey } from '../../types/TableTypes'

const _props = withDefaults(
  defineProps<
    Omit<
      BTableProps<Item>,
      'sortBy' | 'busy' | 'selectedItems' | 'expandedItems' | 'items' | 'currentPage' | 'primaryKey'
    > & {
      primaryKey?: KeyName | ((item: Item) => KeyValue)
    }
  >(),
  {
    noSortableIcon: false,
    sortIconLeft: false,
    perPage: Number.POSITIVE_INFINITY,
    filter: undefined,
    filterFunction: undefined,
    mustSort: false,
    initialSortDirection: 'asc',
    filterable: undefined,
    provider: undefined,
    noProvider: undefined,
    noProviderPaging: false,
    noProviderSorting: false,
    multisort: false,
    noProviderFiltering: false,
    noLocalSorting: false,
    noSelectOnClick: false,
    selectable: false,
    stickySelect: false,
    selectHead: true,
    selectMode: 'multi',
    selectionColor: undefined,
    sortCompare: undefined,
    sortNullLast: false,
    noFooterSorting: false,
    labels: undefined,
    debounce: 0,
    debounceMaxWait: Number.NaN,
    // BTableLite props
    fields: () => [],
    // All others use defaults
    caption: undefined,
    align: undefined,
    footClone: undefined,
    showEmpty: false,
    empty: undefined,
    fieldColumnAttrs: undefined,
    detailsTdAttrs: undefined,
    modelValue: undefined,
    primaryKey: undefined,
    tbody: undefined,
    tfoot: undefined,
    thead: undefined,
    // End BTableLite props
    // BTableSimple props
    tableAttrs: undefined,
    bordered: undefined,
    borderless: undefined,
    captionTop: undefined,
    card: undefined,
    hover: undefined,
    id: undefined,
    noBorderCollapse: undefined,
    outlined: undefined,
    fixed: undefined,
    responsive: undefined,
    stacked: undefined,
    striped: undefined,
    stripedColumns: undefined,
    small: undefined,
    stickyHeader: undefined,
    // End BTableSimple props
  },
)
const props = useDefaults(_props, 'BTable')
const selectionColor = computed(() => resolvePartColor(props.selectionColor, { theme: 'primary' }))
const emit = defineEmits<BTableEmits<Item>>()
const slots = defineSlots<BTableSlots<Item>>()

// Functions and not `computed`: `slots` isn't reactive, so a `computed` would miss a slot that
// appears or disappears later. The template calls each once per render
const getCellSlotNames = () =>
  Object.keys(slots).filter((key) => key.startsWith('cell(')) as 'cell()'[]
const getFootSlotNames = () =>
  Object.keys(slots).filter((key) => key.startsWith('foot(')) as 'foot()'[]

const sortByModel = defineModel<BTableProps<Item>['sortBy']>('sortBy', {
  default: undefined,
})
const busyModel = defineModel<Exclude<BTableProps<Item>['busy'], undefined>>('busy', {
  default: false,
})
const selectedItemsModel = defineModel<
  readonly TableTrackedItem<Item, TableInferredPrimaryKey<Item, KeyName, KeyValue>>[]
>('selectedItems', {
  default: () => [],
})
const expandedItems = defineModel<
  readonly TableTrackedItem<Item, TableInferredPrimaryKey<Item, KeyName, KeyValue>>[]
>('expandedItems', {
  default: () => [],
})
// `BTableLite` gets a key that can be any of the kinds, so it can't know that its model holds the
// same as this one
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const liteExpandedItems = expandedItems as Ref<readonly any[]>
const itemsModel = defineModel<Exclude<BTableProps<Item>['items'], undefined>>('items', {
  default: () => [],
})
const currentPage = defineModel<Exclude<BTableProps<Item>['currentPage'], undefined>>(
  'currentPage',
  {
    default: 1,
  },
)

const computedId = useId(() => props.id)
const perPageNumber = useToNumber(() => props.perPage, { method: 'parseInt' })
const debounceNumber = useToNumber(() => props.debounce ?? 0, { nanToZero: true })
const debounceMaxWaitNumber = useToNumber(() => props.debounceMaxWait ?? Number.NaN)

const currentPageNumber = useToNumber(currentPage, { method: 'parseInt' })
const writableCurrentPageNumber = computed({
  get: () => currentPageNumber.value,
  set: (v) => {
    currentPage.value = v
  },
})

const sortController = useTableSort({
  fields: () => props.fields,
  sortBy: sortByModel,
  events: {
    onSorted: (v) => {
      emit('sorted', v)
    },
  },
  initialSortDirection: () => props.initialSortDirection,
  mustSort: () => props.mustSort,
  multisort: () => props.multisort,
})
const providerController = useTableProvider({
  items: itemsModel,
  events: {
    onFiltered: () => {
      emit('filtered', computedItems.value)
    },
  },
  busy: busyModel,
  provider: toRef(() => props.provider),
  debounce: {
    maxWait: debounceMaxWaitNumber,
    wait: debounceNumber,
  },
  currentPage: readonly(writableCurrentPageNumber),
  perPage: perPageNumber,
  filter: () => props.filter,
  noProvider: () => props.noProvider,
  noProviderFiltering: () => props.noProviderFiltering,
  noProviderPaging: () => props.noProviderPaging,
  noProviderSorting: () => props.noProviderSorting,
  sortBy: sortByModel,
})
const expandedItemsController = useItemExpansion({
  allItems: itemsModel,
  primaryKey: toRef(() => props.primaryKey),
  expandedItems,
})
const {
  items: computedItems,
  displayItems: computedDisplayItems,
  getStringValue,
  fields: computedFields,
  isFilterableTable,
} = useTableMapper({
  fields: () => props.fields,
  provider: {
    noProviderFiltering: () => props.noProviderFiltering,
    noProviderPaging: () => props.noProviderPaging,
    noProviderSorting: () => props.noProviderSorting,
    usesProvider: providerController.usesProvider,
  },
  events: {
    onChange: (v) => {
      emit('change', v)
    },
  },
  items: itemsModel,
  pagination: {
    perPage: perPageNumber,
    currentPage: writableCurrentPageNumber,
    filter: {
      filter: () => props.filter,
      filterFunction: toRef(() => props.filterFunction),
      filterable: () => props.filterable,
    },
    sort: {
      iconLeft: () => props.sortIconLeft,
      isSortable: sortController.isSortable,
      noLocalSorting: () => props.noLocalSorting,
      by: sortByModel,
      sortCompare: toRef(() => props.sortCompare),
      sortNullLast: () => props.sortNullLast,
    },
  },
  stacked: () => props.stacked,
})
const selectedItemsController = useTableSelectedItems({
  selectable: () => props.selectable,
  primaryKey: toRef(() => props.primaryKey),
  selectedItems: selectedItemsModel,
  allItems: computedItems,
  displayItems: computedDisplayItems,
  selectMode: () => props.selectMode,
  events: {
    onRowSelected: (item) => {
      emit('row-selected', item)
    },
    onRowUnselected: (item) => {
      emit('row-unselected', item)
    },
  },
})

/**
 * The `selection` of a row's slots. `BTableLite` gives all slots of a row the same `expansion`
 * object, so it is the key that lets them share one `selection` too. `selected` is a getter: each
 * cell that reads it tracks the selection itself, and the others don't look the row up
 */
const rowSelections = new WeakMap<TableRowExpansion, TableRowSelection>()
const getRowSelection = (row: TableRowExpansion, item: Item): TableRowSelection => {
  const existing = rowSelections.get(row)
  if (existing) return existing
  const select = () => {
    selectedItemsController.add(item)
  }
  const unselect = () => {
    selectedItemsController.remove(item)
  }
  const selection: TableRowSelection = {
    select,
    unselect,
    toggle: () => {
      if (selectedItemsController.has(item)) unselect()
      else select()
    },
    get selected() {
      return selectedItemsController.has(item)
    },
  }
  rowSelections.set(row, selection)
  return selection
}

/**
 * For the slots that get `selectAllRows`: whether everything it selects is selected. One `Set` for
 * the whole table, because `selectedItemsController.has` searches the selection for every item.
 * Raw, because a `v-model` array may hold reactive proxies of the same items
 */
const allRowsSelected = computed(() => {
  if (
    !props.selectable ||
    computedItems.value.length === 0 ||
    selectedItemsModel.value.length === 0
  )
    return false
  const selected = toRawSet(selectedItemsModel.value)
  return computedItems.value.every((item) => selected.has(toRaw(selectedItemsController.get(item))))
})

useTableKeyboardNavigationInjector({
  isSortable: sortController.isSortable,
  selectable: () => props.selectable,
  noSelectOnClick: () => props.noSelectOnClick,
})

const tableClasses = computed(() => ({
  'b-table-busy': busyModel.value,
  'b-table-selectable': props.selectable,
  'user-select-none':
    props.selectable && !props.noSelectOnClick && selectedItemsController.isActivated.value,
  'b-table-fixed': props.fixed,
  'b-table-no-border-collapse': props.noBorderCollapse,
  'b-table-no-sort-icon': props.noSortableIcon,
}))
const callTbodyTrAttrs = (item: Item | null, type: TableRowType) =>
  (typeof props.tbody?.trAttrs === 'function'
    ? props.tbody.trAttrs(item, type)
    : props.tbody?.trAttrs) ?? {}
const getFieldColumnAttrs = (field: TableField<Item>) =>
  mergeProps(
    {
      class: {
        'b-table-sortable-column': sortController.isSortable.value && !!field.sort,
      },
    },
    (typeof props.fieldColumnAttrs === 'function'
      ? props.fieldColumnAttrs(field)
      : props.fieldColumnAttrs) ?? {},
  )
// TODO the row should technically have aria-selected
const getRowAttrs = (item: Item | null, type: TableRowType) => {
  const isSelected = props.selectable && !!item && selectedItemsController.has(item)
  return mergeProps(
    {
      class: [
        { selected: isSelected },
        isSelected
          ? [
              toColorClasses('theme', selectionColor.value.theme),
              toColorClasses('bg', selectionColor.value.bg),
              toColorClasses('fg', selectionColor.value.fg),
            ]
          : null,
      ],
    },
    callTbodyTrAttrs(item, type),
  )
}

const boundBTableLiteEmits = {
  onHeadClicked: ({ key, field, event, isFooter = false }) => {
    emit('head-clicked', { key, field, event, isFooter })
    if (!isFooter || !props.noFooterSorting) {
      sortController.handleFieldSorting(field)
    }
  },
  onRowClicked: ({ item, index, event }) => {
    if (!props.noSelectOnClick) {
      selectedItemsController.handleRowSelection({
        item,
        index,
        shiftClicked: event.shiftKey,
        ctrlClicked: event.ctrlKey,
        metaClicked: event.metaKey,
      })
    }
    emit('row-clicked', { item, index, event })
  },
  onRowDblclicked: (...args) => emit('row-dblclicked', ...args),
  onRowContextmenu: (...args) => emit('row-contextmenu', ...args),
  onRowHovered: (...args) => emit('row-hovered', ...args),
  onRowUnhovered: (...args) => emit('row-unhovered', ...args),
  onRowMiddleClicked: (...args) => emit('row-middle-clicked', ...args),
} as const satisfies {
  [K in keyof BTableLiteEmits<Item> as CamelCase<`on-${K & string}`>]: (
    ...args: BTableLiteEmits<Item>[K]
  ) => void
}
// The props passed on to BTableLite
const liteProps = [...bTableLiteProps, ...bTableSimpleProps]
const computedLiteProps = computed(() => ({
  ...pick(props, liteProps),
  tableAttrs: mergeProps(
    { 'aria-busy': busyModel.value, class: tableClasses.value },
    props.tableAttrs ?? {},
  ),
  items: computedDisplayItems.value,
  fields: computedFields.value as TableFieldRaw<Item>[],
  tbody: { ...props.tbody, trAttrs: getRowAttrs },
  fieldColumnAttrs: getFieldColumnAttrs,
  id: computedId.value,
  ...boundBTableLiteEmits,
}))

const computedLabels = computed(() => ({
  sortAsc: props.labels?.sortAsc ?? 'Click to sort ascending',
  sortDesc: props.labels?.sortDesc ?? 'Click to sort descending',
  sortClear: props.labels?.sortClear ?? 'Click to clear sorting',
}))
const computedEmpty = computed(() => ({
  text: props.empty?.text ?? 'There are no records to show',
  filteredText: props.empty?.filteredText ?? 'There are no records matching your request',
}))

// Not in the template: there, `vue-tsc` types `props` as `unknown` because of the type parameters of
// `primaryKey`
const showEmptyRow = computed(
  () => !busyModel.value && props.showEmpty === true && computedItems.value.length === 0,
)

const emptySlotScope = computed(() => ({
  empty: computedEmpty.value,
  fields: computedFields.value,
  items: computedItems.value,
}))

// Determine if we should show the empty-filtered slot
// Show empty-filtered only if filter is defined AND not an empty string
const showEmptyFiltered = computed(
  () => isFilterableTable.value && props.filter !== undefined && props.filter !== '',
)

// Whether clicking the header or footer cell of this field sorts the table. The template renders the
// label after the `head()` and `foot()` slots, not as their default content, so custom content keeps it
const showSortLabel = (field: TableField<Item>, isFoot: boolean) =>
  sortController.isSortable.value && !!field.sort && !(isFoot && props.noFooterSorting)

// Compute sr-only sort label for each field based on current sort state
const getSortLabel = (field: TableField<Item>): string => {
  const currentSort = sortByModel.value?.find((s) => s.key === field.key)
  if (!currentSort || currentSort.order === undefined) {
    return computedLabels.value.sortAsc
  }
  if (currentSort.order === 'asc') {
    return computedLabels.value.sortDesc
  }
  // Currently sorted descending
  if (isFieldMustSort(field, props.mustSort)) {
    return computedLabels.value.sortAsc
  }
  return computedLabels.value.sortClear
}

// Emit context-changed event when context (filter, sortBy, currentPage, perPage) changes
watch(
  [() => props.filter, sortByModel, writableCurrentPageNumber, perPageNumber],
  ([filter, sortBy, currentPage, perPage]) => {
    emit('context-changed', { filter, sortBy, currentPage, perPage })
  },
  { deep: true },
)

defineExpose({
  expansion: {
    ...expandedItemsController,
    expandedItems: readonly(expandedItems),
  },
  selection: {
    ...selectedItemsController,
    selectedItems: readonly(selectedItemsModel),
  },
  items: computedItems,
  displayItems: computedDisplayItems,
  getStringValue,
  refresh: providerController.callItemsProvider,
})
</script>
