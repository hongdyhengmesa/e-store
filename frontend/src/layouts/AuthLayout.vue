<template>
  <div class="min-h-screen bg-white lg:grid lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
    <!-- Brand panel -->
    <aside
      class="relative hidden overflow-hidden bg-gradient-to-br from-brand-700 via-brand-600 to-indigo-900 px-10 py-10 text-white lg:flex lg:flex-col xl:px-16 xl:py-12"
    >
      <!-- Decorative background -->
      <div aria-hidden="true" class="pointer-events-none absolute inset-0">
        <div class="absolute -left-24 -top-28 h-96 w-96 rounded-full bg-white/10 blur-3xl"></div>
        <div class="absolute -bottom-32 -right-16 h-[28rem] w-[28rem] rounded-full bg-indigo-400/25 blur-3xl"></div>
        <div class="absolute inset-0 opacity-[0.07]"
          style="background-image: radial-gradient(circle at 1px 1px, white 1px, transparent 0); background-size: 28px 28px;">
        </div>
      </div>

      <!-- Logo -->
      <router-link to="/" class="relative z-10 inline-flex w-fit items-center gap-3 rounded-xl focus-visible:ring-white/60">
        <span class="grid h-10 w-10 place-items-center rounded-xl bg-white/15 ring-1 ring-white/25 backdrop-blur">
          <ShoppingBag :size="20" />
        </span>
        <span class="font-display text-xl font-extrabold tracking-tight">E-Store</span>
      </router-link>

      <!-- Pitch -->
      <div class="relative z-10 my-auto max-w-xl py-12">
        <p class="text-xs font-bold uppercase tracking-[0.22em] text-white/70">The smarter way to shop</p>
        <h2 class="mt-5 font-display text-4xl font-bold leading-[1.15] tracking-tight xl:text-5xl">
          The tech you love,<br />delivered with confidence.
        </h2>
        <p class="mt-5 max-w-md text-base leading-relaxed text-white/75">
          Thousands of curated products, transparent prices and a checkout that takes seconds — all in one place.
        </p>

        <ul class="mt-10 grid gap-4 sm:grid-cols-2 sm:gap-x-6">
          <li v-for="feature in features" :key="feature.title" class="flex items-start gap-3">
            <span class="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white/10 ring-1 ring-white/15">
              <component :is="feature.icon" :size="17" />
            </span>
            <div>
              <p class="text-sm font-semibold text-white">{{ feature.title }}</p>
              <p class="mt-0.5 text-xs leading-relaxed text-white/65">{{ feature.text }}</p>
            </div>
          </li>
        </ul>
      </div>

      <!-- Social proof -->
      <div class="relative z-10 flex items-center gap-4 border-t border-white/15 pt-6">
        <div class="flex -space-x-2">
          <span v-for="(initial, i) in ['A', 'S', 'M', 'J']" :key="initial"
            class="grid h-9 w-9 place-items-center rounded-full text-xs font-bold text-brand-700 ring-2 ring-brand-700"
            :class="['bg-amber-200', 'bg-rose-200', 'bg-emerald-200', 'bg-sky-200'][i]">
            {{ initial }}
          </span>
        </div>
        <p class="text-sm text-white/70">
          <span class="font-semibold text-white">10,000+</span> happy shoppers and counting
        </p>
      </div>
    </aside>

    <!-- Form panel -->
    <main class="flex min-h-screen flex-col bg-ink-50">
      <div class="flex items-center justify-between gap-4 px-5 py-5 sm:px-10 sm:py-6">
        <router-link to="/" class="inline-flex w-fit items-center gap-3 lg:hidden">
          <span class="grid h-9 w-9 place-items-center rounded-xl bg-brand-600 text-white shadow-glow">
            <ShoppingBag :size="18" />
          </span>
          <span class="font-display text-lg font-extrabold tracking-tight text-ink-900">E-Store</span>
        </router-link>
        <span class="hidden lg:block"></span>
        <router-link to="/"
          class="inline-flex items-center gap-1.5 rounded-lg text-sm font-semibold text-ink-500 transition hover:text-brand-600">
          <ArrowLeft :size="15" />
          <span class="hidden sm:inline">Back to store</span>
        </router-link>
      </div>

      <div class="flex flex-1 items-center justify-center px-5 pb-10 sm:px-10 sm:pb-14">
        <div class="w-full max-w-[26rem] animate-fade-up">
          <RouterView />
        </div>
      </div>

      <p class="px-5 pb-6 text-center text-xs text-ink-400 sm:pb-8">
        © {{ year }} E-Store. Shop with confidence.
      </p>
    </main>
  </div>
</template>

<script setup>
import { ShoppingBag, ArrowLeft, Truck, ShieldCheck, RotateCcw, Headphones } from 'lucide-vue-next';

const year = new Date().getFullYear();

const features = [
  { icon: Truck, title: 'Fast delivery', text: 'Get your gear quickly, right to your door.' },
  { icon: ShieldCheck, title: 'Secure payments', text: 'Your details are always protected.' },
  { icon: RotateCcw, title: 'Easy returns', text: 'Changed your mind? No problem.' },
  { icon: Headphones, title: 'Real support', text: 'Our team is here whenever you need us.' },
];
</script>
