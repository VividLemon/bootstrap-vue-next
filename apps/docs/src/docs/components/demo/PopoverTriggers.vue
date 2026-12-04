<template>
  <div class="d-flex flex-wrap gap-2">
    <!-- Default: Hover + Focus -->
    <BPopover>
      <template #activator="{ props }">
        <BButton v-bind="props" :color="{ theme: 'secondary' }">Default (hover/focus)</BButton>
      </template>
      Default triggers: hover and focus
    </BPopover>

    <!-- Click only -->
    <BPopover triggers="click">
      <template #activator="{ props }">
        <BButton v-bind="props" :color="{ theme: 'primary' }">Click Only</BButton>
      </template>
      Click to toggle
    </BPopover>

    <!-- Hover only -->
    <BPopover triggers="hover">
      <template #activator="{ props }">
        <BButton v-bind="props" :color="{ theme: 'success' }">Hover Only</BButton>
      </template>
      Hover to show (no focus)
    </BPopover>

    <!-- Focus only -->
    <BPopover triggers="focus">
      <template #activator="{ props }">
        <BButton v-bind="props" :color="{ theme: 'info' }">Focus Only</BButton>
      </template>
      Focus to show (no hover)
    </BPopover>

    <!-- Multiple triggers -->
    <BPopover :triggers="['click', 'hover', 'focus']">
      <template #activator="{ props }">
        <BButton v-bind="props" :color="{ theme: 'warning' }">All Triggers</BButton>
      </template>
      Click, hover, or focus
    </BPopover>

    <!-- Manual control -->
    <BPopover v-model="manualShow" :triggers="null">
      <template #activator="{ props }">
        <BButton v-bind="props" :color="{ theme: 'danger' }" @click="manualShow = !manualShow">
          Manual ({{ manualShow ? 'hide' : 'show' }})
        </BButton>
      </template>
      Controlled manually via v-model
    </BPopover>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const manualShow = ref(false)
</script>
