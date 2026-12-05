<template>
  <!-- #region template -->
  <BNav pills>
    <BNavItem active href="#nav-menu">Active</BNavItem>
    <BNavItem href="#nav-menu">Link</BNavItem>
    <BNavItemMenu
      id="my-nav-menu"
      text="Menu"
      class="ms-auto"
      :toggle-attrs="{ class: 'nav-link-custom' }"
      placement="bottom-end"
    >
      <BMenuItem>One</BMenuItem>
      <BMenuItem>Two</BMenuItem>
      <BSubmenu text="More">
        <BMenuItem>Three</BMenuItem>
        <BMenuItem>Four</BMenuItem>
      </BSubmenu>
      <BMenuDivider />
      <BMenuItem>Five</BMenuItem>
    </BNavItemMenu>
  </BNav>
  <!-- #endregion template -->
</template>
