<template>
  <div>
    <BFormInput v-model="filter" class="mb-3" placeholder="Filter" aria-label="Filter" />
    <BTable
      v-model:selected-items="selected"
      :items="items"
      :fields="fields"
      :filter="filter"
      :per-page="2"
      :current-page="page"
      selectable
      no-select-on-click
    >
      <template #head(selected)="{ allRowsSelected, selectAllRows, clearSelected }">
        <BFormCheckbox
          plain
          aria-label="Select all rows"
          :model-value="allRowsSelected"
          :indeterminate="!allRowsSelected && selected.length > 0"
          @update:model-value="allRowsSelected ? clearSelected() : selectAllRows()"
        />
      </template>
      <template #cell(selected)="{ item, rowSelected, selectRow, unselectRow }">
        <BFormCheckbox
          plain
          :aria-label="`Select ${item.name}`"
          :model-value="rowSelected"
          @update:model-value="rowSelected ? unselectRow() : selectRow()"
        />
      </template>
    </BTable>
    <BPagination v-model="page" :total-rows="items.length" :per-page="2" />
    <p>Selected: {{ selected.map((item) => item.name).join(', ') }}</p>
  </div>
</template>

<script setup lang="ts">
import { ref, shallowRef } from 'vue'

const fields = [{ key: 'selected', label: 'Selected' }, 'name', 'age']
interface Person {
  name: string
  age: number
}

const items: Person[] = [
  { name: 'Dickerson', age: 40 },
  { name: 'Larsen', age: 21 },
  { name: 'Geneva', age: 89 },
  { name: 'Jami', age: 38 },
]

const filter = ref('')
const page = ref(1)
const selected = shallowRef<Person[]>([])
</script>
