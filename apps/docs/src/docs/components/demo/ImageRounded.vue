<template>
  <div class="d-flex gap-2">
    <BImg v-bind="mainProps" alt="Rounded image" />
    <BImg v-bind="mainProps" rounded alt="Rounded image" />
    <BImg v-bind="mainProps" :rounded-sides="{ top: true }" alt="Top-rounded image" />
    <BImg v-bind="mainProps" :rounded-sides="{ end: true }" alt="Right-rounded image" />
    <BImg v-bind="mainProps" :rounded-sides="{ bottom: true }" alt="Bottom-rounded image" />
    <BImg v-bind="mainProps" :rounded-sides="{ start: true }" alt="Left-rounded image" />
    <BImg v-bind="mainProps" :rounded="9" alt="Rounded image, step 9" />
    <BImg v-bind="mainProps" rounded="circle" alt="Circle image" />
    <BImg v-bind="mainProps" rounded="0" alt="Not rounded image" />
  </div>
</template>

<script setup lang="ts">
const mainProps = {
  blank: true,
  blankColor: '#777',
  width: 75,
  height: 75,
  class: 'm1',
}
</script>
