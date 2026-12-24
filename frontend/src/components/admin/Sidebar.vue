<template>
  <!-- Mobile drawer backdrop -->
  <div
    v-if="sidebarOpen"
    class="fixed inset-0 z-40 bg-ink-900/50 backdrop-blur-[2px] lg:hidden"
    @click="$emit('toggle-sidebar')"
    aria-hidden="true"
  ></div>

  <aside
    class="fixed inset-y-0 left-0 z-50 flex h-dvh w-64 shrink-0 flex-col overflow-hidden bg-[#101d37] text-white transition-all duration-300 ease-smooth lg:sticky lg:top-0 lg:z-20"
    :class="sidebarOpen ? 'shadow-lift lg:shadow-none lg:w-64' : 'invisible -translate-x-full lg:visible lg:w-20 lg:translate-x-0'"
    aria-label="Admin navigation"
  >
    <div class="flex h-[72px] shrink-0 items-center border-b border-white/10 px-4"
      :class="sidebarOpen ? 'justify-between' : 'justify-center'">
      <div v-if="sidebarOpen" class="flex items-center gap-2">
        <span class="grid h-9 w-9 place-items-center rounded-xl bg-brand-600 text-white">
          <ShoppingBag :size="20" />
        </span>
        <span class="whitespace-nowrap font-display text-lg font-extrabold tracking-tight text-white">E-Store</span>
        <span class="rounded-md bg-white/10 px-1.5 py-1 text-[10px] font-bold uppercase tracking-wide text-brand-200">Admin</span>
      </div>
      <button id="sidebar-toggle" @click="$emit('toggle-sidebar')"
        class="grid h-9 w-9 shrink-0 place-items-center rounded-xl text-slate-300 hover:bg-white/10"
        :aria-label="sidebarOpen ? 'Collapse navigation' : 'Expand navigation'">
        <X class="lg:hidden" :size="20" />
        <PanelLeft class="hidden lg:block" :size="18" />
      </button>
    </div>

    <nav class="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-5">
      <div v-for="group in groupedMenuItems" :key="group.label" class="mb-6 last:mb-0">
        <p v-if="sidebarOpen" class="mb-2 px-3 text-[11px] font-semibold uppercase tracking-[.13em] text-slate-400">
          {{ group.label }}
        </p>
        <router-link v-for="item in group.items" :key="item.id" :to="{ name: item.id }"
          :title="item.label" :aria-label="item.label"
          @click="closeDrawer"
          class="mb-1 flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-colors"
          :class="[
            sidebarOpen ? '' : 'justify-center',
            route.name === item.id ? 'bg-brand-600 font-semibold text-white shadow-md' : 'text-slate-300 hover:bg-white/10 hover:text-white'
          ]">
          <component :is="item.icon" :size="19" />
          <span v-if="sidebarOpen">{{ item.label }}</span>
          <span v-if="sidebarOpen && item.id === 'adminNotifications' && alerts.unreadCount"
            class="ml-auto rounded-full bg-white/15 px-2 py-0.5 text-xs text-white">{{ alerts.unreadCount }}</span>
        </router-link>
      </div>
    </nav>

    <div class="shrink-0 border-t border-white/10 p-3">
      <router-link to="/" title="View store" aria-label="View store"
        class="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-slate-300 hover:bg-white/10"
        :class="{ 'justify-center': !sidebarOpen }">
        <Store :size="19" />
        <template v-if="sidebarOpen">View store <ArrowUpRight class="ml-auto" :size="16" /></template>
      </router-link>
      <button
        @click="handleLogout"
        :title="'Logout'"
        :class="[
          'flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium',
          'text-slate-300 transition-colors hover:bg-rose-400/10 hover:text-rose-200',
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
import { markRaw, computed } from 'vue'
import { useNotificationStore } from '@/stores/notifications'
import { useAuthStore } from '@/stores/auth';
import { toast } from '@/utils/toast';
import { PERMISSIONS, can } from '@/constants/permissions';

import { useRouter, useRoute } from 'vue-router';
import {
  LayoutDashboard, Users, Package, ShoppingCart, BarChart3, Settings, LogOut, ShoppingBag, PanelLeft, Store, ArrowUpRight, X, Folder, Bell, Image, Tag
} from 'lucide-vue-next'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore();
const alerts = useNotificationStore()

defineProps({
  sidebarOpen: Boolean
})

const emit = defineEmits(['toggle-sidebar'])

const groupOrder = ['Workspace', 'Catalog', 'Management']

// Menu items configuration — only show what the signed-in role can open.
const allMenuItems = [
  { id: 'adminDashboard', label: 'Dashboard', icon: markRaw(LayoutDashboard), permission: PERMISSIONS.DASHBOARD_VIEW, group: 'Workspace' },
  { id: 'adminCategories', label: 'Categories', icon: markRaw(Folder), permission: PERMISSIONS.CATEGORIES_VIEW, group: 'Catalog' },
  { id: 'adminBanners', label: 'Banners', icon: markRaw(Image), permission: PERMISSIONS.BANNERS_VIEW, group: 'Catalog' },
  { id: 'adminProducts', label: 'Products', icon: markRaw(Package), permission: PERMISSIONS.PRODUCTS_VIEW, group: 'Catalog' },
  { id: 'adminPromotions', label: 'Promotions', icon: markRaw(Tag), permission: PERMISSIONS.PROMOTIONS_VIEW, group: 'Catalog' },
  { id: 'adminUsers', label: 'Users', icon: markRaw(Users), permission: PERMISSIONS.USERS_VIEW, group: 'Workspace' },
  { id: 'adminOrders', label: 'Orders', icon: markRaw(ShoppingCart), permission: PERMISSIONS.ORDERS_VIEW, group: 'Workspace' },
  { id: 'adminNotifications', label: 'Notifications', icon: markRaw(Bell), permission: PERMISSIONS.NOTIFICATIONS_VIEW, group: 'Management' },
  { id: 'adminAnalytics', label: 'Analytics', icon: markRaw(BarChart3), permission: PERMISSIONS.ANALYTICS_VIEW, group: 'Workspace' },
  { id: 'adminSettings', label: 'Settings', icon: markRaw(Settings), permission: PERMISSIONS.SETTINGS_VIEW, group: 'Management' },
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

function closeDrawer() {
  if (window.innerWidth < 1024) emit('toggle-sidebar')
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
