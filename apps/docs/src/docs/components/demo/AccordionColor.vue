<template>
  <!-- #region template -->
  <BAccordion :color="{ theme: 'primary' }" model-value="first">
    <BAccordionItem value="first" title="Accordion Item #1">
      <strong>This is the first item's accordion body.</strong> It is a native
      <code>&lt;details&gt;</code> element: the browser opens and closes it, and the
      <code>::details-content</code> transition animates the height. Just about any HTML can go
      within the <code>.accordion-body</code>.
    </BAccordionItem>
    <BAccordionItem title="Accordion Item #2">
      <strong>This is the second item's accordion body.</strong> It is a native
      <code>&lt;details&gt;</code> element: the browser opens and closes it, and the
      <code>::details-content</code> transition animates the height. Just about any HTML can go
      within the <code>.accordion-body</code>.
    </BAccordionItem>
    <BAccordionItem title="Accordion Item #3">
      <strong>This is the third item's accordion body.</strong> It is a native
      <code>&lt;details&gt;</code> element: the browser opens and closes it, and the
      <code>::details-content</code> transition animates the height. Just about any HTML can go
      within the <code>.accordion-body</code>.
    </BAccordionItem>
  </BAccordion>
  <!-- #endregion template -->
</template>
