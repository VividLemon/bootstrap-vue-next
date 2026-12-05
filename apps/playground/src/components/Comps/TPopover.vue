<template>
  <BContainer fluid>
    <BRow class="my-5">
      <BCol>
        <BButton id="popover">hover me</BButton>
        <BPopover activator="popover" :delay="{ show: 400, hide: 5000 }" placement="right">
          <template #title>What?</template>
          Hello Word
        </BPopover>
        <span ref="popoverContainerRef" class="m-4"> targetRef for popover defined lower. </span>
      </BCol>
      <BCol>
        <BFormTextarea v-model="textValue" type="text" />
      </BCol>
    </BRow>
    <BRow class="my-5">
      <BCol class="d-flex justify-content-between">
        <BTooltip
          :title="textValue"
          :placement="popoverPlacement"
          :model-value="true"
          realtime
          :triggers="null"
        >
          <template #activator="{ props }">
            <button v-bind="props">sync position</button>
          </template>
        </BTooltip>

        <BPopover :body="textValue" placement="top" teleport-to="body" :model-value="true">
          <template #activator="{ props }">
            <button v-bind="props">popover</button>
          </template>
        </BPopover>
      </BCol>
      <BCol style="width: 250px">
        Lorem ipsum dolor sit amet, consectetur adipiscing elit.
        <BTooltip title="tool tip not inline" :model-value="true">
          <template #activator="{ props }">
            <span v-bind="props" class="fg-warning"> this is without using inline. </span>
          </template>
        </BTooltip>
        Ut porta rhoncus elit et tincidunt gravida.
        <BTooltip title="tool tip inline" inline :model-value="true">
          <template #activator="{ props }">
            <span v-bind="props" class="fg-warning">
              Better inline tooltip location with inline.
            </span>
          </template>
        </BTooltip>
        Curabitur bibendum, velit vel gravida finibus, nisl tortor condimentum metus, eu pulvinar
        risus augue in neque.
      </BCol>
    </BRow>
    <BRow class="my-5 justify-content-between">
      <BCol>
        <BPopover triggers="click" :model-value="true" placement="right">
          <template #title> Click </template>
          <template #activator="{ props }">
            <BButton v-bind="props">click</BButton>
          </template>
          this should close on click outside
        </BPopover>
      </BCol>
      <BCol>
        <BTooltip triggers="click">
          <template #activator="{ props, visible }">
            <BButton v-bind="props" :color="{ theme: visible ? 'primary' : 'secondary' }">
              click tooltip component
            </BButton>
          </template>
          <template #default> <b>Tooltip</b> content </template>
        </BTooltip>
      </BCol>
      <BCol>
        <BPopover triggers="click" :placement="popoverPlacement">
          <template #title> Click </template>
          <template #activator="{ props }">
            <BButton v-bind="props">click longlist</BButton>
          </template>
          <div v-for="i in 200" :key="i">foobar {{ i }}</div>
        </BPopover>
      </BCol>
    </BRow>
    <BRow class="my-5">
      <BCol>
        <BPopover placement="top">
          <template #title>
            Popover
            <em>Title</em>
            - {{ popoverInput }}
          </template>
          <template #activator="{ props }">
            <BButton v-bind="props" id="popover-target-1">Hover Me</BButton>
          </template>
          <BButton @click="consoleLog('Button Click!')">456</BButton>I am popover
          <b>component</b> content! <BFormInput v-model="popoverInput" type="text" />Name:
          <strong>{{ popoverInput }}</strong>
        </BPopover>
      </BCol>
      <BCol>
        <BPopover
          triggers="click"
          placement="top"
          title="Popover title"
          body="And here's some amazing content. It's very engaging. Right?"
        >
          <template #activator="{ props }">
            <button v-bind="props" type="button" class="btn btn-lg btn-solid theme-danger">
              Click to toggle popover
            </button>
          </template>
        </BPopover>
      </BCol>
      <BCol>
        <BPopover placement="left" body="I'm another popover!">
          <template #activator="{ props }">
            <button v-bind="props" type="button" class="btn btn-lg btn-solid theme-success">
              Hover to toggle popover
            </button>
          </template>
        </BPopover>
      </BCol>
      <BCol>
        <BButton ref="popoverRef">Hover popover by ref with ref target</BButton>
        <BPopover :activator="popoverRef" :reference="popoverContainerRef" placement="right">
          <template #title>
            Popover
            <em>Title</em>
            - {{ popoverInput }}
          </template>
          <template #activator>
            <span>Not the real trigger or reference</span>
          </template>
          <BButton @click="consoleLog('Button Click!')">456</BButton>I am popover
          <b>component</b> content! <BFormInput v-model="popoverInput" type="text" />Name:
          <strong>{{ popoverInput }}</strong>
        </BPopover>
      </BCol>
      <BCol>
        <BButton
          ref="popoverManualButtonRef"
          @click="manualClickPopoverExample = !manualClickPopoverExample"
          >Manual popover showing</BButton
        >
        <BPopover
          :activator="popoverManualButtonRef"
          :triggers="null"
          :model-value="manualClickPopoverExample"
          placement="right"
        >
          simple content
        </BPopover>
      </BCol>
      <BCol>
        <BPopover placement="auto">
          <template #title> Auto placement </template>
          <template #activator="{ props }">
            <BButton v-bind="props" id="popover-target-1">Hover Me</BButton>
          </template>
          Pop over content
        </BPopover>
      </BCol>
    </BRow>
    <BRow class="my-5 position-relative">
      <BPopover triggers="click" :close-on-hide="true" :delay="{ show: 0, hide: 0 }">
        <template #title>Scroll me out of view</template>
        <template #activator="{ props }">
          <BButton v-bind="props">Click me. Popover closes when clipped</BButton>
        </template>
      </BPopover>
    </BRow>
    <BRow class="my-5 position-relative">
      <BCol>
        <BPopover v-model="value" strategy="absolute" no-transition no-auto-close :triggers="null">
          <template #title>
            <h3>Popover title</h3>
          </template>

          <p>Position is calculated to parent relative element. (Try changing the textarea size)</p>

          <template #activator="{ props, toggle, visible }">
            <BButton v-bind="props" @click="toggle">Click to toggle popover</BButton>
            <div>
              {{ visible ? 'Visible' : 'hidden' }}
            </div>
            <BFormCheckbox :model-value="visible" @click="toggle"> show </BFormCheckbox>
          </template>
        </BPopover>
        <BFormRadioGroup>
          <BFormRadio v-model="popoverPlacement" value="top">top</BFormRadio>
          <BFormRadio v-model="popoverPlacement" value="bottom">bottom</BFormRadio>
          <BFormRadio v-model="popoverPlacement" value="left">left</BFormRadio>
          <BFormRadio v-model="popoverPlacement" value="right">right</BFormRadio>
        </BFormRadioGroup>
        <BFormCheckbox v-model="value"> show based on v-model</BFormCheckbox>
      </BCol>
      <BCol>
        <BPopover>
          <template #title>
            Popover
            <em>Title</em>
          </template>
          <template #activator="{ props }">
            <BButton v-bind="props">hover / focus</BButton>
          </template>
          <BButton @click="consoleLog('Button Click!')">456</BButton>I am popover
          <b>component</b> content! <BFormInput v-model="popoverInput" type="text" />Name:
          <strong>{{ popoverInput }}</strong>
        </BPopover>
      </BCol>
      <BCol>
        <BPopover realtime :model-value="true" triggers="click" placement="bottom">
          <template #title> Title </template>
          <template #activator="{ props }">
            <span v-bind="props" class="border rounded m-3 p-2"
              >sync position with RequestAnimationFrame</span
            >
          </template>
          Burn cpu cycles to be more accurate. Try changing the size of the textarea above.
        </BPopover>
      </BCol>
    </BRow>
    <BRow>
      <BCol>
        <BPopover triggers="click" placement="bottom" teleport-to="body">
          <template #title> Title </template>
          <template #activator="{ props }">
            <span v-bind="props" class="border rounded m-3 p-2">move to body.</span>
          </template>
          in body. {{ textValue }}
        </BPopover>
      </BCol>
      <BCol>
        <div style="height: 50vh; width: 400px; overflow-y: scroll; padding: 5em">
          <div v-for="i in 20" :key="i" style="height: 100px">
            <BPopover v-bind="vari">
              jee
              <template #activator="{ props }">
                <BButton v-bind="props">hover / focus</BButton>
              </template>
            </BPopover>
          </div>
        </div>
      </BCol>
      <BCol>
        <div style="height: 50vh; width: 400px; overflow-y: scroll; padding: 5em">
          <div v-for="i in 20" :key="i" style="height: 100px">
            <BPopover v-bind="vari" noninteractive>
              jee
              <template #activator="{ props }">
                <BButton v-bind="props">hover / focus noninteractive</BButton>
              </template>
            </BPopover>
          </div>
        </div>
      </BCol>
    </BRow>
  </BContainer>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import type { PopoverPlacement } from 'bootstrap-vue-next'

const popoverInput = ref('foo')
const popoverRef = ref(null)
const popoverContainerRef = ref(null)
const value = ref(true)
const manualClickPopoverExample = ref(false)
const popoverManualButtonRef = ref(null)

const textValue = ref('test <b onmouseover="alert(\'XSS testing!\')">with html</b>')
const popoverPlacement = ref<PopoverPlacement>('left')

const vari = ref({
  title: 'foo',
  teleportTo: 'body',
  delay: {
    show: 0,
    hide: 0,
  },
})

const consoleLog = (...args: unknown[]) => console.log(...args)
</script>
