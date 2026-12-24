<template>
  <div class="metric card min-w-0 p-3 sm:p-5">
    <div class="flex items-center gap-2 sm:gap-2.5">
      <span :class="iconColorClasses[iconColor] || iconColorClasses.blue"
        class="grid h-8 w-8 shrink-0 place-items-center rounded-xl sm:h-9 sm:w-9">
        <component :is="iconComponent" :size="19" />
      </span>
      <p class="text-xs font-medium text-ink-600 sm:text-sm">{{ title }}</p>
    </div>
    <p class="metric-value mt-3 break-words font-display font-bold tracking-tight text-ink-900 tabular-nums">
      {{ value }}
    </p>
    <p v-if="change" :class="changeClass" class="mt-1.5 flex items-center gap-1.5 text-xs">
      <component :is="trendIcon" v-if="resolvedTrend !== 'neutral'" :size="14" />
      {{ change }}
    </p>
  </div>
</template>

<script setup>
import { computed } from 'vue'

// lucide icons
import {
  AlertTriangle,
  PackageX,
  Tags,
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
    type: [String, Object, Function],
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
  AlertTriangle,
  PackageX,
  Tags,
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
const iconComponent = computed(() => typeof props.icon === 'string' ? icons[props.icon] || DollarSign : props.icon)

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
  blue: 'bg-brand-50 text-brand-600',
  green: 'bg-emerald-50 text-emerald-700',
  purple: 'bg-violet-50 text-violet-600',
  orange: 'bg-orange-50 text-orange-600',
  red: 'bg-rose-50 text-rose-600',
  gray: 'bg-ink-100 text-ink-600',
  sky: 'bg-sky-50 text-sky-700',
}
</script>

<style scoped>
.metric { container-type: inline-size; }
.metric-value { font-size: clamp(1rem, 13.5cqi, 1.75rem); line-height: 1.2; }
</style>
