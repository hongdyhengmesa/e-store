<template>
  <div class="min-h-screen bg-ink-50 py-6 sm:py-10">
    <div class="mx-auto w-full max-w-5xl px-4 sm:px-6 lg:px-8">

      <!-- Profile header card -->
      <div class="card animate-fade-up mb-6 overflow-hidden shadow-card sm:mb-8">
        <div class="relative h-32 overflow-hidden bg-gradient-to-r from-brand-600 via-brand-500 to-brand-400 sm:h-44">
          <div aria-hidden="true" class="absolute -right-10 -top-16 h-56 w-56 rounded-full bg-white/10 blur-2xl"></div>
          <div aria-hidden="true" class="absolute -bottom-20 left-10 h-40 w-40 rounded-full bg-brand-900/20 blur-2xl"></div>
        </div>

        <div class="px-5 pb-7 sm:px-10 sm:pb-10">
          <div class="-mt-16 flex flex-col gap-5 sm:-mt-20 sm:flex-row sm:items-end sm:gap-7">

            <!-- Avatar -->
            <div class="relative shrink-0">
              <button type="button" @click="openAvatarPicker" :disabled="profileStore.loading"
                class="group relative block h-28 w-28 overflow-hidden rounded-3xl border-4 border-white bg-brand-600 shadow-card sm:h-36 sm:w-36"
                :aria-label="isEditing ? 'Change profile picture' : 'Profile picture'">
                <img v-if="!avatarFailed" :src="avatarUrl" alt="Profile picture" class="h-full w-full object-cover"
                  @error="avatarFailed = true" />
                <div v-else
                  class="flex h-full w-full items-center justify-center bg-gradient-to-br from-indigo-500 to-purple-600 text-3xl font-bold text-white">
                  {{ getInitials(user.username) }}
                </div>
                <span v-if="isEditing"
                  class="absolute inset-0 flex items-center justify-center bg-black/40 text-xs font-semibold text-white opacity-0 transition group-hover:opacity-100">
                  Change photo
                </span>
              </button>
              <input ref="avatarInput" type="file" accept="image/jpeg,image/png,image/gif" class="hidden"
                @change="onAvatarSelected" />
              <div v-if="avatarFile"
                class="absolute -bottom-7 left-0 flex items-center gap-2 rounded-full bg-ink-900/80 px-2 py-1 text-xs text-white">
                <span class="max-w-32 truncate">{{ avatarFile.name }}</span>
                <button type="button" @click="clearAvatarSelection" aria-label="Remove selected photo"
                  class="text-base leading-none text-white">×</button>
              </div>
            </div>

            <!-- Identity -->
            <div class="min-w-0 flex-1 sm:pb-1">
              <h1 class="break-words font-display text-2xl font-bold text-ink-900 sm:text-3xl">
                {{ user.username }}
              </h1>
              <p class="mt-1 break-all text-sm text-ink-500 sm:break-normal sm:text-base">{{ user.email }}</p>
              <div class="mt-2 flex items-center gap-2 text-sm text-ink-400">
                <svg class="h-4 w-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                    d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
                <span>Account Settings</span>
              </div>
            </div>

            <!-- Edit toggle -->
            <div class="w-full sm:w-auto sm:shrink-0">
              <button @click="isEditing = !isEditing" class="btn btn-primary w-full sm:w-auto">
                <Edit2 class="h-[18px] w-[18px]" />
                <span>{{ isEditing ? 'Cancel Edit' : 'Edit Profile' }}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Account information -->
      <div class="card p-5 shadow-card sm:p-8">
        <div class="mb-7 flex flex-col gap-3 sm:mb-9 sm:flex-row sm:items-center sm:justify-between">
          <h2 class="font-display text-xl font-bold text-ink-900 sm:text-2xl">
            Account Information
          </h2>
          <div v-if="isEditing" class="chip self-start bg-amber-100 text-amber-700">
            <svg class="h-4 w-4 animate-pulse" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
              <path
                d="M10 2a6 6 0 00-6 6v3.586l-.707.707A1 1 0 004 14h12a1 1 0 00.707-1.707L16 11.586V8a6 6 0 00-6-6zM10 18a3 3 0 01-3-3h6a3 3 0 01-3 3z" />
            </svg>
            <span>Editing Mode</span>
          </div>
        </div>

        <form @submit.prevent="updateProfile">
          <div class="space-y-6">

            <!-- Username -->
            <div>
              <label for="profile-username" class="label">Username</label>
              <div class="relative">
                <div class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4">
                  <svg class="h-5 w-5 text-ink-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                      d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </div>
                <input id="profile-username" v-model="user.username" :disabled="!isEditing"
                  class="input py-3.5 pl-12 pr-5 text-base transition-all"
                  :class="isEditing ? 'border-brand-200 focus:border-brand-500 focus:ring-brand-100' : 'border-ink-200 bg-ink-50 text-ink-500'"
                  placeholder="Enter username" />
              </div>
            </div>

            <!-- Email -->
            <div>
              <label for="profile-email" class="label">Email Address</label>
              <div class="relative">
                <div class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4">
                  <svg class="h-5 w-5 text-ink-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                      d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                </div>
                <input id="profile-email" v-model="user.email" type="email" :disabled="!isEditing"
                  class="input py-3.5 pl-12 pr-5 text-base transition-all"
                  :class="isEditing ? 'border-brand-200 focus:border-brand-500 focus:ring-brand-100' : 'border-ink-200 bg-ink-50 text-ink-500'"
                  placeholder="Enter email" />
              </div>
            </div>

            <!-- Change password -->
            <div v-if="isEditing" class="border-t border-ink-100 pt-6">
              <p class="label flex items-center">
                <svg class="mr-2 h-5 w-5 text-brand-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                    d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
                Change Password
              </p>
              <div class="space-y-4 rounded-2xl border border-brand-100 bg-brand-50/60 p-4 sm:p-6">
                <div>
                  <label for="current-password" class="sr-only">Current password</label>
                  <input id="current-password" v-model="passwordData.currentPassword" type="password"
                    class="input py-3.5 text-base" placeholder="Current password" />
                </div>
                <div>
                  <label for="new-password" class="sr-only">New password</label>
                  <input id="new-password" v-model="passwordData.newPassword" type="password"
                    class="input py-3.5 text-base" placeholder="New password" />
                </div>
                <div>
                  <label for="confirm-password" class="sr-only">Confirm new password</label>
                  <input id="confirm-password" v-model="passwordData.confirmPassword" type="password"
                    class="input py-3.5 text-base" placeholder="Confirm new password" />
                </div>
              </div>
            </div>

          </div>

          <!-- Form actions -->
          <div v-if="isEditing" class="mt-8 flex flex-col-reverse gap-3 border-t border-ink-100 pt-6 sm:flex-row sm:justify-end">
            <button type="button" @click="isEditing = false" class="btn btn-outline w-full sm:w-auto">
              Cancel
            </button>
            <button type="submit" class="btn btn-primary w-full sm:w-auto">
              Save Changes
            </button>
          </div>
        </form>
      </div>

      <!-- Current Cart -->
      <div class="card mt-6 p-5 shadow-card sm:mt-8 sm:p-8">
        <div class="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 class="flex items-center font-display text-xl font-bold text-ink-900 sm:text-2xl">
            <ShoppingCart class="mr-3 h-6 w-6 shrink-0 text-brand-600 sm:h-7 sm:w-7" />
            Current Cart
          </h2>
          <span class="chip self-start bg-brand-100 text-brand-700">
            {{ cartStore.cartCount }} Items
          </span>
        </div>

        <div v-if="cartStore.loading" class="py-8 text-center text-sm text-ink-500">
          Loading cart...
        </div>

        <div v-else-if="cartStore.cart.length === 0" class="py-10 text-center">
          <div class="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-ink-50">
            <ShoppingCart class="h-8 w-8 text-ink-300" />
          </div>
          <p class="text-sm text-ink-500">Your cart is empty</p>
        </div>

        <div v-else class="space-y-3">
          <div v-for="item in cartStore.cart" :key="item.id"
            class="flex flex-col gap-4 rounded-2xl border border-ink-100 p-4 transition-all hover:border-brand-200 sm:flex-row sm:items-center sm:gap-5">
            <img :src="item.image" :alt="item.name" class="h-16 w-16 shrink-0 rounded-xl object-cover sm:h-20 sm:w-20" />
            <div class="min-w-0 flex-1">
              <h3 class="truncate font-semibold text-ink-900">{{ item.name }}</h3>
              <p class="text-sm text-ink-500">{{ item.brand }}</p>
              <p class="text-sm text-ink-500">Qty: {{ item.quantity }}</p>
            </div>
            <div class="shrink-0 sm:text-right">
              <p class="text-lg font-bold text-brand-600">${{ formatPrice(item.price * item.quantity) }}</p>
              <p class="text-xs text-ink-400">${{ formatPrice(item.price) }} each</p>
            </div>
          </div>

          <div class="mt-5 border-t border-ink-200 pt-5">
            <div class="space-y-2 text-sm">
              <div class="flex items-center justify-between gap-4">
                <span class="text-ink-500">Subtotal:</span>
                <span class="font-semibold text-ink-900">${{ formatPrice(cartStore.subtotal) }}</span>
              </div>
              <div class="flex items-center justify-between gap-4">
                <span class="text-ink-500">Tax (8%):</span>
                <span class="font-semibold text-ink-900">${{ formatPrice(cartStore.tax) }}</span>
              </div>
              <div class="flex items-center justify-between gap-4">
                <span class="text-ink-500">Shipping:</span>
                <span class="font-semibold text-ink-900">${{ cartStore.shipping === 0 ? 'FREE' : formatPrice(cartStore.shipping)
                  }}</span>
              </div>
            </div>
            <div class="mt-4 flex items-center justify-between gap-4 border-t border-ink-200 pt-4">
              <span class="font-semibold text-ink-900">Total:</span>
              <span class="font-display text-xl font-bold text-brand-600 sm:text-2xl">${{ formatPrice(cartStore.total) }}</span>
            </div>

            <button @click="goToCheckout" :disabled="cartStore.cart.length === 0"
              class="btn btn-primary btn-lg mt-6 w-full">
              <ShoppingCart class="h-[18px] w-[18px]" />
              <span>Proceed to Checkout</span>
            </button>
          </div>
        </div>
      </div>

      <!-- Order History -->
      <div class="card mt-6 p-5 shadow-card sm:mt-8 sm:p-8">
        <div class="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 class="flex items-center font-display text-xl font-bold text-ink-900 sm:text-2xl">
            <Package class="mr-3 h-6 w-6 shrink-0 text-brand-600 sm:h-7 sm:w-7" />
            Order History
          </h2>
          <span class="chip self-start bg-brand-50 text-brand-700">
            {{ orderStore.orders.length }} Orders
          </span>
        </div>

        <div v-if="orderStore.loading" class="py-8 text-center text-sm text-ink-500">
          Loading orders...
        </div>

        <div v-else-if="orderStore.orders.length === 0" class="py-10 text-center">
          <div class="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-ink-50">
            <ShoppingBag class="h-8 w-8 text-ink-300" />
          </div>
          <p class="text-sm text-ink-500">No orders yet</p>
        </div>

        <div v-else class="space-y-4">
          <div v-for="order in orderStore.orders" :key="order.id"
            class="rounded-2xl border border-ink-100 p-5 transition-all hover:border-brand-200 sm:p-6">
            <div class="mb-4 flex flex-wrap items-start justify-between gap-3">
              <div class="min-w-0">
                <h3 class="font-display text-lg font-bold text-ink-900">Order #{{ order.id }}</h3>
                <p class="mt-1 text-sm text-ink-400">{{ formatDate(order.createdAt) }}</p>
              </div>
              <span :class="[
                'chip capitalize',
                order.status === 'paid' || order.status === 'completed' ? 'bg-emerald-100 text-emerald-700' :
                  order.status === 'pending' ? 'bg-amber-100 text-amber-700' :
                    order.status === 'processing' ? 'bg-brand-100 text-brand-700' :
                      'bg-red-100 text-red-700'
              ]">
                {{ order.status }}
              </span>
            </div>

            <div class="mb-4 space-y-2">
              <div v-for="item in order.orderItems" :key="item.id" class="flex flex-wrap justify-between gap-2 text-sm">
                <span class="min-w-0 break-words text-ink-500">{{ item.orderProduct?.name || 'Product' }} × {{ item.quantity }}</span>
                <span class="font-semibold text-ink-800">${{ formatPrice(item.price * item.quantity) }}</span>
              </div>
            </div>

            <div class="flex flex-wrap items-center justify-between gap-2 border-t border-ink-100 pt-4">
              <span class="font-semibold text-ink-600">Total Amount:</span>
              <span class="font-display text-xl font-bold text-brand-600">${{ formatPrice(order.totalAmount) }}</span>
            </div>
          </div>
        </div>
      </div>

    </div>
  </div>
</template>

<script setup>
import { reactive, ref, onMounted, onBeforeUnmount, computed, watch } from 'vue'
import { Edit2, ShoppingBag, ShoppingCart, Package } from 'lucide-vue-next'
import { useRouter } from 'vue-router'
import { useOrder } from '@/stores/order'
import { useCart } from '@/stores/carts'
import { useProfile } from '@/stores/profile'

const isEditing = ref(false)
const avatarInput = ref(null)
const avatarFile = ref(null)
const avatarPreview = ref('')
const avatarFailed = ref(false)
const router = useRouter()
const orderStore = useOrder()
const cartStore = useCart()
const profileStore = useProfile()

const user = computed(() => ({
  username: profileStore.user.username,
  email: profileStore.user.email
}))

const avatarUrl = computed(() => avatarPreview.value || profileStore.user.avatar || '/profile.png')

watch(avatarUrl, () => {
  avatarFailed.value = false
})

const passwordData = reactive({
  currentPassword: '',
  newPassword: '',
  confirmPassword: ''
})

const getInitials = (username) =>
  username ? username.charAt(0).toUpperCase() : 'U'

const loadUserData = async () => {
  // Load profile from server
  await profileStore.fetchProfile()

  // Load orders and cart
  await Promise.all([
    orderStore.fetchOrders(),
    cartStore.getCart()
  ])
}

const formatDate = (dateString) => {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
}

const formatPrice = (price) => {
  return parseFloat(price).toFixed(2)
}

const goToCheckout = () => {
  router.push('/checkoutView')
}

import { toast } from '@/utils/toast'

const openAvatarPicker = () => {
  isEditing.value = true
  avatarInput.value?.click()
}

const onAvatarSelected = (event) => {
  const file = event.target.files?.[0]
  if (!file) return

  const allowedTypes = ['image/jpeg', 'image/png', 'image/gif']
  if (!allowedTypes.includes(file.type)) {
    toast.error('Choose a JPG, PNG or GIF image')
    event.target.value = ''
    return
  }
  if (file.size > 5 * 1024 * 1024) {
    toast.error('Profile picture must be 5MB or smaller')
    event.target.value = ''
    return
  }

  if (avatarPreview.value) URL.revokeObjectURL(avatarPreview.value)
  avatarFile.value = file
  avatarPreview.value = URL.createObjectURL(file)
  toast.info('Photo selected — click Save Changes to apply')
}

const clearAvatarSelection = () => {
  if (avatarPreview.value) URL.revokeObjectURL(avatarPreview.value)
  avatarFile.value = null
  avatarPreview.value = ''
  if (avatarInput.value) avatarInput.value.value = ''
}

const updateProfile = async () => {
  try {
    // Update password if provided
    if (passwordData.newPassword) {
      if (!passwordData.currentPassword) {
        toast.error('Please enter current password')
        return
      }
      if (passwordData.newPassword !== passwordData.confirmPassword) {
        toast.error('New passwords do not match')
        return
      }

      await profileStore.updatePassword(
        passwordData.currentPassword,
        passwordData.newPassword
      )

      passwordData.currentPassword = ''
      passwordData.newPassword = ''
      passwordData.confirmPassword = ''
    }

    // Upload the selected profile picture before saving the rest of the profile
    if (avatarFile.value) {
      await profileStore.uploadAvatar(avatarFile.value)
      clearAvatarSelection()
    }

    // Update profile
    await profileStore.updateProfile(
      user.value.username,
      user.value.email
    )

    isEditing.value = false
    toast.success('Profile updated successfully!')
  } catch (error) {
    toast.error('Failed to update profile: ' + (error.message || 'Server error'))
  }
}

onBeforeUnmount(() => {
  if (avatarPreview.value) URL.revokeObjectURL(avatarPreview.value)
})

onMounted(loadUserData)
</script>
