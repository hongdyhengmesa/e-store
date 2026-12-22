<template>
  <div class="min-h-screen bg-white">
    <!-- Hero -->
    <section class="relative flex h-[280px] items-center justify-center overflow-hidden sm:h-[360px]">
      <img :src="store_img" class="absolute inset-0 h-full w-full object-cover" alt="Our store" />
      <div aria-hidden="true"
        class="absolute inset-0 bg-gradient-to-b from-ink-900/80 via-ink-900/60 to-ink-900/80"></div>

      <div class="container-page relative z-10 text-center">
        <p class="eyebrow !text-brand-200 justify-center">Get in touch</p>
        <h1 class="font-display text-3xl font-bold text-white sm:text-4xl lg:text-5xl">Contact Us</h1>
        <p class="mx-auto mt-3 max-w-xl text-sm text-white/80 sm:text-lg">
          Have a question? Send us a message and we'll get back to you.
        </p>
      </div>
    </section>

    <!-- Contact content -->
    <section class="section section-tint">
      <div class="container-page">
        <div class="grid gap-6 lg:grid-cols-5 lg:gap-8">
          <!-- Details + map -->
          <div class="space-y-6 lg:col-span-2">
            <div class="card p-6 sm:p-8">
              <h2 class="font-display text-xl font-bold text-ink-900">Get in Touch</h2>
              <p class="mt-2 text-sm text-ink-500">We'd love to hear from you. Reach out anytime.</p>

              <div class="mt-7 space-y-5">
                <div v-for="item in contactDetails" :key="item.label" class="flex items-start gap-4">
                  <span class="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600">
                    <component :is="item.icon" :size="19" />
                  </span>
                  <div>
                    <p class="text-[11px] font-bold uppercase tracking-[0.12em] text-ink-400">
                      {{ item.label }}
                    </p>
                    <p class="mt-1 break-words text-sm font-medium text-ink-700 sm:text-base">
                      {{ item.value }}
                    </p>
                  </div>
                </div>
              </div>

              <div class="mt-7 border-t border-ink-100 pt-5">
                <p class="flex items-center gap-2 text-xs text-ink-500 sm:text-sm">
                  <Clock :size="16" class="shrink-0 text-brand-500" />
                  Monday – Friday, 9:00 AM – 6:00 PM
                </p>
              </div>
            </div>

            <div class="card overflow-hidden">
              <img src="@/assets/map.png" class="h-52 w-full object-cover sm:h-60" alt="Map showing our store location" />
              <div class="flex items-center justify-between gap-3 px-5 py-4">
                <div>
                  <p class="text-sm font-semibold text-ink-800">Visit our store</p>
                  <p class="mt-0.5 text-xs text-ink-500">Phnom Penh, Cambodia</p>
                </div>
                <MapPin :size="18" class="shrink-0 text-brand-500" />
              </div>
            </div>
          </div>

          <!-- Message form -->
          <div class="card p-6 sm:p-8 lg:col-span-3">
            <h2 class="font-display text-xl font-bold text-ink-900">Send a Message</h2>
            <p class="mt-2 text-sm text-ink-500">Fill in the form and we'll get back to you.</p>

            <form class="mt-6 space-y-5" @submit.prevent="submitMessage">
              <div>
                <label for="contact-name" class="label">Your Name</label>
                <input
                  id="contact-name"
                  v-model="form.name"
                  name="name"
                  type="text"
                  required
                  placeholder="e.g. Juan Dela Cruz"
                  class="input"
                />
              </div>

              <div>
                <label for="contact-email" class="label">Your Email</label>
                <input
                  id="contact-email"
                  v-model="form.email"
                  name="email"
                  type="email"
                  required
                  placeholder="you@example.com"
                  class="input"
                />
              </div>

              <div>
                <label for="contact-message" class="label">Your Message</label>
                <textarea
                  id="contact-message"
                  v-model="form.message"
                  name="message"
                  rows="5"
                  required
                  placeholder="Tell us how we can help..."
                  class="input resize-y"
                ></textarea>
              </div>

              <button type="submit" class="btn btn-primary w-full sm:w-auto">
                Send Message
                <Send :size="17" />
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { reactive } from 'vue'
import { MapPin, Phone, Mail, Clock, Send } from 'lucide-vue-next'
import store_img from '@/assets/store.jpg'
import { toast } from '@/utils/toast'

const contactDetails = [
  { icon: MapPin, label: 'Address', value: 'Phnom Penh, Cambodia' },
  { icon: Phone, label: 'Phone', value: '+855 12 345 678' },
  { icon: Mail, label: 'Email', value: 'support@yourstore.com' },
]

const form = reactive({ name: '', email: '', message: '' })

const submitMessage = () => {
  toast.success("Thanks for reaching out! We'll get back to you soon.")
  Object.assign(form, { name: '', email: '', message: '' })
}
</script>
