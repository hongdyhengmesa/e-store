<template>
  <section class="section bg-white">
    <div class="container-page">
      <div class="mb-10 sm:mb-12">
        <span class="eyebrow">Explore the collection</span>
        <h2 class="section-title">Shop by Category</h2>
        <p class="section-subtitle">Browse our wide selection and find exactly what you're looking for.</p>
      </div>

      <!-- Loading State -->
      <div v-if="categoryStore.loading" class="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
        <div v-for="i in 6" :key="i" class="skeleton aspect-[4/3] rounded-2xl"></div>
      </div>

      <!-- Categories Grid -->
      <div v-else-if="categoryStore.categories?.length > 0" class="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
        <router-link
          v-for="category in categoryStore.categories"
          :key="category.id"
          :to="{name:'categoryView', params: { catName: category.name } }"
          class="card-hover group relative block overflow-hidden rounded-2xl bg-ink-100 shadow-soft"
        >
          <!-- Image Container -->
          <div class="img-fallback relative aspect-[4/3] w-full overflow-hidden">
            <img
              :src="category.image"
              :alt="category.name"
              class="h-full w-full object-cover transition-transform duration-500 ease-smooth group-hover:scale-110"
            />

            <div aria-hidden="true" class="absolute inset-0 bg-gradient-to-t from-ink-900/85 via-ink-900/10 to-transparent"></div>
            <div aria-hidden="true" class="absolute inset-0 bg-brand-900/20 opacity-0 transition-opacity duration-300 group-hover:opacity-100"></div>
          </div>

          <!-- Content -->
          <div class="absolute inset-x-0 bottom-0 p-5 text-white sm:p-6">
            <h3 class="font-display text-xl font-bold sm:text-2xl">{{ category.name }}</h3>
            <p class="mt-1 text-sm text-ink-100">{{ category.description }}</p>
            <span class="chip mt-4 bg-white/15 text-white backdrop-blur-sm">Shop Now &rarr;</span>
          </div>
        </router-link>
      </div>

      <!-- Empty State -->
      <div v-else class="card p-12 text-center">
        <p class="text-lg text-ink-500">No categories available</p>
      </div>
    </div>
  </section>
</template>

<script setup>
import { useCategory } from '@/stores/categories';
import { useRoute, useRouter } from 'vue-router';
import { onMounted } from 'vue';

const route = useRoute();
const router = useRouter();
const categoryStore = useCategory();

onMounted(async () => {
  if (!categoryStore.categories?.length) {
    try {
      await categoryStore.fetchAllCategories();
    } catch (e) {
      console.error('Failed to load categories:', e);
    }
  }
});
</script>
