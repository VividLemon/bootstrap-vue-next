import { createContentLoader } from 'vitepress'
import { getMigrationGuide, type MigrationGuide } from '../utils/migrationGuide'

export interface MigrationDataItem {
  id: string
  title: string
  guide: MigrationGuide
  category: 'patterns' | 'props' | 'components' | 'directives' | 'composables'
  url: string
}

declare const data: MigrationDataItem[]
export { data }

const categoryOrder: Record<MigrationDataItem['category'], number> = {
  patterns: 0,
  props: 1,
  components: 2,
  directives: 3,
  composables: 4,
}

/** The page each guide lists first */
const firstIds = new Set(['migration-overview', 'v100-global'])

export default createContentLoader('docs/migration-guide/**/*.md', {
  transform(rawData): MigrationDataItem[] {
    return rawData
      .map((page) => {
        const id = page.frontmatter.id
        const title = page.frontmatter.title
        const category = page.frontmatter.category
        const guide = getMigrationGuide(page.url)

        if (
          typeof id !== 'string' ||
          typeof title !== 'string' ||
          guide === undefined ||
          (category !== 'patterns' &&
            category !== 'props' &&
            category !== 'components' &&
            category !== 'directives' &&
            category !== 'composables')
        ) {
          return null
        }

        return {
          id,
          title,
          guide,
          category,
          url: page.url,
        } satisfies MigrationDataItem
      })
      .filter((item): item is MigrationDataItem => item !== null)
      .sort((a, b) => {
        const categoryDiff = categoryOrder[a.category] - categoryOrder[b.category]
        if (categoryDiff !== 0) return categoryDiff
        if (firstIds.has(a.id)) return -1
        if (firstIds.has(b.id)) return 1
        return a.title.localeCompare(b.title)
      })
  },
})
