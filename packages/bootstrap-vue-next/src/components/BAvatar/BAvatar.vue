<template>
  <span class="avatar" :class="computedClasses" :style="computedStyle">
    <slot v-if="slots.img && !imgFailed" name="img" :props="imgProps" />
    <img
      v-else-if="!!props.src && !imgFailed"
      v-bind="imgProps"
      :src="props.src"
      :alt="props.alt"
    />
    <slot v-else>{{ props.text }}</slot>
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
import type {AvatarImgProps, BAvatarEmits, BAvatarProps, BAvatarSlots} from '../../types'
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
const slots = defineSlots<BAvatarSlots>()

const parentData = inject(avatarGroupInjectionKey, null)

/** Default `--bs-avatar-stack-spacing` overlap in Bootstrap's CSS */
const DEFAULT_OVERLAP = 0.3

// The image (`img` slot or `src`) failed to load: show the default slot / `text` instead. A new
// `src` gets another try
const imgFailed = ref(false)
watch(
  () => props.src,
  () => {
    imgFailed.value = false
  }
)

const onImgError = (e: Event) => {
  imgFailed.value = true
  emit('img-error', e)
}

// Bound on the `src` image, and passed to the `img` slot so a custom image falls back the same way
const imgProps: AvatarImgProps = {class: 'avatar-img', onError: onImgError}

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
</script>
