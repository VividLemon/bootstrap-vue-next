<template>
  <template v-if="uiProps.name">
    <input
      v-for="(value, index) in submittedValues"
      :key="`hidden-${index}`"
      type="hidden"
      :name="uiProps.name"
      :form="uiProps.form"
      :value="value"
      :disabled="isDisabled || undefined"
    />
  </template>
  <BMenu
    :id="computedId"
    ref="menu"
    v-model="open"
    :disabled="isDisabled"
    :auto-close="uiProps.multiple ? 'outside' : true"
    :placement="uiProps.placement"
    :offset="uiProps.offset"
    :boundary="uiProps.boundary"
    :teleport-to="uiProps.teleportTo"
    :no-transition="uiProps.noTransition"
    :menu-attrs="computedMenuAttrs"
    @show="emit('show', $event)"
    @shown="emit('shown', $event)"
    @hide="emit('hide', $event)"
    @hidden="onHidden"
    @show-prevented="emit('show-prevented', $event)"
    @hide-prevented="emit('hide-prevented', $event)"
    @toggle="emit('toggle', $event)"
    @toggle-prevented="emit('toggle-prevented', $event)"
  >
    <template #activator="{ props: toggleProps }">
      <button
        v-if="uiProps.button"
        v-bind="$attrs"
        :id="computedId"
        :ref="(el) => setAnchor(el, toggleProps.ref)"
        type="button"
        class="form-control combobox-toggle"
        :class="[sizeClass, stateClass, toggleProps.class]"
        :disabled="isDisabled"
        aria-haspopup="listbox"
        :aria-expanded="toggleProps['aria-expanded']"
        :aria-controls="toggleProps['aria-controls']"
        :aria-invalid="computedAriaInvalid"
        :aria-required="uiProps.required || undefined"
        @click="toggleProps.onClick"
        @keydown="toggleProps.onKeydown"
      >
        <span
          class="combobox-value"
          :class="{ 'combobox-placeholder': !selectedOptions.length && !!uiProps.placeholder }"
        >
          <slot name="value" :selected="selectedOptions">{{ valueText }}</slot>
        </span>
        <slot name="caret" :props="caretProps">
          <svg
            v-bind="caretProps"
            width="10"
            height="16"
            viewBox="0 0 10 16"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M0.46967 5.46967C0.762563 5.17678 1.23744 5.17678 1.53033 5.46967L5 8.93934L8.46967 5.46967C8.76256 5.17678 9.23744 5.17678 9.53033 5.46967C9.82322 5.76256 9.82322 6.23744 9.53033 6.53033L5.53033 10.5303C5.23744 10.8232 4.76256 10.8232 4.46967 10.5303L0.46967 6.53033C0.176777 6.23744 0.176777 5.76256 0.46967 5.46967Z"
              fill="currentcolor"
            />
          </svg>
        </slot>
      </button>
      <div
        v-else
        :ref="(el) => setAnchor(el, toggleProps.ref)"
        :class="uiProps.multiple ? ['combobox-control', { disabled: isDisabled }] : 'combobox'"
        :role="uiProps.multiple ? 'group' : undefined"
        @click="onControlClick"
        @keydown="chipField.onChipKeydown"
      >
        <template v-if="uiProps.multiple">
          <!-- The key goes on a template: on a typed <slot> it would also land in the slot scope -->
          <template v-for="(option, index) in selectedOptions" :key="`${index}-${option.text}`">
            <slot
              name="chip"
              :option
              :index
              :selected="chipField.selected.value.has(index)"
              :remove="() => chipField.remove([index])"
              :props="chipField.chipProps(index)"
            >
              <BChip
                v-bind="chipField.chipProps(index)"
                :value="option.text"
                :active="chipField.selected.value.has(index)"
                :disabled="isDisabled || option.disabled"
                :dismissible="true"
                :dismiss-label="`${uiProps.dismissLabel} ${option.text}`"
                @remove="onDismiss(index)"
              >
                {{ option.text }}
                <template v-if="slots['dismiss-icon']" #dismiss-icon>
                  <slot name="dismiss-icon" :option :index />
                </template>
              </BChip>
            </slot>
          </template>
        </template>
        <input
          v-bind="{ ...uiProps.inputAttrs, ...$attrs }"
          :id="computedId"
          ref="input"
          type="text"
          :class="[
            uiProps.multiple ? 'form-ghost' : ['form-control', sizeClass],
            'combobox-input',
            stateClass,
            toggleProps.class,
          ]"
          :value="editorText"
          :placeholder="uiProps.placeholder"
          :disabled="isDisabled"
          :required="uiProps.required && selectedValues.length === 0 ? true : undefined"
          :aria-invalid="computedAriaInvalid"
          role="combobox"
          aria-autocomplete="list"
          :aria-expanded="toggleProps['aria-expanded']"
          :aria-controls="toggleProps['aria-controls']"
          :aria-activedescendant="activeOption ? optionId(activeOption) : undefined"
          autocomplete="off"
          @input="onEditorInput"
          @keydown="onEditorKeydown"
          @compositionstart="composing = true"
          @compositionend="onCompositionEnd"
          @paste="onPaste"
          @focus="chipField.clearSelection"
          @blur="onEditorBlur"
        />
      </div>
    </template>
    <div v-if="uiProps.button && uiProps.search" class="combobox-search">
      <input
        v-bind="uiProps.searchAttrs"
        ref="searchInput"
        type="text"
        class="form-control combobox-search-input"
        :class="sizeClass"
        :value="query"
        :placeholder="uiProps.searchPlaceholder"
        :aria-label="uiProps.searchPlaceholder"
        autocomplete="off"
        @input="query = ($event.target as HTMLInputElement).value"
        @keydown="onSearchKeydown"
      />
    </div>
    <template v-for="entry in entries" :key="entry.key">
      <div v-if="entry.header !== undefined" class="menu-header" role="presentation">
        {{ entry.header }}
      </div>
      <button
        v-else-if="entry.option"
        :id="optionId(entry.option)"
        type="button"
        class="menu-item"
        :class="{
          selected: isSelected(entry.option),
          active: entry.option === activeOption,
        }"
        role="option"
        :aria-selected="isSelected(entry.option) ? 'true' : 'false'"
        :disabled="entry.option.disabled || undefined"
        :aria-disabled="entry.option.disabled || undefined"
        :tabindex="uiProps.button ? undefined : -1"
        @click="selectOption(entry.option)"
      >
        <slot
          name="option"
          :option="entry.option"
          :selected="isSelected(entry.option)"
          :active="entry.option === activeOption"
        >
          <span v-if="entry.option.description" class="menu-item-content">
            <span>{{ entry.option.text }}</span>
            <small class="menu-item-description">{{ entry.option.description }}</small>
          </span>
          <template v-else>{{ entry.option.text }}</template>
        </slot>
        <svg
          class="menu-item-check"
          xmlns="http://www.w3.org/2000/svg"
          width="16"
          height="16"
          fill="none"
          stroke="currentColor"
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="2"
          viewBox="0 0 16 16"
          aria-hidden="true"
        >
          <path d="m2 7 4 5 8-8" />
        </svg>
      </button>
    </template>
    <div
      v-if="showNoResults && (slots['no-results'] || uiProps.noResultsText)"
      class="combobox-no-results"
      role="status"
    >
      <slot name="no-results" :query>{{ uiProps.noResultsText }}</slot>
    </div>
  </BMenu>
  <span v-if="!uiProps.button" class="visually-hidden" role="status">{{ statusText }}</span>
</template>

<script
  setup
  lang="ts"
  generic="
    Options extends readonly (object | string | number | boolean)[] = readonly (
      | object
      | string
      | number
      | boolean
    )[],
    AllowCustom extends boolean = false
  "
>
import { useElementSize } from '@vueuse/core'
import {
  type ComponentPublicInstance,
  computed,
  mergeProps,
  nextTick,
  onMounted,
  provide,
  ref,
  shallowRef,
  useTemplateRef,
  watch,
} from 'vue'
import BMenu from '../BMenu/BMenu.vue'
import BChip from '../BChip/BChip.vue'
import { useDefaults } from '../../composables/useDefaults'
import { useId } from '../../composables/useId'
import { useGroupMerged } from '../../composables/useGroup'
import { useAriaInvalid } from '../../composables/useAriaInvalid'
import { useNativeInvalid } from '../../composables/useNativeInvalid'
import { useStateClass } from '../../composables/useStateClass'
import { resolveOptionFields, useFormSelect } from '../../composables/useFormSelect'
import { useChipField } from './useChipField'
import { getMenuItems } from '../../composables/useMenuKeyboard'
import { chipInputKey } from '../../utils/keys'
import { deepEqual } from '../../utils/object'
import { BvEvent, type BvTriggerableEvent } from '../../utils'
import type {
  BComboboxEmits,
  BComboboxProps,
  BComboboxSlots,
  ComboboxCaretProps,
  ComboboxOption,
  ComboboxValue,
  ComplexSelectOptionRaw,
  SelectOption,
} from '../../types'

type Value = ComboboxValue<Options, AllowCustom>
type Option = ComboboxOption<Value>

// Fallthrough attrs go to the control: the input (editable) or the toggle button
defineOptions({
  inheritAttrs: false,
})

const _props = withDefaults(
  defineProps<Omit<BComboboxProps<Options, AllowCustom>, 'modelValue' | 'open'>>(),
  {
    allowCustom: undefined,
    ariaInvalid: undefined,
    autofocus: false,
    boundary: 'clippingAncestors',
    button: false,
    createOnBlur: false,
    disabled: false,
    dismissLabel: 'Remove',
    fields: undefined,
    filter: undefined,
    form: undefined,
    id: undefined,
    inputAttrs: undefined,
    maxItems: undefined,
    menuAttrs: undefined,
    multiple: false,
    multipleText: (count: number) => `${count} selected`,
    name: undefined,
    noResultsText: 'No results found',
    noTransition: false,
    offset: 2,
    options: () => [] as unknown as Options,
    placeholder: undefined,
    placement: 'bottom-start',
    required: false,
    search: false,
    searchAttrs: undefined,
    searchNormalize: false,
    searchPlaceholder: 'Search…',
    separator: undefined,
    size: undefined,
    state: undefined,
    teleportTo: undefined,
  },
)
const props = useDefaults(_props, 'BCombobox')
// The template reads the props through a non-generic view: with props typed by the type
// parameters (`options?: Options`, `allowCustom?: AllowCustom & boolean`), vue-tsc types `props` in
// the template as `unknown`. (The `& boolean` gives `allowCustom` its runtime `Boolean` type)
const uiProps = props as Readonly<Omit<BComboboxProps, 'modelValue' | 'open'>>
const emit = defineEmits<BComboboxEmits<Value>>()
const slots = defineSlots<BComboboxSlots<Value>>()

// `NoInfer`: `Item` is inferred from `options` only, not from the bound model
const modelValue = defineModel<NoInfer<Value> | NoInfer<Value>[] | null>({ default: null })
/** The query: the editable input's text while typing, or the button combobox's search text */
const query = defineModel<string>('query', { default: '' })
/** `BMenu`'s model: it writes it, and refuses (writes back) an open while disabled */
const open = defineModel<boolean>('open', { default: false })

provide(chipInputKey, true)

const computedId = useId(() => props.id, 'combobox')
const optionId = (option: Option) =>
  `${computedId.value}-option-${allOptions.value.indexOf(option)}`

const { disabled: isDisabled } = useGroupMerged(props)
const computedState = computed(() => props.state ?? null)
const { stateClass } = useStateClass(computedState)
const sizeClass = computed(() => (props.size ? `form-control-${props.size}` : undefined))

const caretProps: ComboboxCaretProps = { class: 'combobox-caret', 'aria-hidden': 'true' }

const menu = useTemplateRef<InstanceType<typeof BMenu>>('menu')
const input = useTemplateRef<HTMLInputElement>('input')
const searchInput = useTemplateRef<HTMLInputElement>('searchInput')
const anchor = shallowRef<HTMLElement | null>(null)
const setAnchor = (
  el: Element | ComponentPublicInstance | null,
  toggleRef: (el: Element | ComponentPublicInstance | null) => void,
) => {
  toggleRef(el)
  anchor.value = el instanceof HTMLElement ? el : null
}

/** The editable input shows the query while the user types, else the selected option's text */
const typing = ref(false)
const composing = ref(false)
const statusText = ref('')

// Options: BFormSelect's normalization (`fields`, `{label, options}` groups), flattened
const optionFields = computed(() => resolveOptionFields(props.fields))
const { normalizedOptions, isComplex } = useFormSelect(() => props.options, optionFields)
const groupRaws = computed(() =>
  normalizedOptions.value.flatMap((entry) =>
    isComplex(entry) ? (entry as ComplexSelectOptionRaw).options : [],
  ),
)
const { normalizedOptions: normalizedGroupOptions } = useFormSelect(groupRaws, optionFields)

const toOption = (entry: SelectOption, group?: string): Option => ({
  value: entry.value as Value,
  text: entry.text === undefined || entry.text === null ? String(entry.value) : String(entry.text),
  disabled: !!entry.disabled,
  description: typeof entry.description === 'string' ? entry.description : undefined,
  group,
  custom: false,
})

const listOptions = computed<Option[]>(() => {
  const result: Option[] = []
  let groupIndex = 0
  for (const entry of normalizedOptions.value) {
    if (isComplex(entry)) {
      const group = entry as ComplexSelectOptionRaw
      for (let i = 0; i < group.options.length; i++) {
        result.push(
          toOption(normalizedGroupOptions.value[groupIndex++] as SelectOption, group.label),
        )
      }
    } else {
      result.push(toOption(entry as SelectOption))
    }
  }
  return result
})

const sameValue = (a: unknown, b: unknown) => a === b || deepEqual(a, b)

const selectedValues = computed<Value[]>(() => {
  const value = modelValue.value
  if (props.multiple) return Array.isArray(value) ? (value as Value[]) : []
  return value === null || value === undefined ? [] : [value as Value]
})

// The browser validates the editable input (`required` while nothing is selected), not the button
const { ariaInvalid: computedAriaInvalid } = useAriaInvalid(
  () => props.ariaInvalid,
  computedState,
  useNativeInvalid(input, { value: selectedValues }),
)

// Values typed with `allowCustom` that match no option are listed after the options, as v6
// appends their items to the menu
const customOptions = computed<Option[]>(() =>
  selectedValues.value
    .filter((value) => !listOptions.value.some((option) => sameValue(option.value, value)))
    .map((value) => ({ value, text: String(value), disabled: false, custom: true })),
)

const allOptions = computed(() => [...listOptions.value, ...customOptions.value])

const findOption = (value: unknown) =>
  allOptions.value.find((option) => sameValue(option.value, value))

const selectedOptions = computed<Option[]>(() =>
  selectedValues.value.map(
    (value) => findOption(value) ?? { value, text: String(value), disabled: false, custom: true },
  ),
)

const isSelected = (option: Option) =>
  selectedValues.value.some((value) => sameValue(value, option.value))

// Filtering (v6 `_filterItems`): a case-insensitive `includes` on the option's text, optionally
// without diacritics
const normalize = (text: string) => {
  const lower = text.toLowerCase().trim()
  return props.searchNormalize ? lower.normalize('NFD').replace(/[̀-ͯ]/g, '') : lower
}
const activeQuery = computed(() => {
  if (props.button) return props.search ? query.value : ''
  return props.multiple || typing.value ? query.value : ''
})
const visibleOptions = computed<Option[]>(() => {
  const q = activeQuery.value
  const { filter } = props
  if (!q.trim() || filter === false) return allOptions.value
  if (filter) return allOptions.value.filter((option) => filter(option, q))
  const needle = normalize(q)
  return allOptions.value.filter((option) =>
    normalize(`${option.text} ${option.description ?? ''}`).includes(needle),
  )
})
const enabledVisibleOptions = computed(() => visibleOptions.value.filter((o) => !o.disabled))

// Rendered menu entries: a `.menu-header` before the first option of each group
const entries = computed(() => {
  const result: { key: string; header?: string; option?: Option }[] = []
  let group: string | undefined
  visibleOptions.value.forEach((option, index) => {
    if (option.group !== undefined && option.group !== group) {
      result.push({ key: `header-${index}-${option.group}`, header: option.group })
    }
    group = option.group
    result.push({ key: `option-${allOptions.value.indexOf(option)}`, option })
  })
  return result
})

const showNoResults = computed(
  () => props.button && props.search && visibleOptions.value.length === 0,
)

const valueText = computed(() => {
  const selected = selectedOptions.value
  if (selected.length === 0) return props.placeholder ?? ''
  if (props.multiple && selected.length > 1) return props.multipleText(selected.length)
  return selected[0]?.text ?? ''
})

const editorText = computed(() => {
  if (props.multiple || typing.value) return query.value
  return selectedOptions.value[0]?.text ?? ''
})

const submittedValues = computed(() => {
  const values = selectedOptions.value.filter((o) => !o.disabled).map((o) => String(o.value))
  return props.multiple ? values : [values[0] ?? '']
})

// The editable menu is at least as wide as the field (v6 `comboboxSize` middleware)
const { width: anchorWidth } = useElementSize(anchor, undefined, { box: 'border-box' })

const onMenuKeydown = (event: KeyboardEvent) => {
  // v6: Tab out of the menu closes it
  if (event.key === 'Tab') void hide()
}
const onMenuMousedown = (event: MouseEvent) => {
  // The editable input keeps focus while an option is clicked
  if (!props.button && (event.target as Element).closest('.menu-item')) event.preventDefault()
}

const computedMenuAttrs = computed(() =>
  mergeProps(
    {
      role: 'listbox',
      'aria-multiselectable': props.multiple ? 'true' : undefined,
      class: 'b-combobox-menu',
      style:
        !props.button && anchorWidth.value ? { minWidth: `${anchorWidth.value}px` } : undefined,
      onKeydown: onMenuKeydown,
      onMousedown: onMenuMousedown,
    },
    props.menuAttrs ?? {},
  ),
)

// Active option of the editable combobox (`aria-activedescendant`, `.active`); focus stays in the
// input
const activeOption = shallowRef<Option | null>(null)
const setActive = (option: Option | null) => {
  activeOption.value = option
  if (option) {
    void nextTick(() => {
      const el = anchor.value?.ownerDocument.getElementById(optionId(option))
      el?.scrollIntoView?.({ block: 'nearest' })
    })
  }
}

const show = async () => {
  if (isDisabled.value || !menu.value) return false
  return menu.value.show()
}
const hide = async () => {
  if (!menu.value) return false
  return menu.value.hide()
}
// `BMenu`'s own, which emits the cancelable `toggle`
const toggle = async () => {
  if (!menu.value) return false
  return menu.value.toggle()
}

const focus = () => {
  ;(props.button ? anchor.value : input.value)?.focus()
}
const blur = () => {
  ;(props.button ? anchor.value : input.value)?.blur()
}

/** The model value this component last wrote, so the watcher below can tell outside changes */
let committed: unknown
/**
 * The values written in this tick. The model only updates when the parent re-renders, so several
 * changes in one go (a separator split, a paste) build on these instead of the stale model
 */
let pending: Value[] | null = null
const currentValues = () => pending ?? selectedValues.value
const commit = (values: Value[]) => {
  const next = props.multiple ? values : (values[0] ?? null)
  // Catches an array the app changed in place in this tick, before `values` replaces it
  if (pending === null) syncChipSelection()
  chipValues = values
  committed = next
  pending = values
  void nextTick(() => {
    pending = null
  })
  modelValue.value = next as Value | Value[] | null
  statusText.value = props.multipleText(values.length)
  emit('change', next as Value | Value[] | null)
  // After the parent rendered: it may have refused or changed the values
  void nextTick(syncChipSelection)
}

const emitCancelable = (type: 'add' | 'remove', value: Value) => {
  const event = new BvEvent(type, { cancelable: true, target: anchor.value })
  if (type === 'add') emit('add', value, event)
  else emit('remove', value, event)
  return !event.defaultPrevented
}

/** Removes the values at these indices (each cancelable) and commits once */
const removeIndices = (indices: readonly number[]): ReadonlySet<number> => {
  const removed = new Set<number>()
  if (isDisabled.value) return removed
  for (const index of indices) {
    const option = selectedOptions.value[index]
    if (!option || option.disabled || removed.has(index)) continue
    if (emitCancelable('remove', option.value)) removed.add(index)
  }
  if (removed.size > 0) commit(currentValues().filter((_, i) => !removed.has(i)))
  return removed
}

const chipField = useChipField({
  root: anchor,
  input,
  labels: computed(() => selectedOptions.value.map((option) => option.text)),
  disabled: isDisabled,
  removeIndices,
  // Not from `labels`: after a removal the model still has the old values until the parent renders
  onSelect: (indices) => {
    const values = currentValues()
    emit(
      'select',
      indices.map((i) => findOption(values[i])?.text ?? String(values[i])),
    )
  },
  chipTabindex: -1,
  beforeChipFocus: () => void hide(),
})

/** The values the selected chips' indices refer to: the model, or what `commit` just wrote */
let chipValues: readonly Value[] = [...selectedValues.value]
/**
 * Chips are selected by index, so values that changed from outside (also in place) clear the
 * selection: it would cover other values. The component's own changes keep it:
 * removing a value moves the indices (`afterRemove`)
 */
const syncChipSelection = () => {
  const values = selectedValues.value
  const same =
    values.length === chipValues.length && values.every((v, i) => sameValue(v, chipValues[i]))
  chipValues = [...values]
  if (!same) chipField.clearSelection()
}
// `deep: 1` because the app can change the array in place, where the computed returns the same one.
// 1 covers the array itself, not the objects in it
watch(selectedValues, syncChipSelection, { deep: 1 })

const afterSelection = () => {
  query.value = ''
  typing.value = false
  setActive(null)
  if (!props.multiple) {
    void hide()
    focus()
  }
}

/** Selects an option, or toggles it with `multiple` (v6 `_selectItem`). Returns whether it changed */
const selectOption = (option: Option): boolean => {
  if (isDisabled.value || option.disabled) return false
  const values = currentValues()
  const index = values.findIndex((value) => sameValue(value, option.value))
  if (props.multiple) {
    if (index !== -1) {
      if (!emitCancelable('remove', option.value)) return false
      commit(values.filter((_, i) => i !== index))
      chipField.afterRemove(new Set([index]))
    } else {
      if (typeof props.maxItems === 'number' && values.length >= props.maxItems) return false
      if (!emitCancelable('add', option.value)) return false
      commit([...values, option.value])
    }
  } else {
    if (index !== -1) {
      afterSelection()
      return false
    }
    if (!emitCancelable('add', option.value)) return false
    commit([option.value])
  }
  afterSelection()
  return true
}

/**
 * Selects the option with this value, or, with `allowCustom`, adds the text as a custom value
 * (v6 `add`). An option is matched by its value first, then by its text
 */
const add = (value: Value | string): boolean => {
  if (isDisabled.value) return false
  const existing =
    findOption(value) ??
    (typeof value === 'string' ? allOptions.value.find((o) => o.text === value) : undefined)
  if (existing) {
    if (currentValues().some((v) => sameValue(v, existing.value))) return false
    return selectOption(existing)
  }
  if (!props.allowCustom || typeof value !== 'string') return false
  const text = value.trim()
  // A custom value added earlier in this tick is not among the options until the parent renders,
  // and `selectOption` would toggle it off
  if (!text || currentValues().some((v) => sameValue(v, text))) return false
  return selectOption({
    value: text as Value,
    text,
    disabled: false,
    custom: true,
  })
}

const remove = (value: Value): boolean => {
  const index = selectedValues.value.findIndex((v) => sameValue(v, value))
  return index === -1 ? false : chipField.remove([index])
}

const clear = () => {
  removeIndices(selectedValues.value.map((_, i) => i))
  chipField.reset()
}

// Editable input (v6 `_handleEditorInput`)
const handleEditorInput = (openMenu = true) => {
  const el = input.value
  if (!el) return
  let text = el.value
  const { separator } = props
  if (props.allowCustom && separator && text.includes(separator)) {
    const parts = text.split(separator)
    text = parts.pop() ?? ''
    for (const part of parts) add(part.trim())
  }
  // A changed label must not submit the old single value
  if (!props.multiple && selectedValues.value.length > 0) {
    const removed = removeIndices([0])
    if (removed.size === 0) {
      typing.value = false
      el.value = editorText.value
      return
    }
  }
  typing.value = true
  query.value = text
  if (el.value !== text) el.value = text
  setActive(null)
  void nextTick(() => {
    if (openMenu && visibleOptions.value.length > 0) void show()
    else void hide()
  })
}

const onEditorInput = (event: Event) => {
  if (composing.value || (event as InputEvent).isComposing) {
    typing.value = true
    query.value = (event.target as HTMLInputElement).value
    return
  }
  if (isDisabled.value) return
  handleEditorInput()
}

const onCompositionEnd = () => {
  composing.value = false
  if (!isDisabled.value)
    handleEditorInput(anchor.value?.ownerDocument.activeElement === input.value)
}

const onPaste = (event: ClipboardEvent) => {
  const { separator } = props
  const text = event.clipboardData?.getData('text') ?? ''
  if (!props.allowCustom || !separator || !text.includes(separator) || isDisabled.value) return
  event.preventDefault()
  for (const value of text.split(separator)) add(value.trim())
}

const onEditorBlur = (event: FocusEvent) => {
  const related = event.relatedTarget as Element | null
  if (
    composing.value ||
    !props.allowCustom ||
    !props.createOnBlur ||
    related?.closest('.chip, .menu')
  ) {
    return
  }
  const text = input.value?.value.trim() ?? ''
  if (text) add(text)
}

const onEditorKeydown = (event: KeyboardEvent) => {
  if (composing.value || event.isComposing || event.keyCode === 229 || isDisabled.value) return
  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    event.preventDefault()
    const items = enabledVisibleOptions.value
    if (!items.length) return
    const down = event.key === 'ArrowDown'
    const current = activeOption.value ? items.indexOf(activeOption.value) : -1
    const next =
      current === -1
        ? down
          ? 0
          : items.length - 1
        : (current + (down ? 1 : -1) + items.length) % items.length
    void show()
    setActive(items[next] ?? null)
    return
  }
  if (event.key === 'Enter') {
    const text = input.value?.value.trim() ?? ''
    if (activeOption.value && open.value) {
      event.preventDefault()
      selectOption(activeOption.value)
    } else if (props.allowCustom && text) {
      event.preventDefault()
      add(text)
    }
    return
  }
  if (event.key === 'Escape' || event.key === 'Tab') {
    if (event.key === 'Escape' && open.value) event.preventDefault()
    void hide()
    setActive(null)
    return
  }
  if (props.multiple && chipField.onInputKeydown(event)) void hide()
}

const onControlClick = (event: MouseEvent) => {
  if (isDisabled.value) return
  if (props.multiple && chipField.onChipClick(event)) return
  input.value?.focus()
  if (visibleOptions.value.length > 0) void show()
}

const onDismiss = (index: number) => {
  chipField.remove([index])
  input.value?.focus()
}

// Button combobox search (v6): cleared and focused when the menu opens, ↓ goes to the first item
const onSearchKeydown = (event: KeyboardEvent) => {
  if (event.isComposing || event.keyCode === 229) return
  if (event.key === 'ArrowDown') {
    event.preventDefault()
    const menuEl = searchInput.value?.closest('.menu')
    if (menuEl) getMenuItems(menuEl)[0]?.focus()
  }
}

watch(
  open,
  (value) => {
    if (!value || !props.button || !props.search) return
    query.value = ''
    // After BMenu focused its toggle
    void nextTick(() => searchInput.value?.focus({ preventScroll: true }))
  },
  { flush: 'post' },
)

const onHidden = (event: BvTriggerableEvent) => {
  setActive(null)
  emit('hidden', event)
}

// Options that arrive while the user types (async, `filter: false`) open or close the menu
watch(
  () => visibleOptions.value.length,
  (length) => {
    if (props.button || !typing.value || !input.value) return
    if (input.value.ownerDocument.activeElement !== input.value) return
    if (length > 0 && !open.value) void show()
    else if (length === 0 && open.value) void hide()
  },
)

// An outside model change resets what the editable input shows
watch(modelValue, (value) => {
  if (value !== committed && !props.multiple) typing.value = false
  committed = undefined
})

onMounted(() => {
  if (props.autofocus && !isDisabled.value) void nextTick(focus)
})

defineExpose({
  add,
  blur,
  clear,
  focus,
  hide,
  remove,
  show,
  toggle,
})
</script>
