import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vite-plus/test'
import { buildReferences, references } from '../../../skills/bootstrap-vue-next-v100/sync-guide.mts'
import { migrationGuides } from '../src/utils/migrationGuide'

const root = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../src/docs/migration-guide',
)
const field = (content: string, name: string) =>
  new RegExp(`^${name}: ['"]?(.*?)['"]?$`, 'm').exec(content)?.[1]

const pages = migrationGuides.flatMap((guide) =>
  readdirSync(path.join(root, guide), { recursive: true, encoding: 'utf8' })
    .filter((file) => file.endsWith('.md') && file !== 'index.md')
    .map((file) => {
      const content = readFileSync(path.join(root, guide, file), 'utf8')
      return {
        guide,
        route: `/docs/migration-guide/${guide}/${file.slice(0, -'.md'.length).replaceAll('\\', '/')}`,
        content,
        id: field(content, 'id'),
        title: field(content, 'title'),
        version: field(content, 'introducedIn'),
      }
    }),
)

describe('migration guides', () => {
  it('has one folder per major version, none for a minor breaking version', () => {
    expect(readdirSync(root).toSorted()).toEqual([...migrationGuides].toSorted())
  })

  it('has unique ids', () => {
    const ids = pages.map((page) => page.id)
    expect(ids).toEqual([...new Set(ids)])
  })

  it.each(pages)('$route names its version and is listed', (page) => {
    // v100 to v199 belong to the v100 guide
    expect(page.version).toMatch(page.guide === 'v1' ? /^v1$/ : /^v1\d\d$/)
    expect(page.title?.startsWith(`${page.version}: `)).toBe(true)
    expect(page.content).toContain(`\n# ${page.version}: `)

    const index = readFileSync(path.join(root, page.guide, 'index.md'), 'utf8')
    expect(index).toContain(`- [${page.title}](${page.route}) — \`${page.id}\``)
  })
})

describe('component pages', () => {
  it('name an existing item in `migrationGuide`', () => {
    const components = path.resolve(root, '../components')
    const ids = readdirSync(components)
      .filter((file) => file.endsWith('.md'))
      .map((file) => field(readFileSync(path.join(components, file), 'utf8'), 'migrationGuide'))
      .filter((id) => id !== undefined && id !== 'false')
    expect(ids.length).toBeGreaterThan(0)
    expect(pages.map((page) => page.id)).toEqual(expect.arrayContaining(ids))
  })
})

describe('v100 migration skill', () => {
  const files = buildReferences()

  it('has an up-to-date copy of the guide (run skills/bootstrap-vue-next-v100/sync-guide.mts)', () => {
    const copied = readdirSync(references, { recursive: true, encoding: 'utf8' })
      .filter((file) => file.endsWith('.md'))
      .map((file) => file.replaceAll('\\', '/'))
    expect(copied.toSorted()).toEqual([...files.keys()].toSorted())
    for (const [file, content] of files) {
      expect(readFileSync(path.join(references, file), 'utf8')).toBe(content)
    }
  })

  it('names every step in SKILL.md', () => {
    const skill = readFileSync(path.join(references, '../SKILL.md'), 'utf8')
    for (const step of new Set([...files.keys()].map((file) => file.split('/')[0]))) {
      expect(skill).toContain(`| \`references/${step}/\` |`)
    }
  })
})
