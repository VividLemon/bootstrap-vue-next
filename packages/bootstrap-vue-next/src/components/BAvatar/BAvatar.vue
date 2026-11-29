<template>
  <span class="avatar" :class="computedClasses" :style="computedStyle">
    <slot :props="{class: 'avatar-img'}">
      <img
        v-if="!!localSrc"
        class="avatar-img"
        :src="localSrc"
        :alt="props.alt"
        @error="onImgError"
      />
      <template v-else-if="!!props.text">{{ props.text }}</template>
    </slot>
    <span
      v-if="props.status"
      class="avatar-status"
      :class="`status-${props.status}`"
      role="img"
      :aria-label="computedStatusLabel"
    />
  </span>
</template>

<script setup lang="ts">
import {avatarGroupInjectionKey} from '../../utils/keys'
import {computed, inject, ref, type StyleValue, watch} from 'vue'
import {useThemeClasses} from '../../composables/useThemeClasses'
import type {BAvatarEmits, BAvatarProps, BAvatarSlots} from '../../types'
import {useDefaults} from '../../composables/useDefaults'

const _props = withDefaults(defineProps<BAvatarProps>(), {
  alt: 'avatar',
  color: undefined,
  size: undefined,
  src: undefined,
  status: undefined,
  statusLabel: undefined,
  text: undefined,
  variant: null,
})
const props = useDefaults(_props, 'BAvatar')
const emit = defineEmits<BAvatarEmits>()
defineSlots<BAvatarSlots>()

const parentData = inject(avatarGroupInjectionKey, null)

/** Default `--bs-avatar-stack-spacing` overlap in Bootstrap's CSS */
const DEFAULT_OVERLAP = 0.3

const localSrc = ref(props.src)
watch(
  () => props.src,
  (value) => {
    localSrc.value = value
  }
)

const computedStatusLabel = computed(
  () =>
    props.statusLabel ??
    (props.status ? `${props.status.charAt(0).toUpperCase()}${props.status.slice(1)}` : undefined)
)

const {classes: colorClasses} = useThemeClasses(() => props.color ?? {})

const computedClasses = computed(() => [
  colorClasses.value,
  {
    [`avatar-${props.size}`]: !!props.size,
    [`avatar-${props.variant}`]: !!props.variant,
  },
])

const computedStyle = computed<StyleValue>(() => {
  const overlap = parentData?.overlap.value
  // `.avatar` declares `--bs-avatar-stack-spacing` itself, so a value on the stack never reaches it
  return overlap !== undefined && Number.isFinite(overlap) && overlap !== DEFAULT_OVERLAP
    ? {'--bs-avatar-stack-spacing': `${-overlap}`}
    : undefined
})

const onImgError = (e: Readonly<Event>) => {
  localSrc.value = undefined
  emit('img-error', e)
}
</script>
