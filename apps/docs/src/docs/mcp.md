---
title: MCP Server
description: The BootstrapVueNext MCP server is replaced by agent skills.
---

The `@bootstrap-vue-next/mcp` package is no longer maintained and gets no further releases. Remove it from your AI editor or assistant configuration.

Agent skills replace it. They guide coding agents through a migration. Install the one you need:

```bash
# BootstrapVue → BootstrapVueNext v1
npx skills add bootstrap-vue-next/bootstrap-vue-next --skill bootstrap-vue-next-v1-migration

# BootstrapVueNext v1 → v100
npx skills add bootstrap-vue-next/bootstrap-vue-next --skill bootstrap-vue-next-v100-migration
```

See the [skills README](https://github.com/bootstrap-vue-next/bootstrap-vue-next/blob/main/skills/README.md) for other ways to install them, or read the [v1](/docs/migration-guide/v1/) or [v100](/docs/migration-guide/v100/) migration guide yourself.
