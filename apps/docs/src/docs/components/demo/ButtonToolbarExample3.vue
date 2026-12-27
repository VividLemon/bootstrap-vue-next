<template>
  <!-- #region template -->
  <BButtonToolbar aria-label="Toolbar with button groups and menu">
    <BButtonGroup aria-label="Edit">
      <BButton>New</BButton>
      <BButton>Edit</BButton>
      <BButton>Undo</BButton>
    </BButtonGroup>
    <BMenu placement="right" text="menu">
      <BMenuItem>Item 1</BMenuItem>
      <BMenuItem>Item 2</BMenuItem>
      <BMenuItem>Item 3</BMenuItem>
    </BMenu>
    <BButtonGroup aria-label="Save or cancel">
      <BButton>Save</BButton>
      <BButton>Cancel</BButton>
    </BButtonGroup>
  </BButtonToolbar>
  <!-- #endregion template -->
</template>
