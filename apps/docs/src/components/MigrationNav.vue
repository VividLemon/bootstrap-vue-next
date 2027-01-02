<template>
  <nav class="migration-nav">
    <BListGroup>
      <strong :class="headerClasses">
        <BLink
          :to="withBase(migrationGuideUrl(guide))"
          :active="isRouteActive(migrationGuideUrl(guide))"
          :class="headerInsideClasses"
        >
          <ArrowLeftCircleIcon class="me-2" />
          {{ guide }} overview
        </BLink>
      </strong>
      <BListGroupItem v-for="other in otherGuides" :key="other" :class="listGroupItemClasses">
        <BLink :to="withBase(migrationGuideUrl(other))" :class="linkClasses">
          Go to the {{ other }} guide
        </BLink>
      </BListGroupItem>
    </BListGroup>
    <BListGroup v-for="group in groupedItems" :key="group.label">
      <strong :class="headerClasses">
        <span :class="headerInsideClasses">
          <component :is="group.icon()" class="me-2" />
          {{ group.label }}
        </span>
      </strong>
      <BListGroupItem v-for="item in group.children" :key="item.id" :class="listGroupItemClasses">
        <BLink :to="withBase(item.url)" :active="isRouteActive(item.url)" :class="linkClasses">
          {{ item.title }}
        </BLink>
      </BListGroupItem>
    </BListGroup>
  </nav>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, withBase } from 'vitepress'
import CollectionIcon from '~icons/bi/collection'
import GridIcon from '~icons/bi/grid'
import InputCursorTextIcon from '~icons/bi/input-cursor-text'
import CodeSlashIcon from '~icons/bi/code-slash'
import BoxesIcon from '~icons/bi/boxes'
import ArrowLeftCircleIcon from '~icons/bi/arrow-left-circle'
import { data as migrationData } from '../data/migration.data'
import { getMigrationGuide, migrationGuides, migrationGuideUrl } from '../utils/migrationGuide'

const route = useRoute()

const isRouteActive = (url: string) => {
  const routeWithBase = withBase(url)
  return route.path === routeWithBase || route.path === `${routeWithBase}.html`
}

const headerClasses = ['py-2', 'text-primary-emphasis'] as const
const sharedIndentClasses = ['px-2', 'ms-2'] as const
const linkClasses = [...sharedIndentClasses, 'text-decoration-none', 'text-body', 'fs-7'] as const
const listGroupItemClasses = ['border-0', 'px-0', 'py-0-5', 'ms-2'] as const
const headerInsideClasses = [
  'd-inline-flex',
  'align-items-center',
  ...sharedIndentClasses,
  'text-decoration-none',
] as const

const guide = computed(() => getMigrationGuide(route.path) ?? 'v100')
const otherGuides = computed(() => migrationGuides.filter((other) => other !== guide.value))

const groups = [
  { label: 'Patterns', category: 'patterns', icon: () => CollectionIcon },
  { label: 'Props', category: 'props', icon: () => InputCursorTextIcon },
  { label: 'Components', category: 'components', icon: () => GridIcon },
  { label: 'Directives', category: 'directives', icon: () => CodeSlashIcon },
  { label: 'Composables', category: 'composables', icon: () => BoxesIcon },
] as const

const groupedItems = computed(() =>
  groups
    .map((group) => ({
      ...group,
      children: migrationData.filter(
        (item) => item.guide === guide.value && item.category === group.category,
      ),
    }))
    .filter((group) => group.children.length > 0),
)
</script>

<style lang="scss" scoped>
.migration-nav {
  .py-0-5 {
    padding-top: 0.125rem;
    padding-bottom: 0.125rem;
  }

  .fs-7 {
    font-size: 0.875rem;
  }
}
</style>
