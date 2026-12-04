<template>
  <!-- #region template -->
  <div class="d-flex flex-wrap gap-2">
    <BMenu text="Hover or click">
      <BSubmenu text="Submenu">
        <BMenuItem>Action</BMenuItem>
      </BSubmenu>
    </BMenu>
    <BMenu text="Click only" submenu-trigger="click">
      <BSubmenu text="Submenu">
        <BMenuItem>Action</BMenuItem>
      </BSubmenu>
    </BMenu>
    <BMenu text="Hover, slow close" submenu-trigger="hover" :submenu-delay="500">
      <BSubmenu text="Submenu">
        <BMenuItem>Action</BMenuItem>
      </BSubmenu>
    </BMenu>
  </div>
  <!-- #endregion template -->
</template>
