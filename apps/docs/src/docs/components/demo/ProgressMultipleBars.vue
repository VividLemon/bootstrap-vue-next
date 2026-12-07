<template>
  <!-- #region template -->
  <BProgress>
    <BProgressBar :value="15" aria-label="Segment one" />
    <BProgressBar :value="30" aria-label="Segment two" :color="{ theme: 'success' }" />
    <BProgressBar :value="20" aria-label="Segment three" :color="{ theme: 'info' }" />
  </BProgress>
  <!-- #endregion template -->
</template>
