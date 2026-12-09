<template>
  <!-- #region template -->
  <div class="d-flex flex-wrap gap-2">
    <BMenu text="Dark menu" :menu-attrs="{ 'data-bs-theme': 'dark' }">
      <BMenuItem active>Active</BMenuItem>
      <BMenuItem>Action</BMenuItem>
      <BMenuItem disabled>Disabled</BMenuItem>
      <BMenuDivider />
      <BMenuItem>Separated item</BMenuItem>
    </BMenu>
    <div data-bs-theme="dark">
      <BMenu text="Dark toggle and menu">
        <BMenuItem>Action</BMenuItem>
        <BMenuItem>Another action</BMenuItem>
      </BMenu>
    </div>
  </div>
  <!-- #endregion template -->
</template>
