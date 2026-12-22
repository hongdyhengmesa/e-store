<template>
  <section class="relative w-full overflow-hidden bg-ink-900">
    <!-- Loading -->
    <div v-if="bannerStore.loading && !bannerStore.banners.length" class="skeleton h-[420px] w-full sm:h-[540px] lg:h-[620px]"></div>

    <!-- Fallback hero when no banners are configured -->
    <div v-else-if="!slides.length" class="relative flex h-[420px] items-center sm:h-[540px] lg:h-[620px]">
      <div class="container-page relative z-10">
        <div class="max-w-2xl">
          <span class="eyebrow !text-brand-200 justify-start">
            <span class="h-1.5 w-1.5 rounded-full bg-brand-300"></span>
            Welcome to E-Store
          </span>
          <h1 class="font-display text-4xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
            Great products,<br />better prices.
          </h1>
          <p class="mt-4 text-base leading-relaxed text-ink-100 sm:text-xl">
            Discover everyday essentials and standout finds, all in one place.
          </p>
          <router-link :to="{ name: 'products' }" class="btn btn-primary btn-lg mt-8">
            Shop the collection
            <ArrowRight :size="17" />
          </router-link>
        </div>
      </div>
    </div>

    <!-- Banner carousel -->
    <Swiper v-else :modules="[Navigation, Pagination, Autoplay, A11y]" :slides-per-view="1" :loop="true"
      :autoplay="{ delay: 7000, disableOnInteraction: false }" navigation pagination
      class="h-[420px] w-full sm:h-[540px] lg:h-[620px]">
      <SwiperSlide v-for="(slide, i) in slides" :key="slide.id || i" class="relative h-full w-full">
        <img :src="bannerImage(slide.image_url)" alt="" aria-hidden="true"
          class="absolute inset-0 h-full w-full object-cover" @error="onImageError" />

        <div class="absolute inset-0 bg-gradient-to-r from-ink-900/85 via-ink-900/45 to-ink-900/10"></div>

        <div class="container-page relative z-10 flex h-full items-center">
          <div class="max-w-2xl animate-fade-up">
            <span class="eyebrow !text-brand-200 justify-start">
              <span class="h-1.5 w-1.5 rounded-full bg-brand-300"></span>
              Featured collection
            </span>

            <h1 class="font-display text-4xl font-extrabold leading-tight tracking-tight text-white drop-shadow-lg sm:text-5xl lg:text-6xl">
              {{ slide.title }}
            </h1>

            <p class="mt-4 text-base leading-relaxed text-ink-100 sm:text-xl">
              {{ slide.description || 'Discover premium products with exclusive deals.' }}
            </p>

            <router-link :to="slide.link || { name: 'products' }"
              class="btn btn-primary btn-lg mt-8">
              Shop Now
              <ArrowRight :size="17" />
            </router-link>
          </div>
        </div>
      </SwiperSlide>
    </Swiper>
  </section>
</template>

<script setup>
import { computed, onMounted } from 'vue'
import { Swiper, SwiperSlide } from 'swiper/vue'
import { Navigation, Pagination, Autoplay, A11y } from 'swiper/modules'
import { ArrowRight } from 'lucide-vue-next'
import 'swiper/css'
import 'swiper/css/navigation'
import 'swiper/css/pagination'
import { useBannerStore } from '@/stores/banners'

const bannerStore = useBannerStore()
const slides = computed(() => bannerStore.activeBanners)

const bannerImage = (url) => {
  if (!url) return ''
  if (/^(https?:)?\/\//i.test(url) || url.startsWith('/')) return url
  return `/uploads/banners/${url}`
}

const onImageError = (event) => {
  event.target.style.opacity = '0'
}

onMounted(() => {
  if (!bannerStore.banners.length) bannerStore.fetchBanners()
})
</script>

<style scoped>
/* Clean, edge-mounted arrow controls — one icon each, no chrome */
:deep(.swiper-button-next),
:deep(.swiper-button-prev) {
  top: 50%;
  bottom: auto;
  display: grid;
  place-items: center;
  width: 2.5rem;
  height: 2.5rem;
  margin: -1.25rem 0 0;
  color: #fff;
  background: transparent;
  border: 0;
  filter: drop-shadow(0 1px 4px rgba(0, 0, 0, 0.5));
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.25s ease, color 0.2s ease, transform 0.25s ease;
}
:deep(.swiper-button-prev) {
  left: 0.75rem;
  right: auto;
  transform: translateX(-8px);
}
:deep(.swiper-button-next) {
  right: 0.75rem;
  left: auto;
  transform: translateX(8px);
}
/* Quiet by default — reveal on hover or keyboard focus */
section:hover :deep(.swiper-button-next),
section:hover :deep(.swiper-button-prev),
section:focus-within :deep(.swiper-button-next),
section:focus-within :deep(.swiper-button-prev) {
  opacity: 1;
  pointer-events: auto;
  transform: translateX(0);
}
:deep(.swiper-button-next:hover),
:deep(.swiper-button-prev:hover) {
  color: #c7d2fe;
}
:deep(.swiper-button-disabled) {
  opacity: 0.35;
  cursor: not-allowed;
}

/* Swiper already provides one chevron SVG per button — just size it */
:deep(.swiper-button-next svg),
:deep(.swiper-button-prev svg) {
  width: 1.1rem;
  height: auto;
}

:deep(.swiper-pagination-bullet) {
  width: 6px;
  height: 6px;
  background: #fff;
  opacity: 0.55;
}
:deep(.swiper-pagination-bullet-active) {
  width: 1.25rem;
  background: #818cf8;
  opacity: 1;
  border-radius: 9999px;
}

/* Touch devices have no hover, so keep the arrows available there */
@media (hover: none) {
  :deep(.swiper-button-next),
  :deep(.swiper-button-prev) {
    opacity: 1;
    pointer-events: auto;
    transform: translateX(0);
  }
}
</style>
