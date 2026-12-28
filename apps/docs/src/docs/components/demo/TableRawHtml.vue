<template>
  <div>
    <BTable :items="items">
      <template #cell(html)="data">
        <!-- eslint-disable vue/no-v-html -->
        <span v-html="data.value" />
      </template>
    </BTable>
  </div>
</template>

<script setup lang="ts">
// as const for security reasons: rendered with v-html
const items = [
  {
    text: 'This is <i>escaped</i> content',
    html: 'This is <i>raw <strong>HTML</strong></i> <span style="color:red">content</span>',
  },
] as const
</script>
