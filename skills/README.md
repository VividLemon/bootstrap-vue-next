# BootstrapVueNext agent skills

[Agent skills](https://agentskills.io) published by this project. A skill is a folder with a
`SKILL.md` and supporting files that coding agents (Claude Code, Codex, Copilot, Cursor and others)
load when a task matches it.

The skills here are for people **using** BootstrapVueNext. The skills that help contributors work on
this repository live in `.agents/skills/` and are installed from other projects.

## Skill sets

Each `bootstrap-vue-next-v<major>` folder in `skills/` is the **skill set** for reaching one major version.
Each set is also a Claude Code plugin, so it installs as a unit.

| Skill set | Migration path | Status |
| --- | --- | --- |
| [`bootstrap-vue-next-v1`](./bootstrap-vue-next-v1/) | BootstrapVue (Vue 2, Bootstrap 4) → BootstrapVueNext **v1** (Vue 3, Bootstrap 5) | Available. Verified against bootstrap-vue 2.23.1 and bootstrap-vue-next 1.2.4 |
| [`bootstrap-vue-next-v100`](./bootstrap-vue-next-v100/) | BootstrapVueNext v1 (Bootstrap 5) → **v100** (Bootstrap 6), then v100 → v101 and later | In development until v100 is released. Not tried on a real app yet |

The sets don't overlap. To go from BootstrapVue to v100, use `bootstrap-vue-next-v1` first, then
`bootstrap-vue-next-v100`.

### Versions

- The name of a skill set and of its skill has the major version they lead to.
- A minor breaking version, such as v101, never gets its own skill set. It is a step in the set of its major version,
  v100, with its own folder: `references/v100-to-v101/`.
- `SKILL.md` checks the installed and the wanted version, and names the folders to read. Going from v1 to v101 reads
  `v1-to-v100/` and then `v100-to-v101/`. Going from v100 to v101 reads only the second.

## Install

With the [`skills` CLI](https://skills.sh) (Claude Code, Codex, Copilot, Cursor and other agents):

```bash
npx skills add bootstrap-vue-next/bootstrap-vue-next --skill bootstrap-vue-next-v1-migration
```

Use `bootstrap-vue-next-v100-migration` to upgrade from v1 to v100. `--skill` picks that skill only.
Without it, the CLI also lists the contributor skills in this repository's `.agents/skills/`, which
aren't meant for app projects.

With Claude Code's plugin marketplace:

```bash
claude plugin marketplace add bootstrap-vue-next/bootstrap-vue-next
claude plugin install bootstrap-vue-next-v1@bootstrap-vue-next
```

On Claude Code 2.1.275 or later, one command inside a session does both:

```text
/plugin install bootstrap-vue-next-v1 --marketplace bootstrap-vue-next/bootstrap-vue-next
```

Both install from the repository's default branch (`main`).

## Layout

```text
.claude-plugin/marketplace.json        ← lists every skill set as a plugin
skills/
  bootstrap-vue-next-v<major>/         ← one major version; a Claude Code plugin root
    .claude-plugin/plugin.json
    skills/
      bootstrap-vue-next-v<major>-migration/
        SKILL.md                       ← checks the versions and picks the steps
        references/                    ← from v100 on, one folder per step (v1-to-v100/, v100-to-v101/)
```

To add a skill set for a new major version, create its folder in this shape and add an entry for it to
`.claude-plugin/marketplace.json`.

## Maintenance

An installed skill only gets its own folder, so it can't read the docs. Each skill holds a copy of the guide:

- **v100**: `references/` is generated from `apps/docs/src/docs/migration-guide/v100/`. After you change a page there, run
  `node skills/bootstrap-vue-next-v100/sync-guide.mts`. A page with `introducedIn: v101` goes to `references/v100-to-v101/`.
  Add the row for a new step to the table in `SKILL.md` by hand. A docs test fails when the copy is out of date or a step is
  missing from `SKILL.md`.
- **v1**: `references/upstream-guide/` is a copy of the v1 guide (`apps/docs/src/docs/migration-guide/v1/`) at the time the
  skill was written. Update it by hand.
