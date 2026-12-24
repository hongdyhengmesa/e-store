<template>
  <div class="flex min-w-0 flex-1 items-center justify-between gap-3">
    <nav aria-label="Breadcrumb" class="hidden items-center gap-2 text-sm xl:flex">
      <router-link to="/admin/dashboard" class="text-ink-500 hover:text-brand-600">Admin</router-link>
      <ChevronRight :size="15" class="text-ink-400" />
      <span class="font-semibold text-ink-800" aria-current="page">{{ $route.meta.title }}</span>
    </nav>
    <!-- Search -->
    <div class="relative min-w-0 flex-1 sm:max-w-md xl:max-w-sm">
      <Search class="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-500" :size="18" />
      <input
        ref="searchInput" v-model="searchQuery"
        type="search"
        placeholder="Search…"
        aria-label="Search inventory"
        @keyup.enter="submitSearch"
        class="input border-ink-200 bg-ink-50 py-2.5 pl-10 pr-2 sm:pr-16 focus:border-brand-400 focus:bg-white focus:ring-brand-100"
      />
      <kbd v-if="!searchQuery" class="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded-md border border-ink-200 bg-white px-1.5 py-0.5 text-xs text-ink-500 sm:block">{{ shortcut }}</kbd>
    </div>

    <!-- Right side -->
    <div class="flex shrink-0 items-center gap-1 sm:gap-3">
      <!-- Notifications -->
      <div ref="notificationPanel" class="relative">
        <button
          @click="$emit('toggle-notifications')"
          class="relative grid h-10 w-10 place-items-center rounded-full border border-ink-200 text-ink-600 transition-all duration-200 ease-smooth hover:bg-brand-50 hover:text-brand-600"
          aria-label="Notifications" :aria-expanded="showNotifications"
        >
          <Bell :size="20" />
          <span
            v-if="unreadCount > 0"
            class="absolute -right-0.5 -top-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-gradient-to-br from-rose-500 to-red-500 px-1 text-[10px] font-bold text-white ring-2 ring-white"
          >
            {{ unreadCount }}
          </span>
        </button>

        <!-- Dropdown -->
        <div
          v-if="showNotifications"
          class="fixed right-4 top-16 z-50 sm:absolute sm:right-0 sm:top-full sm:mt-3 w-[min(21rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-ink-100 bg-white shadow-card ring-1 ring-ink-900/5"
        >
          <div class="flex items-center justify-between border-b border-ink-100 px-5 py-4">
            <h3 class="font-display text-base font-bold text-ink-900">Notifications</h3>
            <span v-if="unreadCount > 0" class="text-xs font-semibold text-brand-600">{{ unreadCount }} new</span>
          </div>

          <div class="max-h-[min(24rem,55dvh)] overflow-y-auto">
            <!-- Empty state -->
            <div v-if="notifications.length === 0" class="px-6 py-10 text-center">
              <div class="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-full bg-ink-100">
                <Bell :size="26" class="text-ink-400" />
              </div>
              <p class="font-semibold text-ink-700">No notifications</p>
              <p class="mt-1 text-sm text-ink-400">You're all caught up!</p>
            </div>

            <!-- Items -->
            <div
              v-else
              v-for="notification in notifications"
              :key="notification.id"
              :class="[
                'border-b border-ink-100 px-5 py-4 transition-colors hover:bg-ink-50',
                !notification.read ? 'bg-brand-50/60' : '',
                notification.priority === 'high' ? 'border-l-4 border-l-red-500' : ''
              ]"
            >
              <div class="flex items-start gap-3">
                <span
                  :class="[
                    'mt-1.5 h-2 w-2 shrink-0 rounded-full',
                    !notification.read
                      ? (notification.priority === 'high' ? 'bg-red-500' : 'bg-brand-500')
                      : 'bg-ink-300'
                  ]"
                ></span>
                <div class="min-w-0 flex-1">
                  <p
                    :class="[
                      'text-sm font-semibold',
                      notification.priority === 'high' ? 'text-red-700' : 'text-ink-900'
                    ]"
                  >
                    {{ notification.title }}
                  </p>
                  <p class="mt-1 text-sm leading-relaxed text-ink-600">{{ notification.message }}</p>
                  <p class="mt-1 text-xs text-ink-500">{{ notification.time }}</p>
                </div>
              </div>
            </div>
          </div>

          <div v-if="notifications.length > 0" class="border-t border-ink-100 p-3">
            <button
              @click="$emit('view-all-notifications')"
              class="w-full rounded-xl px-3 py-2 text-center text-sm font-semibold text-brand-600 transition-colors hover:bg-brand-50 hover:text-brand-700"
            >
              View All Notifications
            </button>
          </div>
        </div>
      </div>

      <!-- Profile -->
      <router-link
        :to="{ name: 'adminSettings' }"
        title="Open settings"
        class="flex items-center gap-2.5 rounded-xl border-l border-ink-100 pl-3 transition-opacity hover:opacity-75 sm:pl-4"
      >
        <div class="hidden max-w-40 truncate text-right sm:block">
          <p class="truncate text-sm font-semibold leading-tight text-ink-800">{{ displayName }}</p>
          <p class="text-xs text-ink-500">{{ roleInfo.label }}</p>
        </div>
        <div
          class="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-100 text-xs font-bold text-brand-800"
        >
          {{ initials }}
        </div>
      </router-link>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { Search, Bell, ChevronRight } from 'lucide-vue-next'
import { useAuthStore } from '@/stores/auth'
import { roleMeta } from '@/constants/roles'

const authStore = useAuthStore()
const router = useRouter()
const searchQuery = ref('')

const searchInput = ref(null)
const notificationPanel = ref(null)
const shortcut = /Mac/.test(navigator.platform) ? '⌘ K' : 'Ctrl K'

function focusSearch(event) {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k' && !document.querySelector('[aria-modal="true"]')) {
    event.preventDefault()
    searchInput.value.select()
  }
}
function dismissOutside(event) {
  if (props.showNotifications && !notificationPanel.value.contains(event.target)) emit('toggle-notifications')
}
onMounted(() => {
  window.addEventListener('keydown', focusSearch)
  document.addEventListener('pointerdown', dismissOutside)
})
onUnmounted(() => {
  window.removeEventListener('keydown', focusSearch)
  document.removeEventListener('pointerdown', dismissOutside)
})

const submitSearch = () => {
  const q = searchQuery.value.trim()
  if (!q) return
  router.push({ name: 'adminProducts', query: { search: q } })
  searchQuery.value = ''
  searchInput.value.blur()
}

const displayName = computed(() => authStore.user?.username || 'Account')
const roleInfo = computed(() => roleMeta(authStore.user?.roleId))
const initials = computed(() => {
  const name = displayName.value.trim()
  if (!name) return '?'
  return name.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase()
})

const props = defineProps({
  unreadCount: Number,
  showNotifications: Boolean,
  notifications: {
    type: Array,
    default: () => []
  }
})

const emit = defineEmits(['toggle-notifications', 'view-all-notifications'])
</script>
