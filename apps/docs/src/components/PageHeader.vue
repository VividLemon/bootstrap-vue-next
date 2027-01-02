<template>
  <div>
    <BContainer class="lead mb-5">
      <BRow>
        <BCol>
          <slot><p v-html="renderedDescription" /></slot>
        </BCol>
      </BRow>
      <BRow v-if="showButtons">
        <BCol>
          <ViewSourceButton v-if="sourceHref" :href="sourceHref" target="_blank" class="me-2">
            View Source
          </ViewSourceButton>
          <ViewSourceButton v-if="editHref" :href="editHref" target="_blank" class="me-2">
            Edit this page on GitHub
          </ViewSourceButton>
          <MarkdownActionsMenu v-if="markdownActionsAvailable" />
          <ViewSourceButton v-if="migrationHref" :href="migrationHref">
            Migration Notes
          </ViewSourceButton>
        </BCol>
      </BRow>
    </BContainer>
  </div>
</template>

<script setup lang="ts">
import { computed, inject } from 'vue'
import { useData, withBase } from 'vitepress'
import { useEditThisPageOnGithub } from '../composables/useEditLink'
import { useMarkdownRenderer } from '../composables/useMarkdownRenderer'
import { data as migrationData } from '../data/migration.data'
import { appInfoKey } from '../../.vitepress/theme/keys'
import { kebabToTitleCase } from '../utils/dataLoaderUtils'
import { migrationGuides, migrationGuideUrl } from '../utils/migrationGuide'
import MarkdownActionsMenu from './MarkdownActionsMenu.vue'

interface AppInfo {
  githubComponentsDirectory: string
  githubComposablesDirectory: string
}

const globalData = inject<AppInfo | undefined>(appInfoKey)

type Base = 'githubComponentsDirectory' | 'githubComposablesDirectory'

/**
 * Convert kebab-case to PascalCase
 * @example toPascalCase('form-input') => 'FormInput'
 */
function toPascalCase(str: string): string {
  return kebabToTitleCase(str).replace(/\s+/g, '')
}

/**
 * Convert kebab-case to camelCase
 * @example toCamelCase('use-toast') => 'useToast'
 */
function toCamelCase(str: string): string {
  return str.replace(/-([a-z])/g, (_, letter) => letter.toUpperCase())
}

defineSlots<{
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  default: (props: Record<string, never>) => any
}>()

const props = withDefaults(
  defineProps<{
    withPageHeader?: boolean
  }>(),
  {
    withPageHeader: true,
  },
)

const { frontmatter, page } = useData()
const description = computed(() => (frontmatter.value?.description as string) || '')
const renderedDescription = useMarkdownRenderer(description)

// Infer the base directory from the current page path
const inferredBase = computed((): Base | null => {
  if (!page.value?.relativePath) return null

  const path = page.value.relativePath
  if (path.includes('/components/')) return 'githubComponentsDirectory'
  if (path.includes('/composables/')) return 'githubComposablesDirectory'

  return null
})

// Derive the source path from the current page URL and inferred base
const derivedPath = computed(() => {
  const base = inferredBase.value
  if (!base || !page.value?.relativePath) return null

  const segments = page.value.relativePath.split('/')
  const filename = segments[segments.length - 1]?.replace(/\.md$/i, '')

  if (!filename) return null

  if (base === 'githubComponentsDirectory') {
    // Convert filename (e.g., 'button', 'form-input') to component name (e.g., 'BButton', 'BFormInput')
    const componentName = `B${toPascalCase(filename)}`
    return `${componentName}/${componentName}.vue`
  } else if (base === 'githubComposablesDirectory') {
    // Composables: convert kebab-case to camelCase (e.g., 'use-toast' -> 'useToast')
    const composableName = toCamelCase(filename)
    return `${composableName}/index.ts`
  }

  return null
})

// Allow frontmatter path to override if present (for special cases)
const path = computed(() => (frontmatter.value?.path as string | null) ?? derivedPath.value)

const editHref = useEditThisPageOnGithub()
const sourceHref = computed(() =>
  path.value && inferredBase.value && globalData
    ? `${globalData[inferredBase.value]}/${path.value}`
    : null,
)

/**
 * Link a component page to its page in the v100 guide.
 * - kebab filename → `v100-b…` id, e.g. "form-checkbox" → "v100-bformcheckbox"
 * - a page without its own item links to the guide's overview
 *
 * Frontmatter `migrationGuide` overrides:
 *   - string value: the id of the item, for a renamed component (e.g. `migrationGuide: 'v100-bmodal'`)
 *   - `false`: hides the button
 */
const migrationHref = computed(() => {
  const override = frontmatter.value?.migrationGuide
  if (override === false || inferredBase.value !== 'githubComponentsDirectory') return null

  const filename = page.value?.relativePath.split('/').pop()?.replace(/\.md$/i, '')
  // Skip partials (prefixed with _)
  if (!filename || filename.startsWith('_')) return null

  const id = override || `v100-b${toPascalCase(filename).toLowerCase()}`
  return withBase(
    migrationData.find((item) => item.id === id)?.url ?? migrationGuideUrl(migrationGuides[0]),
  )
})

const markdownActionsAvailable = computed(() => Boolean(page.value?.relativePath))

const showButtons = computed(
  () =>
    props.withPageHeader &&
    (editHref.value || sourceHref.value || migrationHref.value || markdownActionsAvailable.value),
)
</script>
