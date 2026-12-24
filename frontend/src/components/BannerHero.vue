<template>
  <section class="container-page pt-5 sm:pt-7" aria-label="Featured collections">
    <Swiper :modules="[Navigation, Pagination, A11y]" navigation pagination rewind
      class="showcase rounded-3xl">
      <SwiperSlide>
        <div class="hero relative isolate flex flex-col items-center overflow-hidden md:flex-row">
          <div class="relative z-10 px-6 pt-9 text-center md:w-[54%] md:py-16 md:pl-[6%] md:text-left">
            <p class="mb-4 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[.17em] text-brand-700">
              <Zap :size="16" fill="currentColor" /> Tech spotlight
            </p>
            <h1 class="text-[clamp(2.15rem,5.1vw,4.5rem)] font-extrabold leading-[1.06] tracking-[-.035em]">
              Upgrade your<br /><span class="text-brand-600">everyday.</span>
            </h1>
            <p class="mx-auto mt-5 max-w-[25rem] leading-relaxed text-ink-600 md:mx-0 lg:text-lg">
              Discover laptops, phones and accessories for work, play and everything in between.
            </p>
            <router-link to="/products" class="btn-primary mt-6 rounded-full px-7 py-3.5 sm:mt-8">
              Shop now <ArrowRight :size="18" />
            </router-link>
          </div>
          <div class="relative grid h-64 w-full place-items-center md:absolute md:inset-y-0 md:right-[4%] md:h-full md:w-[46%]">
            <div class="orbit absolute aspect-square w-[70%] rounded-full md:w-[83%]"></div>
            <img src="@/assets/store/headphones.webp" alt="Midnight blue over-ear headphones"
              fetchpriority="high" class="absolute top-[6%] h-[79%] w-[90%] object-contain drop-shadow-[0_25px_18px_rgba(18,48,100,.25)] md:top-[8%] md:h-[82%]" />
          </div>
        </div>
      </SwiperSlide>
      <SwiperSlide v-for="slide in slides" :key="slide.id">
        <div class="hero relative flex items-center bg-ink-900">
          <img :src="bannerImage(slide.image_url)" alt="" class="absolute inset-0 h-full w-full object-cover" @error="onImageError" />
          <div class="absolute inset-0 bg-gradient-to-r from-ink-900/95 to-ink-900/30"></div>
          <div class="relative max-w-2xl px-[6%] py-16 text-white">
            <h2 class="text-4xl font-extrabold text-white sm:text-6xl">{{ slide.title }}</h2>
            <p v-if="slide.description" class="mt-5 sm:text-lg">{{ slide.description }}</p>
            <router-link :to="slide.link || '/products'" class="btn-primary mt-8 rounded-full px-7 py-3.5">
              Shop now <ArrowRight :size="18" />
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
import { Navigation, Pagination, A11y } from 'swiper/modules'
import { ArrowRight, Zap } from 'lucide-vue-next'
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
const onImageError = (event) => { event.target.style.opacity = '0' }
onMounted(() => {
  if (!bannerStore.banners.length) bannerStore.fetchBanners()
})
</script>

<style scoped>
.showcase {
  background: linear-gradient(110deg, #eff6ff 6%, #e1edff 47%, #a5caff 100%);
}
.hero { height: 100%; min-height: 30rem; }
.orbit {
  background: linear-gradient(150deg, #ffffff85, #ffffff09);
  box-shadow: 0 0 0 1px #ffffff80, 0 0 0 42px #ffffff20, 0 0 0 43px #ffffff60,
              0 0 0 92px #ffffff12, 0 0 0 93px #ffffff50;
}
:deep(.swiper-slide) { height: auto; }
:deep(.swiper-button-next), :deep(.swiper-button-prev) {
  inset: auto 24px 22px auto;
  width: 36px;
  height: 36px;
  color: #102145;
  background: #ffffffcf;
  border-radius: 50%;
}
:deep(.swiper-button-prev) { right: 68px; }
:deep(.swiper-navigation-icon) { width: 14px; height: 14px; }
:deep(.swiper-pagination) { bottom: 22px; width: auto; left: 6%; }
:deep(.swiper-pagination-bullet) { background: #7596ce; opacity: .65; }
:deep(.swiper-pagination-bullet-active) { background: #155bea; width: 24px; border-radius: 6px; opacity: 1; }
@media (max-width: 767px) {
  .hero { min-height: 0; }
  .showcase { background: linear-gradient(#eff6ff 30%, #afcfff); }
  :deep(.swiper-pagination) { bottom: 12px; }
  :deep(.swiper-button-next), :deep(.swiper-button-prev) { bottom: 12px; }
}
</style>
