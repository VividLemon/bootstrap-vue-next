<template>
  <!-- #region template -->
  <BContainer>
    <BRow>
      <BCol :cols="{ xs: 9 }" class="border">.col-9</BCol>
      <BCol :cols="{ xs: 4 }" class="border">
        .col-4<br />Since 9 + 4 = 13 &gt; 12, this 4-column-wide div gets wrapped onto a new line as
        one contiguous unit.
      </BCol>
      <BCol :cols="{ xs: 6 }" class="border"
        >.col-6<br />Subsequent columns continue along the new line.</BCol
      >
    </BRow>
  </BContainer>
  <!-- #endregion template -->
</template>
