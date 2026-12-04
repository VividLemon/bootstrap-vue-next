<template>
  <!-- #region template -->
  <BMenu text="File">
    <BMenuItem>New file</BMenuItem>
    <BSubmenu text="Open recent">
      <BMenuItem>report.md</BMenuItem>
      <BMenuItem>notes.txt</BMenuItem>
      <BMenuDivider />
      <BSubmenu text="More projects">
        <BMenuItem>bootstrap-vue-next</BMenuItem>
        <BMenuItem>playground</BMenuItem>
      </BSubmenu>
    </BSubmenu>
    <BSubmenu text="Export as">
      <BMenuItem>PDF</BMenuItem>
      <BMenuItem>HTML</BMenuItem>
    </BSubmenu>
    <BSubmenu text="Share" disabled>
      <BMenuItem>Email</BMenuItem>
    </BSubmenu>
    <BMenuDivider />
    <BMenuItem>Close</BMenuItem>
  </BMenu>
  <!-- #endregion template -->
</template>
