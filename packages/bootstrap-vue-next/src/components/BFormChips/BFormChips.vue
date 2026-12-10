<template>
  <div
    ref="root"
    class="combobox-control"
    :class="rootClasses"
    role="group"
    @click="onRootClick"
    @keydown="onChipKeydown"
  >
    <!-- The key goes on a template: on a typed <slot> it would also land in the slot scope -->
    <template v-for="(value, index) in modelValue" :key="`${index}-${value}`">
      <slot
        name="chip"
        :value
        :index
        :selected="selected.has(index)"
        :remove="() => removeAt(index)"
        :props="chipProps(index)"
      >
        <BChip
          :value
          :active="selected.has(index)"
          :disabled="isDisabled"
          :dismissible="props.dismissible && !isDisabled"
          :dismiss-label="`${props.dismissLabel} ${value}`"
          v-bind="{ ...chipProps(index), ...props.chipAttrs?.(value, index) }"
          @remove="onDismiss(index)"
        >
          {{ value }}
          <template v-if="slots['dismiss-icon']" #dismiss-icon>
            <slot name="dismiss-icon" :value :index />
          </template>
        </BChip>
      </slot>
    </template>
    <input
      :id="computedId"
      ref="input"
      v-model="inputValue"
      type="text"
      v-bind="props.inputAttrs"
      class="form-ghost"
      :class="stateClass"
      :placeholder="props.placeholder"
      :disabled="isDisabled"
      :required="props.required && modelValue.length === 0 ? true : undefined"
      :aria-invalid="computedAriaInvalid"
      @keydown="onInputKeydown"
      @input="onInput"
      @paste="onPaste"
      @focus="clearSelection"
      @blur="onInputBlur"
    />
    <template v-if="props.name">
      <input
        v-for="(value, index) in modelValue"
        :key="`hidden-${index}`"
        type="hidden"
        :name="props.name"
        :form="props.form"
        :value="value"
      />
    </template>
  </div>
</template>

<script setup lang="ts">
import { useGroupMerged } from '../../composables/useGroup'
import { computed, nextTick, onMounted, provide, ref, useTemplateRef } from 'vue'
import type { BFormChipsEmits, BFormChipsProps, BFormChipsSlots } from '../../types'
import { useDefaults } from '../../composables/useDefaults'
import { useId } from '../../composables/useId'
import { useAriaInvalid } from '../../composables/useAriaInvalid'
import { useStateClass } from '../../composables/useStateClass'
import { resolvePartColor, useThemeClasses } from '../../composables/useThemeClasses'
import { chipInputKey } from '../../utils/keys'
import { useChipField } from '../../composables/useChipField'
import { BvEvent } from '../../utils'
import BChip from './BChip.vue'

const _props = withDefaults(defineProps<Omit<BFormChipsProps, 'modelValue'>>(), {
  allowDuplicates: false,
  ariaInvalid: undefined,
  autofocus: false,
  chipAttrs: undefined,
  color: undefined,
  createOnBlur: true,
  disabled: false,
  dismissLabel: 'Remove',
  dismissible: true,
  form: undefined,
  id: undefined,
  inputAttrs: undefined,
  maxChips: null,
  name: undefined,
  placeholder: undefined,
  required: false,
  separator: ',',
  state: undefined,
})
const props = useDefaults(_props, 'BFormChips')
const emit = defineEmits<BFormChipsEmits>()
const slots = defineSlots<BFormChipsSlots>()

const modelValue = defineModel<Exclude<BFormChipsProps['modelValue'], undefined>>({
  default: () => [],
})

provide(chipInputKey, true)

const root = useTemplateRef<HTMLElement>('root')
const input = useTemplateRef<HTMLInputElement>('input')
const inputValue = ref('')

const computedId = useId(() => props.id, 'chips')
const computedState = computed(() => props.state ?? null)
const { disabled: isDisabled } = useGroupMerged(props)
const { ariaInvalid: computedAriaInvalid } = useAriaInvalid(() => props.ariaInvalid, computedState)
const { stateClass } = useStateClass(computedState)

const computedColor = computed(() => resolvePartColor(props.color, {}))
const { classes: colorClasses } = useThemeClasses(() => ({ theme: computedColor.value.theme }))
const rootClasses = computed(() => [colorClasses.value, { disabled: isDisabled.value }])

const chipField = useChipField({
  root,
  input,
  labels: () => modelValue.value,
  disabled: () => isDisabled.value,
  removeIndices: (indices) => removeIndices(indices),
  onSelect: (values) => emit('select', values),
})
const { selected, chipProps, chipElements, clearSelection } = chipField

const focus = () => {
  input.value?.focus()
}

const blur = () => {
  input.value?.blur()
}

// The model only updates after the parent re-renders, so several changes in one go (paste,
// separator split, multi-delete) are applied to a working copy and committed once
const tryAdd = (list: string[], raw: string): boolean => {
  const value = String(raw).trim()
  if (!value) return false
  if (!props.allowDuplicates && list.includes(value)) return false
  if (props.maxChips !== null && props.maxChips !== undefined && list.length >= props.maxChips)
    return false
  const event = new BvEvent('add', { cancelable: true, target: input.value })
  emit('add', value, event)
  if (event.defaultPrevented) return false
  list.push(value)
  return true
}

const addAll = (values: readonly string[]): boolean => {
  const list = [...modelValue.value]
  let changed = false
  for (const value of values) changed = tryAdd(list, value) || changed
  if (changed) modelValue.value = list
  return changed
}

const add = (value: string): boolean => addAll([value])

const removeIndices = (indices: readonly number[]): ReadonlySet<number> => {
  const removed = new Set<number>()
  for (const index of indices) {
    const value = modelValue.value[index]
    if (value === undefined || removed.has(index)) continue
    const event = new BvEvent('remove', { cancelable: true, target: input.value })
    emit('remove', value, event)
    if (!event.defaultPrevented) removed.add(index)
  }
  if (removed.size > 0) modelValue.value = modelValue.value.filter((_, i) => !removed.has(i))
  return removed
}

const removeAt = (index: number): boolean => chipField.remove([index])

const onDismiss = (index: number) => {
  removeAt(index)
  focus()
}

const remove = (value: string): boolean => {
  const index = modelValue.value.indexOf(value)
  return index === -1 ? false : removeAt(index)
}

const removeSelected = () => chipField.removeSelected()

const clear = () => {
  modelValue.value = []
  chipField.reset()
}

const createFromInput = () => {
  const value = inputValue.value.trim()
  if (!value) return
  add(value)
  inputValue.value = ''
}

const onInput = () => {
  const { separator } = props
  if (!separator || !inputValue.value.includes(separator)) return
  const parts = inputValue.value.split(separator)
  addAll(parts.slice(0, -1))
  inputValue.value = parts.at(-1) ?? ''
}

const onPaste = (event: ClipboardEvent) => {
  const { separator } = props
  if (!separator) return
  const pasted = event.clipboardData?.getData('text') ?? ''
  if (!pasted.includes(separator)) return
  event.preventDefault()
  addAll(pasted.split(separator))
}

const onInputBlur = (event: FocusEvent) => {
  if (!props.createOnBlur) return
  // Don't create a chip when focus moves to a chip
  const related = event.relatedTarget as Node | null
  if (related && chipElements().some((el) => el.contains(related))) return
  createFromInput()
}

const onInputKeydown = (event: KeyboardEvent) => {
  if (event.key === 'Enter') {
    event.preventDefault()
    createFromInput()
    return
  }
  if (event.key === 'Escape') {
    inputValue.value = ''
    clearSelection()
    input.value?.blur()
    return
  }
  chipField.onInputKeydown(event)
}

const onChipKeydown = (event: KeyboardEvent) => chipField.onChipKeydown(event)

const onRootClick = (event: MouseEvent) => {
  if (isDisabled.value) return
  if (event.target === root.value) {
    clearSelection()
    focus()
    return
  }
  chipField.onChipClick(event)
}

onMounted(() => {
  if (props.autofocus && !isDisabled.value) nextTick(focus)
})

defineExpose({
  add,
  blur,
  clear,
  element: root,
  focus,
  remove,
  removeSelected,
  selection: chipField.selection,
})
</script>
