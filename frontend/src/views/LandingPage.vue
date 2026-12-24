<template>
  <div class="bg-white">
    <BannerHero />
    <CategoryPreview />
    <template v-if="productsStore.products.length">
      <!-- Featured / Trending Products -->
      <ProductSection
        title="Trending Now"
        :products="productsStore.getPopularProducts"
        :show="true"
        viewMorePath="/products?sort=popular"
      />

      <!-- Best Selling Products -->
      <ProductSection
        title="Best Sellers"
        :products="productsStore.products.slice().sort((a,b) => b.totalReviews - a.totalReviews)"
        :show="true"
        viewMorePath="/products?sort=bestselling"
      />

      <!-- Recommended Products -->
      <ProductSection
        title="Recommended For You"
        :products="productsStore.products.slice(0, Math.min(30, productsStore.products.length))"
        :show="true"
        viewMorePath="/products"
      />

      <!-- Category-Specific Section -->
      <ProductSection
        v-if="productsStore.getByCategory('Accessories').length > 0"
        title="Accessories & Gear"
        :products="productsStore.getByCategory('Accessories')"
        :show="true"
        viewMorePath="/products?category=Accessories"
      />
    </template>
    <div class="container-page py-8">
      <ul class="grid grid-cols-2 gap-6 border-t border-ink-100 pt-8 lg:grid-cols-4">
        <li v-for="benefit in benefits" :key="benefit.title" class="flex flex-col gap-3 sm:flex-row sm:items-center">
          <component :is="benefit.icon" class="text-brand-600" :size="24" />
          <div>
            <p class="text-sm font-bold">{{ benefit.title }}</p>
            <p class="mt-1 text-xs text-ink-500">{{ benefit.detail }}</p>
          </div>
        </li>
      </ul>
    </div>
  </div>
</template>

<script setup>
import ProductSection from '@/components/product/ProductSection.vue';
import BannerHero from '@/components/BannerHero.vue';
import CategoryPreview from '@/components/CategoryPreview.vue';
import { onMounted } from 'vue';
import { useProduct } from '@/stores/products';
import { Truck, Headphones, ShieldCheck, RotateCcw } from 'lucide-vue-next';

const benefits = [
  { icon: Truck, title: 'Free shipping', detail: 'On orders over $50' },
  { icon: ShieldCheck, title: 'Secure checkout', detail: 'Encrypted payments' },
  { icon: RotateCcw, title: 'Easy returns', detail: '30-day return window' },
  { icon: Headphones, title: 'Customer support', detail: 'Available 24/7' },
];

const productsStore = useProduct();
onMounted(async () => {
  if (!productsStore.products?.length) {
    try { await productsStore.fetchAllProducts() } catch (e) { /* noop */ }
  }
});
</script>
