<template>
  <div class="card min-w-0 p-5 sm:p-6">
    <div class="mb-4 flex items-center justify-between gap-3">
      <h3 class="font-display text-base font-bold text-ink-900">{{ title }}</h3>
      <span class="h-1.5 w-8 rounded-full bg-brand-500"></span>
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
