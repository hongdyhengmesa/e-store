<template>
  <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
    <div class="min-w-0">
      <h1 class="font-display text-2xl font-bold tracking-tight text-ink-900 sm:text-3xl">
        {{ title }}
      </h1>
      <span class="mt-2.5 block h-1 w-10 rounded-full bg-gradient-to-r from-brand-600 to-violet-500"></span>
      <p v-if="subtitle" class="mt-2 text-sm text-ink-500">{{ subtitle }}</p>
    </div>

    <div v-if="$slots.actions" class="flex shrink-0 flex-wrap items-center gap-2">
      <slot name="actions" />
    </div>
  </div>
</template>

<script setup>
defineProps({
  title: { type: String, required: true },
  subtitle: { type: String, default: '' },
})
</script>
