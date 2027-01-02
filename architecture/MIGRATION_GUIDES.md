# Migration guides and migration skills

How the migration guides in the docs and the public migration skills are split by version. Decided by the maintainer on 2026-12-31.

## The docs

| Area                          | Covers                                          |
| ----------------------------- | ----------------------------------------------- |
| `/docs/migration-guide/v1/`   | BootstrapVue → BootstrapVueNext v1              |
| `/docs/migration-guide/v100/` | BootstrapVueNext v1 → v100, then v101 and later |

- **One guide per major version.** A minor breaking version (v100 → v101) never gets its own guide: there will never be a v101 guide. Its items go into the v100 guide.
- **Each item names its version.** The frontmatter has `introducedIn: v101`, and the title, the `#` heading and the entry in the guide's list start with `v101: `. A page holds the changes of one version, so a v101 change to `BAlert` is a new page, `v100/components/balert-v101.md` with the id `v101-balert`, not a new row on the v100 page.
- **Each guide describes its own version only.** The v1 guide uses the v1 API in its text and examples, and links to the published v1 docs. Those links move to `/v1/` once [the docs of more than one version are published](./BOOTSTRAP_V6_MIGRATION.md#post-migration-publish-the-docs-of-more-than-one-version). Don't update it to a newer API. Its examples are in `v1/snippets/`, which is not type-checked, linted or rendered, because they would not run on a newer version.
- **Ids are unique across guides.** Ids of the v1 guide have no prefix. All others start with their version (`v100-balert`). Component pages link to their item by id (`migrationGuide` in the frontmatter).
- The **Migrate** button in the navbar opens the newest guide. Its entry page starts with an alert that links to the v1 guide.

`apps/docs/src/utils/migrationGuide.ts` lists the guides. `apps/docs/tests/migration-guide.test.ts` checks the folders, prefixes, ids and lists.

## The skills

- One skill per major version, with the version in its name: `skills/bootstrap-vue-next-v1` and `skills/bootstrap-vue-next-v100`.
- A minor breaking version is a **step** in the skill of its major version, with its own folder:

  ```text
  skills/bootstrap-vue-next-v100/skills/bootstrap-vue-next-v100-migration/
    SKILL.md            ← checks the versions and picks the steps
    references/
      v1-to-v100/
      v100-to-v101/     ← added with v101
  ```

- `SKILL.md` sends v1 → v100 to the first folder, v100 → v101 to the second, and v1 → v101 to both, in order.

**Why one skill with a folder per step, and not one skill per step?** An agent picks a skill by its description. Two skills for almost the same job compete, and going from v1 to v101 would need both. With one skill, the version check is in one place, and the agent loads only the folders it needs.

## Checking the skill

The v100 skill has not been tried on a real app yet. Before the release it is tested on our own docs: an agent migrates the v1 docs from `main` with only the skill, and the result is compared with the v100 docs. See [the plan](./BOOTSTRAP_V6_MIGRATION.md#post-migration-verify-the-migration-guide-and-skill-on-the-docs).

## Adding a breaking change

1. Add the row to the ledger ([`BOOTSTRAP_V6_BREAKING_CHANGES.md`](./BOOTSTRAP_V6_BREAKING_CHANGES.md) until v100 is released).
2. Add the change to the page in `apps/docs/src/docs/migration-guide/v100/`. For a new page, also add it to the list in `index.md`.
3. Run `node skills/bootstrap-vue-next-v100/sync-guide.mts`, which copies the guide into the skill.
4. For the first change of a new version such as v101, also add its step to the table in `SKILL.md`, and change the text in `v100/index.md` and `SKILL.md` that says there are no later items yet.
