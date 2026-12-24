<template>
  <div class="space-y-6">
    <PageHeader title="Dashboard" :subtitle="canViewAnalytics ? 'Store performance and recent activity' : 'Orders, inventory and store alerts'">
      <template #actions>
        <button class="btn-outline btn-sm" type="button" :disabled="refreshing" @click="refresh">
          <RefreshCw :size="15" :class="refreshing ? 'animate-spin' : ''" />
          <span>Refresh</span>
        </button>
        <button v-if="canViewAnalytics" class="btn-primary btn-sm" type="button" :disabled="refreshing || !!analyticsStore.error" @click="exportSummary">
          <Download :size="15" />
          <span>Export report</span>
        </button>
      </template>
    </PageHeader>

    <div
      v-if="canViewAnalytics && analyticsStore.error"
      role="alert"
      class="flex items-start gap-3 rounded-2xl border border-red-100 bg-red-50 p-4 text-sm text-red-700"
    >
      <CircleAlert :size="18" class="mt-0.5 shrink-0" />
      <span class="flex-1 font-medium">{{ analyticsStore.error }}</span>
      <button
        type="button"
        class="rounded-lg p-1 transition hover:bg-red-100"
        aria-label="Dismiss error"
        @click="analyticsStore.error = null"
      >
        <X :size="16" />
      </button>
    </div>

    <p v-if="canReviewOrders && orderStore.error" role="alert" class="rounded-xl bg-red-50 p-4 text-sm text-red-700">
      Couldn’t load payment reviews. <button class="font-semibold underline" @click="refresh">Retry</button>
    </p>

    <!-- Pending payment reviews -->
    <div
      v-if="canReviewOrders && pendingReviews.length"
      class="card flex flex-col gap-3 border-amber-200 bg-amber-50/70 p-4 sm:flex-row sm:items-center sm:justify-between"
    >
      <div class="flex items-start gap-3">
        <span class="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-amber-100 text-amber-700">
          <CreditCard :size="20" />
        </span>
        <div>
          <p class="font-display text-sm font-bold text-ink-900">
            {{ pendingReviews.length }} payment slip{{ pendingReviews.length === 1 ? '' : 's' }} awaiting review
          </p>
          <p class="mt-0.5 text-xs text-ink-500">Review and approve KHQR or bank transfers to update these orders.</p>
        </div>
      </div>
      <router-link :to="{ name: 'adminOrders', query: { status: 'review' } }" class="btn-secondary btn-sm shrink-0">
        Review payments
        <ArrowRight :size="15" />
      </router-link>
    </div>

    <StaffOverview v-if="!canViewAnalytics" />
    <template v-else>
      <!-- Key metrics -->
      <div class="grid grid-cols-1 min-[370px]:grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard
          class="primary-metric" title="Total revenue"
          :value="refreshing ? '...' : formatRevenue(totalRevenue)"
          change="Revenue from paid orders"
          icon="DollarSign"
          icon-color="blue"
        />
        <StatCard
          title="Registered users"
          :value="refreshing ? '...' : formatNumber(totalUsers)"
          change="Accounts in the system"
          icon="Users"
          icon-color="green"
        />
        <StatCard
          title="Paid orders"
          :value="refreshing ? '...' : formatNumber(totalOrders)"
          change="Successful payments"
          icon="Package"
          icon-color="purple"
        />
        <StatCard
          title="Cart abandonment"
          :value="refreshing ? '...' : formatPercentage(abandonmentRate)"
          change="Carts not completed"
          icon="ShoppingCart"
          icon-color="orange"
        />
      </div>

      <div class="grid min-w-0 grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1.85fr)_minmax(0,1fr)]">
        <ChartContainer title="Revenue">
          <template #actions>
            <select v-model="period" aria-label="Revenue period" class="input w-auto py-2 pl-3 pr-8 text-xs font-medium">
              <option value="months">Last 6 months</option>
              <option value="days">Last 7 days</option>
            </select>
          </template>
          <div v-if="revenueRows.length">
            <p class="mb-4 font-display text-2xl font-bold tabular-nums">{{ formatRevenue(periodTotal) }}</p>
            <div class="relative h-52 sm:h-60">
              <LineChart :data="revenueChart" />
            </div>
          </div>
          <div v-else-if="refreshing" class="skeleton h-64 rounded-xl"></div>
          <EmptyState v-else icon="Activity" title="No paid orders in this period" description="Choose another period to check revenue." />
        </ChartContainer>

        <ChartContainer title="Revenue by category">
          <template #actions>
            <router-link :to="{ name: 'adminAnalytics' }"
              aria-label="Open analytics" class="rounded-lg p-2 text-ink-500 hover:bg-brand-50 hover:text-brand-600">
              <ArrowUpRight :size="18" />
            </router-link>
          </template>
          <div v-if="analyticsStore.revenueByCategory.some(item => item.revenue > 0)" class="relative h-72">
            <DoughnutChart :data="analyticsStore.categoryChartData" />
          </div>
          <div v-else-if="refreshing" class="skeleton h-64 rounded-xl"></div>
          <EmptyState v-else icon="Inbox" title="No category sales yet" description="Revenue will appear after the first paid order." />
        </ChartContainer>
      </div>

      <!-- Activity + quick stats -->
      <div class="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div class="card min-w-0 p-5 sm:p-6 lg:col-span-2">
          <div class="mb-4 flex items-center justify-between gap-3">
            <div>
              <h2 class="font-display text-base font-bold text-ink-900">Recent activity</h2>
              <p class="mt-0.5 text-xs text-ink-500">Paid orders in the last 7 days</p>
            </div>
            <router-link
                :to="{ name: 'adminAnalytics' }"
              class="link-arrow !text-xs"
            >
              View analytics
            </router-link>
          </div>

          <div v-if="recentActivity.length" class="space-y-1">
            <ActivityItem
              v-for="day in recentActivity"
              :key="day.date"
              :title="`${day.orders} order${day.orders === 1 ? '' : 's'} placed`"
              :time="formatDate(day.date)"
              :status="formatRevenue(day.revenue)"
              :status-color="day.orders > 5 ? 'green' : 'blue'"
            />
          </div>
          <EmptyState
            v-else
            icon="Activity"
            title="No recent activity"
            description="Orders will appear here once customers start checking out."
          />
        </div>

        <div class="card min-w-0 p-5 sm:p-6">
          <h2 class="font-display text-base font-bold text-ink-900">At a glance</h2>

          <div class="mt-5 space-y-5">
            <div class="flex items-center justify-between gap-3 rounded-2xl bg-ink-50 p-4">
              <div>
                <p class="text-xs font-medium text-ink-500">Purchasing customers</p>
                <p class="mt-1 font-display text-xl font-bold text-ink-900">
                  {{ refreshing ? '...' : formatNumber(activeUsers) }}
                </p>
              </div>
              <span class="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-100 text-brand-700">
                <UserCheck :size="18" />
              </span>
            </div>

            <div class="flex items-center justify-between gap-3">
              <span class="text-sm text-ink-500">Paid orders per buyer</span>
              <span class="font-bold">{{ ordersPerBuyer }}</span>
            </div>
            <div class="flex items-center justify-between gap-3">
              <span class="text-sm text-ink-500">Cart completion</span>
              <span class="font-bold">{{ formatPercentage(cartCompletionRate) }}</span>
            </div>
            <div class="flex items-center justify-between gap-3 border-t border-ink-100 pt-4">
              <span class="text-sm text-ink-500">Average order value</span>
              <span class="font-display text-base font-bold text-ink-900">
                {{ refreshing ? '...' : formatRevenue(averageOrderValue) }}
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- Top products -->
      <div class="card p-5 sm:p-6">
        <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 class="font-display text-base font-bold text-ink-900">Top products</h2>
            <p class="mt-0.5 text-xs text-ink-500">Units sold in paid orders</p>
          </div>
          <router-link
            :to="{ name: 'adminAnalytics' }"
            class="link-arrow !text-xs"
          >
            View all
          </router-link>
        </div>

        <div v-if="topProducts.length" class="space-y-4">
          <div v-for="(product, index) in topProducts" :key="product.id" class="flex items-center gap-3">
            <span
              :class="[
                'grid h-8 w-8 shrink-0 place-items-center rounded-xl text-xs font-bold',
                index === 0
                  ? 'bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow-soft'
                  : index === 1
                    ? 'bg-gradient-to-br from-slate-400 to-slate-500 text-white shadow-soft'
                    : index === 2
                      ? 'bg-gradient-to-br from-amber-600 to-orange-700 text-white shadow-soft'
                      : 'bg-brand-50 text-brand-700'
              ]"
            >
              {{ index + 1 }}
            </span>
            <div class="min-w-0 flex-1">
              <div class="flex items-center justify-between gap-3">
                <p class="truncate text-sm font-semibold text-ink-800">{{ product.name }}</p>
                <p class="shrink-0 text-xs font-semibold text-ink-500">{{ product.sales }} sold</p>
              </div>
              <div class="mt-1.5 h-1.5 overflow-hidden rounded-full bg-ink-100">
                <div class="h-1.5 rounded-full bg-gradient-to-r from-brand-500 to-brand-400" :style="`width: ${product.share}%`"></div>
              </div>
            </div>
            <span class="w-20 shrink-0 text-right text-xs font-semibold text-ink-900">
              {{ formatRevenue(product.revenue) }}
            </span>
          </div>
        </div>
        <EmptyState
          v-else
          icon="Package"
          title="No sales yet"
          description="Top products will appear here after paid orders."
        />
      </div>
    </template>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { ArrowRight, ArrowUpRight, CircleAlert, CreditCard, Download, RefreshCw, UserCheck, X } from 'lucide-vue-next'
import { useAnalytics } from '@/stores/analytics'
import { useOrder, pendingPayment } from '@/stores/order'
import { useAuthStore } from '@/stores/auth'
import { can, PERMISSIONS } from '@/constants/permissions'

import StaffOverview from './StaffOverview.vue'
import PageHeader from '@/components/admin/PageHeader.vue'
import EmptyState from '@/components/admin/EmptyState.vue'
import StatCard from '@/components/admin/StatCard.vue'
import ActivityItem from '@/components/admin/ActivityItem.vue'
import ChartContainer from '@/components/admin/ChartContainer.vue'
import LineChart from './LineChart.vue'
import DoughnutChart from './DoughnutChart.vue'

const analyticsStore = useAnalytics()
const orderStore = useOrder()
const authStore = useAuthStore()

const canViewAnalytics = computed(() =>
  can(authStore.user?.roleId, PERMISSIONS.ANALYTICS_VIEW),
)
const canReviewOrders = computed(() =>
  can(authStore.user?.roleId, PERMISSIONS.ORDERS_VIEW) &&
  can(authStore.user?.roleId, PERMISSIONS.ORDERS_MANAGE),
)
const pendingReviews = computed(() => orderStore.orders.filter(pendingPayment))
const period = ref('months')
const revenueRows = computed(() => period.value === 'months' ? analyticsStore.revenueTrend : analyticsStore.dailyOrders)
const periodTotal = computed(() => revenueRows.value.reduce((sum, row) => sum + Number(row.revenue), 0))
const revenueChart = computed(() => ({
  labels: period.value === 'months'
    ? analyticsStore.revenueTrendChartData.labels
    : revenueRows.value.map(row => formatDate(row.date)),
  datasets: [{
    ...analyticsStore.revenueTrendChartData.datasets[0],
    data: revenueRows.value.map(row => row.revenue),
    borderColor: '#155bea',
    cubicInterpolationMode: 'monotone',
    backgroundColor: ({ chart }) => {
      const fill = chart.ctx.createLinearGradient(0, 0, 0, chart.height)
      fill.addColorStop(0, 'rgba(21,91,234,.25)')
      fill.addColorStop(1, 'rgba(21,91,234,0)')
      return fill
    },
  }],
}))

const totalRevenue = computed(() => Number(analyticsStore.keyMetrics.totalRevenue) || 0)
const totalOrders = computed(() => Number(analyticsStore.keyMetrics.totalOrders) || 0)
const totalUsers = computed(() => Number(analyticsStore.keyMetrics.totalUsers) || 0)
const activeUsers = computed(() => Number(analyticsStore.keyMetrics.activeUsers) || 0)
const abandonmentRate = computed(() => Number(analyticsStore.keyMetrics.cartAbandonmentRate) || 0)

// Paid orders divided by customers who have actually purchased — not all accounts.
const ordersPerBuyer = computed(() =>
  activeUsers.value ? (totalOrders.value / activeUsers.value).toFixed(2) : '—',
)
const cartCompletionRate = computed(() =>
  Math.max(0, Math.min(100, 100 - abandonmentRate.value)),
)
const averageOrderValue = computed(() =>
  totalOrders.value ? totalRevenue.value / totalOrders.value : 0,
)

const recentActivity = computed(() => (analyticsStore.dailyOrders || []).slice(-4).reverse())

const topProducts = computed(() => {
  const products = analyticsStore.topProducts || []
  const totalSales = products.reduce((sum, product) => sum + (Number(product.sales) || 0), 0)
  return products
    .map((product) => ({
      ...product,
      share: totalSales ? (((Number(product.sales) || 0) / totalSales) * 100).toFixed(1) : '0.0',
    }))
    .slice(0, 5)
})

const formatRevenue = (value) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
  }).format(Number(value) || 0)

const formatNumber = (value) =>
  new Intl.NumberFormat('en-US').format(Math.round(Number(value) || 0))

const formatPercentage = (value) => `${(Number(value) || 0).toFixed(1)}%`

const formatDate = (value) =>
  new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' })

const refreshing = ref(false)
async function refresh() {
  refreshing.value = true
  try {
    await Promise.all([
      canViewAnalytics.value && analyticsStore.fetchAllAnalytics(),
      canReviewOrders.value && orderStore.getAdminOrders(),
    ])
  } finally {
    refreshing.value = false
  }
}

// Download a CSV snapshot of the current dashboard metrics.
const exportSummary = () => {
  const rows = [
    ['Metric', 'Value'],
    ['Total revenue', totalRevenue.value],
    ['Paid orders', totalOrders.value],
    ['Registered users', totalUsers.value],
    ['Purchasing Customers', activeUsers.value],
    ['Cart abandonment rate (%)', abandonmentRate.value],
    ['Paid orders per buyer', ordersPerBuyer.value],
    ['Average Order Value', averageOrderValue.value.toFixed(2)],
  ]
  const csv = rows.map((row) => row.join(',')).join('\n')
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = `store-summary-${new Date().toLocaleDateString('sv-SE')}.csv`
  link.click()
  URL.revokeObjectURL(url)
}

onMounted(refresh)
</script>
