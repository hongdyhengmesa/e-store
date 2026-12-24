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
      'fixed inset-y-0 left-0 z-50 flex shrink-0 flex-col overflow-hidden',
      'bg-gradient-to-b from-ink-900 via-ink-900 to-brand-950 text-white',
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
        <span class="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-violet-600 text-white shadow-glow">
          <LayoutDashboard :size="20" />
        </span>
        <span class="min-w-0">
          <span class="block truncate font-display text-sm font-bold leading-tight tracking-tight">Admin Panel</span>
          <span class="block text-[10px] font-semibold uppercase tracking-[0.18em] text-brand-200/70">Commerce Suite</span>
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
      <div v-for="group in groupedMenuItems" :key="group.label" class="mb-5 last:mb-0">
        <p
          v-if="sidebarOpen"
          class="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-white/40"
        >
          {{ group.label }}
        </p>
        <button
          v-for="item in group.items"
          :key="item.id"
          :title="item.label"
          @click="navigateTo(item.id)"
          :class="[
            'group relative mb-1 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium',
            'transition-all duration-200 ease-smooth',
            isActive(item.id)
              ? 'bg-gradient-to-r from-brand-600 to-brand-500 text-white shadow-glow'
              : 'text-ink-300 hover:bg-white/10 hover:text-white'
          ]"
        >
          <span
            v-if="isActive(item.id)"
            class="absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-white/90"
          ></span>
          <component :is="item.icon" :size="19" class="shrink-0 transition-transform duration-200 group-hover:scale-110" />
          <span v-if="sidebarOpen" class="truncate">{{ item.label }}</span>
        </button>
      </div>
    </nav>

    <!-- Footer -->
    <div class="shrink-0 border-t border-white/10 p-3">
      <div
        v-if="sidebarOpen"
        class="mb-2 flex items-center gap-3 rounded-xl bg-white/5 px-3 py-2.5"
      >
        <div class="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-brand-400 to-violet-500 text-xs font-bold text-white">
          {{ userInitials }}
        </div>
        <div class="min-w-0">
          <p class="truncate text-xs font-semibold text-white">{{ authStore.user?.username || 'Account' }}</p>
          <p class="truncate text-[11px] text-brand-200/70">{{ roleInfo.label }}</p>
        </div>
      </div>
      <button
        @click="handleLogout"
        :title="'Logout'"
        :class="[
          'flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium',
          'text-ink-300 transition-all duration-200 ease-smooth hover:bg-rose-500/15 hover:text-rose-200',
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
import { toast } from '@/utils/toast';
import { PERMISSIONS, can } from '@/constants/permissions';
import { roleMeta } from '@/constants/roles';
import { useRouter, useRoute } from 'vue-router';
import {
  LayoutDashboard, Users, Package, ShoppingCart, BarChart3, Settings, LogOut, Menu, X, Folder, Bell, Image, Tag
} from 'lucide-vue-next'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore();

defineProps({
  sidebarOpen: Boolean
})

defineEmits(['toggle-sidebar'])

const groupOrder = ['Overview', 'Catalog', 'Operations', 'Insights', 'System']

// Menu items configuration — only show what the signed-in role can open.
const allMenuItems = [
  { id: 'adminDashboard', label: 'Dashboard', icon: markRaw(LayoutDashboard), permission: PERMISSIONS.DASHBOARD_VIEW, group: 'Overview' },
  { id: 'adminCategories', label: 'Categories', icon: markRaw(Folder), permission: PERMISSIONS.CATEGORIES_VIEW, group: 'Catalog' },
  { id: 'adminBanners', label: 'Banners', icon: markRaw(Image), permission: PERMISSIONS.BANNERS_VIEW, group: 'Catalog' },
  { id: 'adminProducts', label: 'Products', icon: markRaw(Package), permission: PERMISSIONS.PRODUCTS_VIEW, group: 'Catalog' },
  { id: 'adminPromotions', label: 'Promotions', icon: markRaw(Tag), permission: PERMISSIONS.PROMOTIONS_VIEW, group: 'Catalog' },
  { id: 'adminUsers', label: 'Users', icon: markRaw(Users), permission: PERMISSIONS.USERS_VIEW, group: 'Operations' },
  { id: 'adminOrders', label: 'Orders', icon: markRaw(ShoppingCart), permission: PERMISSIONS.ORDERS_VIEW, group: 'Operations' },
  { id: 'adminNotifications', label: 'Notifications', icon: markRaw(Bell), permission: PERMISSIONS.NOTIFICATIONS_VIEW, group: 'Insights' },
  { id: 'adminAnalytics', label: 'Analytics', icon: markRaw(BarChart3), permission: PERMISSIONS.ANALYTICS_VIEW, group: 'Insights' },
  { id: 'adminSettings', label: 'Settings', icon: markRaw(Settings), permission: PERMISSIONS.SETTINGS_VIEW, group: 'System' },
]

const allowedMenuItems = computed(() =>
  allMenuItems.filter((item) => can(authStore.user?.roleId, item.permission))
)

const groupedMenuItems = computed(() =>
  groupOrder
    .map((label) => ({
      label,
      items: allowedMenuItems.value.filter((item) => item.group === label),
    }))
    .filter((group) => group.items.length > 0)
)

const roleInfo = computed(() => roleMeta(authStore.user?.roleId))
const userInitials = computed(() => {
  const name = (authStore.user?.username || 'A').trim()
  return name.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase()
})

const navigateTo = (routeName) => {
  router.push({ name: routeName })
}

const isActive = (routeName) => {
  return route.name === routeName
}

const handleLogout = async () => {
  const confirmed = await toast.confirm(
    'Are you sure you want to log out of the admin panel?',
    'Log out?',
  );
  if (!confirmed) return;

  await authStore.logout();
  router.push({ name: 'login' });
  toast.success('You have been logged out.');
};
</script>
