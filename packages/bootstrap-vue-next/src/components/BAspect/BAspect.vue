<template>
  <component :is="props.tag" :class="computedClass" :style="computedStyle">
    <slot />
  </component>
</template>

<script setup lang="ts">
import { computed, type CSSProperties } from 'vue'
import type { BAspectProps, BAspectSlots } from '../../types'
import { useDefaults } from '../../composables/useDefaults'

const _props = withDefaults(defineProps<BAspectProps>(), {
  tag: 'div',
  aspect: '1:1',
})
const props = useDefaults(_props, 'BAspect')
defineSlots<BAspectSlots>()

// Bootstrap v6 ratio utilities: `[class*=ratio-] { aspect-ratio: var(--bs-ratio) }`, with named
// `.ratio-1x1`, `.ratio-4x3`, `.ratio-16x9`, `.ratio-21x9` and `.ratio-auto`
const namedRatios = [
  ['1x1', 1],
  ['4x3', 4 / 3],
  ['16x9', 16 / 9],
  ['21x9', 21 / 9],
] as const

/** `[width, height]` of the `aspect` prop: `'16:9'`, `'16/9'`, `'16x9'` or a number */
const parsedRatio = computed<readonly [number, number] | null>(() => {
  const aspect = String(props.aspect).trim()
  if (/^\d+(\.\d*)?[/:x]\d+(\.\d*)?$/.test(aspect)) {
    const [width = 1, height = 1] = aspect.split(/[/:x]/).map((v) => Number.parseFloat(v) || 1)
    return [Math.abs(width), Math.abs(height)]
  }
  const ratio = Number.parseFloat(aspect)
  return Number.isFinite(ratio) && ratio !== 0 ? [Math.abs(ratio), 1] : null
})

const namedRatio = computed(() => {
  if (String(props.aspect).trim() === 'auto') return 'auto'
  const parsed = parsedRatio.value
  if (!parsed) return '1x1'
  const value = parsed[0] / parsed[1]
  return namedRatios.find(([, ratio]) => Math.abs(ratio - value) < 1e-6)?.[0]
})

// Any other ratio: a `ratio-*` class for the attribute selector, and `--bs-ratio` inline
const computedClass = computed(() => `ratio-${namedRatio.value ?? 'custom'}`)
const computedStyle = computed<CSSProperties | undefined>(() =>
  namedRatio.value === undefined && parsedRatio.value
    ? ({ '--bs-ratio': `${parsedRatio.value[0]} / ${parsedRatio.value[1]}` } as CSSProperties)
    : undefined,
)
</script>
