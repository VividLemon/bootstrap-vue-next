<template>
  <div
    v-bind="props.wrapperAttrs"
    :class="[computedClasses, processedAttrs.wrapperClass]"
    :style="processedAttrs.wrapperStyle"
  >
    <input
      :id="computedId"
      ref="input"
      autocomplete="one-time-code"
      :maxlength="computedLength"
      :minlength="computedMinlength"
      :placeholder="props.placeholder"
      :inputmode="typeConfig.inputmode"
      :pattern="computedPattern"
      spellcheck="false"
      v-bind="processedAttrs.inputAttrs"
      type="text"
      class="otp-input"
      :value="computedValue"
      :name="props.name || undefined"
      :form="props.form || undefined"
      :disabled="isDisabled"
      :readonly="props.readonly || undefined"
      :required="props.required || undefined"
      :aria-label="props.ariaLabel"
      :aria-required="props.required || undefined"
      :aria-invalid="computedAriaInvalid"
      @input="onInput"
      @compositionend="onInput()"
      @beforeinput="onBeforeInput"
      @keydown="onKeydown"
      @paste="onPaste"
      @pointerdown="onPointerDown"
      @pointercancel="onPointerCancel"
      @click="onClick"
      @focus="onFocus"
      @blur="onBlur"
      @keyup="syncCaret"
      @select="syncCaret"
    />
    <div ref="slotsContainer" class="otp-slots" aria-hidden="true">
      <template v-for="item in items" :key="item.key">
        <div
          v-if="item.type === 'slot'"
          :ref="(el) => setSlotRef(el, item.index)"
          :class="[
            'otp-slot',
            {
              'otp-slot-filled': !!computedValue[item.index],
              'otp-slot-active': focused && item.index === activeIndex,
              'otp-slot-selected':
                focused &&
                selectionEnd - selectionStart > 1 &&
                item.index >= selectionStart &&
                item.index < selectionEnd,
            },
          ]"
        >
          {{ slotText(item.index) }}
        </div>
        <div v-else class="otp-separator">{{ props.separator }}</div>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useGroupMerged } from '../../composables/useGroup'
import { computed, nextTick, onMounted, ref, type StyleValue, useAttrs, useTemplateRef } from 'vue'
import { useEventListener, useToNumber } from '@vueuse/core'
import type { BFormOtpEmits, BFormOtpProps, OtpType } from '../../types'
import { useDefaults } from '../../composables/useDefaults'
import { useId } from '../../composables/useId'
import { useAriaInvalid } from '../../composables/useAriaInvalid'
import { useNativeInvalid } from '../../composables/useNativeInvalid'
import { useStateClass } from '../../composables/useStateClass'
import { getSafeDocument } from '../../utils/dom'

defineOptions({
  inheritAttrs: false,
})

const lengthDefault = 6
const maskCharacter = '•'

// Per-type input mode, validation pattern, and a filter that strips disallowed characters
const typeConfigs: Record<
  OtpType,
  { inputmode: 'numeric' | 'text'; pattern: string; filter: RegExp }
> = {
  numeric: { inputmode: 'numeric', pattern: '[0-9]*', filter: /[^0-9]/g },
  alphanumeric: { inputmode: 'text', pattern: '[A-Za-z0-9]*', filter: /[^A-Za-z0-9]/g },
  alpha: { inputmode: 'text', pattern: '[A-Za-z]*', filter: /[^A-Za-z]/g },
}

const _props = withDefaults(defineProps<Omit<BFormOtpProps, 'modelValue'>>(), {
  ariaInvalid: undefined,
  ariaLabel: undefined,
  autofocus: false,
  badgeSpace: false,
  connected: false,
  disabled: false,
  form: undefined,
  groups: undefined,
  id: undefined,
  length: lengthDefault,
  mask: false,
  minlength: undefined,
  name: undefined,
  pasteTransformer: undefined,
  placeholder: undefined,
  readonly: false,
  required: false,
  separator: '·',
  size: undefined,
  state: undefined,
  type: 'numeric',
  wrapperAttrs: undefined,
})
const props = useDefaults(_props, 'BFormOtp')
const emit = defineEmits<BFormOtpEmits>()

const modelValue = defineModel<string | null>({ default: '' })

const attrs = useAttrs()
// `class` and `style` go to the wrapper, like `BFormCheckbox`'s `class`; the rest to the input
const processedAttrs = computed(() => {
  const { class: wrapperClass, style: wrapperStyle, ...inputAttrs } = attrs
  // Bound through `computedMinlength`
  delete inputAttrs.minLength
  return { wrapperClass, wrapperStyle: wrapperStyle as StyleValue, inputAttrs }
})
const input = useTemplateRef<HTMLInputElement>('input')
const slotsContainer = useTemplateRef<HTMLElement>('slotsContainer')
const slotElements = new Map<number, HTMLElement>()
const setSlotRef = (el: unknown, index: number) => {
  if (el instanceof HTMLElement) slotElements.set(index, el)
  else slotElements.delete(index)
}

const computedId = useId(() => props.id, 'form-otp')

const lengthNumber = useToNumber(() => props.length, { nanToZero: true, method: 'parseInt' })
const computedLength = computed(() => (lengthNumber.value > 0 ? lengthNumber.value : lengthDefault))
const typeConfig = computed(() => typeConfigs[props.type] ?? typeConfigs.numeric)

// Vue doesn't match `minLength` in a template to the `minlength` prop, so it arrives as an attribute
const computedMinlength = computed(
  () => props.minlength ?? (attrs.minLength as BFormOtpProps['minlength']),
)

// `minlength` raises the pattern's minimum (Chromium checks the pattern after a
// formatted paste even when it skips `minlength`); an author `pattern` attribute still wins
const computedPattern = computed(() => {
  const minLength = Number.parseInt(String(computedMinlength.value ?? ''), 10)
  const { pattern } = typeConfig.value
  return minLength > 0 ? `${pattern.slice(0, -1)}{${minLength},}` : pattern
})

const sanitize = (value: string) =>
  value.replace(typeConfig.value.filter, '').slice(0, computedLength.value)

const computedValue = computed(() => sanitize(modelValue.value ?? ''))

const computedState = computed(() => props.state ?? null)
const { disabled: isDisabled } = useGroupMerged(props)
const { ariaInvalid: computedAriaInvalid } = useAriaInvalid(
  () => props.ariaInvalid,
  computedState,
  useNativeInvalid(input),
)
const { stateClass } = useStateClass(computedState)

const computedClasses = computed(() => [
  'otp',
  'otp-rendered',
  stateClass.value,
  {
    'otp-badge-space': props.badgeSpace,
    'otp-connected': props.connected,
    [`otp-${props.size}`]: !!props.size,
  },
])

// Slots and separators; separators are visual only and never part of the value
const items = computed(() => {
  const out: ({ type: 'slot'; index: number; key: string } | { type: 'separator'; key: string })[] =
    []
  const groups = props.groups
  let groupIndex = 0
  let inGroup = 0
  for (let i = 0; i < computedLength.value; i++) {
    out.push({ type: 'slot', index: i, key: `slot-${i}` })
    if (Array.isArray(groups) && groups.length > 0) {
      inGroup++
      if (inGroup === groups[groupIndex] && i < computedLength.value - 1) {
        out.push({ type: 'separator', key: `separator-${i}` })
        groupIndex = Math.min(groupIndex + 1, groups.length - 1)
        inGroup = 0
      }
    }
  }
  return out
})

const focused = ref(false)
const selectionStart = ref(0)
const selectionEnd = ref(0)
const activeIndex = computed(() => Math.min(selectionStart.value, computedLength.value - 1))
const slotText = (index: number) => {
  const char = computedValue.value[index] ?? ''
  // The placeholder draws one character per slot while the value is empty
  if (!char) return computedValue.value ? '' : (props.placeholder?.[index] ?? '')
  return props.mask ? maskCharacter : char
}

// Tracks whether focus came from a pointer, so the clicked slot is respected
let pointerActive = false
let pointerIndex = 0
// A touch tap places the caret on the following `click`, after the browser places its own
let touchPointer = false

const firstEmptyIndex = () =>
  Math.min(input.value?.value.length ?? computedValue.value.length, computedLength.value - 1)

const isActive = (el: HTMLInputElement) => getSafeDocument()?.activeElement === el
// `:disabled` also matches an input inside `<fieldset disabled>`
const isDisabledElement = (el: HTMLInputElement) => isDisabled.value || el.matches(':disabled')
const isEditable = (el: HTMLInputElement) => !el.readOnly && !isDisabledElement(el)
const isRtl = () =>
  !!slotsContainer.value && getComputedStyle(slotsContainer.value).direction === 'rtl'

// A filled slot is represented as a selection so the next keystroke overwrites
// it; an empty slot gets a collapsed caret.
const selectSlot = (index: number) => {
  const el = input.value
  if (!el) return
  const clamped = Math.max(0, Math.min(index, computedLength.value - 1))
  const end = clamped < el.value.length ? clamped + 1 : clamped
  el.setSelectionRange(clamped, end)
  syncCaret()
}

const syncCaret = () => {
  const el = input.value
  if (!el) return
  selectionStart.value = el.selectionStart ?? el.value.length
  selectionEnd.value = el.selectionEnd ?? selectionStart.value
}

const commit = (value: string) => {
  const el = input.value
  if (el && el.value !== value) el.value = value
  const changed = value !== (modelValue.value ?? '')
  modelValue.value = value
  if (changed && value.length === computedLength.value) emit('complete', value)
}

// Typing, deleting, undo / redo, autofill and IME all edit the input natively (so the
// browser keeps its undo history); this syncs the model and moves the active slot.
const onInput = (event?: Event) => {
  const el = input.value
  if (!el || (event as InputEvent | undefined)?.isComposing) return
  const { value, selectionStart: caret } = el
  const sanitized = sanitize(value)
  if (sanitized !== value) el.value = sanitized

  if (isActive(el)) {
    const inputType = (event as InputEvent | undefined)?.inputType
    if (inputType === 'insertText' || inputType?.startsWith('delete')) {
      selectSlot(sanitize(value.slice(0, caret ?? sanitized.length)).length)
    } else if (!inputType || inputType === 'insertReplacementText') {
      selectSlot(firstEmptyIndex())
    } else {
      syncCaret()
    }
  }

  commit(sanitized)
}

const onBeforeInput = (event: Event) => {
  const el = input.value
  const { inputType, data, isComposing } = event as InputEvent
  if (!el || inputType !== 'insertText' || isComposing || data?.length !== 1 || !isEditable(el))
    return

  if (!sanitize(data)) {
    event.preventDefault()
    return
  }

  // Let the browser replace the selection so edits keep native undo and input events
  if (el.selectionStart === el.selectionEnd) selectSlot(el.selectionStart ?? 0)
}

// The visible slots run right to left in RTL, even when the code reads left to right
const onKeydown = (event: KeyboardEvent) => {
  const el = input.value
  const { key } = event
  const modified = event.altKey || event.ctrlKey || event.metaKey || event.shiftKey
  if (!el || event.defaultPrevented || event.isComposing || modified) return
  if ((key !== 'ArrowLeft' && key !== 'ArrowRight') || !isRtl()) return

  const start = el.selectionStart ?? 0
  const end = el.selectionEnd ?? start
  const isMovingRight = key === 'ArrowRight'
  const index = end - start > 1 ? (isMovingRight ? start : end) : start + (isMovingRight ? -1 : 1)

  event.preventDefault()
  selectSlot(Math.min(index, firstEmptyIndex()))
}

const onPaste = (event: ClipboardEvent) => {
  const el = input.value
  const pasted = event.clipboardData?.getData('text')
  if (!el || !pasted || !isEditable(el)) return

  const transformed = props.pasteTransformer?.(pasted) ?? pasted
  const sanitized = sanitize(transformed)
  // Sanitize before applying the length limit; the browser would otherwise cut
  // the raw clipboard text and drop valid characters that follow separators.
  let start = el.selectionStart ?? el.value.length
  let end = el.selectionEnd ?? start
  if (sanitized.length === computedLength.value) {
    start = 0
    end = el.value.length
  }
  const inserted = sanitized.slice(0, computedLength.value - el.value.length + end - start)

  // Nothing to fix up: let the browser paste natively
  if (start === el.selectionStart && end === el.selectionEnd && inserted === pasted) return

  event.preventDefault()
  if (!inserted) return

  if (isActive(el)) {
    el.setSelectionRange(start, end)
    // The browser's editing command keeps this paste in its undo history
    if (el.ownerDocument.execCommand?.('insertText', false, inserted)) return
  }
  el.setRangeText(inserted, start, end, 'end')
  el.dispatchEvent(new InputEvent('input', { inputType: 'insertFromPaste', data: inserted }))
}

const slotIndexFromPoint = (x: number) => {
  const rtl = isRtl()
  const last = computedLength.value - 1
  for (let i = 0; i <= last; i++) {
    const rect = slotElements.get(i)?.getBoundingClientRect()
    if (!rect || (rtl ? x >= rect.left : x <= rect.right) || i === last) return i
  }
  return last
}

const onPointerDown = (event: PointerEvent) => {
  const el = input.value
  if (!el || event.button !== 0 || isDisabledElement(el)) return
  touchPointer = event.pointerType === 'touch'
  // The caret cannot land past the first empty slot
  const target = Math.min(slotIndexFromPoint(event.clientX), firstEmptyIndex())
  if (isActive(el)) {
    // A touch places the caret on `click`; a long press is left to the browser
    if (!touchPointer) {
      event.preventDefault()
      selectSlot(target)
    }
    return
  }
  // Let the browser focus natively (raises the mobile keyboard); position on focus
  pointerActive = true
  pointerIndex = target
}

const onPointerCancel = () => {
  touchPointer = false
}

// WebKit reports a mouse click after a tap and updates the caret after the click
const onClick = (event: MouseEvent) => {
  if (!touchPointer) return
  touchPointer = false
  const index = slotIndexFromPoint(event.clientX)
  requestAnimationFrame(() => {
    const el = input.value
    if (el && isActive(el)) selectSlot(Math.min(index, firstEmptyIndex()))
  })
}

const onFocus = () => {
  focused.value = true
  if (pointerActive) {
    pointerActive = false
    selectSlot(pointerIndex)
    return
  }
  selectSlot(firstEmptyIndex())
}

const onBlur = () => {
  focused.value = false
}

useEventListener(getSafeDocument(), 'selectionchange', () => {
  if (focused.value) syncCaret()
})

onMounted(() => {
  if (props.autofocus && !isDisabled.value) nextTick(() => input.value?.focus())
})

defineExpose({
  blur: () => input.value?.blur(),
  clear: () => {
    commit('')
    input.value?.focus()
  },
  element: input,
  focus: () => {
    const el = input.value
    if (!el || isDisabled.value) return
    el.focus()
    selectSlot(firstEmptyIndex())
  },
})
</script>
