<template>
  <BContainer fluid>
    <BRow>
      <BCol>
        <BFormField v-slot="{ props }" label="Country">
          <BCombobox v-bind="props" v-model="country" :options="countries" placeholder="Pick one" />
        </BFormField>
        <p>Value: {{ country }}</p>
        <BFormField v-slot="{ props }" label="Countries (button, search)">
          <BCombobox
            v-bind="props"
            v-model="visited"
            button
            search
            multiple
            :options="countries"
            placeholder="Select countries…"
          />
        </BFormField>
        <p>Value: {{ visited }}</p>
        <BFormField
          v-slot="{ props }"
          label="Chips"
          :state="state"
          invalid-feedback="Add between 2 and 5 chips"
          description="Type a value and press Enter, or separate values with a comma"
        >
          <BCombobox
            v-bind="props"
            v-model="chips"
            multiple
            allow-custom
            separator=","
            :max-items="5"
            :state="state"
            name="chips"
            placeholder="Add a chip..."
            @add="onAdd"
          />
        </BFormField>
        <p>Value: {{ chips }}</p>
        <div class="d-flex flex-wrap gap-2">
          <BChip>Plain</BChip>
          <BChip active>Active</BChip>
          <BChip :color="{ theme: 'success' }" dismissible value="Dismissible" @remove="onRemove" />
          <BChip disabled>Disabled</BChip>
        </div>
      </BCol>
    </BRow>
  </BContainer>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import type { BvEvent } from 'bootstrap-vue-next'

const countries = [
  { value: 'us', text: 'United States' },
  { value: 'ca', text: 'Canada' },
  { value: 'mx', text: 'México' },
  { value: 'fr', text: 'France', disabled: true },
]
const country = ref<string | null>(null)
const visited = ref<string[]>([])
const chips = ref<string[]>(['apple', 'orange'])
const state = computed(() => chips.value.length >= 2 && chips.value.length <= 5)

const onAdd = (chip: string, event: BvEvent) => {
  // Only letters
  if (!/^[a-z]+$/i.test(chip)) event.preventDefault()
}
const onRemove = (chip: string | undefined) => {
  console.log('remove', chip)
}
</script>
