<template>
  <div class="space-y-6">
    <PageHeader title="Analytics" subtitle="Trends and performance across your catalog." />

    <!-- Loading State -->
    <div v-if="analyticsStore.loading" class="card border-brand-100 bg-brand-50 p-4">
      <p class="text-sm font-medium text-brand-700">Loading analytics data...</p>
    </div>

    <!-- Error State -->
    <div v-if="analyticsStore.error" class="card border-red-100 bg-red-50 p-4">
      <p class="text-sm font-medium text-red-700">Error: {{ analyticsStore.error }}</p>
    </div>

    <!-- Key Metrics -->
    <div class="grid grid-cols-1 min-[370px]:grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
      <StatCard title="Total Revenue" :value="formatRevenue(analyticsStore.keyMetrics.totalRevenue)"
        change="From paid orders" icon="DollarSign" icon-color="green" />

      <StatCard title="Total Orders" :value="formatNumber(analyticsStore.keyMetrics.totalOrders)"
        change="Paid orders" icon="ShoppingBag" icon-color="blue" />

      <StatCard title="Active Customers" :value="formatNumber(analyticsStore.keyMetrics.activeUsers)"
        change="Customers with paid orders" icon="Users" icon-color="purple" />

      <StatCard title="Cart Abandonment" :value="formatPercentage(analyticsStore.keyMetrics.cartAbandonmentRate)"
        change="Abandoned carts" icon="ShoppingCart" icon-color="red" />
    </div>

    <!-- Charts Grid -->
    <div class="grid grid-cols-1 gap-5 lg:grid-cols-2">
      <ChartContainer title="Revenue by Brand">
        <div v-if="analyticsStore.revenueByBrand.some(item => item.revenue > 0)" class="relative h-60 min-w-0 sm:h-80">
          <BarChart :data="brandChartData" :title="''" />
        </div>
        <div v-else-if="analyticsStore.loading" class="skeleton h-60 rounded-xl"></div>
        <EmptyState v-else icon="Activity" title="No paid sales to display" />
      </ChartContainer>

      <ChartContainer title="Daily Orders (Last 7 Days)">
        <div v-if="analyticsStore.dailyOrders.length" class="relative h-60 min-w-0 sm:h-80">
          <LineChart :data="dailyOrdersChartData" :title="''" />
        </div>
        <div v-else-if="analyticsStore.loading" class="skeleton h-60 rounded-xl"></div>
        <EmptyState v-else icon="Activity" title="No paid sales to display" />
      </ChartContainer>
    </div>

    <!-- Charts Row 2 -->
    <div class="grid grid-cols-1 gap-5 lg:grid-cols-2">
      <ChartContainer title="Revenue by Category">
        <div v-if="analyticsStore.revenueByCategory.some(item => item.revenue > 0)" class="relative h-60 min-w-0 sm:h-80">
          <DoughnutChart :data="categoryChartData" :title="''" />
        </div>
        <div v-else-if="analyticsStore.loading" class="skeleton h-60 rounded-xl"></div>
        <EmptyState v-else icon="Activity" title="No paid sales to display" />
      </ChartContainer>

      <ChartContainer title="Revenue Trend (Last 6 Months)">
        <div v-if="analyticsStore.revenueTrend.length" class="relative h-60 min-w-0 sm:h-80">
          <LineChart :data="revenueTrendChartData" :title="''" />
        </div>
        <div v-else-if="analyticsStore.loading" class="skeleton h-60 rounded-xl"></div>
        <EmptyState v-else icon="Activity" title="No paid sales to display" />
      </ChartContainer>
    </div>

    <!-- Performance Table -->
    <div class="card overflow-hidden">
      <div class="border-b border-ink-100 p-5 sm:p-6">
        <h3 class="font-display text-base font-bold text-ink-900">Top Performing Products</h3>
        <p class="mt-1 text-xs text-ink-500">Top 5 products by units sold in paid orders</p>
      </div>
      <div class="admin-table-wrap overflow-x-auto">
        <table class="admin-table w-full min-w-[560px] text-sm">
          <thead class="bg-ink-50/80 text-left text-[11px] font-bold uppercase tracking-[0.12em] text-ink-500">
            <tr>
              <th class="px-5 py-3 sm:px-6">Product</th>
              <th class="px-5 py-3 sm:px-6">Sales</th>
              <th class="px-5 py-3 sm:px-6">Revenue</th>
              <th class="px-5 py-3 sm:px-6">Sales share</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-ink-100">
            <tr v-for="product in topProducts" :key="product.id" class="transition-colors hover:bg-brand-50/40">
              <td class="px-5 py-4 font-semibold text-ink-800 sm:px-6">{{ product.name }}</td>
              <td data-label="Sales" class="px-5 py-4 text-ink-600 sm:px-6">{{ product.sales }}</td>
              <td data-label="Revenue" class="px-5 py-4 font-semibold text-ink-900 sm:px-6">{{ formatRevenue(product.revenue) }}</td>
              <td data-label="Sales share" class="px-5 py-4 sm:px-6">
                <span :class="['chip',
                  product.share >= 30 ? 'bg-emerald-50 text-emerald-700' :
                    product.share >= 10 ? 'bg-amber-50 text-amber-700' :
                      'bg-ink-50 text-ink-600']">
                  {{ product.share }}%
                </span>
              </td>
            </tr>
            <tr v-if="topProducts.length === 0">
              <td colspan="4" class="px-5 py-10 text-center text-ink-400 sm:px-6">
                No product data available
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted, computed } from 'vue'
import { useAnalytics } from '@/stores/analytics'
import EmptyState from './EmptyState.vue'
import PageHeader from '@/components/admin/PageHeader.vue'
import StatCard from '@/components/admin/StatCard.vue'
import ChartContainer from '@/components/admin/ChartContainer.vue'
import BarChart from '@/components/admin/BarChart.vue'
import LineChart from '@/components/admin/LineChart.vue'
import DoughnutChart from '@/components/admin/DoughnutChart.vue'

const analyticsStore = useAnalytics()

// Fetch all analytics data on mount
onMounted(() => {
  analyticsStore.fetchAllAnalytics()
})

// Computed properties for reactive data
// Sales share is derived from units sold by the top products (real API data).
const topProducts = computed(() => {
  const products = analyticsStore.topProducts || []
  const totalSales = products.reduce((sum, product) => sum + (Number(product.sales) || 0), 0)
  return products.map((product) => ({
    ...product,
    share: totalSales ? (((Number(product.sales) || 0) / totalSales) * 100).toFixed(1) : '0.0',
  }))
})
const brandChartData = computed(() => analyticsStore.brandChartData)
const dailyOrdersChartData = computed(() => analyticsStore.dailyOrdersChartData)
const categoryChartData = computed(() => analyticsStore.categoryChartData)
const revenueTrendChartData = computed(() => analyticsStore.revenueTrendChartData)

// Format numbers for display
const formatRevenue = (value) => {
  return `$${parseFloat(value).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

const formatNumber = (value) => {
  return parseFloat(value).toLocaleString('en-US')
}

const formatPercentage = (value) => {
  return `${parseFloat(value).toFixed(1)}%`
}
</script>
