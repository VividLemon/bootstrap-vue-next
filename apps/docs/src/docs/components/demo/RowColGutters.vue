<template>
  <!-- #region template -->
  <BContainer>
    <BRow :cols="{ xs: 2, md: 4 }" :gutter-x="{ xs: 3 }" :gutter-y="{ xs: 3 }">
      <BCol v-for="i in 8" :key="i">
        <div class="p-3 border bg-1">Row column {{ i }}</div>
      </BCol>
    </BRow>
  </BContainer>
  <!-- #endregion template -->
</template>
