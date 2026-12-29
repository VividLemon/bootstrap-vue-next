<template>
  <div class="d-flex flex-column align-items-start gap-3">
    <!-- #region template -->
    <div>
      <BLink href="#" hover-lift class="d-inline-block p-2 rounded-2">Lifted link</BLink>
    </div>
    <div>
      <BLink href="#" hover-lift icon class="p-2 rounded-2">
        Lifted icon link
        <svg
          class="bi"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 16 16"
          fill="currentColor"
          aria-hidden="true"
        >
          <path
            fill-rule="evenodd"
            d="M1 8a.5.5 0 0 1 .5-.5h11.793l-3.147-3.146a.5.5 0 0 1 .708-.708l4 4a.5.5 0 0 1 0 .708l-4 4a.5.5 0 0 1-.708-.708L13.293 8.5H1.5A.5.5 0 0 1 1 8"
          />
        </svg>
      </BLink>
    </div>
    <!-- #endregion template -->
  </div>
</template>
