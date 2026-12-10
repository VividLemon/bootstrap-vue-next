<template>
  <div>
    <BButton :color="{ theme: 'danger' }" @click="open = !open">Delete project</BButton>

    <!-- Cancel gets the focus, so a stray Enter doesn't delete anything -->
    <BDialog v-model="open" title="Delete this project?" focus="cancel">
      <p>The project and its files are removed for good.</p>
      <template #footer>
        <BDialogActions ok-title="Delete" :ok-attrs="{ color: { theme: 'danger' } }" />
      </template>
    </BDialog>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const open = ref(false)
</script>
