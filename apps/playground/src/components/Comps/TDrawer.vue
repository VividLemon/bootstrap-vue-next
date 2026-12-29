<template>
  <BContainer fluid>
    <BRow class="mb-3 g-2">
      <BCol :cols="{ xs: 'auto' }">
        <BFormSelect v-model="placement" :options="placements" />
      </BCol>
      <BCol :cols="{ xs: 'auto' }">
        <BFormSelect v-model="backdrop" :options="backdrops" />
      </BCol>
      <BCol :cols="{ xs: 'auto' }" class="d-flex gap-3 align-items-center">
        <BFormCheckbox v-model="scroll">scroll</BFormCheckbox>
        <BFormCheckbox v-model="keyboard">keyboard</BFormCheckbox>
        <BFormCheckbox v-model="sheet">sheet</BFormCheckbox>
        <BFormCheckbox v-model="translucent">translucent</BFormCheckbox>
        <BFormCheckbox v-model="noTransition">no-transition</BFormCheckbox>
      </BCol>
      <BCol :cols="{ xs: 'auto' }">
        <BButton @click="show = !show">Toggle drawer</BButton>
      </BCol>
    </BRow>

    <BDrawer
      v-model="show"
      title="Drawer"
      :placement="placement"
      :backdrop="backdrop"
      :scroll="scroll"
      :keyboard="keyboard"
      :sheet="sheet"
      :translucent="translucent"
      :no-transition="noTransition"
      @hide="lastTrigger = $event.trigger"
    >
      <p>Last hide trigger: {{ lastTrigger ?? 'none' }}</p>
      <BFormInput placeholder="Focus me" />
      <template #footer="{ hide }">
        <BButton @click="hide('close')">Close</BButton>
      </template>
    </BDrawer>

    <h5 class="mt-4">Responsive (inline at lg and above)</h5>
    <BButton class="lg:d-none mb-2" @click="responsiveShow = true">Show responsive drawer</BButton>
    <BDrawer
      v-model="responsiveShow"
      responsive="lg"
      title="Responsive"
      :body-attrs="{ class: 'gap-3' }"
    >
      <BLink href="#">One</BLink>
      <BLink href="#">Two</BLink>
      <BLink href="#">Three</BLink>
    </BDrawer>
    <p>v-model: {{ responsiveShow }}</p>
  </BContainer>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import type { DrawerPlacement } from 'bootstrap-vue-next'

const placements: DrawerPlacement[] = ['start', 'end', 'top', 'bottom', 'fullscreen']
const backdrops = [
  { value: true, text: 'backdrop: true' },
  { value: 'static', text: "backdrop: 'static'" },
  { value: false, text: 'backdrop: false' },
] as const

const show = ref(false)
const responsiveShow = ref(false)
const placement = ref<DrawerPlacement>('start')
const backdrop = ref<boolean | 'static'>(true)
const scroll = ref(false)
const keyboard = ref(true)
const sheet = ref(false)
const translucent = ref(false)
const noTransition = ref(false)
const lastTrigger = ref<string | null>()
</script>
