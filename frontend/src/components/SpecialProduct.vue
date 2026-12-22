<template>
  <section class="section section-tint">
    <div class="container-page">
      <div class="mb-10 sm:mb-12">
        <span class="eyebrow">Handpicked for you</span>
        <h2 class="section-title">Products for every budget</h2>
        <p class="section-subtitle">Explore standout picks from across our collection.</p>
      </div>

      <div class="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
        <router-link
          v-for="tile in tiles"
          :key="tile.id"
          :to="{ name: 'products', query: tile.query }"
          class="group relative overflow-hidden rounded-2xl shadow-card card-hover"
        >
          <img :src="tile.image" :alt="tile.name" loading="lazy"
            class="h-64 w-full object-cover transition-transform duration-500 ease-smooth group-hover:scale-105 sm:h-72 lg:h-80" />

          <!-- Readability overlay -->
          <div aria-hidden="true"
            class="absolute inset-0 bg-gradient-to-t from-ink-900/85 via-ink-900/10 to-transparent"></div>

          <!-- Text -->
          <div class="absolute inset-x-0 bottom-0 p-5 text-white sm:p-6">
            <h3 class="font-display text-lg font-bold sm:text-xl">{{ tile.name }}</h3>
            <p class="mt-1 text-sm text-ink-100">{{ tile.description }}</p>
            <span class="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-white">
              Explore
              <ArrowRight :size="16" class="transition-transform group-hover:translate-x-1" />
            </span>
          </div>
        </router-link>
      </div>
    </div>
  </section>
</template>

<script setup>
import { ArrowRight } from 'lucide-vue-next'
import highBudget from '@/assets/icon/HighPrice.png'
import mediumBudget from '@/assets/icon/Medium.png'
import lowBudget from '@/assets/icon/low.png'

const tiles = [
  {
    id: 2,
    name: 'Premium Picks',
    description: 'Premium quality products for the discerning shopper.',
    image: highBudget,
    query: { sort: 'high-low' },
  },
  {
    id: 3,
    name: 'Everyday Favourites',
    description: 'Great value, moderate prices, everyday quality.',
    image: mediumBudget,
    query: { sort: 'popular' },
  },
  {
    id: 4,
    name: 'Budget Friendly',
    description: 'Affordable finds that don’t compromise on quality.',
    image: lowBudget,
    query: { sort: 'low-high' },
  },
]
</script>
