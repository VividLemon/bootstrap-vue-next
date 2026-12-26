<template>
  <BDrawer
    ref="drawer"
    v-bind="props"
    v-model="modelValue"
    @show="emit('show', $event)"
    @shown="emit('shown', $event)"
    @hide="emit('hide', $event)"
    @hidden="emit('hidden', $event)"
    @hide-prevented="emit('hide-prevented', $event)"
    @show-prevented="emit('show-prevented', $event)"
    @toggle-prevented="emit('toggle-prevented', $event)"
    @toggle="emit('toggle', $event)"
  >
    <template v-for="name in slotNames" :key="name" #[name]="scope">
      <!-- Each slot gets the scope of the drawer slot it is named after -->
      <slot
        :name="name"
        v-bind="scope as BDrawerSlotsData & { props: CloseWrapperProps & HeaderTitleProps }"
      />
    </template>
  </BDrawer>
</template>

<script setup lang="ts">
import { computed, useTemplateRef } from 'vue'
import BDrawer from '../BDrawer/BDrawer.vue'
import { useDefaults } from '../../composables/useDefaults'
import type {
  BDrawerSlotsData,
  BNavbarDrawerEmits,
  BNavbarDrawerProps,
  BNavbarDrawerSlots,
  CloseWrapperProps,
  HeaderTitleProps,
} from '../../types'

// The responsive region of a v6 navbar: a plain `.drawer` (the navbar's container query decides
// when it is inline, so no `responsive`), never lazy (the expanded navbar shows it closed, also on
// the server), at the end edge as in the Bootstrap docs. Without `id` it takes the navbar's drawer
// id, so a `BNavbarToggle` without `target` opens it
const _props = withDefaults(defineProps<Omit<BNavbarDrawerProps, 'modelValue'>>(), {
  backdrop: true,
  bodyAttrs: undefined,
  focus: undefined,
  footerAttrs: undefined,
  headerAttrs: undefined,
  headerClose: undefined,
  id: undefined,
  initialAnimation: false,
  keyboard: true,
  noHeader: false,
  noHeaderClose: false,
  noTransition: false,
  placement: 'end',
  scroll: false,
  sheet: false,
  show: false,
  title: undefined,
  titleAttrs: undefined,
  translucent: false,
  visible: false,
})
const props = useDefaults(_props, 'BNavbarDrawer')
const emit = defineEmits<BNavbarDrawerEmits>()
const slots = defineSlots<BNavbarDrawerSlots>()

const modelValue = defineModel<Exclude<BNavbarDrawerProps['modelValue'], undefined>>({
  default: false,
})

const slotNames = computed(() => Object.keys(slots) as (keyof BNavbarDrawerSlots)[])

const drawer = useTemplateRef('drawer')

defineExpose({
  hide: (trigger?: string) => drawer.value?.hide(trigger),
  id: computed(() => drawer.value?.id),
  show: () => drawer.value?.show(),
  toggle: () => drawer.value?.toggle(),
  visible: computed(() => drawer.value?.visible ?? false),
})
</script>
