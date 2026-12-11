<template>
  <BFormField v-slot="{ props }" label="Role">
    <BCombobox v-bind="props" v-model="role" :options="roles" placeholder="Pick a role" />
  </BFormField>
  <BFormField v-slot="{ props }" label="Priority" class="mt-3">
    <BCombobox v-bind="props" v-model="priority" :options="priorities" placeholder="Priority">
      <template #option="{ option }">
        <svg
          class="menu-item-icon"
          xmlns="http://www.w3.org/2000/svg"
          width="16"
          height="16"
          viewBox="0 0 16 16"
          aria-hidden="true"
        >
          <circle cx="8" cy="8" r="6" :fill="colors[option.value as Priority]" />
        </svg>
        <span class="menu-item-content">
          <span>{{ option.text }}</span>
          <small class="menu-item-description">{{ option.description }}</small>
        </span>
      </template>
    </BCombobox>
  </BFormField>
</template>

<script setup lang="ts">
import { ref } from 'vue'

type Priority = 'low' | 'medium' | 'high'

const roles = [
  { value: 'admin', text: 'Admin', description: 'Full access to all resources' },
  { value: 'editor', text: 'Editor', description: 'Can edit content' },
  { value: 'viewer', text: 'Viewer', description: 'Read-only access' },
]
const priorities = [
  { value: 'low', text: 'Low', description: 'Whenever there is time' },
  { value: 'medium', text: 'Medium', description: 'This week' },
  { value: 'high', text: 'High', description: 'Today' },
] as const
const colors: Record<Priority, string> = {
  low: 'var(--bs-success-bg)',
  medium: 'var(--bs-warning-bg)',
  high: 'var(--bs-danger-bg)',
}
const role = ref<string | null>('editor')
const priority = ref<Priority | null>(null)
</script>
