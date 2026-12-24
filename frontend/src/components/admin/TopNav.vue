<template>
  <div class="flex min-w-0 flex-1 items-center justify-between gap-3">
    <!-- Search -->
    <div class="relative min-w-0 flex-1 sm:max-w-md">
      <Search class="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-brand-400" :size="18" />
      <input
        v-model="searchQuery"
        type="search"
        placeholder="Search inventory..."
        aria-label="Search inventory"
        @keyup.enter="submitSearch"
        class="input border-ink-200 bg-ink-50/70 py-2 pl-10 pr-4 focus:border-brand-400 focus:bg-white focus:ring-brand-100"
      />
    </div>

    <!-- Right side -->
    <div class="flex shrink-0 items-center gap-1 sm:gap-3">
      <!-- Notifications -->
      <div class="relative">
        <button
          @click="$emit('toggle-notifications')"
          class="relative grid h-9 w-9 place-items-center rounded-xl text-ink-500 transition-all duration-200 ease-smooth hover:bg-brand-50 hover:text-brand-600"
          aria-label="Notifications"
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
          class="absolute right-0 top-full z-50 mt-3 w-[min(21rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-ink-100 bg-white shadow-card ring-1 ring-ink-900/5"
        >
          <div class="flex items-center justify-between border-b border-ink-100 px-5 py-4">
            <h3 class="font-display text-base font-bold text-ink-900">Notifications</h3>
            <span v-if="unreadCount > 0" class="text-xs font-semibold text-brand-600">{{ unreadCount }} new</span>
          </div>

          <div class="max-h-96 overflow-y-auto">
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
                  <p class="mt-1 text-xs text-ink-400">{{ notification.time }}</p>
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
        <div class="hidden text-right sm:block">
          <p class="text-sm font-semibold leading-tight text-ink-800">{{ displayName }}</p>
          <p class="text-xs text-ink-400">{{ roleInfo.label }}</p>
        </div>
        <div
          class="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-brand-500 to-violet-600 text-xs font-bold text-white shadow-glow ring-2 ring-brand-100"
        >
          {{ initials }}
        </div>
      </router-link>
    </div>
  </div>
</template>

<script setup>
import { defineProps, defineEmits, computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { Search, Bell } from 'lucide-vue-next'
import { useAuthStore } from '@/stores/auth'
import { roleMeta } from '@/constants/roles'

const authStore = useAuthStore()
const router = useRouter()
const searchQuery = ref('')

const submitSearch = () => {
  const q = searchQuery.value.trim()
  if (q) router.push({ name: 'adminProducts', query: { search: q } })
}

const displayName = computed(() => authStore.user?.username || 'Account')
const roleInfo = computed(() => roleMeta(authStore.user?.roleId))
const initials = computed(() => {
  const name = displayName.value.trim()
  if (!name) return '?'
  return name.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase()
})

defineProps({
  unreadCount: Number,
  showNotifications: Boolean,
  notifications: {
    type: Array,
    default: () => []
  }
})

defineEmits(['toggle-notifications', 'view-all-notifications'])
</script>
