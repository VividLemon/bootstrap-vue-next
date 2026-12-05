<template>
  <BContainer fluid>
    <BRow>
      <BCol>
        <h4 class="m-2">Sizes</h4>
        <div class="d-flex flex-wrap gap-2 m-2">
          <BMenu text="Small" size="sm">
            <BMenuItem href="#">Action</BMenuItem>
          </BMenu>
          <BMenu text="Medium">
            <BMenuItem href="#">Action</BMenuItem>
          </BMenu>
          <BMenu text="Large" size="lg">
            <BMenuItem href="#">Action</BMenuItem>
          </BMenu>
        </div>
      </BCol>
    </BRow>
    <BRow>
      <BCol>
        <h4 class="m-2">v-model and disabled</h4>
        <div class="d-flex flex-wrap gap-2 m-2 align-items-center">
          <BMenu v-model="state" text="using v-model" :disabled="disabled">
            <BMenuItem href="#">Action</BMenuItem>
          </BMenu>
          <span>Open: {{ state }}</span>
          <BFormCheckbox v-model="disabled" switch>Disabled</BFormCheckbox>
        </div>
      </BCol>
    </BRow>
    <BRow>
      <BCol>
        <h4 class="m-2">Events</h4>
        <BMenu
          text="Logs events"
          class="m-2"
          @show="consoleLog('show', $event)"
          @shown="consoleLog('shown', $event)"
          @hide="consoleLog('hide', $event.trigger)"
          @hidden="consoleLog('hidden', $event.trigger)"
        >
          <BMenuItem href="#">Action</BMenuItem>
        </BMenu>
      </BCol>
    </BRow>
    <BRow>
      <BCol>
        <h4 class="m-2">Submenus</h4>
        <div class="d-flex flex-wrap gap-2 m-2">
          <BMenu
            v-for="triggers in [['click', 'hover'], 'hover', 'click'] as const"
            :key="String(triggers)"
            :text="String(triggers)"
            :submenu-triggers="triggers"
          >
            <BMenuItem href="#">Action</BMenuItem>
            <BSubmenu text="Submenu">
              <BMenuItem href="#">Nested action</BMenuItem>
              <BSubmenu text="Deeper">
                <BMenuItem href="#">Deep action</BMenuItem>
              </BSubmenu>
            </BSubmenu>
            <BSubmenu text="Disabled" disabled>
              <BMenuItem href="#">Unreachable</BMenuItem>
            </BSubmenu>
          </BMenu>
          <BMenu text="ARIA menu" :menu-attrs="{ role: 'menu' }">
            <BMenuItem>Action</BMenuItem>
            <BSubmenu text="Submenu">
              <BMenuItem :selected="true">Selected</BMenuItem>
            </BSubmenu>
          </BMenu>
        </div>
      </BCol>
    </BRow>
    <BRow>
      <BCol>
        <h4 class="m-2">Placement</h4>
        <div class="d-flex flex-wrap gap-2 m-2">
          <BMenu
            v-for="placement in placements"
            :key="placement"
            :placement="placement"
            :text="placement"
          >
            <BMenuItem href="#">Action</BMenuItem>
            <BMenuItem href="#">Action</BMenuItem>
          </BMenu>
          <BMenu text="Responsive" :responsive-placement="{ md: 'right-start', lg: 'top-end' }">
            <BMenuItem href="#">Action</BMenuItem>
          </BMenu>
          <BMenu
            text="Offset { mainAxis: 20, crossAxis: 10 }"
            :offset="{ mainAxis: 20, crossAxis: 10 }"
          >
            <BMenuItem href="#">Action</BMenuItem>
          </BMenu>
        </div>
      </BCol>
    </BRow>
    <BRow>
      <BCol>
        <h4 class="m-2">Auto close and scrollable</h4>
        <div class="d-flex flex-wrap gap-2 m-2">
          <BMenu text="Auto close inside" auto-close="inside">
            <BMenuItem href="#">Action</BMenuItem>
          </BMenu>
          <BMenu text="Auto close outside" auto-close="outside">
            <BMenuItem href="#">Action</BMenuItem>
          </BMenu>
          <BMenu text="Scrollable" scrollable translucent>
            <BMenuItem v-for="i in 200" :key="i" href="#">Action {{ i }}</BMenuItem>
          </BMenu>
        </div>
      </BCol>
    </BRow>
    <BRow>
      <BCol>
        <h4 class="m-2">Items</h4>
        <BMenu text="Various items" class="m-2" auto-close="outside">
          <BMenuHeader>Header</BMenuHeader>
          <BMenuItem href="#">Link</BMenuItem>
          <BMenuItem description="With a description">Button</BMenuItem>
          <BMenuItem :color="{ theme: 'danger' }">Danger</BMenuItem>
          <BMenuItem :selected="selected" @click="selected = !selected">Selectable</BMenuItem>
          <BMenuDivider />
          <BMenuItem href="#" active>Active action</BMenuItem>
          <BMenuItem href="#" disabled>Disabled action</BMenuItem>
          <BMenuText>Some text</BMenuText>
          <BMenuItem to="/">Router link</BMenuItem>
        </BMenu>
      </BCol>
    </BRow>
    <BRow>
      <BCol>
        <h4 class="m-2">Split</h4>
        <div class="d-flex flex-wrap gap-2 m-2">
          <BButtonGroup>
            <BButton @click="consoleLog('split click')">Split</BButton>
            <BMenu placement="bottom-end">
              <template #activator="{ props }">
                <BButton v-bind="props" class="menu-toggle-split">
                  <span class="visually-hidden">More actions</span>⌄
                </BButton>
              </template>
              <BMenuItem href="#">Action</BMenuItem>
            </BMenu>
          </BButtonGroup>
          <BButtonGroup>
            <BButton href="#foo" variant="outline" :color="{ theme: 'primary' }"
              >Split link</BButton
            >
            <BMenu
              variant="outline"
              :color="{ theme: 'primary' }"
              class="menu-toggle-split"
              aria-label="More link actions"
            >
              <template #button-content>⌄</template>
              <BMenuItem href="#">Action</BMenuItem>
            </BMenu>
          </BButtonGroup>
        </div>
      </BCol>
    </BRow>
    <BRow>
      <BCol>
        <h4 class="m-2">Custom toggle</h4>
        <BMenu class="m-2">
          <template #activator="{ props }">
            <BBadge tag="button" type="button" v-bind="props">Badge opener</BBadge>
          </template>
          <BMenuItem href="#">Action</BMenuItem>
        </BMenu>
        <BMenu text="Toggle slot" class="m-2" variant="link">
          <template #button-content>
            <img src="../../assets/logo.png" style="height: 1em" alt="Menu" />
          </template>
          <BMenuItem href="#">Action</BMenuItem>
        </BMenu>
      </BCol>
    </BRow>
  </BContainer>
</template>

<script setup lang="ts">
import type { BMenuProps } from 'bootstrap-vue-next'
import { ref } from 'vue'

const consoleLog = (...args: unknown[]) => console.log(...args)
const state = ref(false)
const disabled = ref(false)
const selected = ref(false)
const placements: NonNullable<BMenuProps['placement']>[] = [
  'bottom-start',
  'bottom-end',
  'top',
  'left',
  'right-start',
]
</script>
