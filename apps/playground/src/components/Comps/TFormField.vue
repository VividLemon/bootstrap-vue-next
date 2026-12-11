<template>
  <BContainer fluid>
    <BRow>
      <BCol>
        <h4 class="mt-2 mb-3">Linked through props</h4>
        <BFormField
          v-slot="{ props }"
          label="Tags validation example"
          :state="tagsState"
          invalid-feedback="You must provide at least 3 tags and no more than 8"
          description="Tags must be 3 to 5 characters in length and all lower case."
        >
          <BCombobox
            v-bind="props"
            v-model="value"
            multiple
            allow-custom
            create-on-blur
            :state="tagsState"
            separator=" "
            name="tag-names"
            @add="onAdd"
          />
        </BFormField>
        <p class="mt-2">Value: {{ value }}</p>
      </BCol>
    </BRow>
    <BRow>
      <BCol>
        <h4 class="mt-4 mb-3">label-for and a visually hidden label</h4>
        <BFormField
          v-slot="{ props }"
          label="Enter your name"
          label-for="input-1"
          valid-feedback="Thank you!"
          :state="nameState"
          label-visually-hidden
        >
          <BFormInput v-bind="props" v-model="name" :state="nameState" trim />
        </BFormField>
      </BCol>
    </BRow>
    <BRow>
      <BCol>
        <h4 class="mt-4 mb-3">BFormGroup</h4>
        <BFormGroup label="Shipping method" description="Choose your preferred shipping speed.">
          <BFormRadio v-model="shipping" name="shipping" value="standard">Standard</BFormRadio>
          <BFormRadio v-model="shipping" name="shipping" value="express">Express</BFormRadio>
        </BFormGroup>
        <BFormGroup class="mt-3" label="Address">
          <BFormField v-slot="{ props }" label="Street">
            <BFormInput v-bind="props" />
          </BFormField>
          <BFormField v-slot="{ props }" label="City">
            <BFormInput v-bind="props" />
          </BFormField>
        </BFormGroup>
      </BCol>
    </BRow>
  </BContainer>
</template>

<script setup lang="ts">
import type { BvEvent } from 'bootstrap-vue-next'
import { computed, ref } from 'vue'

const value = ref(['apple', 'orange'])
const tagsState = computed(() => value.value.length > 2 && value.value.length < 9)

const onAdd = (tag: string, event: BvEvent) => {
  if (!(tag === tag.toLowerCase() && tag.length > 2 && tag.length < 6)) event.preventDefault()
}

const name = ref('')
const nameState = computed(() => (name.value === '' ? null : name.value.length >= 2))

const shipping = ref('standard')
</script>
