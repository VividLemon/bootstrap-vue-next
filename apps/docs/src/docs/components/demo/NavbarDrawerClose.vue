<template>
  <!-- #region template -->
  <BNavbar :expand="false" :color="{ bg: '1' }">
    <BNavbarBrand href="#closing-on-navigation">Navbar</BNavbarBrand>
    <BNavbarToggle />
    <BNavbarDrawer v-model="open" title="Menu">
      <BNavbarNav>
        <BNavItem
          v-for="page in pages"
          :key="page"
          href="#closing-on-navigation"
          :active="page === current"
          :aria-current="page === current ? 'page' : undefined"
          @click="go(page)"
        >
          {{ page }}
        </BNavItem>
      </BNavbarNav>
    </BNavbarDrawer>
  </BNavbar>
  <p class="mt-2">Current page: {{ current }}</p>
  <!-- #endregion template -->
</template>

<script setup lang="ts">
import { ref } from 'vue'

const pages = ['Home', 'Features', 'Pricing']
const current = ref('Home')
const open = ref(false)

const go = (page: string) => {
  current.value = page
  // Links don't close the drawer: close it yourself
  open.value = false
}
</script>
