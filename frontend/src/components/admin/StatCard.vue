<template>
  <div class="card card-hover relative overflow-hidden p-5 sm:p-6">
    <div :class="['absolute inset-x-0 top-0 h-1 bg-gradient-to-r', accentClasses[iconColor] || accentClasses.blue]"></div>

    <div class="flex items-start justify-between gap-4">
      <div class="min-w-0">
        <p class="truncate text-[11px] font-bold uppercase tracking-[0.12em] text-ink-400">{{ title }}</p>
        <p class="mt-2 font-display text-2xl font-bold leading-tight tracking-tight text-ink-900 sm:text-[1.75rem]">
          {{ value }}
        </p>
      </div>

      <!-- ICON -->
      <div
        :class="[
          iconColorClasses[iconColor] || iconColorClasses.blue,
          'grid h-11 w-11 shrink-0 place-items-center rounded-xl shadow-soft'
        ]"
      >
        <component :is="iconComponent" class="text-white" :size="21" />
      </div>
    </div>

    <!-- CHANGE / CAPTION -->
    <p
      v-if="change"
      :class="[
        changeClass,
        'mt-4 flex items-center gap-1.5 border-t border-ink-100 pt-3 text-xs font-medium'
      ]"
    >
      <component :is="trendIcon" v-if="resolvedTrend !== 'neutral'" :size="14" />
      <span>{{ change }}</span>
    </p>
  </div>
</template>

<script setup>
import { computed } from 'vue'

// lucide icons
import {
  DollarSign,
  UserCheck,
  Package,
  TrendingUp,
  TrendingDown,
  ShoppingCart,
  Activity,
  Globe,
  ShoppingBag,
  Users,
} from 'lucide-vue-next'

const props = defineProps({
  title: {
    type: String,
    required: true,
  },
  value: {
    type: [String, Number],
    required: true,
  },
  change: {
    type: String,
    default: '',
  },
  icon: {
    type: String,
    default: 'DollarSign',
  },
  iconColor: {
    type: String,
    default: 'blue',
  },
  // 'auto' infers from the change text; 'up' | 'down' | 'neutral' can be forced.
  trend: {
    type: String,
    default: 'auto',
  },
})

const icons = {
  DollarSign,
  UserCheck,
  Package,
  TrendingUp,
  ShoppingCart,
  Activity,
  Globe,
  ShoppingBag,
  Users,
}
const iconComponent = computed(() => icons[props.icon] || DollarSign)

const resolvedTrend = computed(() => {
  if (props.trend !== 'auto') return props.trend
  const text = props.change.trim()
  if (text.startsWith('-')) return 'down'
  if (text.startsWith('+')) return 'up'
  return 'neutral'
})

const trendIcon = computed(() => (resolvedTrend.value === 'down' ? TrendingDown : TrendingUp))

const changeClass = computed(() => ({
  up: 'text-emerald-600',
  down: 'text-red-600',
  neutral: 'text-ink-500',
}[resolvedTrend.value] || 'text-ink-500'))

const iconColorClasses = {
  blue: 'bg-gradient-to-br from-blue-500 to-indigo-600',
  green: 'bg-gradient-to-br from-emerald-500 to-teal-600',
  purple: 'bg-gradient-to-br from-violet-500 to-purple-600',
  orange: 'bg-gradient-to-br from-amber-500 to-orange-600',
  red: 'bg-gradient-to-br from-rose-500 to-red-600',
}

const accentClasses = {
  blue: 'from-blue-500 to-indigo-500',
  green: 'from-emerald-500 to-teal-500',
  purple: 'from-violet-500 to-purple-500',
  orange: 'from-amber-500 to-orange-500',
  red: 'from-rose-500 to-red-500',
}
</script>
