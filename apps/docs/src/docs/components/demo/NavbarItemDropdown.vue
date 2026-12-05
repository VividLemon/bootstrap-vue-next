<template>
  <!-- #region template -->
  <BNavbar data-bs-theme="dark" :color="{ theme: 'inverse' }">
    <BNavbarNav>
      <BNavItem href="#navbar-item-dropdown">Home</BNavItem>
      <BNavItemMenu text="Lang" placement="bottom-end">
        <BMenuItem>EN</BMenuItem>
        <BMenuItem>ES</BMenuItem>
        <BMenuItem>RU</BMenuItem>
        <BMenuItem>FA</BMenuItem>
      </BNavItemMenu>
      <BNavItemMenu text="User" placement="bottom-end">
        <BMenuItem>Account</BMenuItem>
        <BMenuItem>Settings</BMenuItem>
      </BNavItemMenu>
    </BNavbarNav>
  </BNavbar>
  <!-- #endregion template -->
</template>
