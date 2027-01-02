/**
 * The migration guides, newest first. There is one guide per major version: a minor breaking version
 * (v101) adds its items to the guide of its major version (v100).
 */
export const migrationGuides = ['v100', 'v1'] as const

export type MigrationGuide = (typeof migrationGuides)[number]

export const migrationGuideUrl = (guide: MigrationGuide) => `/docs/migration-guide/${guide}/`

/** The guide a page belongs to, from its path or URL */
export const getMigrationGuide = (path: string): MigrationGuide | undefined =>
  migrationGuides.find((guide) => path.includes(migrationGuideUrl(guide).slice(1)))
