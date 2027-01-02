import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import {
  DEFAULT_DOCS_BASE_URL,
  DocsSource,
  extractMarkdownOutputPaths,
  normalizeDocsOutputPath,
} from '../src/docs-source.js'
import { MigrationKnowledgeBase } from '../src/migration-knowledge-base.js'

const createResponse = (body: string, status: number = 200): Response =>
  new Response(body, { status })

const createFetch =
  (responses: Record<string, Response | Error>) => async (input: string | URL | Request) => {
    const url =
      typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url
    const response = responses[url]

    if (response instanceof Error) {
      throw response
    }

    return response ?? createResponse('Not Found', 404)
  }

describe('DocsSource', () => {
  it('uses the deployed docs URL by default', () => {
    const docsSource = new DocsSource({ fetch: createFetch({}) })

    assert.equal(docsSource.docsBaseUrl, DEFAULT_DOCS_BASE_URL)
  })

  it('normalizes docs URL overrides and base-prefixed markdown paths', () => {
    const docsSource = new DocsSource({
      docsBaseUrl: 'https://example.com/previews/bootstrap-vue-next',
      fetch: createFetch({}),
    })

    assert.equal(docsSource.docsBaseUrl, 'https://example.com/previews/bootstrap-vue-next/')
    assert.equal(
      normalizeDocsOutputPath(
        'https://example.com/previews/bootstrap-vue-next/docs/migration-guide/v1/components/balert.md',
        docsSource.docsBaseUrl,
      ),
      'docs/migration-guide/v1/components/balert.md',
    )
  })

  it('discovers migration guide pages from llms.txt links', async () => {
    const llmsIndex = [
      '- [Migration](/bootstrap-vue-next/docs/migration-guide/v1.md)',
      '- [Alert](/bootstrap-vue-next/docs/migration-guide/v1/components/balert.md)',
      '- [Show/Hide](/bootstrap-vue-next/docs/migration-guide/v1/patterns/show-hide.md)',
    ].join('\n')

    assert.deepEqual(extractMarkdownOutputPaths(llmsIndex), [
      'docs/migration-guide/v1.md',
      'docs/migration-guide/v1/components/balert.md',
      'docs/migration-guide/v1/patterns/show-hide.md',
    ])

    const docsSource = new DocsSource({
      fetch: createFetch({
        'https://bootstrap-vue-next.github.io/bootstrap-vue-next/llms.txt':
          createResponse(llmsIndex),
        'https://bootstrap-vue-next.github.io/bootstrap-vue-next/docs/migration-guide/v1.md':
          createResponse('# Migration Knowledge Base'),
        'https://bootstrap-vue-next.github.io/bootstrap-vue-next/docs/migration-guide/v1/components/balert.md':
          createResponse(`---
id: balert
title: BAlert Migration
description: Alert migration
category: components
match:
  - BAlert
safeRewrite: true
manualReviewRequired: false
related:
  - show-hide
---

# BAlert Migration`),
        'https://bootstrap-vue-next.github.io/bootstrap-vue-next/docs/migration-guide/v1/patterns/show-hide.md':
          createResponse(`---
id: show-hide
title: Show and Hide Migration
description: Shared visibility migration
category: patterns
match:
  - show
safeRewrite: false
manualReviewRequired: true
related:
  - balert
---

# Show and Hide Migration`),
      }),
    })
    const knowledgeBase = new MigrationKnowledgeBase(docsSource)
    const entries = await knowledgeBase.loadEntries()

    assert.deepEqual(
      entries.map((entry) => entry.metadata.id),
      ['show-hide', 'balert'],
    )
  })

  it('treats "migration guide" as an alias for the migration overview entry', async () => {
    const docsSource = new DocsSource({
      fetch: createFetch({
        'https://bootstrap-vue-next.github.io/bootstrap-vue-next/llms.txt': createResponse(
          '- [Overview](/bootstrap-vue-next/docs/migration-guide/v1/patterns/overview.md)',
        ),
        'https://bootstrap-vue-next.github.io/bootstrap-vue-next/docs/migration-guide/v1.md':
          createResponse('# Migration Knowledge Base'),
        'https://bootstrap-vue-next.github.io/bootstrap-vue-next/docs/migration-guide/v1/patterns/overview.md':
          createResponse(`---
id: migration-overview
title: BootstrapVue to BootstrapVueNext Migration Overview
description: Cross-cutting migration guidance
category: patterns
match:
  - migration guide
safeRewrite: false
manualReviewRequired: true
related:
  - show-hide
---

# BootstrapVue to BootstrapVueNext Migration Overview`),
      }),
    })
    const knowledgeBase = new MigrationKnowledgeBase(docsSource)
    const entry = await knowledgeBase.getEntry('migration guide')

    assert.equal(entry?.metadata.id, 'migration-overview')
  })

  it('keeps the v1 and v100 guides apart', async () => {
    const base = 'https://bootstrap-vue-next.github.io/bootstrap-vue-next/docs/migration-guide'
    const page = (id: string, title: string, category: string) =>
      createResponse(`---
id: ${id}
title: '${title}'
category: ${category}
components:
  - BModal
match:
  - BModal
---

# ${title}`)
    const docsSource = new DocsSource({
      fetch: createFetch({
        'https://bootstrap-vue-next.github.io/bootstrap-vue-next/llms.txt': createResponse(
          [
            'v1/patterns/overview',
            'v1/components/bmodal',
            'v100/patterns/global',
            'v100/components/bmodal',
          ]
            .map((path) => `- [Page](/bootstrap-vue-next/docs/migration-guide/${path}.md)`)
            .join('\n'),
        ),
        [`${base}/v1.md`]: createResponse('# v1 Migration Guide'),
        [`${base}/v100.md`]: createResponse('# v100 Migration Guide'),
        [`${base}/v1/patterns/overview.md`]: page('migration-overview', 'v1: Overview', 'patterns'),
        [`${base}/v1/components/bmodal.md`]: page('bmodal', 'v1: BModal', 'components'),
        [`${base}/v100/patterns/global.md`]: page('v100-global', 'v100: Global', 'patterns'),
        [`${base}/v100/components/bmodal.md`]: page('v100-bmodal', 'v100: BModal', 'components'),
      }),
    })
    const knowledgeBase = new MigrationKnowledgeBase(docsSource)
    const idOf = async (id: string, guide?: 'v1' | 'v100') =>
      (await knowledgeBase.getEntry(id, { guide }))?.metadata.id

    assert.equal((await knowledgeBase.loadOverview())?.guide, 'v100')
    assert.equal((await knowledgeBase.loadOverview('v1'))?.content, '# v1 Migration Guide')
    assert.equal(await idOf('migration guide'), 'v100-global')
    assert.equal(await idOf('migration guide', 'v1'), 'migration-overview')
    assert.equal(await idOf('bmodal'), 'bmodal')
    assert.equal(await idOf('v100-bmodal'), 'v100-bmodal')
    assert.equal(await idOf('v100-bmodal', 'v1'), undefined)
    assert.deepEqual(
      (await knowledgeBase.searchEntries('BModal', { category: 'components', guide: 'v100' })).map(
        (entry) => entry.metadata.id,
      ),
      ['v100-bmodal'],
    )
  })

  it('returns undefined when llms.txt, llms-full.txt, or page markdown cannot be loaded', async () => {
    const docsSource = new DocsSource({
      fetch: createFetch({
        'https://bootstrap-vue-next.github.io/bootstrap-vue-next/llms.txt': createResponse(
          'nope',
          404,
        ),
        'https://bootstrap-vue-next.github.io/bootstrap-vue-next/llms-full.txt': new Error(
          'offline',
        ),
        'https://bootstrap-vue-next.github.io/bootstrap-vue-next/docs/migration-guide/v1/components/balert.md':
          createResponse('missing', 500),
      }),
    })

    assert.equal(await docsSource.loadSiteIndex(), undefined)
    assert.equal(await docsSource.loadFullCorpus(), undefined)
    assert.equal(
      await docsSource.loadPage('docs/migration-guide/v1/components/balert.md'),
      undefined,
    )
  })

  it('normalizes custom Vue doc components for migration entries', async () => {
    const docsSource = new DocsSource({
      fetch: createFetch({
        'https://bootstrap-vue-next.github.io/bootstrap-vue-next/llms.txt': createResponse(
          '- [BModal](/bootstrap-vue-next/docs/migration-guide/v1/components/bmodal.md)',
        ),
        'https://bootstrap-vue-next.github.io/bootstrap-vue-next/docs/migration-guide/v1.md':
          createResponse('# Migration Knowledge Base'),
        'https://bootstrap-vue-next.github.io/bootstrap-vue-next/docs/migration-guide/v1/components/bmodal.md':
          createResponse(`---
id: bmodal
title: BModal Migration
description: Modal migration
category: components
match:
  - BModal
safeRewrite: false
manualReviewRequired: true
related: []
---

# BModal Migration

<DeprecatedFeature reason="x">
Use the <BLink href="/docs/components/modal">modal documentation</BLink>.
</DeprecatedFeature>

<NotYetDocumented :help-only="true" />`),
      }),
    })
    const knowledgeBase = new MigrationKnowledgeBase(docsSource)
    const entry = await knowledgeBase.getEntry('bmodal')

    assert.ok(entry)
    assert.match(entry.content, /modal documentation \(/)
    assert.doesNotMatch(entry.content, /<DeprecatedFeature|<BLink|<NotYetDocumented/)
  })
})
