<template>
  <div class="flex min-h-screen flex-col overflow-x-clip">
    <header class="container-page flex h-[72px] items-center justify-between">
      <router-link to="/" class="flex items-center gap-2.5 font-display text-xl font-extrabold tracking-tight text-ink-900">
        <span class="grid h-9 w-9 place-items-center rounded-xl bg-brand-600 text-white">
          <ShoppingBag :size="20" />
        </span>
        E-Store
      </router-link>
      <router-link to="/" class="flex items-center gap-2 text-sm font-semibold text-ink-600 hover:text-brand-600">
        <ArrowLeft :size="16" /> Back to store
      </router-link>
    </header>
    <main class="container-page grid flex-1 items-stretch pb-7 lg:grid-cols-2 lg:gap-12">
      <aside class="relative hidden overflow-hidden rounded-3xl bg-gradient-to-br from-[#eff6ff] via-[#d0e4ff] to-[#8ebaff] lg:block">
        <div class="absolute inset-0 flex flex-col items-center justify-center gap-12 px-10">
          <h2 class="text-center text-5xl font-extrabold leading-tight tracking-[-.035em]">
            Upgrade your<br /><span class="text-brand-600">everyday.</span>
          </h2>
          <img src="@/assets/store/headphones.webp" alt="Midnight blue headphones"
            class="h-[53%] w-full object-contain drop-shadow-[0_28px_20px_rgba(18,48,100,.24)]" />
        </div>
      </aside>
      <div class="mx-auto w-full min-w-0 max-w-[26rem] pt-[max(1rem,calc(50svh-25rem))]">
        <nav aria-label="Account access" class="mb-7 rounded-2xl bg-ink-100 p-1">
          <div class="relative grid grid-cols-2">
            <span aria-hidden="true"
              class="absolute inset-y-0 left-0 w-1/2 rounded-xl bg-white shadow-sm transition-transform duration-300 ease-smooth"
              :class="{ 'translate-x-full': $route.name === 'register' }"></span>
            <RouterLink v-for="option in options" :key="option.name" :to="{ name: option.name }"
              class="relative rounded-xl py-3 text-center text-sm font-semibold transition-colors"
              :class="$route.name === option.name ? 'text-brand-600' : 'text-ink-600 hover:text-ink-900'">
              {{ option.label }}
            </RouterLink>
          </div>
        </nav>
        <div class="relative" :style="{ '--offset': $route.name === 'register' ? '28px' : '-28px' }">
          <RouterView v-slot="{ Component, route }">
            <Transition name="form-switch" appear>
              <div :key="route.name">
                <component :is="Component" />
              </div>
            </Transition>
          </RouterView>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ShoppingBag, ArrowLeft } from 'lucide-vue-next'

const options = [
  { name: 'login', label: 'Sign in' },
  { name: 'register', label: 'Create account' },
]
</script>

<style scoped>
.form-switch-leave-active {
  position: absolute;
  inset: 0 0 auto;
  pointer-events: none;
  transition: opacity 130ms ease-in, transform 130ms ease-in;
}
.form-switch-leave-to {
  opacity: 0;
  transform: translateX(calc(-1 * var(--offset)));
}
.form-switch-enter-active {
  transition: opacity 220ms ease-out 80ms, transform 320ms cubic-bezier(.22, 1, .36, 1) 80ms;
}
.form-switch-enter-from {
  opacity: 0;
  transform: translateX(var(--offset));
}
@media (prefers-reduced-motion: reduce) {
  .form-switch-enter-from, .form-switch-leave-to { transform: none; }
  .form-switch-enter-active, .form-switch-leave-active {
    transition: none;
  }
}
</style>
