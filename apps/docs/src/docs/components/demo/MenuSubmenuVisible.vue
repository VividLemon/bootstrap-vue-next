<template>
  <!-- #region template -->
  <BMenu text="File">
    <BMenuItem>New file</BMenuItem>
    <BSubmenu text="Preview">
      <template #default="{ visible }">
        <BMenuText>
          <BSpinner v-if="visible" small label="Loading the preview" />
        </BMenuText>
      </template>
    </BSubmenu>
  </BMenu>
  <!-- #endregion template -->
</template>
