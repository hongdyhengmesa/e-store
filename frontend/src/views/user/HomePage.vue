<template>
  <div class="w-full overflow-x-hidden bg-white">
    <!-- Hero Banner - Full Width (header is provided by MainLayout) -->
    <BannerHero></BannerHero>

    <!-- Popular Products Section -->
    <ProductSection
      title="Popular Products"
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

    <!-- Recommended For You -->
    <ProductSection
      title="Recommended"
      :products="productsStore.products.slice(0, Math.min(10, productsStore.products.length))"
      :show="true"
      viewMorePath="/products"
    />

    <!-- Category Products -->
    <ProductSection
      v-if="productsStore.getByCategory('Accessories').length > 0"
      title="Accessories"
      :products="productsStore.getByCategory('Accessories')"
      :show="true"
      viewMorePath="/products?category=Accessories"
    />

    <!-- Special Products Sections -->
    <SpecialKind></SpecialKind>

    <SpecialProduct></SpecialProduct>
  </div>
</template>

<script setup>
import ProductSection from '@/components/product/ProductSection.vue';
import BannerHero from '@/components/BannerHero.vue';
import SpecialProduct from '@/components/SpecialProduct.vue';
import SpecialKind from '@/components/SpecialKind.vue';
import { onMounted } from 'vue'; 
import { useProduct } from '@/stores/products';
import { useBrand } from '@/stores/brands';
import { useAuthStore } from '@/stores/auth';

const productsStore = useProduct();
const brandsStore = useBrand();
const authStore = useAuthStore();

onMounted(async () => {
  if (!productsStore.products?.length) {
    try { 
      await productsStore.fetchAllProducts();
    } catch (e) {
      console.error('Failed to fetch products:', e);
    }
  }
});
</script>
