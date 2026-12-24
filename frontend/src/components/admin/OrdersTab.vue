<template>
  <div class="space-y-6">
    <PageHeader title="Orders" subtitle="Track and review customer orders.">
      <template #actions>
        <button class="btn-outline btn-sm" type="button" :disabled="orderStore.loading" @click="orderStore.getAdminOrders()">
          <RefreshCw :size="15" />
          Refresh
        </button>
      </template>
    </PageHeader>

    <!-- Stats Cards -->
    <div class="compact-metrics grid gap-2 sm:grid-cols-3 sm:gap-4">
      <StatCard title="Total Orders" :value="orderStore.orders.length" change="All orders" icon="ShoppingCart"
        icon-color="blue" />
      <StatCard title="Revenue" :value="formatMoney(orderStore.totalRevenue)" change="From paid orders" icon="DollarSign"
        icon-color="green" />
      <StatCard title="Avg. Order Value" :value="formatMoney(orderStore.avgOrderValue)" change="Per paid order"
        icon="TrendingUp" icon-color="purple" />
    </div>

    <!-- Error -->
    <div v-if="orderStore.error" role="alert"
      class="card border-red-100 bg-red-50 p-4 text-sm font-medium text-red-700">
      {{ orderStore.error }}
      <button class="ml-2 underline hover:no-underline" @click="orderStore.getAdminOrders()">Retry</button>
    </div>

    <!-- Filters -->
    <div class="card flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
      <div class="relative w-full sm:max-w-xs">
        <Search class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" :size="18" />
        <input v-model="search" type="search" aria-label="Search orders" placeholder="Search order ID or customer…"
          class="input pl-10" />
      </div>
      <div class="flex flex-wrap items-center gap-2">
        <select v-model="statusFilter" aria-label="Filter orders" class="input w-auto py-2 text-sm">
          <option value="all">All statuses</option>
          <option value="review">Payment review</option>
          <option v-for="status in statusOptions" :key="status" :value="status">{{ formatStatus(status) }}</option>
        </select>
        <button v-if="hasFilters" type="button" class="btn-ghost btn-sm" @click="clearFilters">Clear</button>
      </div>
      <p class="text-sm text-ink-400 sm:ml-auto">
        {{ filteredOrders.length }} of {{ orderStore.orders.length }} orders
      </p>
    </div>

    <!-- Orders Table -->
    <div class="card overflow-hidden">
      <!-- Loading -->
      <div v-if="orderStore.loading" class="space-y-3 p-6">
        <div v-for="n in 5" :key="n" class="flex items-center gap-4">
          <div class="skeleton h-4 w-16"></div>
          <div class="skeleton h-4 w-40"></div>
          <div class="skeleton ml-auto h-4 w-20"></div>
          <div class="skeleton h-6 w-20 rounded-full"></div>
        </div>
      </div>

      <!-- Empty -->
      <EmptyState
        v-else-if="!filteredOrders.length"
        icon="ShoppingBag"
        :title="hasFilters ? 'No matching orders' : 'No orders yet'"
        :description="hasFilters ? 'Try a different search or status.' : 'Customer orders will appear here once they are placed.'"
      >
        <button v-if="hasFilters" type="button" class="btn-outline btn-sm" @click="clearFilters">Clear filters</button>
      </EmptyState>

      <!-- Data -->
      <div v-else class="admin-table-wrap overflow-x-auto">
        <table class="admin-table w-full min-w-[720px] text-sm">
          <thead class="bg-ink-50/80 text-left text-[11px] font-bold uppercase tracking-[0.12em] text-ink-500">
            <tr>
              <th class="px-5 py-3 sm:px-6">Order ID</th>
              <th class="px-5 py-3 sm:px-6">Customer</th>
              <th class="px-5 py-3 sm:px-6">Amount</th>
              <th class="px-5 py-3 sm:px-6">Status</th>
              <th class="px-5 py-3 sm:px-6">Date</th>
              <th class="px-5 py-3 sm:px-6">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-ink-100">
            <tr v-for="order in paginatedOrders" :key="order.id" class="transition-colors hover:bg-brand-50/40">
              <td class="px-5 py-4 font-semibold text-ink-800 sm:px-6">#{{ order.id }}</td>
              <td data-label="Customer" class="px-5 py-4 text-ink-600 sm:px-6">
                {{ order.userOrder?.username || order.userOrder?.email || 'N/A' }}
              </td>
              <td data-label="Amount" class="px-5 py-4 font-semibold text-ink-900 sm:px-6">{{ formatMoney(order.totalAmount) }}</td>
              <td data-label="Status" class="px-5 py-4 sm:px-6">
                <span v-if="pendingPayment(order)" class="chip bg-amber-50 text-amber-800">Payment review</span>
                <span v-else :class="['chip', statusClasses[order.status] || 'bg-ink-100 text-ink-600']">
                  {{ formatStatus(order.status) }}
                </span>
              </td>
              <td data-label="Date" class="px-5 py-4 text-ink-600 sm:px-6">{{ formatDate(order.createdAt) }}</td>
              <td data-label="Actions" class="px-5 py-4 sm:px-6">
                <button type="button"
                  class="text-sm font-semibold text-brand-600 transition-colors hover:text-brand-700"
                  @click="openDetails(order)">
                  View details
                </button>
              </td>
            </tr>
          </tbody>
        </table>

        <div class="flex flex-col gap-3 border-t border-ink-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p class="text-xs text-ink-500">
            Showing
            <span class="font-semibold text-ink-600">{{ rangeStart }}–{{ rangeEnd }}</span>
            of {{ filteredOrders.length }} orders
          </p>

          <div class="flex items-center gap-1.5">
            <button
              type="button"
              class="btn-outline btn-sm !px-2.5"
              :disabled="currentPage === 1"
              aria-label="Previous page"
              @click="goToPage(currentPage - 1)"
            >
              <ChevronLeft :size="16" />
              <span class="hidden sm:inline">Previous</span>
            </button>

            <button
              v-for="page in visiblePages"
              :key="page"
              type="button"
              :class="[
                'grid h-9 w-9 place-items-center rounded-xl text-xs font-semibold transition-all duration-200',
                page === currentPage
                  ? 'bg-brand-600 text-white shadow-sm'
                  : 'text-ink-500 hover:bg-brand-50 hover:text-brand-700',
              ]"
              :aria-label="`Page ${page}`"
              :aria-current="page === currentPage ? 'page' : undefined"
              @click="goToPage(page)"
            >
              {{ page }}
            </button>

            <button
              type="button"
              class="btn-outline btn-sm !px-2.5"
              :disabled="currentPage === totalPages"
              aria-label="Next page"
              @click="goToPage(currentPage + 1)"
            >
              <span class="hidden sm:inline">Next</span>
              <ChevronRight :size="16" />
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Details Modal -->
    <AdminDialog v-if="selectedOrder" :title="`Order #${selectedOrder.id}`"
      :icon="ShoppingBag" width="max-w-3xl" :busy="reviewBusy" @close="closeDetails">
      <div class="p-5 sm:p-6">
        <div class="mb-5 grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
          <div>
            <p class="font-semibold text-ink-800">Customer</p>
            <p class="mt-0.5 text-ink-600">
              {{ selectedOrder.userOrder?.username || selectedOrder.userOrder?.email || 'N/A' }}
            </p>
          </div>
          <div>
            <p class="font-semibold text-ink-800">Status</p>
            <p class="mt-1">
              <span :class="['chip', statusClasses[selectedOrder.status] || 'bg-ink-100 text-ink-600']">
                {{ formatStatus(selectedOrder.status) }}
              </span>
            </p>
          </div>
          <div>
            <p class="font-semibold text-ink-800">Total Amount</p>
            <p class="mt-0.5 text-ink-600">{{ formatMoney(selectedOrder.totalAmount) }}</p>
          </div>
          <div>
            <p class="font-semibold text-ink-800">Payment Method</p>
            <p class="mt-0.5 text-ink-600">{{ formatMethod(selectedOrder.orderTransactions?.[0]?.paymentMethod) }}</p>
          </div>
          <div>
            <p class="font-semibold text-ink-800">Date</p>
            <p class="mt-0.5 text-ink-600">{{ formatDate(selectedOrder.createdAt) }}</p>
          </div>
        </div>

        <div class="overflow-hidden rounded-xl border border-ink-100">
          <div class="admin-table-wrap overflow-x-auto">
            <table class="admin-table w-full min-w-[420px] text-sm">
              <thead class="bg-ink-50/80 text-left text-[11px] font-bold uppercase tracking-[0.12em] text-ink-500">
                <tr>
                  <th class="px-4 py-2.5">Product</th>
                  <th class="px-4 py-2.5">Qty</th>
                  <th class="px-4 py-2.5">Price</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-ink-100">
                <tr v-for="item in selectedOrder.orderItems || []" :key="item.id">
                  <td class="px-4 py-3 font-medium text-ink-800">{{ item.orderProduct?.name || 'Product' }}</td>
                  <td data-label="Qty" class="px-4 py-3 text-ink-600">{{ item.quantity }}</td>
                  <td data-label="Price" class="px-4 py-3 text-ink-800">{{ formatMoney(item.price) }}</td>
                </tr>
                <tr v-if="!selectedOrder.orderItems || selectedOrder.orderItems.length === 0">
                  <td class="px-4 py-6 text-center text-ink-400" colspan="3">No items found</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- Manual payment slip review -->
        <div v-if="pendingManualTransaction" class="mt-5 rounded-xl border border-amber-200 bg-amber-50/60 p-4">
          <div class="mb-3 flex items-center justify-between gap-3">
            <div>
              <h3 class="font-display text-sm font-bold text-ink-800">Payment slip review</h3>
              <p class="mt-0.5 text-xs text-ink-500">
                {{ formatMethod(pendingManualTransaction.paymentMethod) }} ·
                {{ formatMoney(pendingManualTransaction.totalAmount) }}
              </p>
            </div>
            <span class="chip bg-amber-100 text-amber-700">Pending review</span>
          </div>

          <a v-if="pendingManualTransaction.proofUrl" :href="pendingManualTransaction.proofUrl" target="_blank" rel="noopener"
            class="block overflow-hidden rounded-lg border border-ink-100 bg-white">
            <p v-if="proofError" class="p-4 text-center text-sm font-medium text-brand-700">Open original payment slip ↗</p>
            <img v-else @error="proofError = true" :src="pendingManualTransaction.proofUrl" alt="Customer payment slip"
              class="mx-auto max-h-72 w-full object-contain" />
          </a>
          <p v-else class="rounded-lg bg-white p-4 text-sm text-ink-600">No payment slip attached.</p>

          <p v-if="reviewError" role="alert" class="mt-3 text-xs font-medium text-red-600">{{ reviewError }}</p>

          <div class="mt-4 flex flex-col gap-2 sm:flex-row">
            <button type="button" @click="reviewPayment(true)" :disabled="reviewBusy" class="btn btn-primary flex-1">
              <Loader2 v-if="reviewBusy" :size="16" class="animate-spin" />
              <CheckCircle2 v-else :size="16" />
              Approve payment
            </button>
            <button type="button" @click="reviewPayment(false)" :disabled="reviewBusy"
              class="btn btn-outline flex-1 !text-red-600">
              <XCircle :size="16" />
              Reject
            </button>
          </div>
          <p class="mt-2 text-[11px] leading-relaxed text-ink-400">
            Approving marks the order as paid and deducts the purchased items from stock.
            Rejecting cancels the order.
          </p>
        </div>
      </div>
    </AdminDialog>
  </div>
</template>

<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { ShoppingBag, CheckCircle2, XCircle, Loader2, Search, RefreshCw, ChevronLeft, ChevronRight } from 'lucide-vue-next'
import { useRoute, useRouter } from 'vue-router'
import { pendingPayment, useOrder } from '@/stores/order'

import AdminDialog from './AdminDialog.vue'
import PageHeader from '@/components/admin/PageHeader.vue'
import EmptyState from '@/components/admin/EmptyState.vue'
import StatCard from './StatCard.vue'

const orderStore = useOrder()
const selectedOrder = ref(null)
const reviewBusy = ref(false)
const reviewError = ref(null)
const proofError = ref(false)
const search = ref('')
const route = useRoute()
const router = useRouter()
const statusFilter = computed({
  get: () => route.query.status || 'all',
  set: (status) => router.replace({ query: { ...route.query, status: status === 'all' ? undefined : status } }),
})
const currentPage = ref(1)

const statusOptions = ['paid', 'processing', 'pending', 'shipped', 'delivered', 'cancelled']

const hasFilters = computed(() => Boolean(search.value.trim()) || statusFilter.value !== 'all')

const filteredOrders = computed(() => {
  const term = search.value.trim().toLowerCase()
  return (orderStore.orders || []).filter((order) => {
    if (statusFilter.value === 'review') {
      if (!pendingPayment(order)) return false
    } else if (statusFilter.value !== 'all' && order.status !== statusFilter.value) return false
    if (!term) return true
    const customer = `${order.userOrder?.username || ''} ${order.userOrder?.email || ''}`.toLowerCase()
    return String(order.id).includes(term) || customer.includes(term)
  })
})

/* ================= PAGINATION ================= */
const PAGE_SIZE = 10

const totalPages = computed(() => Math.max(1, Math.ceil(filteredOrders.value.length / PAGE_SIZE)))

const paginatedOrders = computed(() => {
  const start = (currentPage.value - 1) * PAGE_SIZE
  return filteredOrders.value.slice(start, start + PAGE_SIZE)
})

const rangeStart = computed(() =>
  filteredOrders.value.length ? (currentPage.value - 1) * PAGE_SIZE + 1 : 0,
)
const rangeEnd = computed(() =>
  Math.min(currentPage.value * PAGE_SIZE, filteredOrders.value.length),
)

const visiblePages = computed(() => {
  const total = totalPages.value
  if (total <= 5) return Array.from({ length: total }, (_, index) => index + 1)
  let start = Math.max(1, currentPage.value - 1)
  const end = Math.min(total, start + 4)
  start = Math.max(1, end - 4)
  return Array.from({ length: end - start + 1 }, (_, index) => start + index)
})

const goToPage = (page) => {
  currentPage.value = Math.min(Math.max(page, 1), totalPages.value)
}

watch([search, statusFilter], () => {
  currentPage.value = 1
})

watch(() => orderStore.orders?.length, () => {
  if (currentPage.value > totalPages.value) currentPage.value = totalPages.value
})

const clearFilters = () => {
  search.value = ''
  statusFilter.value = 'all'
}

// The slip awaiting admin decision, if any.
const pendingManualTransaction = computed(() => pendingPayment(selectedOrder.value))

onMounted(() => {
  orderStore.getAdminOrders()
})

const openDetails = (order) => {
  proofError.value = false
  reviewError.value = null
  selectedOrder.value = order
}

const closeDetails = () => {
  selectedOrder.value = null
  reviewError.value = null
}

const reviewPayment = async (approve) => {
  const transaction = pendingManualTransaction.value
  if (!transaction || reviewBusy.value) return

  reviewBusy.value = true
  reviewError.value = null

  try {
    const res = await fetch(`/api/payments/transactions/${transaction.id}/${approve ? 'approve' : 'reject'}`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
    })

    const data = await res.json().catch(() => ({}))
    if (!res.ok) {
      throw new Error(data.message || data.msg || `Could not ${approve ? 'approve' : 'reject'} the payment.`)
    }

    await orderStore.getAdminOrders()
    closeDetails()
  } catch (err) {
    reviewError.value = err.message || 'Something went wrong. Please try again.'
  } finally {
    reviewBusy.value = false
  }
}

const formatDate = (dateString) => {
  if (!dateString) return 'N/A'
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric', month: 'short', day: 'numeric',
  })
}

const formatMoney = (value) => `$${Number(value || 0).toFixed(2)}`

const formatStatus = (status) => (status || 'unknown').replaceAll('_', ' ').replace(/^./, c => c.toUpperCase())

const formatMethod = (method) => {
  if (!method) return 'N/A'
  return { khqr: 'KHQR', bank: 'Bank transfer', credit_card: 'Credit card' }[method] || method
}

// Status CSS classes - match backend statuses
const statusClasses = {
  paid: 'bg-green-100 text-green-700',
  pending: 'bg-yellow-100 text-yellow-700',
  processing: 'bg-blue-100 text-blue-700',
  cancelled: 'bg-red-100 text-red-700',
  completed: 'bg-green-100 text-green-700',
  failed: 'bg-red-100 text-red-700',
  pending_review: 'bg-amber-100 text-amber-700',
  shipped: 'bg-indigo-100 text-indigo-700',
  delivered: 'bg-emerald-100 text-emerald-700',
}
</script>
