<template>
  <section class="section bg-white">
    <div class="container-page">
      <div class="mb-10 text-center sm:mb-12">
        <span class="eyebrow justify-center">More reasons to shop</span>
        <h2 class="section-title">Enjoy the extras</h2>
        <p class="section-subtitle mx-auto text-center">Little perks that make every order a better experience.</p>
      </div>

      <div class="grid grid-cols-1 gap-5 sm:grid-cols-3 sm:gap-6">
        <article
          v-for="item in items"
          :key="item.id"
          class="card-hover flex min-h-[210px] flex-col items-center justify-center rounded-2xl p-7 text-center shadow-soft sm:min-h-[230px]"
          :class="item.tone"
        >
          <div class="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/70 backdrop-blur">
            <img :src="item.icon" :alt="`${item.label} icon`" class="h-8 w-8 object-contain" />
          </div>
          <p class="font-display text-lg font-bold text-ink-900">{{ item.label }}</p>
          <p class="mt-2 text-sm text-ink-600">{{ item.description }}</p>
        </article>
      </div>
    </div>
  </section>
</template>

<script setup>
import freeShippingIcon from '@/assets/icon/FreeShipping.png'
import fiftyPercentOffIcon from '@/assets/icon/fiftyPercentOff.png'
import popularProductIcon from '@/assets/icon/gift.png'

// Tints come from the shared token palette instead of inline rgba() colors.
const items = [
  {
    id: 1,
    label: 'Free Shipping',
    description: 'Enjoy free shipping on all orders over $200.',
    icon: freeShippingIcon,
    tone: 'bg-brand-50 ring-1 ring-brand-100',
  },
  {
    id: 2,
    label: '50% Off',
    description: 'Enjoy a discount on selected items.',
    icon: fiftyPercentOffIcon,
    tone: 'bg-emerald-50 ring-1 ring-emerald-100',
  },
  {
    id: 3,
    label: 'Add Accessories',
    description: 'Complete your setup with matching accessories.',
    icon: popularProductIcon,
    tone: 'bg-amber-50 ring-1 ring-amber-100',
  },
]
</script>
