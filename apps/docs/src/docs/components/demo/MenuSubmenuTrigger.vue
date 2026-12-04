<template>
  <!-- #region template -->
  <div class="d-flex flex-wrap gap-2">
    <BMenu text="Hover or click">
      <BSubmenu text="Submenu">
        <BMenuItem>Action</BMenuItem>
      </BSubmenu>
    </BMenu>
    <BMenu text="Click only" submenu-triggers="click">
      <BSubmenu text="Submenu">
        <BMenuItem>Action</BMenuItem>
      </BSubmenu>
    </BMenu>
    <BMenu
      text="Hover, slow close"
      submenu-triggers="hover"
      :submenu-delay="{ show: 0, hide: 500 }"
    >
      <BSubmenu text="Submenu">
        <BMenuItem>Action</BMenuItem>
      </BSubmenu>
    </BMenu>
  </div>
  <!-- #endregion template -->
</template>
