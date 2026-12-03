<template>
  <BButtonGroup class="me-2">
    <BButton
      variant="outline"
      :color="{ theme: 'info' }"
      :disabled="!actionsReady"
      @click="onCopyClick"
    >
      {{ copied ? 'Copied as Markdown' : 'Copy as Markdown' }}
    </BButton>
    <BMenu placement="bottom-end" reference="parent" :disabled="!actionsReady">
      <template #activator="{ props }">
        <BButton
          v-bind="props"
          variant="outline"
          :color="{ theme: 'info' }"
          :disabled="!actionsReady"
          class="menu-toggle-split"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="16"
            height="16"
            fill="currentColor"
            viewBox="0 0 16 16"
            aria-hidden="true"
          >
            <path
              fill-rule="evenodd"
              d="M3.646 9.146a.5.5 0 0 1 .708 0L8 12.793l3.646-3.647a.5.5 0 0 1 .708.708l-4 4a.5.5 0 0 1-.708 0l-4-4a.5.5 0 0 1 0-.708m0-2.292a.5.5 0 0 0 .708 0L8 3.207l3.646 3.647a.5.5 0 0 0 .708-.708l-4-4a.5.5 0 0 0-.708 0l-4 4a.5.5 0 0 0 0 .708"
            />
          </svg>
          <span class="visually-hidden">More markdown actions</span>
        </BButton>
      </template>

      <BMenuItem :disabled="!actionsReady" @click="onDownloadClick"> Download Markdown </BMenuItem>
      <BMenuItem :disabled="!actionsReady" @click="onViewClick"> View as Markdown </BMenuItem>
      <BMenuDivider />
      <BMenuItem
        v-for="provider in aiProviders"
        :key="provider.name"
        :disabled="!actionsReady"
        @click="onOpenInAI(provider)"
      >
        Open in {{ provider.name }}
      </BMenuItem>
    </BMenu>
  </BButtonGroup>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import {
  defaultAiProviders,
  useCopyOrDownloadAsMarkdownButtons,
} from 'vitepress-plugin-llms/vitepress-components'

const supportedAiProviderNames = new Set(['ChatGPT', 'Claude'])

const aiProviders = defaultAiProviders.filter(({ name }) => supportedAiProviderNames.has(name))

const { copied, copyAsMarkdown, downloadMarkdown, markdownPageURL, openInAI, viewAsMarkdown } =
  useCopyOrDownloadAsMarkdownButtons({
    aiProviders,
  })

const isMounted = ref(false)

const actionsReady = computed(() => isMounted.value && Boolean(markdownPageURL.value))

const onCopyClick = async () => {
  if (!actionsReady.value) return
  await copyAsMarkdown()
}

const onDownloadClick = async () => {
  if (!actionsReady.value) return
  await downloadMarkdown()
}

const onViewClick = () => {
  if (!actionsReady.value) return
  viewAsMarkdown()
}

const onOpenInAI = (provider: Parameters<typeof openInAI>[0]) => {
  if (!actionsReady.value) return
  openInAI(provider)
}

onMounted(() => {
  isMounted.value = true
})
</script>
