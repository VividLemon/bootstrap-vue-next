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

          <BNavItemMenu text="Lang" placement="bottom-end">
            <BMenuItem href="#">EN</BMenuItem>
            <BMenuItem href="#">ES</BMenuItem>
            <BMenuItem href="#">RU</BMenuItem>
            <BMenuItem href="#">FA</BMenuItem>
          </BNavItemMenu>

          <BNavItemMenu placement="bottom-end">
            <!-- Using the 'button-content' slot -->
            <template #button-content>
              <em>User</em>
            </template>
            <BMenuItem href="#">Profile</BMenuItem>
            <BMenuItem href="#">Sign Out</BMenuItem>
          </BNavItemMenu>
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
      <BNavbarToggle />
      <BNavbarDrawer :title="`md, ${width}`">
        <BNavbarNav>
          <BNavItem href="#" active aria-current="page">Home</BNavItem>
          <BNavItem href="#">Features</BNavItem>
        </BNavbarNav>
      </BNavbarDrawer>
    </BNavbar>

    <!-- Resize the navbar with the drawer open: it closes once the navbar expands -->
    <div class="hstack gap-3 flex-wrap">
      <label class="hstack gap-2">
        Navbar width
        <input v-model.number="resizableWidth" type="range" min="300" max="1000" step="50" />
        {{ resizableWidth }}px
      </label>
      <BFormCheckbox v-model="preventResizeHide">Prevent the resize hide</BFormCheckbox>
      <span>Drawer open: {{ resizableOpen }}</span>
    </div>
    <BNavbar
      id="resizable-navbar"
      expand="md"
      :color="{ bg: '2' }"
      :style="{ width: `${resizableWidth}px` }"
    >
      <BNavbarBrand href="#">Resizable</BNavbarBrand>
      <BNavbarToggle />
      <BNavbarDrawer v-model="resizableOpen" title="Resizable" @hide="onResizableHide">
        <BNavbarNav class="me-auto">
          <BNavItem href="#" active aria-current="page">Home</BNavItem>
          <BNavItem href="#" @click="resizableOpen = false">Closes on click</BNavItem>
        </BNavbarNav>
        <BForm class="hstack gap-2" role="search" @submit.prevent>
          <BFormInput type="search" placeholder="Search" aria-label="Search" />
          <BButton type="submit">Search</BButton>
        </BForm>
      </BNavbarDrawer>
    </BNavbar>

    <!-- A BDrawer with its own id, toggled through `target` -->
    <BNavbar expand="lg" data-bs-theme="dark" :color="{ bg: 'black' }">
      <BNavbarBrand href="#">BDrawer, lg</BNavbarBrand>
      <BNavbarToggle target="playground-navbar-bdrawer" />
      <BDrawer id="playground-navbar-bdrawer" title="BDrawer" placement="start">
        <BNavbarNav>
          <BNavItem href="#">Home</BNavItem>
          <BNavItem href="#">Features</BNavItem>
        </BNavbarNav>
      </BDrawer>
    </BNavbar>

    <!-- Menus in an expanded navbar, light and dark: Floating UI positions them, no teleport -->
    <BNavbar
      v-for="theme in ['light', 'dark']"
      :key="theme"
      :data-bs-theme="theme"
      :color="{ bg: theme === 'dark' ? 'black' : '1' }"
    >
      <BNavbarBrand href="#">Menus ({{ theme }})</BNavbarBrand>
      <BNavbarNav>
        <BNavItem href="#" active aria-current="page">Home</BNavItem>
        <BNavItemMenu :id="`navbar-menu-${theme}`" text="Menu">
          <BMenuItem href="#">Action</BMenuItem>
          <BMenuItem href="#">Another action</BMenuItem>
          <BSubmenu text="More">
            <BMenuItem href="#">Nested</BMenuItem>
            <BMenuItem href="#">Nested 2</BMenuItem>
          </BSubmenu>
          <BMenuDivider />
          <BMenuItem href="#">Something else here</BMenuItem>
        </BNavItemMenu>
      </BNavbarNav>
      <BNavbarNav class="ms-auto">
        <BNavItemMenu :id="`navbar-user-${theme}`" text="User" placement="bottom-end">
          <BMenuItem href="#">Profile</BMenuItem>
          <BMenuItem href="#">Sign out</BMenuItem>
        </BNavItemMenu>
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

<script setup lang="ts">
import { ref } from 'vue'
import type { BvTriggerableEvent } from 'bootstrap-vue-next'

const resizableWidth = ref(500)
const resizableOpen = ref(false)
const preventResizeHide = ref(false)
const onResizableHide = (event: BvTriggerableEvent) => {
  if (preventResizeHide.value && event.trigger === 'resize') event.preventDefault()
}
</script>
