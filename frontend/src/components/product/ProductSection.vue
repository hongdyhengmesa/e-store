<template>
  <section v-if="show" class="w-full py-12 sm:py-16">
    <div class="container-page">
      <!-- Section Header -->
      <div class="mb-8 flex flex-wrap items-end justify-between gap-4 sm:mb-10">
        <div>
          <span class="eyebrow">Featured picks</span>
          <h2 class="section-title">{{ title }}</h2>
          <div class="mt-4 h-1 w-16 rounded-full bg-gradient-to-r from-brand-600 to-brand-300"></div>
        </div>
        <router-link
          v-if="hasMoreProducts"
          :to="viewMorePath"
          class="link-arrow"
        >
          View More
          <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path>
          </svg>
        </router-link>
      </div>

      <!-- Products Grid -->
      <div v-if="displayedProducts?.length" class="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4">
        <ProductCard
          v-for="product in displayedProducts"
          :key="product.id"
          :product="product"
        />
      </div>

      <!-- Empty State -->
      <div v-else class="card flex flex-col items-center justify-center px-6 py-16 text-center">
        <div class="mx-auto mb-5 grid h-14 w-14 place-items-center rounded-2xl bg-brand-50 text-brand-600">
          <Package :size="26" />
        </div>
        <p class="font-display text-lg font-semibold text-ink-700">Nothing here yet</p>
        <p class="mt-2 text-sm text-ink-400">New products will appear here soon.</p>
      </div>

      <!-- Mobile View More Button -->
      <router-link
        v-if="hasMoreProducts"
        :to="viewMorePath"
        class="btn-outline mt-8 w-full md:hidden"
      >
        View More
        <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path>
        </svg>
      </router-link>
    </div>
  </section>
</template>

<script setup>
import { computed } from 'vue';
import { Package } from 'lucide-vue-next';
import ProductCard from '@/components/product/ProductCard.vue';

const props = defineProps({
  products: {
    type: Array,
    default: () => []
  },
  title: {
    type: String,
    default: 'Product Section'
  },
  show: {
    type: Boolean,
    default: true
  },
  viewMorePath: {
    type: String,
    default: '/products'
  }
});

// Always display exactly 10 products
const displayedProducts = computed(() => {
  return props.products?.slice(0, 10) || [];
});

// Check if there are more products than the 10 displayed
const hasMoreProducts = computed(() => {
  return (props.products?.length || 0) > 10;
});
</script>

<style scoped>
a {
  @apply transition-all duration-300 ease-smooth;
}
</style>
