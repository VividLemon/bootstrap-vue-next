<template>
  <!-- #region template -->
  <BMenu text="Long labels">
    <BMenuItem>
      A menu item with a label that is far longer than the space beside the toggle usually allows
    </BMenuItem>
    <BMenuItem v-for="n in 30" :key="n">Item {{ n }}</BMenuItem>
  </BMenu>
  <!-- #endregion template -->
</template>
