<template>
  <div class="w-full overflow-x-hidden bg-white">
    <div class="container-page pb-16 pt-6 sm:pt-10">
      <!-- Heading -->
      <div>
        <span class="eyebrow">The full collection</span>
        <h1 class="section-title">{{ heading }}</h1>
        <p class="section-subtitle">
          {{ filteredProducts.length }} {{ filteredProducts.length === 1 ? 'product' : 'products' }}
          <template v-if="activeCategory"> in {{ activeCategory }}</template>
        </p>
      </div>

      <!-- Filters -->
      <div class="card mt-6 flex flex-col gap-4 p-4 sm:mt-8">
        <div class="flex flex-col gap-3 lg:flex-row">
          <div class="relative w-full lg:max-w-sm">
            <Search class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" :size="18" />
            <input v-model="search" type="search" aria-label="Search products"
              placeholder="Search products..." class="input pl-10" />
          </div>

          <div class="grid flex-1 grid-cols-2 gap-3 sm:grid-cols-3">
            <select v-model="category" aria-label="Filter by category" class="input w-full">
              <option value="">All Categories</option>
              <option v-for="cat in categories" :key="cat" :value="cat">{{ cat }}</option>
            </select>
            <select v-model="brand" aria-label="Filter by brand" class="input w-full">
              <option value="">All Brands</option>
              <option v-for="b in brands" :key="b" :value="b">{{ b }}</option>
            </select>
            <select v-model="sort" aria-label="Sort products" class="input col-span-2 w-full sm:col-span-1">
              <option value="featured">Featured</option>
              <option value="popular">Most Popular</option>
              <option value="low-high">Price: Low to High</option>
              <option value="high-low">Price: High to Low</option>
            </select>
          </div>
        </div>

        <button v-if="hasFilters" type="button" @click="resetFilters"
          class="link-arrow self-start text-xs">Clear filters</button>
      </div>

      <!-- Loading -->
      <div v-if="productStore.loading" class="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4">
        <div v-for="n in 8" :key="n" class="card overflow-hidden">
          <div class="skeleton h-52 w-full"></div>
          <div class="space-y-3 p-5">
            <div class="skeleton h-3 w-1/3"></div>
            <div class="skeleton h-4 w-5/6"></div>
            <div class="skeleton h-4 w-1/4"></div>
          </div>
        </div>
      </div>

      <!-- Error -->
      <div v-else-if="productStore.error" class="card mt-10 px-6 py-16 text-center">
        <div class="mx-auto mb-5 grid h-14 w-14 place-items-center rounded-2xl bg-red-50 text-red-600">
          <AlertCircle :size="28" />
        </div>
        <p class="font-display text-lg font-bold text-ink-900">We couldn't load products</p>
        <p class="mt-2 text-sm text-ink-500">{{ productStore.error }}</p>
        <button class="btn-primary btn-sm mt-6" @click="loadProducts">Try again</button>
      </div>

      <!-- Grid -->
      <div v-else-if="filteredProducts.length" class="mt-10 grid grid-cols-1 gap-5 sm:mt-12 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4">
        <ProductCard v-for="product in filteredProducts" :key="product.id" :product="product" />
      </div>

      <!-- Empty -->
      <div v-else class="card mt-10 px-6 py-20 text-center sm:mt-12">
        <div class="mx-auto mb-5 grid h-14 w-14 place-items-center rounded-2xl bg-brand-50 text-brand-600">
          <PackageSearch :size="28" />
        </div>
        <p class="font-display text-xl font-bold text-ink-900">No products found</p>
        <p class="mt-2 text-sm text-ink-500">Try a different search or clear your filters.</p>
        <button v-if="hasFilters" class="btn-outline btn-sm mt-6" @click="resetFilters">Clear filters</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { Search, AlertCircle, PackageSearch } from 'lucide-vue-next';
import ProductCard from '@/components/product/ProductCard.vue';
import { useProduct } from '@/stores/products';

const route = useRoute();
const router = useRouter();
const productStore = useProduct();

const search = ref(route.query.search || '');
const category = ref(route.query.category || '');
const brand = ref(route.query.brand || '');
const sort = ref(route.query.sort || 'featured');

const heading = computed(() => (category.value ? `${category.value} Products` : 'All Products'));
const activeCategory = computed(() => category.value || '');

const categories = computed(() =>
  [...new Set(productStore.products.map((p) => p.category).filter(Boolean))].sort(),
);
const brands = computed(() =>
  [...new Set(productStore.products.map((p) => p.brand).filter(Boolean))].sort(),
);

const hasFilters = computed(() => !!(search.value || category.value || brand.value || sort.value !== 'featured'));

const filteredProducts = computed(() => {
  let list = [...productStore.products];
  const q = search.value.trim().toLowerCase();
  if (q) list = list.filter((p) => p.name.toLowerCase().includes(q));
  if (category.value) list = list.filter((p) => p.category === category.value);
  if (brand.value) list = list.filter((p) => p.brand === brand.value);

  switch (sort.value) {
    case 'popular':
    case 'bestselling':
      list.sort((a, b) => b.totalReviews - a.totalReviews);
      break;
    case 'low-high':
      list.sort((a, b) => a.price - b.price);
      break;
    case 'high-low':
      list.sort((a, b) => b.price - a.price);
      break;
  }
  return list;
});

const resetFilters = () => {
  search.value = '';
  category.value = '';
  brand.value = '';
  sort.value = 'featured';
};

// Header links can change filters while this view stays mounted.
watch(() => route.query, (query) => {
  search.value = query.search || '';
  category.value = query.category || '';
  brand.value = query.brand || '';
  sort.value = query.sort || 'featured';
});

// Keep the URL shareable and in sync with the controls.
watch([search, category, brand, sort], () => {
  const query = {};
  if (search.value) query.search = search.value;
  if (category.value) query.category = category.value;
  if (brand.value) query.brand = brand.value;
  if (sort.value !== 'featured') query.sort = sort.value;
  router.replace({ query });
});

const loadProducts = () => productStore.fetchAllProducts().catch(() => {});

onMounted(loadProducts);
</script>
