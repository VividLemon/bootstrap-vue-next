<template>
  <!-- #region template -->
  <div class="d-flex flex-wrap gap-2">
    <BMenu text="Offset 20" :offset="20">
      <BMenuItem>Action</BMenuItem>
      <BMenuItem>Another action</BMenuItem>
    </BMenu>
    <BMenu text="Offset { mainAxis: 20, crossAxis: 10 }" :offset="{ mainAxis: 20, crossAxis: 10 }">
      <BMenuItem>Action</BMenuItem>
      <BMenuItem>Another action</BMenuItem>
    </BMenu>
  </div>
  <!-- #endregion template -->
</template>
