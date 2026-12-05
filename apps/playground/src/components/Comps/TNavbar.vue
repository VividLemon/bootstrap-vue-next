<template>
  <div class="vstack gap-3">
    <!-- Always collapsed: the toggle opens a collapse -->
    <BNavbar :expand="false" :color="{ bg: 'subtle-info' }">
      <BNavbarBrand href="#">NavBar</BNavbarBrand>

      <BNavbarToggle target="nav-collapse" />

      <BCollapse id="nav-collapse" class="w-100">
        <BNavbarNav>
          <BNavItem href="#" active aria-current="page">Link</BNavItem>
          <BNavItem href="#" disabled>Disabled</BNavItem>
          <BNavForm role="search" :form-attrs="{ class: 'hstack gap-2' }">
            <BFormInput size="sm" placeholder="Search" aria-label="Search" />
            <BButton size="sm" type="submit">Search</BButton>
          </BNavForm>

          <BNavItemDropdown text="Lang" placement="bottom-end">
            <BMenuItem href="#">EN</BMenuItem>
            <BMenuItem href="#">ES</BMenuItem>
            <BMenuItem href="#">RU</BMenuItem>
            <BMenuItem href="#">FA</BMenuItem>
          </BNavItemDropdown>

          <BNavItemDropdown placement="bottom-end">
            <!-- Using the 'button-content' slot -->
            <template #button-content>
              <em>User</em>
            </template>
            <BMenuItem href="#">Profile</BMenuItem>
            <BMenuItem href="#">Sign Out</BMenuItem>
          </BNavItemDropdown>
        </BNavbarNav>
      </BCollapse>
    </BNavbar>

    <!-- `expand` is a container query on the navbar's own width -->
    <BNavbar
      v-for="width in ['100%', '700px', '400px']"
      :key="width"
      expand="md"
      :color="{ bg: '1' }"
      :style="{ maxWidth: width }"
    >
      <BNavbarBrand href="#">md, {{ width }}</BNavbarBrand>
      <BNavbarNav>
        <BNavItem href="#" active aria-current="page">Home</BNavItem>
        <BNavItem href="#">Features</BNavItem>
      </BNavbarNav>
    </BNavbar>

    <BNavbar translucent data-bs-theme="dark" :color="{ bg: 'primary' }">
      <BNavbarBrand href="#">Translucent</BNavbarBrand>
      <BNavbarNav>
        <BNavText>Navbar text</BNavText>
      </BNavbarNav>
    </BNavbar>
  </div>
</template>
