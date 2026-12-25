<template>
  <BNav ref="nav" pills class="mb-2">
    <BNavItem
      href="#spy-menu-intro"
      :active="activeIds.includes('spy-menu-intro')"
      :link-attrs="{ 'aria-current': current === 'spy-menu-intro' ? 'location' : undefined }"
    >
      Introduction
    </BNavItem>
    <!-- The toggle has no section, so `activeIds` cannot name it -->
    <BNavItemMenu
      id="spy-menu-toggle"
      text="Chapters"
      :toggle-attrs="{ class: { active: isMenuActive } }"
    >
      <BMenuItem
        v-for="chapter in chapters"
        :key="chapter.id"
        :href="`#${chapter.id}`"
        :active="activeIds.includes(chapter.id)"
      >
        {{ chapter.title }}
      </BMenuItem>
    </BNavItemMenu>
  </BNav>
  <div
    ref="content"
    class="border rounded p-3"
    style="height: 250px; overflow-y: auto"
    tabindex="0"
  >
    <h4 id="spy-menu-intro">Introduction</h4>
    <p v-for="i in 4" :key="i">{{ loremText }}</p>
    <template v-for="chapter in chapters" :key="chapter.id">
      <h4 :id="chapter.id">{{ chapter.title }}</h4>
      <p v-for="i in 4" :key="i">{{ loremText }}</p>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, useTemplateRef } from 'vue'
import { useScrollspy } from 'bootstrap-vue-next/composables/useScrollspy'

const loremText =
  'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.'

const chapters = [
  { id: 'spy-menu-1', title: 'Chapter 1' },
  { id: 'spy-menu-2', title: 'Chapter 2' },
]

const content = useTemplateRef('content')
const nav = useTemplateRef('nav')

const { current, activeIds, activeLinks } = useScrollspy(content, nav)

const isMenuActive = computed(() => activeLinks.value.some((link) => link.id === 'spy-menu-toggle'))
</script>
