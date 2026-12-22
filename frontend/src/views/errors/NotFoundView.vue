<template>
  <div class="relative flex min-h-screen items-center justify-center overflow-hidden bg-ink-50 px-4 py-12">
    <div aria-hidden="true"
      class="pointer-events-none absolute -left-20 -top-24 h-72 w-72 rounded-full bg-brand-200/60 blur-3xl"></div>
    <div aria-hidden="true"
      class="pointer-events-none absolute -bottom-24 -right-20 h-80 w-80 rounded-full bg-brand-100 blur-3xl"></div>

    <div class="card relative z-10 w-full max-w-lg animate-fade-up px-6 py-10 text-center shadow-card sm:px-10 sm:py-12">
      <!-- 404 Number -->
      <div class="mb-6">
        <span class="font-display text-7xl font-extrabold leading-none tracking-tight text-brand-600 sm:text-8xl">404</span>
      </div>

      <!-- Heading -->
      <h1 class="font-display text-2xl font-bold text-ink-900 sm:text-3xl">Page not found</h1>

      <!-- Description -->
      <p class="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-ink-500 sm:text-base">
        Sorry, the page you're looking for doesn't exist. It might have been moved or deleted.
      </p>

      <!-- Helpful Links -->
      <div class="mt-8 flex flex-col gap-3">
        <router-link to="/" class="btn btn-primary btn-lg w-full">
          Back to Home
        </router-link>
        <router-link to="/app" class="btn btn-outline btn-lg w-full">
          Continue Shopping
        </router-link>
      </div>

      <!-- Suggestion -->
      <p class="mt-8 text-sm text-ink-500">
        Need help?
        <router-link to="/contactus" class="font-semibold text-brand-600 transition hover:text-brand-700 hover:underline">
          Contact us
        </router-link>
      </p>
    </div>
  </div>
</template>

<script setup>
// 404 Not Found Page
</script>

<style scoped>
</style>
