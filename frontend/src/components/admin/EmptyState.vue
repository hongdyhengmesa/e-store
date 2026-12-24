<template>
  <div class="flex flex-col items-center px-6 py-14 text-center">
    <div class="mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-brand-50 to-violet-100 text-brand-600 ring-1 ring-brand-100">
      <component :is="iconComponent" :size="26" />
    </div>
    <p class="font-display text-base font-bold text-ink-700">{{ title }}</p>
    <p v-if="description" class="mt-1 max-w-sm text-sm leading-relaxed text-ink-400">
      {{ description }}
    </p>
    <div v-if="$slots.default" class="mt-5">
      <slot />
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { Inbox, Package, SearchX, ShoppingBag, Bell, Activity, Tag, Image as ImageIcon } from 'lucide-vue-next'

const props = defineProps({
  title: { type: String, required: true },
  description: { type: String, default: '' },
  icon: { type: String, default: 'Inbox' },
})

const icons = { Inbox, Package, SearchX, ShoppingBag, Bell, Activity, Tag, Image: ImageIcon }
const iconComponent = computed(() => icons[props.icon] || Inbox)
</script>
