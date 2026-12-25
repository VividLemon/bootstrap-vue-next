<template>
  <!-- #region template -->
  <BCollapse id="my-collapse">
    <template #header="{ visible, props }">
      <BButton v-bind="props" :color="{ theme: 'primary' }">
        <span>{{ visible ? 'Close' : 'Open' }}</span> My Collapse
      </BButton>
    </template>
    <!-- Content here -->
    <div class="mt-2">This is data that is being collapsed</div>
  </BCollapse>
  <!-- #endregion template -->
</template>
