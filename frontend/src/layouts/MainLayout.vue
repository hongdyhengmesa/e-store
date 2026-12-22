<template>
  <div class="flex min-h-screen flex-col bg-ink-50/60">
    <Header />
    <main class="flex-1 pt-[72px]">
      <router-view />
    </main>
    <Footer />
  </div>
</template>

<script setup>
import Header from '@/components/layout/Header.vue'
import Footer from '@/components/layout/Footer.vue'
</script>
