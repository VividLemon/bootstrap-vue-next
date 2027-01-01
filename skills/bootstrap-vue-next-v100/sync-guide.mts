// Copies the v100 migration guide of the docs into the skill. An installed skill only gets its own
// folder, so it can't read the docs. Run `node skills/bootstrap-vue-next-v100/sync-guide.mts` after
// you change a page in apps/docs/src/docs/migration-guide/v100. A docs test fails when they differ.
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const guide = path.resolve(here, '../../apps/docs/src/docs/migration-guide/v100')
export const references = path.join(here, 'skills/bootstrap-vue-next-v100-migration/references')

const site = 'https://bootstrap-vue-next.github.io/bootstrap-vue-next'
const guideUrl = '/docs/migration-guide/v100/'

/** The folder of a step: `v1-to-v100`, `v100-to-v101`, ... */
const stepOf = (version: string) => {
  const number = Number(version.slice(1))
  return `${number === 100 ? 'v1' : `v${number - 1}`}-to-${version}`
}

/** Every reference file, as a map of its path in `references/` to its content */
export const buildReferences = () => {
  const pages = readdirSync(guide, { recursive: true, encoding: 'utf8' })
    .map((file) => file.replaceAll('\\', '/'))
    .filter((file) => file.endsWith('.md') && file !== 'index.md')
    .toSorted()
    .map((file) => {
      const content = readFileSync(path.join(guide, file), 'utf8')
      const body = content.replace(/^---\n[\s\S]*?\n---\n\n/, '')
      const version = /^introducedIn: (v\d+)$/m.exec(content)?.[1]
      const title = /^# (.*)$/m.exec(body)?.[1]
      if (version === undefined || title === undefined) {
        throw new Error(`${file} needs \`introducedIn\` and a heading`)
      }
      return { file, body, title, step: stepOf(version) }
    })
  const stepByFile = new Map(pages.map(({ file, step }) => [file, step]))
  const files = new Map<string, string>()

  for (const { file, body, step } of pages) {
    const from = path.posix.dirname(`${step}/${file}`)
    files.set(
      `${step}/${file}`,
      body.replaceAll(/\]\((\/docs\/[^)#]*)(#[^)]*)?\)/g, (_, url: string, hash = '') => {
        const target = `${url.replace(guideUrl, '')}.md`
        const targetStep = stepByFile.get(target)
        return targetStep === undefined
          ? `](${site}${url}${hash})`
          : `](${path.posix.relative(from, `${targetStep}/${target}`)}${hash})`
      }),
    )
  }

  for (const step of new Set(stepByFile.values())) {
    const list = pages
      .filter((page) => page.step === step)
      .map(({ file, title }) => `- [${title}](${file})`)
    files.set(
      `${step}/README.md`,
      `# ${step.replace('-to-', ' → ')}\n\nCopied from the docs by \`sync-guide.mts\`. Don't edit these files by hand.\n\n${list.join('\n')}\n`,
    )
  }
  return files
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  rmSync(references, { recursive: true, force: true })
  const files = buildReferences()
  for (const [file, content] of files) {
    mkdirSync(path.dirname(path.join(references, file)), { recursive: true })
    writeFileSync(path.join(references, file), content)
  }
  console.log(`Wrote ${files.size} files`)
}
