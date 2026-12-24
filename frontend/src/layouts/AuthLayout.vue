<template>
  <div class="min-h-screen bg-ink-50 lg:grid lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
    <!-- Brand panel -->
    <aside
      class="relative hidden overflow-hidden bg-gradient-to-br from-brand-700 via-brand-600 to-indigo-900 px-10 py-10 text-white lg:flex lg:flex-col xl:px-16 xl:py-12"
    >
      <!-- Animated decorative background -->
      <div aria-hidden="true" class="pointer-events-none absolute inset-0">
        <div class="absolute -left-24 -top-28 h-96 w-96 animate-auth-orb rounded-full bg-white/10 blur-3xl"></div>
        <div class="absolute -bottom-32 -right-16 h-[28rem] w-[28rem] animate-auth-orb rounded-full bg-indigo-400/25 blur-3xl [animation-delay:-6s] [animation-duration:18s]"></div>
        <div class="absolute left-1/3 top-1/2 h-64 w-64 animate-auth-orb rounded-full bg-violet-400/20 blur-3xl [animation-delay:-3s] [animation-duration:16s]"></div>
        <div class="absolute inset-0 opacity-[0.07]"
          style="background-image: radial-gradient(circle at 1px 1px, white 1px, transparent 0); background-size: 28px 28px;">
        </div>
      </div>

      <!-- Logo -->
      <router-link to="/" class="relative z-10 inline-flex w-fit animate-auth-reveal items-center gap-3 rounded-xl focus-visible:ring-white/60">
        <span class="grid h-10 w-10 place-items-center rounded-xl bg-white/15 ring-1 ring-white/25 backdrop-blur transition-transform duration-300 hover:scale-105">
          <ShoppingBag :size="20" />
        </span>
        <span class="font-display text-xl font-extrabold tracking-tight">E-Store</span>
      </router-link>

      <!-- Pitch -->
      <div class="relative z-10 my-auto max-w-xl py-12">
        <p class="auth-reveal text-xs font-bold uppercase tracking-[0.22em] text-white/70" style="--delay: 80ms">
          The smarter way to shop
        </p>
        <h2 class="auth-reveal mt-5 font-display text-4xl font-bold leading-[1.15] tracking-tight xl:text-5xl" style="--delay: 160ms">
          The tech you love,<br />delivered with confidence.
        </h2>
        <p class="auth-reveal mt-5 max-w-md text-base leading-relaxed text-white/75" style="--delay: 240ms">
          Thousands of curated products, transparent prices and a checkout that takes seconds — all in one place.
        </p>

        <ul class="mt-10 grid gap-4 sm:grid-cols-2 sm:gap-x-6">
          <li
            v-for="(feature, i) in features"
            :key="feature.title"
            class="auth-reveal flex items-start gap-3"
            :style="{ '--delay': `${320 + i * 80}ms` }"
          >
            <span class="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white/10 ring-1 ring-white/15 transition-transform duration-300 hover:scale-110">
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
      <div class="auth-reveal relative z-10 flex items-center gap-4 border-t border-white/15 pt-6" style="--delay: 680ms">
        <div class="flex -space-x-2">
          <span v-for="(initial, i) in ['A', 'S', 'M', 'J']" :key="initial"
            class="grid h-9 w-9 place-items-center rounded-full text-xs font-bold text-brand-700 ring-2 ring-brand-700 transition-transform duration-300 hover:-translate-y-1"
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
    <main class="flex min-h-screen flex-col bg-gradient-to-b from-ink-50 via-white to-brand-50/40">
      <div class="flex items-center justify-between gap-4 px-5 py-5 sm:px-10 sm:py-6">
        <router-link to="/" class="inline-flex w-fit animate-auth-reveal items-center gap-3 lg:hidden">
          <span class="grid h-9 w-9 place-items-center rounded-xl bg-brand-600 text-white shadow-glow">
            <ShoppingBag :size="18" />
          </span>
          <span class="font-display text-lg font-extrabold tracking-tight text-ink-900">E-Store</span>
        </router-link>
        <span class="hidden lg:block"></span>
        <router-link to="/"
          class="inline-flex animate-auth-reveal items-center gap-1.5 rounded-lg text-sm font-semibold text-ink-500 transition hover:text-brand-600"
          style="--delay: 100ms">
          <ArrowLeft :size="15" />
          <span class="hidden sm:inline">Back to store</span>
        </router-link>
      </div>

      <div class="flex flex-1 items-center justify-center px-4 pb-10 sm:px-10 sm:pb-14">
        <div class="animate-auth-enter w-full max-w-[27rem] rounded-3xl border border-ink-100/90 bg-white p-6 shadow-card ring-1 ring-ink-900/[0.02] sm:p-9">
          <RouterView v-slot="{ Component }">
            <Transition name="auth-switch" mode="out-in">
              <component :is="Component" :key="$route.path" />
            </Transition>
          </RouterView>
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

<style scoped>
.auth-switch-enter-active,
.auth-switch-leave-active {
  transition: opacity 0.22s ease, transform 0.22s cubic-bezier(0.22, 1, 0.36, 1);
}
.auth-switch-enter-from {
  opacity: 0;
  transform: translateX(12px);
}
.auth-switch-leave-to {
  opacity: 0;
  transform: translateX(-12px);
}
</style>
