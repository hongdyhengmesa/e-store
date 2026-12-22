<template>
  <div class="flex items-center justify-between gap-3 border-b border-ink-100 py-3 last:border-b-0">
    <div class="min-w-0">
      <p class="truncate text-sm font-semibold text-ink-800">{{ title }}</p>
      <p class="mt-0.5 text-xs text-ink-400">{{ time }}</p>
    </div>
    <span :class="[statusColorClasses[statusColor], 'inline-flex shrink-0 items-center rounded-full px-2.5 py-1 text-[11px] font-bold']">
      {{ status }}
    </span>
  </div>
</template>

<script setup>
import { defineProps } from 'vue'

defineProps({
  title: String,
  time: String,
  status: String,
  statusColor: {
    type: String,
    default: 'green'
  }
})

const statusColorClasses = {
  green: 'bg-green-100 text-green-700',
  blue: 'bg-blue-100 text-blue-700',
  red: 'bg-red-100 text-red-700',
  yellow: 'bg-yellow-100 text-yellow-700'
}
</script>
