<template>
  <!-- #region template -->
  <BNavbar :color="{ bg: '1' }">
    <BNavbarBrand href="#navbar-item-menu">Navbar</BNavbarBrand>
    <BNavbarNav>
      <BNavItem href="#navbar-item-menu" active aria-current="page">Home</BNavItem>
      <BNavItemMenu text="Menu">
        <BMenuItem href="#navbar-item-menu">Action</BMenuItem>
        <BMenuItem href="#navbar-item-menu">Another action</BMenuItem>
        <BSubmenu text="More">
          <BMenuItem href="#navbar-item-menu">Nested action</BMenuItem>
          <BMenuItem href="#navbar-item-menu">Another nested action</BMenuItem>
        </BSubmenu>
        <BMenuDivider />
        <BMenuItem href="#navbar-item-menu">Something else here</BMenuItem>
      </BNavItemMenu>
    </BNavbarNav>
    <BNavbarNav class="ms-auto">
      <BNavItemMenu placement="bottom-end">
        <!-- Using the 'button-content' slot -->
        <template #button-content>
          <em>User</em>
        </template>
        <BMenuItem href="#navbar-item-menu">Profile</BMenuItem>
        <BMenuItem href="#navbar-item-menu">Sign out</BMenuItem>
      </BNavItemMenu>
    </BNavbarNav>
  </BNavbar>
  <!-- #endregion template -->
</template>
