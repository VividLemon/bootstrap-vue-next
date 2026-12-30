<template>
  <div>
    <BFormDatalist :options="users" :fields="{ value: 'id', text: 'name', disabled: 'inactive' }">
      <template #input="{ props }">
        <BFormInput v-model="selectedUserId" v-bind="props" placeholder="Type to search users..." />
      </template>
    </BFormDatalist>
    <div class="mt-3">Selected user ID: <strong>{{ selectedUserId }}</strong></div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

interface User {
  id: number
  name: string
  inactive?: boolean
}

const users: User[] = [
  { id: 1, name: 'Alice Smith' },
  { id: 2, name: 'Bob Johnson' },
  { id: 3, name: 'Charlie Brown', inactive: true },
  { id: 4, name: 'David Wilson' },
]

// TypeScript knows selectedUserId is a number (matching the id field type)
const selectedUserId = ref<number>()
</script>
