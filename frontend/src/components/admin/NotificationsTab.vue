<template>
  <div class="space-y-6">
    <PageHeader title="Notifications" subtitle="Review low stock and restock products.">
      <template #actions>
        <button class="btn-outline btn-sm" :disabled="notificationStore.loading" type="button" @click="notificationStore.fetchLowStockNotifications()">
          <RefreshCw :size="15" :class="{ 'animate-spin': notificationStore.loading }" /> Refresh
        </button>
      </template>
    </PageHeader>

    <div v-if="notificationStore.error" role="alert"
      class="card border-red-100 bg-red-50 p-4 text-sm font-medium text-red-700">
      {{ notificationStore.error }}
    </div>

    <div class="flex flex-wrap items-center justify-between gap-3">
      <p class="text-sm font-medium text-ink-600">{{ notificationStore.unreadCount }} unread · {{ criticalNotifications.length }} out of stock</p>
      <button v-if="notificationStore.unreadCount" class="inline-flex items-center gap-2 text-sm font-semibold text-brand-700"
        @click="notificationStore.markAllAsRead()">
        <CheckCheck :size="17" /> Mark all as read
      </button>
    </div>

    <!-- Filter Tabs -->
    <div class="card overflow-hidden">
      <div class="flex flex-wrap gap-1 border-b border-ink-100 p-3">
        <button v-for="filter in filters" :key="filter.key" :aria-pressed="activeFilter === filter.key" @click="activeFilter = filter.key" :class="[
          'flex shrink-0 items-center gap-2 whitespace-nowrap rounded-xl px-3 py-2 text-sm font-semibold transition-colors',
          activeFilter === filter.key
            ? 'bg-brand-50 text-brand-700'
            : 'text-ink-500 hover:bg-ink-50 hover:text-ink-800'
        ]">
          {{ filter.label }}
          <span v-if="filter.count > 0" :class="[
            'rounded-full px-2 py-0.5 text-[11px] font-bold',
            activeFilter === filter.key ? 'bg-brand-100 text-brand-700' : 'bg-ink-100 text-ink-600'
          ]">
            {{ filter.count }}
          </span>
        </button>
      </div>

      <div v-if="notificationStore.loading && !notificationStore.notifications.length" class="space-y-3 p-6">
        <div v-for="n in 4" :key="n" class="flex gap-4">
          <div class="skeleton h-11 w-11 shrink-0 rounded-xl"></div>
          <div class="flex-1 space-y-2 py-1">
            <div class="skeleton h-4 w-1/3"></div>
            <div class="skeleton h-3 w-2/3"></div>
          </div>
        </div>
      </div>

      <div v-else-if="filteredNotifications.length === 0" class="p-12 text-center">
        <div class="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-full bg-ink-100">
          <Bell :size="30" class="text-ink-500" />
        </div>
        <p class="font-display text-base font-bold text-ink-700">No notifications</p>
        <p class="mt-1 text-sm text-ink-500">No stock alerts match this view.</p>
      </div>

      <div v-else>
        <div v-for="(notification, index) in filteredNotifications" :key="notification.id" :class="[
          'cursor-pointer p-5 transition-colors hover:bg-ink-50 sm:p-6',
          index !== filteredNotifications.length - 1 ? 'border-b border-ink-100' : '',
          !notification.read ? 'bg-brand-50/50' : '',
          notification.priority === 'high' ? 'border-l-4 border-l-red-500' : ''
        ]" @click="notificationStore.markAsRead(notification.id)">
          <div class="flex items-start gap-4">
            <div :class="[
              'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl',
              notification.priority === 'high'
                ? 'bg-red-100 text-red-600'
                : notification.read
                  ? 'bg-ink-100 text-ink-500'
                  : 'bg-brand-100 text-brand-600'
            ]">
              <AlertCircle v-if="notification.priority === 'high'" :size="21" />
              <Package v-else :size="21" />
            </div>

            <div class="min-w-0 flex-1">
              <div class="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div class="min-w-0">
                  <h3 :class="[
                    'text-sm font-bold sm:text-base',
                    notification.priority === 'high' ? 'text-red-700' : 'text-ink-900'
                  ]">
                    {{ notification.title }}
                  </h3>
                  <p class="mt-1 text-sm leading-relaxed text-ink-600">{{ notification.message }}</p>
                  <div class="mt-2 flex flex-wrap items-center gap-4">
                    <span class="text-xs text-ink-500">{{ notification.time }}</span>
                    <span v-if="!notification.read"
                      class="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-600">
                      <span class="h-2 w-2 rounded-full bg-brand-600"></span>
                      Unread
                    </span>
                  </div>
                </div>

                <div class="flex shrink-0 items-center gap-2">
                  <router-link :to="{ name: 'adminProducts', query: { search: notification.productName } }"
                    class="btn-outline btn-sm" @click.stop="notificationStore.markAsRead(notification.id)">
                    Inventory <ArrowUpRight :size="15" />
                  </router-link>
                  <button v-if="!notification.read" @click.stop="notificationStore.markAsRead(notification.id)"
                    class="grid h-9 w-9 place-items-center rounded-lg text-brand-600 transition-colors hover:bg-brand-50"
                    title="Mark as read">
                    <Check :size="18" />
                  </button>
                  <button @click.stop="deleteNotification(notification.id)"
                    class="grid h-9 w-9 place-items-center rounded-lg text-red-600 transition-colors hover:bg-red-50"
                    title="Delete">
                    <Trash2 :size="18" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Bulk Actions -->
    <div v-if="filteredNotifications.length > 0" class="flex flex-wrap justify-end gap-3">
      <button @click="clearAllNotifications"
        class="btn-sm inline-flex items-center justify-center rounded-xl px-3.5 py-2 text-xs font-semibold text-red-600 transition-all hover:bg-red-50">
        Clear all
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { ArrowUpRight, CheckCheck, Bell, Package, AlertCircle, Check, Trash2, RefreshCw } from 'lucide-vue-next'
import { useNotificationStore } from '@/stores/notifications'
import { toast } from '@/utils/toast'
import PageHeader from '@/components/admin/PageHeader.vue'

const notificationStore = useNotificationStore()
const activeFilter = ref('all')

const unreadNotifications = computed(() =>
  notificationStore.notifications.filter((n) => !n.read),
)
const readNotifications = computed(() =>
  notificationStore.notifications.filter((n) => n.read),
)
const criticalNotifications = computed(() =>
  notificationStore.notifications.filter((n) => n.priority === 'high'),
)

const filters = computed(() => [
  { key: 'all', label: 'All', count: notificationStore.notifications.length },
  { key: 'unread', label: 'Unread', count: unreadNotifications.value.length },
  { key: 'critical', label: 'Critical', count: criticalNotifications.value.length },
  { key: 'read', label: 'Read', count: readNotifications.value.length },
])

const filteredNotifications = computed(() => {
  switch (activeFilter.value) {
    case 'unread': return unreadNotifications.value
    case 'critical': return criticalNotifications.value
    case 'read': return readNotifications.value
    default: return notificationStore.notifications
  }
})

const deleteNotification = (id) => {
  notificationStore.updateNotifications(
    notificationStore.notifications.filter((n) => n.id !== id),
  )
}

const clearAllNotifications = async () => {
  if (await toast.confirm('Clear all notifications?')) {
    notificationStore.updateNotifications([])
  }
}

onMounted(() => notificationStore.fetchLowStockNotifications())
</script>
