<template>
  <div class="flex min-h-screen admin-shell bg-[#f4f6fa] font-sans text-ink-800">
    <Sidebar
      :sidebar-open="sidebarOpen"
      @toggle-sidebar="toggleSidebar"
    />

    <div class="flex min-w-0 flex-1 flex-col" :inert="!desktop && sidebarOpen">
      <!-- Sticky top bar -->
      <header
        class="sticky top-0 z-30 flex h-[72px] shrink-0 items-center gap-2 border-b border-ink-200 bg-white px-4 sm:gap-3 sm:px-6 lg:px-8"
      >
        <button
          type="button"
          @click="toggleSidebar"
          class="grid h-9 w-9 shrink-0 place-items-center rounded-xl text-ink-600 transition-all duration-200 ease-smooth hover:bg-brand-50 hover:text-brand-600 lg:hidden"
          aria-label="Toggle navigation" ref="menuButton" :aria-expanded="sidebarOpen"
        >
          <Menu :size="20" />
        </button>

        <TopNav
          :unread-count="unreadCount"
          :notifications="notifications"
          :show-notifications="showNotifications"
          @toggle-notifications="showNotifications = !showNotifications"
          @view-all-notifications="viewAllNotifications"
        />
      </header>

      <main class="mx-auto w-full max-w-[1600px] min-w-0 flex-1 overflow-x-hidden p-4 sm:p-6 lg:p-8">
        <router-view v-slot="{ Component }">
          <Transition name="admin-page" mode="out-in">
            <component :is="Component" :key="route.name" />
          </Transition>
        </router-view>
      </main>
    </div>
  </div>
</template>

<script setup>
import { computed, nextTick, ref, watch, onMounted, onBeforeUnmount } from "vue";
import { useRoute, useRouter } from "vue-router";
import { storeToRefs } from "pinia";
import { Menu } from "lucide-vue-next";
import Sidebar from "@/components/admin/Sidebar.vue";
import TopNav from "@/components/admin/TopNav.vue";
import { useNotificationStore } from "@/stores/notifications";

const route = useRoute();
const router = useRouter();
const notificationStore = useNotificationStore();
const { notifications, unreadCount } = storeToRefs(notificationStore);

const breakpoint = window.matchMedia('(min-width: 1024px)')
const desktop = ref(breakpoint.matches)
const collapsed = ref(localStorage.getItem('estore:compactNav') === 'true')
const drawer = ref(false)
const menuButton = ref(null)
const sidebarOpen = computed(() => desktop.value ? !collapsed.value : drawer.value)
const showNotifications = ref(false)

function toggleSidebar() {
  showNotifications.value = false
  if (desktop.value) {
    collapsed.value = !collapsed.value
    localStorage.setItem('estore:compactNav', String(collapsed.value))
  } else {
    drawer.value = !drawer.value
    nextTick(() => (drawer.value ? document.getElementById('sidebar-toggle') : menuButton.value)?.focus())
  }
}

function resize(event) {
  desktop.value = event.matches
  drawer.value = false
  showNotifications.value = false
}

function closeOverlays(event) {
  if (event.key !== 'Escape') return
  if (drawer.value) toggleSidebar()
  showNotifications.value = false
}

watch(() => route.fullPath, () => {
  showNotifications.value = false
  drawer.value = false
})

const viewAllNotifications = () => {
  showNotifications.value = false;
  router.push({ name: "adminNotifications" });
};

onMounted(() => {
  notificationStore.startPolling()
  breakpoint.addEventListener('change', resize)
  window.addEventListener('keydown', closeOverlays)
})
onBeforeUnmount(() => {
  notificationStore.stopPolling()
  breakpoint.removeEventListener('change', resize)
  window.removeEventListener('keydown', closeOverlays)
})
</script>

<style src="../assets/admin.css"></style>
