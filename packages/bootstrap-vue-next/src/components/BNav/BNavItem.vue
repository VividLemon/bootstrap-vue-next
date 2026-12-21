<template>
  <li
    ref="element"
    class="nav-item"
    :class="{ 'nav-overflow-keep': props.keep }"
    :data-bs-nav-overflow="overflowed ? 'true' : undefined"
  >
    <BLink
      class="nav-link"
      :tabindex="props.disabled ? -1 : undefined"
      :aria-disabled="props.disabled ? true : undefined"
      v-bind="{ ...computedLinkProps, ...linkAttrs }"
      @click="emit('click', $event)"
    >
      <slot />
    </BLink>
    <slot name="after" />
  </li>
</template>

<script setup lang="ts">
import { computed, useTemplateRef } from 'vue'
import BLink from '../BLink/BLink.vue'
import { pick } from '../../utils/object'
import { useDefaults } from '../../composables/useDefaults'
import { useNavOverflowItem } from '../../composables/useNavOverflowItem'
import { useSlotComponent } from '../../composables/useSlotComponent'
import type { BNavItemEmits, BNavItemProps, BNavItemSlots } from '../../types'

const _props = withDefaults(defineProps<BNavItemProps>(), {
  // Link props
  active: undefined,
  activeClass: undefined,
  disabled: undefined,
  exactActiveClass: 'router-link-exact-active active',
  href: undefined,
  icon: undefined,
  keep: false,
  linkAttrs: undefined,
  noRel: undefined,
  opacity: undefined,
  prefetch: undefined,
  prefetchedClass: undefined,
  prefetchOn: undefined,
  rel: undefined,
  replace: undefined,
  routerComponentName: undefined,
  stretched: false,
  target: undefined,
  to: undefined,
  underline: undefined,
  // End link props
  color: undefined,
})
const props = useDefaults(_props, 'BNavItem')
const emit = defineEmits<BNavItemEmits>()
const slots = defineSlots<BNavItemSlots>()

const computedLinkProps = computed(() =>
  pick(props, [
    'active',
    'activeClass',
    'disabled',
    'exactActiveClass',
    'href',
    'icon',
    'noRel',
    'opacity',
    'prefetch',
    'prefetchedClass',
    'prefetchOn',
    'rel',
    'replace',
    'routerComponentName',
    'stretched',
    'target',
    'to',
    'underline',
    'color',
  ]),
)

// Inside `BNavOverflow`, a `BMenuItem` copy (same link props and content) stands in for the item
// in the More menu while it is overflowed
const element = useTemplateRef<HTMLElement>('element')
const content = useSlotComponent(() => slots.default)
const { overflowed } = useNavOverflowItem(
  element,
  computed(() => {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { id: _, ...linkAttrs } = props.linkAttrs ?? {}
    return {
      kind: 'item',
      keep: props.keep,
      linkProps: { ...computedLinkProps.value, ...linkAttrs },
      onClick: (event: MouseEvent) => emit('click', event),
      content: content.value,
    }
  }),
)
</script>
