<template>
  <div class="flex min-h-screen bg-gradient-to-br from-ink-50 via-white to-brand-50/40 font-sans text-ink-800">
    <Sidebar
      :sidebar-open="sidebarOpen"
      @toggle-sidebar="sidebarOpen = !sidebarOpen"
    />

    <div class="flex min-w-0 flex-1 flex-col">
      <!-- Sticky top bar -->
      <header
        class="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-2 border-b border-ink-100/90 bg-white/90 px-4 shadow-[0_1px_12px_rgba(15,23,42,0.04)] backdrop-blur-md sm:gap-3 sm:px-6 lg:px-8"
      >
        <button
          type="button"
          @click="sidebarOpen = !sidebarOpen"
          class="grid h-9 w-9 shrink-0 place-items-center rounded-xl text-ink-600 transition-all duration-200 ease-smooth hover:bg-brand-50 hover:text-brand-600 lg:hidden"
          aria-label="Toggle navigation"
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
        <router-view />
      </main>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, onMounted, onBeforeUnmount } from "vue";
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

// Start closed on small screens so the drawer never covers content on first paint.
const sidebarOpen = ref(typeof window !== "undefined" ? window.innerWidth >= 1024 : true);
const showNotifications = ref(false);

// Close overlays after navigating.
watch(() => route.fullPath, () => {
  showNotifications.value = false;
  if (typeof window !== "undefined" && window.innerWidth < 1024) {
    sidebarOpen.value = false;
  }
});

const viewAllNotifications = () => {
  showNotifications.value = false;
  router.push({ name: "adminNotifications" });
};

onMounted(() => notificationStore.startPolling());
onBeforeUnmount(() => notificationStore.stopPolling());
</script>
