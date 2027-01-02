<template>
  <RatingRoot :wrap="props.showClear" v-bind="processedAttrs.root">
    <template #clear>
      <button
        v-if="props.showClear && !props.readonly && !isDisabled"
        type="button"
        class="rating-clear-button"
        :aria-label="props.clearLabel"
        @click="clearRating"
      >
        <slot name="icon-clear" :props="clearIconProps">
          <svg viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg" v-bind="clearIconProps">
            <g>
              <path :d="iconPaths.clear" />
            </g>
          </svg>
        </slot>
      </button>
    </template>
    <output
      :id="computedId"
      :form="props.form ? props.form : undefined"
      role="slider"
      :aria-valuemin="0"
      :aria-valuemax="computedLength"
      :aria-valuenow="displayValue"
      :aria-valuetext="props.labelValueCurrent(displayValue, computedLength)"
      :aria-disabled="isDisabled ? true : undefined"
      :aria-readonly="props.readonly ? true : undefined"
      :tabindex="isDisabled ? undefined : '0'"
      v-bind="processedAttrs.slider"
      @keydown="onKeydown"
    >
      <input
        v-if="props.name && !isDisabled"
        key="hidden"
        type="hidden"
        :name="props.name"
        :form="props.form"
        :value="modelValue"
      />
      <span
        v-for="(itemIndex, index) in computedLength"
        :key="itemIndex"
        class="rating-item flex-grow-1"
        @click="selectRating(itemIndex)"
      >
        <span class="b-form-rating-item">
          <slot
            :item-index="itemIndex"
            :is-filled="isIconFull(index)"
            :is-half="isIconHalf(index)"
            :props="iconProps"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              v-bind="iconProps"
              fill="currentColor"
              viewBox="0 0 16 16"
            >
              <path :d="getIcon(index)" />
            </svg>
          </slot>
        </span>
      </span>

      <span
        v-if="props.showValue || props.showValueMax"
        :style="{ fontSize: computedSize }"
        class="rating-value-text"
      >
        {{ displayValueText }}
      </span>
    </output>
  </RatingRoot>
</template>

<script setup lang="ts">
import { useGroupMerged } from '../../composables/useGroup'
import { getThemeColor, resolvePartColor, toColorClasses } from '../../composables/useThemeClasses'
import { computed, type FunctionalComponent, h, ref, type StyleValue, useAttrs } from 'vue'
import { useTextDirection, useToNumber } from '@vueuse/core'
import { useDefaults } from '../../composables/useDefaults'
import { useId } from '../../composables/useId'
import { getLocaleDirection } from '../../utils/localeDirection'
import type {
  BFormRatingProps,
  BFormRatingSlots,
  RatingClearIconProps,
  RatingIconProps,
  Size,
} from '../../types'

defineOptions({
  inheritAttrs: false,
})

const lengthDefault = 5
const _props = withDefaults(defineProps<Omit<BFormRatingProps, 'modelValue'>>(), {
  clearLabel: 'Clear rating',
  id: undefined,
  inline: false,
  labelValueCurrent: (current: number, max: number) => `${current} of ${max}`,
  locale: undefined,
  noBorder: false,
  precision: 0,
  readonly: false,
  disabled: false,
  form: undefined,
  name: undefined,
  showClear: false,
  showValue: false,
  showValueMax: false,
  size: undefined,
  length: lengthDefault,
  color: undefined,
})
const props = useDefaults(_props, 'BFormRating')
const { disabled: isDisabled } = useGroupMerged(props)
const computedColor = computed(() => resolvePartColor(props.color, {}))
defineSlots<BFormRatingSlots>()

const modelValue = defineModel<Exclude<BFormRatingProps['modelValue'], undefined>>({ default: 0 })

const computedId = useId(() => props.id, 'form-rating')

// The page's direction (`<html dir>`), for the arrow keys when the locale doesn't say
const textDirection = useTextDirection({ observe: true })

const computedLocale = computed(() => {
  const loc = props.locale || undefined
  const nf = new Intl.NumberFormat(loc)
  return nf.resolvedOptions().locale
})

// The locale's own direction, when the runtime knows it (`Intl.Locale#getTextInfo()` / `#textInfo`)
const localeDirection = computed(() => getLocaleDirection(computedLocale.value))
const computedRtl = computed(() =>
  localeDirection.value ? localeDirection.value === 'rtl' : textDirection.value === 'rtl',
)

const computedClasses = computed(() => [
  'form-control',
  'b-form-rating',
  'align-items-center',
  {
    'is-readonly': props.readonly,
    'is-disabled': isDisabled.value,
    'no-border': props.noBorder,
    'd-flex': !props.inline,
    'd-inline-flex': props.inline,
    'b-form-rating-inline': props.inline,
  },
])

const attrs = useAttrs()
// `class` and `style` go to the element that looks like the control: the slider itself, or with
// `showClear` the box around the clear button and the slider. The rest always goes to the slider
const processedAttrs = computed(() => {
  const { class: rootClass, style: rootStyle, ...controlAttrs } = attrs
  const root = {
    class: [computedClasses.value, rootClass],
    style: rootStyle as StyleValue,
    dir: localeDirection.value,
  }
  return props.showClear
    ? { root, slider: { class: 'b-form-rating-slider', ...controlAttrs } }
    : { root: undefined, slider: { ...root, ...controlAttrs } }
})

// A button can't be inside `role="slider"`, so `showClear` puts both in a `<div>`. This follows
// the prop, not whether the button shows, so `readonly` and `disabled` don't recreate the slider
const RatingRoot: FunctionalComponent<{ wrap: boolean }> = (
  { wrap },
  { attrs: wrapperAttrs, slots: rootSlots },
) => {
  const slider = rootSlots.default?.() ?? []
  return wrap ? h('div', wrapperAttrs, [...(rootSlots.clear?.() ?? []), ...slider]) : slider[0]
}
RatingRoot.props = { wrap: Boolean }
RatingRoot.inheritAttrs = false

const isIconFull = (index: number): boolean => displayValue.value - index >= 1
const isIconHalf = (index: number): boolean => {
  const diff = displayValue.value - index
  return diff >= 0.5 && diff < 1
}
const iconPaths = {
  full: 'M3.612 15.443c-.386.198-.824-.149-.746-.592l.83-4.73L.173 6.765c-.329-.314-.158-.888.283-.95l4.898-.696L7.538.792c.197-.39.73-.39.927 0l2.184 4.327 4.898.696c.441.062.612.636.282.95l-3.522 3.356.83 4.73c.078.443-.36.79-.746.592L8 13.187l-4.389 2.256z',
  half: 'M5.354 5.119 7.538.792A.52.52 0 0 1 8 .5c.183 0 .366.097.465.292l2.184 4.327 4.898.696A.54.54 0 0 1 16 6.32a.55.55 0 0 1-.17.445l-3.523 3.356.83 4.73c.078.443-.36.79-.746.592L8 13.187l-4.389 2.256a.5.5 0 0 1-.146.05c-.342.06-.668-.254-.6-.642l.83-4.73L.173 6.765a.55.55 0 0 1-.172-.403.6.6 0 0 1 .085-.302.51.51 0 0 1 .37-.245zM8 12.027a.5.5 0 0 1 .232.056l3.686 1.894-.694-3.957a.56.56 0 0 1 .162-.505l2.907-2.77-4.052-.576a.53.53 0 0 1-.393-.288L8.001 2.223 8 2.226z',
  empty:
    'M2.866 14.85c-.078.444.36.791.746.593l4.39-2.256 4.389 2.256c.386.198.824-.149.746-.592l-.83-4.73 3.522-3.356c.33-.314.16-.888-.282-.95l-4.898-.696L8.465.792a.513.513 0 0 0-.927 0L5.354 5.12l-4.898.696c-.441.062-.612.636-.283.95l3.522 3.356-.83 4.73zm4.905-2.767-3.686 1.894.694-3.957a.56.56 0 0 0-.163-.505L1.71 6.745l4.052-.576a.53.53 0 0 0 .393-.288L8 2.223l1.847 3.658a.53.53 0 0 0 .393.288l4.052.575-2.906 2.77a.56.56 0 0 0-.163.506l.694 3.957-3.686-1.894a.5.5 0 0 0-.461 0z',
  clear:
    'M4.646 4.646a.5.5 0 0 1 .708 0L8 7.293l2.646-2.647a.5.5 0 0 1 .708.708L8.707 8l2.647 2.646a.5.5 0 0 1-.708.708L8 8.707l-2.646 2.647a.5.5 0 0 1-.708-.708L7.293 8 4.646 5.354a.5.5 0 0 1 0-.708',
} as const
const getIcon = (index: number): string => {
  if (isIconFull(index)) return iconPaths.full
  if (isIconHalf(index)) return iconPaths.half
  return iconPaths.empty
}

const hoverValue = ref<number | null>(null)

const displayValue = computed(() =>
  hoverValue.value !== null ? hoverValue.value : modelValue.value,
)

const lengthNumber = useToNumber(() => props.length, { nanToZero: true, method: 'parseInt' })
const computedLength = computed(() => (lengthNumber.value > 0 ? lengthNumber.value : lengthDefault))

const computedSize = computed(() => {
  const resolved = {
    sm: 0.875,
    default: 1,
    lg: 1.25,
  } satisfies Record<Size | 'default', number>
  return `${resolved[props.size ?? 'default']}rem`
})

const computedFormatter = computed(() => {
  const preciseValue = props.precision > 0 ? props.precision : 0
  return new Intl.NumberFormat(computedLocale.value, {
    style: 'decimal',
    useGrouping: false,
    minimumFractionDigits: preciseValue,
    maximumFractionDigits: preciseValue,
    notation: 'standard',
  })
})

const displayValueText = computed(() => {
  const val = props.precision > 0 ? roundedValue.value : displayValue.value
  const formattedValue = computedFormatter.value.format(val)
  if (props.showValueMax) {
    const formattedMax = computedFormatter.value.format(computedLength.value)
    return `${formattedValue}/${formattedMax}`
  }
  if (props.showValue) {
    return formattedValue
  }
  return ''
})

const roundedValue = computed(() => {
  const val = displayValue.value
  const factor = 10 ** props.precision
  return Math.round((val + Number.EPSILON) * factor) / factor
})

const iconClass = computed<RatingIconProps['class']>(() => {
  if (isDisabled.value) return 'is-disabled'
  const { theme, bg, fg } = computedColor.value
  if (!theme && !bg && !fg) return ''
  return {
    ...toColorClasses('fg', getThemeColor(theme)),
    ...toColorClasses('bg', bg),
    ...toColorClasses('fg', fg),
  }
})

const iconProps = computed<RatingIconProps>(() => ({
  class: iconClass.value,
  width: computedSize.value,
  height: computedSize.value,
}))

const clearIconProps = computed<RatingClearIconProps>(() => ({
  class: 'clear-icon',
  'aria-hidden': 'true',
}))

//add keyboard support
const onKeydown = (e: KeyboardEvent) => {
  if (props.readonly || isDisabled.value) return

  let newValue = modelValue.value

  const isRtlMode = computedRtl.value

  switch (e.key) {
    case 'ArrowRight':
      newValue = isRtlMode
        ? Math.max(newValue - 1, 0)
        : Math.min(newValue + 1, computedLength.value)
      break
    case 'ArrowUp':
      newValue = Math.min(newValue + 1, computedLength.value)
      break
    case 'ArrowLeft':
      newValue = isRtlMode
        ? Math.min(newValue + 1, computedLength.value)
        : Math.max(newValue - 1, 0)
      break
    case 'ArrowDown':
      newValue = Math.max(newValue - 1, 0)
      break
    default:
      return
  }

  e.preventDefault()
  modelValue.value = newValue
}

const selectRating = (itemIndex: number) => {
  if (props.readonly || isDisabled.value) return
  modelValue.value = hoverValue.value !== null ? hoverValue.value : itemIndex
}

// clear
const clearRating = () => {
  hoverValue.value = null
  modelValue.value = 0
}

defineExpose({
  hoverValue,
})
</script>
