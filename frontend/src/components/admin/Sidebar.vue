<template>
  <!-- Mobile drawer backdrop -->
  <div
    v-if="sidebarOpen"
    class="fixed inset-0 z-40 bg-ink-900/50 backdrop-blur-[2px] lg:hidden"
    @click="$emit('toggle-sidebar')"
    aria-hidden="true"
  ></div>

  <aside
    :class="[
      'fixed inset-y-0 left-0 z-50 flex shrink-0 flex-col overflow-hidden bg-ink-900 text-white',
      'transition-all duration-300 ease-smooth lg:static lg:z-auto',
      sidebarOpen
        ? 'w-64 translate-x-0 shadow-lift sm:w-72 lg:shadow-none'
        : 'w-64 -translate-x-full lg:w-20 lg:translate-x-0'
    ]"
  >
    <!-- Brand -->
    <div
      :class="[
        'flex h-16 shrink-0 items-center border-b border-white/10 px-4',
        sidebarOpen ? 'justify-between' : 'justify-center'
      ]"
    >
      <div v-if="sidebarOpen" class="flex min-w-0 items-center gap-3">
        <span class="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand-600 text-white shadow-glow">
          <LayoutDashboard :size="19" />
        </span>
        <span class="min-w-0">
          <span class="block truncate font-display text-sm font-bold leading-tight tracking-tight">Admin Panel</span>
          <span class="block text-[10px] font-semibold uppercase tracking-[0.18em] text-ink-400">Commerce Suite</span>
        </span>
      </div>
      <button
        @click="$emit('toggle-sidebar')"
        class="grid h-9 w-9 shrink-0 place-items-center rounded-xl text-ink-300 transition-colors duration-200 ease-smooth hover:bg-white/10 hover:text-white"
        :aria-label="sidebarOpen ? 'Collapse navigation' : 'Expand navigation'"
      >
        <X v-if="sidebarOpen" :size="19" />
        <Menu v-else :size="19" />
      </button>
    </div>

    <!-- Navigation -->
    <nav class="min-h-0 flex-1 overflow-y-auto px-3 py-5">
      <p v-if="sidebarOpen" class="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-white/40">
        Workspace
      </p>
      <button
        v-for="item in menuItems"
        :key="item.id"
        :title="item.label"
        @click="navigateTo(item.id)"
        :class="[
          'group relative mb-1 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium',
          'transition-all duration-200 ease-smooth',
          isActive(item.id)
            ? 'bg-brand-600 text-white shadow-glow'
            : 'text-ink-300 hover:bg-white/10 hover:text-white'
        ]"
      >
        <span
          v-if="isActive(item.id)"
          class="absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-white/80"
        ></span>
        <component :is="item.icon" :size="19" class="shrink-0" />
        <span v-if="sidebarOpen" class="truncate">{{ item.label }}</span>
      </button>
    </nav>

    <!-- Footer -->
    <div class="shrink-0 border-t border-white/10 p-3">
      <button
        @click="handleLogout"
        :title="'Logout'"
        :class="[
          'flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium',
          'text-ink-300 transition-all duration-200 ease-smooth hover:bg-red-500/15 hover:text-red-200',
          sidebarOpen ? '' : 'justify-center'
        ]"
      >
        <LogOut :size="19" class="shrink-0" />
        <span v-if="sidebarOpen">Logout</span>
      </button>
    </div>
  </aside>
</template>

<script setup>
import { defineProps, defineEmits, markRaw, computed } from 'vue'
import { useAuthStore } from '@/stores/auth';
import { PERMISSIONS, can } from '@/constants/permissions';
import { useRouter, useRoute } from 'vue-router';
import { 
  LayoutDashboard, Users, Package, ShoppingCart, BarChart3, Settings, LogOut, Menu, X, Folder, Bell, Image
} from 'lucide-vue-next'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore();

defineProps({
  sidebarOpen: Boolean
})

defineEmits(['toggle-sidebar'])

// Menu items configuration — only show what the signed-in role can open.
const allMenuItems = [
  { id: 'adminDashboard', label: 'Dashboard', icon: markRaw(LayoutDashboard), permission: PERMISSIONS.DASHBOARD_VIEW },
  { id: 'adminUsers', label: 'Users', icon: markRaw(Users), permission: PERMISSIONS.USERS_VIEW },
  { id: 'adminCategories', label: 'Categories', icon: markRaw(Folder), permission: PERMISSIONS.CATEGORIES_VIEW },
  { id: 'adminBanners', label: 'Banners', icon: markRaw(Image), permission: PERMISSIONS.BANNERS_VIEW },
  { id: 'adminProducts', label: 'Products', icon: markRaw(Package), permission: PERMISSIONS.PRODUCTS_VIEW },
  { id: 'adminPromotions', label: 'Promotions', icon: markRaw(Package), permission: PERMISSIONS.PROMOTIONS_VIEW },
  { id: 'adminOrders', label: 'Orders', icon: markRaw(ShoppingCart), permission: PERMISSIONS.ORDERS_VIEW },
  { id: 'adminNotifications', label: 'Notifications', icon: markRaw(Bell), permission: PERMISSIONS.NOTIFICATIONS_VIEW },
  { id: 'adminAnalytics', label: 'Analytics', icon: markRaw(BarChart3), permission: PERMISSIONS.ANALYTICS_VIEW },
  { id: 'adminSettings', label: 'Settings', icon: markRaw(Settings), permission: PERMISSIONS.SETTINGS_VIEW },
]

const menuItems = computed(() =>
  allMenuItems.filter((item) => can(authStore.user?.roleId, item.permission))
)

const navigateTo = (routeName) => {
  router.push({ name: routeName })
}

const isActive = (routeName) => {
  return route.name === routeName
}

const handleLogout = async () => {
  await authStore.logout();
  router.push({ name: 'login' });
};
</script>
