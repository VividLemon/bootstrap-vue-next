<template>
  <BContainer fluid>
    <BRow>
      <BCol>
        <h4 class="my-3">Nav with a menu</h4>
      </BCol>
    </BRow>
    <BRow>
      <BCol>
        <BNav pills>
          <BNavItem active>Active</BNavItem>
          <BNavItem>Link</BNavItem>
          <BNavItemMenu
            id="my-nav-menu"
            text="Menu"
            :toggle-attrs="{ class: 'nav-link-custom' }"
            placement="bottom-end"
            @shown="consoleLog('shown')"
          >
            <BMenuItem>One</BMenuItem>
            <BMenuItem>Two</BMenuItem>
            <BSubmenu text="More">
              <BMenuItem>Nested one</BMenuItem>
              <BMenuItem>Nested two</BMenuItem>
            </BSubmenu>
            <BMenuDivider />
            <BMenuItem>Three</BMenuItem>
          </BNavItemMenu>
        </BNav>
      </BCol>
    </BRow>
    <BRow>
      <BCol>
        <h4 class="m-2">Nav with a menu and a custom Button Icon</h4>
      </BCol>
    </BRow>
    <BRow>
      <BCol>
        <BNav pills>
          <BNavItem active>Active</BNavItem>
          <BNavItem>Link</BNavItem>
          <BNavItemMenu text="Custom Button Icon">
            <template #button-content>
              <img src="../../assets/logo.png" style="height: 1em" />
            </template>
            <BMenuItem href="#">Action</BMenuItem>
          </BNavItemMenu>
        </BNav>
      </BCol>
    </BRow>
    <BRow>
      <BCol>
        <h4 class="m-2">Nav overflow (resize the box)</h4>
        <p>{{ overflowInfo }}</p>
      </BCol>
    </BRow>
    <BRow>
      <BCol>
        <div id="nav-overflow-box" class="border p-2" style="resize: horizontal; overflow: auto">
          <BNavOverflow :threshold="1" @overflow="overflowInfo = $event">
            <BNav pills>
              <BNavItem active keep>Home</BNavItem>
              <BNavItem>Dashboard</BNavItem>
              <BNavItemMenu text="Products">
                <BMenuItem href="#laptops">Laptops</BMenuItem>
                <BSubmenu text="Phones">
                  <BMenuItem href="#iphone">iPhone</BMenuItem>
                  <BMenuItem href="#android">Android</BMenuItem>
                </BSubmenu>
                <BMenuItem href="#tablets">Tablets</BMenuItem>
              </BNavItemMenu>
              <BNavItem>Services</BNavItem>
              <BNavItem disabled>Disabled</BNavItem>
              <BNavItem @click="consoleLog('analytics')">Analytics</BNavItem>
              <BNavItem>Reports</BNavItem>
              <BNavItem>Settings</BNavItem>
            </BNav>
          </BNavOverflow>
        </div>
      </BCol>
    </BRow>
    <BRow>
      <BCol>
        <h4 class="m-2">Nav overflow in a navbar</h4>
        <BNavbar expand>
          <BNavbarBrand href="#">Brand</BNavbarBrand>
          <BNavOverflow more-text="" icon-placement="end">
            <BNavbarNav>
              <BNavItem active>Home</BNavItem>
              <BNavItem>Features</BNavItem>
              <BNavItem>Pricing</BNavItem>
              <BNavItem>About</BNavItem>
              <BNavItem>Contact</BNavItem>
            </BNavbarNav>
          </BNavOverflow>
        </BNavbar>
      </BCol>
    </BRow>
  </BContainer>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const overflowInfo = ref<{ overflowCount: number; visibleCount: number }>()
const consoleLog = (...args: unknown[]) => console.log(...args)
</script>
