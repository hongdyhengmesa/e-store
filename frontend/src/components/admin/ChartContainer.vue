<template>
  <div class="card min-w-0 p-5 sm:p-6">
    <div class="mb-5 flex items-center justify-between gap-3">
      <h3 class="font-display text-base font-bold text-ink-900">{{ title }}</h3>
      <slot name="actions" />
    </div>
    <div class="min-w-0">
      <slot></slot>
    </div>
  </div>
</template>

<script setup>
defineProps({
  title: String
})
</script>
