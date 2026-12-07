<template>
  <form
    :id="props.id"
    ref="element"
    :novalidate="props.novalidate"
    :data-bs-validate="validateAttr"
    :class="computedClasses"
  >
    <slot />
  </form>
</template>

<script setup lang="ts">
import { useDefaults } from '../../composables/useDefaults'
import { computed, provide, readonly, shallowRef, useTemplateRef } from 'vue'
import { useEventListener } from '@vueuse/core'
import { formValidationKey } from '../../utils/keys'
import { useFormValidate } from '../../composables/useFormValidate'
import type { BFormProps, BFormSlots } from '../../types'

const _props = withDefaults(defineProps<BFormProps>(), {
  id: undefined,
  floating: false,
  novalidate: false,
  validate: false,
})
const props = useDefaults(_props, 'BForm')
defineSlots<BFormSlots>()

const element = useTemplateRef('element')

const computedClasses = computed(() => ({
  'form-floating': props.floating,
}))

const { validateAttr } = useFormValidate(() => props.validate)

// With `validate`, the controls inside keep `aria-invalid` in sync with their native validity
// (v6 validation starter script); a control's own `state` still wins
const resets = shallowRef(0)
useEventListener(element, 'reset', () => {
  resets.value++
})
// With `novalidate` the browser skips validation on submit, so no `invalid` events reach the
// controls. Run it like the v6 starter script's `form.checkValidity()`; the submit is not blocked
useEventListener(
  element,
  'submit',
  () => {
    if (props.validate !== false && props.novalidate) element.value?.checkValidity()
  },
  { capture: true },
)
provide(formValidationKey, {
  validate: computed(() => props.validate !== false),
  resets: readonly(resets),
})

defineExpose({
  element,
})
</script>
