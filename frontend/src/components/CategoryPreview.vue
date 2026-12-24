<template>
  <section class="container-page pb-8 pt-10 sm:pt-12">
    <div class="mb-6 flex items-center justify-between gap-2">
      <h2 class="text-xl font-extrabold sm:text-3xl">Shop by category</h2>
      <router-link to="/products" class="flex items-center gap-2 text-sm font-semibold text-brand-600 hover:underline">
        View all <ArrowRight :size="17" />
      </router-link>
    </div>
    <div class="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
      <router-link v-for="(item, i) in items" :key="item.name"
        :to="{ name: 'products', query: { category: item.name } }"
        :class="colors[i % colors.length]"
        class="group relative flex h-40 flex-col overflow-hidden rounded-2xl p-4 sm:h-56 sm:p-6">
        <div class="flex items-center justify-between gap-1">
          <h3 class="text-[13px] font-bold sm:text-xl">{{ item.label || item.name }}</h3>
          <span class="hidden min-[370px]:grid h-7 w-7 shrink-0 place-items-center rounded-full bg-white/80 transition group-hover:bg-brand-600 group-hover:text-white sm:h-8 sm:w-8">
            <ArrowUpRight :size="17" />
          </span>
        </div>
        <img v-if="item.image" :src="item.image" alt=""
          class="absolute left-1/2 top-[34%] h-[61%] w-[80%] -translate-x-1/2 object-contain mix-blend-multiply transition-transform duration-300 group-hover:scale-105"
          :style="{ scale: item.scale, filter: item.filter, top: item.top, transformOrigin: '0 50%' }" />
        <Boxes v-else class="m-auto text-ink-500" :size="56" />
      </router-link>
    </div>
  </section>
</template>

<script setup>
import { computed } from 'vue'
import { ArrowRight, ArrowUpRight, Boxes } from 'lucide-vue-next'
import { useCategory } from '@/stores/categories'
import laptop from '@/assets/store/apple-macbook-pro-16-front.webp'
import phone from '@/assets/store/samsung-galaxy-s25-ultra-front.webp'
import mouse from '@/assets/image/mouse.png'
import monitor from '@/assets/store/msi-mag32cq-front.webp'

const store = useCategory()
const colors = ['bg-[#eaf1ff]', 'bg-[#f1edff]', 'bg-[#fff1e3]', 'bg-[#e3f6f3]']
const artwork = [
  { name: 'Laptop', match: /^laptops?$/i, label: 'Laptops', image: laptop, filter: 'brightness(1.04)' },
  { name: 'SmartPhone', match: /^smartphones?$/i, label: 'Smartphones', image: phone },
  { name: 'Peripheral', match: /^(peripherals?|accessories)$/i, label: 'Accessories', image: mouse, scale: 1.26 },
  { name: 'Pc Hardware', match: /^pc hardware$/i, label: 'PC hardware', image: monitor, scale: 1.42, top: '29%' },
]
const items = computed(() => {
  if (!store.categories.length) return artwork
  return store.categories.map(category => {
    const art = artwork.find(item => item.match.test(category.name))
    return art ? { ...art, name: category.name } : category
  })
})
</script>
