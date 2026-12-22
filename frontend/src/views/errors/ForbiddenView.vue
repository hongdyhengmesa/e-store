<template>
  <div class="relative flex min-h-screen items-center justify-center overflow-hidden bg-ink-50 px-4 py-12">
    <div aria-hidden="true"
      class="pointer-events-none absolute -left-20 -top-24 h-72 w-72 rounded-full bg-brand-200/60 blur-3xl"></div>
    <div aria-hidden="true"
      class="pointer-events-none absolute -bottom-24 -right-20 h-80 w-80 rounded-full bg-brand-100 blur-3xl"></div>

    <div class="card relative z-10 w-full max-w-lg animate-fade-up px-6 py-10 text-center shadow-card sm:px-10 sm:py-12">
      <!-- 403 Number -->
      <div class="mb-6">
        <span class="font-display text-7xl font-extrabold leading-none tracking-tight text-brand-600 sm:text-8xl">403</span>
      </div>

      <!-- Icon -->
      <div class="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
        <svg class="h-7 w-7" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
            d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
        </svg>
      </div>

      <!-- Heading -->
      <h1 class="font-display text-2xl font-bold text-ink-900 sm:text-3xl">Access denied</h1>

      <!-- Description -->
      <p class="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-ink-500 sm:text-base">
        You don't have permission to access this page. This area is restricted to authorized users.
      </p>

      <!-- Helpful Links -->
      <div class="mt-8 flex flex-col gap-3">
        <router-link to="/" class="btn btn-primary btn-lg w-full">
          Back to Home
        </router-link>
        <router-link
          v-if="!authStore.isAuthenticated"
          to="/login"
          class="btn btn-outline btn-lg w-full"
        >
          Sign In
        </router-link>
        <router-link
          v-else
          to="/app"
          class="btn btn-outline btn-lg w-full"
        >
          Continue Shopping
        </router-link>
      </div>

      <!-- Suggestion -->
      <p class="mt-8 text-sm text-ink-500">
        Think this is a mistake?
        <router-link to="/contactus" class="font-semibold text-brand-600 transition hover:text-brand-700 hover:underline">
          Contact support
        </router-link>
      </p>
    </div>
  </div>
</template>

<script setup>
import { useAuthStore } from '@/stores/auth';

const authStore = useAuthStore();
</script>

<style scoped>
</style>
