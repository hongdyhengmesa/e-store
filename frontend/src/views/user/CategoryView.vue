<template>
  <div class="flex min-h-screen flex-col overflow-x-hidden bg-white">
    <!-- Header is provided by MainLayout -->
    <main class="container-page pb-16 pt-6 sm:pt-10">
      <!-- Page heading -->
      <div>
        <span class="eyebrow">Browse the collection</span>
        <h1 class="section-title">{{ catName }} Products</h1>
      </div>

      <!-- Search + filters -->
      <div class="mt-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between sm:mt-8">
        <div class="relative w-full max-w-md">
          <input
            @keyup.exact.enter="onSearch"
            type="text"
            v-model="query"
            placeholder="Search..."
            aria-label="Search products"
            class="input rounded-full pl-4 pr-12"
          />
          <button
            type="button"
            @click="onSearch"
            aria-label="Search"
            class="absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-ink-400 transition hover:bg-brand-50 hover:text-brand-600"
          >
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none"
                viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round"
                    d="M21 21l-4.35-4.35M17 10a7 7 0 11-14 0 7 7 0 0114 0z"/>
            </svg>
          </button>
        </div>

        <div class="flex flex-col gap-3 sm:flex-row">
          <select v-model="selectedBrand" aria-label="Filter by brand" class="input w-full sm:w-auto">
            <option value="">All Brands</option>
            <option v-for="brand in brandsStore.brands" :key="brand.id" :value="brand.name">
              {{ brand.name }}
            </option>
          </select>
          <select v-model="sortBy" aria-label="Sort products" class="input w-full sm:w-auto">
            <option value="default">Sort by: Featured</option>
            <option value="low-high">Price: Low to High</option>
            <option value="high-low">Price: High to Low</option>
          </select>
        </div>
      </div>

      <!-- Products Grid -->
      <div v-if="filteredProducts.length > 0" class="mt-10 sm:mt-12">
        <div class="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4">
          <div v-for="product in filteredProducts" :key="product.id">
            <ProductCard :product="product"></ProductCard>
          </div>
        </div>
      </div>

      <!-- No Products Found -->
      <div v-else class="card mt-10 px-6 py-20 text-center sm:mt-12">
        <div class="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
          <svg class="h-7 w-7" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m0 0L4 7m8 4v10m0 0l-8-4m8 4l8-4"></path>
          </svg>
        </div>
        <p class="font-display text-xl font-bold text-ink-900">No products found</p>
        <p class="mt-2 text-sm text-ink-500">Try a different search or filter to see more results.</p>
      </div>
    </main>

    <div class="flex-grow"></div>
    <!-- <Footer class="mt-16"></Footer> -->
  </div>
</template>

<script setup>
import ProductCard from '@/components/product/ProductCard.vue';
import Footer from '@/components/layout/Footer.vue';
import { useProduct } from '@/stores/products';
import { computed, ref, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import {useBrand} from '@/stores/brands';
const route=useRoute();
const catName=computed(()=>route.params.catName)
const productsStore=useProduct();
const query = ref(''); // also bind with model // that is mean whenever this variable change, Vue will auto render Ui
const searchText=ref('')
const brandsStore=useBrand();
const selectedBrand = ref('');
const sortBy = ref('default');
// const filteredProducts=ref(''); 
const selectedCategory=computed(()=>
  productsStore.getByCategory(catName.value)
)

const onSearch=()=>{
  searchText.value=query.value.trim().toLowerCase();
}
const filteredProducts = computed(()=>{
  let products = [...selectedCategory.value];
  if(selectedBrand.value){
    products = products.filter(p=>p.brand.toLowerCase()===selectedBrand.value.toLowerCase())
  }
  if(sortBy.value==='low-high'){
    products.sort((a,b)=>a.price - b.price)
  } else if(sortBy.value==='high-low'){
    products.sort((a,b)=>b.price - a.price)
  }
 
  return  products.filter(p=>p.name.toLowerCase().includes(searchText.value))
  console.log(filteredProducts.value.length)
  searchText.value=''
})

onMounted(async () => {
  if (!productsStore.products?.length) {
    try { await productsStore.fetchAllProducts() } catch (e) { /* noop */ }
  }
  if (!brandsStore.brands?.length) {
    try { await brandsStore.fetchAllBrands() } catch (e) { /* noop */ }
  }
});
</script>

<style scoped>
/* Layout spacing and controls now follow the shared design system. */
</style>
