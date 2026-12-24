<template>
  <div class="grid gap-4 md:grid-cols-3">
    <router-link v-for="link in links" :key="link.route" :to="{ name: link.route }"
      class="card group flex items-center gap-3 p-5 transition-colors hover:border-brand-300">
      <span class="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600">
        <component :is="link.icon" :size="20" />
      </span>
      <span class="flex-1 text-sm font-semibold">{{ link.title }}</span>
      <ArrowRight :size="16" class="text-ink-500 group-hover:text-brand-600" />
    </router-link>
  </div>
  <section class="card p-5">
    <h2 class="mb-3 font-bold">Recent orders</h2>
    <div v-if="orderStore.loading" class="skeleton h-32 rounded-xl"></div>
    <p v-else-if="orderStore.error" class="text-sm text-ink-600">Orders unavailable</p>
    <ul v-else-if="recent.length" class="divide-y divide-ink-100">
      <li v-for="order in recent" :key="order.id" class="flex items-center gap-4 py-4 text-sm">
        <span class="font-semibold">#{{ order.id }}</span>
        <span class="flex-1 truncate text-ink-600">{{ order.userOrder?.username }}</span>
        <span v-if="pendingPayment(order)" class="chip bg-amber-50 text-amber-800">Payment review</span>
        <span v-else class="chip bg-ink-100 capitalize text-ink-700">{{ order.status }}</span>
      </li>
    </ul>
    <p v-else class="text-sm text-ink-600">No orders yet.</p>
  </section>
</template>

<script setup>
import { computed } from 'vue'
import { ArrowRight, Bell, Package, ShoppingCart } from 'lucide-vue-next'
import { pendingPayment, useOrder } from '@/stores/order'

const orderStore = useOrder()
const links = [
  { route: 'adminOrders', title: 'Manage orders', icon: ShoppingCart },
  { route: 'adminProducts', title: 'Check inventory', icon: Package },
  { route: 'adminNotifications', title: 'View alerts', icon: Bell },
]
const recent = computed(() => [...orderStore.orders]
  .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  .slice(0, 5))
</script>
