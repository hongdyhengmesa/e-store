<template>
  <div class="space-y-6">
    <PageHeader title="Categories" subtitle="Organize products and preview each collection.">
      <template #actions>
        <button v-if="canManageCategories" type="button" @click="openCreateModal" class="btn-primary btn-sm">
          <Plus :size="17" />
          Add category
        </button>
      </template>
    </PageHeader>

    <div class="card flex flex-wrap items-center justify-between gap-3 p-4">
      <div class="relative w-full sm:max-w-sm">
        <Search class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" :size="18" />
        <input v-model.trim="searchQuery" type="search" placeholder="Search categories…" aria-label="Search categories" class="input pl-10" />
      </div>
      <span class="text-sm text-ink-500">{{ filteredCategories.length }} of {{ categories.length }} {{ categories.length === 1 ? 'category' : 'categories' }}</span>
    </div>

    <div v-if="loading" class="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
      <div v-for="i in 3" :key="i" class="skeleton h-64 rounded-2xl"></div>
    </div>
    <div v-else-if="error && !showModal" class="card p-5 text-sm text-red-700" role="alert">
      {{ error }} <button class="underline" @click="categoryStore.fetchAllCategories()">Retry</button>
    </div>
    <EmptyState v-else-if="!filteredCategories.length" class="card" icon="SearchX" title="No categories found">
      <button v-if="searchQuery" class="btn-outline btn-sm" @click="searchQuery = ''">Clear search</button>
    </EmptyState>
    <div v-else class="grid items-start gap-5 sm:grid-cols-2 xl:grid-cols-3">
      <article v-for="category in filteredCategories" :key="category.id" class="card min-w-0 overflow-hidden">
        <div class="relative grid h-36 place-items-center bg-gradient-to-br from-brand-50 to-brand-100">
          <Folder :size="42" class="text-brand-400" />
          <img v-if="category.image" :src="category.image" alt="" loading="lazy"
            class="absolute inset-0 h-full w-full object-cover" @error="$event.target.hidden = true" @load="$event.target.hidden = false" />
        </div>
        <div class="p-5">
          <h2 class="break-words text-lg font-bold">{{ category.name }}</h2>
          <p class="mt-1 min-h-10 break-words text-sm text-ink-500">{{ category.description || 'No description' }}</p>
          <div class="mt-4 flex items-center justify-between gap-2 border-t border-ink-100 pt-3">
            <button class="flex items-center gap-1.5 py-2 text-sm font-semibold text-brand-700 disabled:text-ink-500"
              :disabled="!category.products?.length" :aria-expanded="isExpanded(category.id)" @click="toggleProducts(category.id)">
              {{ category.products?.length || 0 }} {{ category.products?.length === 1 ? 'product' : 'products' }}
              <ChevronDown v-if="category.products?.length" :size="16" class="transition-transform" :class="{ 'rotate-180': isExpanded(category.id) }" />
            </button>
            <div v-if="canManageCategories" class="flex gap-2">
              <button class="btn-outline !p-2" :aria-label="'Edit ' + category.name" @click="openEditModal(category)"><Edit2 :size="16" /></button>
              <button class="btn-outline !p-2 hover:!bg-red-50 hover:!text-red-700" :aria-label="'Delete ' + category.name" @click="confirmDelete(category)"><Trash2 :size="16" /></button>
            </div>
          </div>
          <ul v-if="isExpanded(category.id)" class="mt-3 max-h-72 divide-y divide-ink-100 overflow-y-auto">
            <li v-for="product in category.products" :key="product.id" class="flex items-center gap-3 py-3">
              <img v-if="getPrimaryImage(product)" :src="getPrimaryImage(product)" alt="" class="h-10 w-10 rounded-lg object-contain" />
              <div class="min-w-0 flex-1">
                <p class="break-words text-sm font-semibold">{{ product.name }}</p>
                <p class="text-xs text-ink-500">Stock · {{ product.stock ?? '—' }}</p>
              </div>
              <span class="text-sm font-medium">${{ Number(product.price).toFixed(2) }}</span>
            </li>
          </ul>
        </div>
      </article>
    </div>

    <!-- Create/Edit Modal -->
    <AdminDialog v-if="showModal" :title="isEditMode ? 'Edit category' : 'Add category'"
      :icon="Folder" :busy="loading" @close="closeModal">
      <form @submit.prevent="handleSubmit" class="space-y-5 p-6">
        <!-- Name Field -->
        <div>
          <label class="label">Category Name <span class="text-red-500">*</span></label>
          <input v-model="formData.name" type="text" required
            class="input"
            placeholder="Enter category name" />
        </div>

        <!-- Description Field -->
        <div>
          <label class="label">Description</label>
          <textarea v-model="formData.description" rows="4"
            class="input resize-y"
            placeholder="Enter category description"></textarea>
        </div>

        <!-- Image Upload Field -->
        <div>
          <label class="label">Category Image</label>
          <div class="flex items-center gap-4">
            <label
              class="flex-1 cursor-pointer rounded-xl focus-within:ring-2 focus-within:ring-brand-500 border-2 border-dashed border-ink-200 px-4 py-6 text-center transition-colors hover:border-brand-400 hover:bg-brand-50">
              <div>
                <Upload class="mx-auto mb-2 text-ink-400" :size="24" />
                <span class="block text-sm font-semibold text-ink-700">Click to upload image</span>
                <span class="mt-1 block text-xs text-ink-400">(PNG, JPG, GIF max 5MB)</span>
              </div>
              <input ref="fileInput" type="file" accept="image/*" @change="handleImageUpload" class="sr-only" />
            </label>
          </div>
        </div>

        <!-- Image Preview -->
        <div v-if="imagePreview || (isEditMode && formData.image && !imageFile)">
          <label class="label">Preview</label>
          <div class="h-32 w-32 overflow-hidden rounded-xl border border-ink-200 bg-ink-100">
            <img :src="imagePreview || formData.image" :alt="formData.name" class="h-full w-full object-cover"
              @error="imageError = true" />
          </div>
          <div v-if="imageFile" class="mt-2 flex items-center gap-1 text-sm font-medium text-emerald-600">
            <span>✓</span>
            <span>{{ imageFile.name }}</span>
          </div>
          <p v-if="imageError" class="mt-2 text-sm text-red-600">Failed to load image</p>
        </div>

        <!-- Error Message -->
        <div v-if="error" class="rounded-xl border border-red-100 bg-red-50 p-3">
          <p class="text-sm font-medium text-red-700">{{  error }}</p>
        </div>

        <!-- Actions -->
        <div class="flex items-center justify-end gap-3 border-t border-ink-100 pt-5">
          <button type="button" @click="closeModal" class="btn-outline btn-sm">
            Cancel
          </button>
          <button type="submit" :disabled="categoryStore.loading" class="btn-primary btn-sm">
            {{ categoryStore.loading ? 'Saving...' : (isEditMode ? 'Update' : 'Create') }}
          </button>
        </div>
      </form>
    </AdminDialog>

    <!-- Delete Confirmation Modal -->
    <AdminDialog v-if="showDeleteModal" title="Delete category" :icon="AlertCircle"
      width="max-w-md" danger :busy="loading" @close="showDeleteModal = false">
      <div class="p-6">
        <p class="break-words text-sm text-ink-600">Delete “{{ categoryToDelete?.name }}”? This action cannot be undone.</p>
        <div class="mt-6 flex items-center justify-end gap-3">
          <button @click="showDeleteModal = false" class="btn-outline btn-sm">
            Cancel
          </button>
          <button @click="handleDelete" :disabled="categoryStore.loading" class="btn-sm inline-flex items-center justify-center rounded-xl bg-red-600 px-3.5 py-2 text-xs font-semibold text-white transition-all hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50">
            {{ categoryStore.loading ? 'Deleting...' : 'Delete' }}
          </button>
        </div>
      </div>
    </AdminDialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { storeToRefs } from 'pinia'
import { useCategory } from '@/stores/categories'
import { useAuthStore } from '@/stores/auth'
import { PERMISSIONS, can } from '@/constants/permissions'
import { toast } from '@/utils/toast'
import { Plus, Search, Edit2, Trash2, Folder, AlertCircle, Upload, ChevronDown } from 'lucide-vue-next'
import EmptyState from './EmptyState.vue'
import AdminDialog from './AdminDialog.vue'
import PageHeader from '@/components/admin/PageHeader.vue'

const categoryStore = useCategory()
const authStore = useAuthStore()
const canManageCategories = computed(() => can(authStore.user?.roleId, PERMISSIONS.CATEGORIES_MANAGE))
const { categories, loading, error } = storeToRefs(categoryStore)

// State
const showModal = ref(false)
const showDeleteModal = ref(false)
const isEditMode = ref(false)
const categoryToDelete = ref(null)
const imageError = ref(false)
const searchQuery = ref('')
const fileInput = ref(null)
const imageFile = ref(null)
const imagePreview = ref(null)
const expanded = ref(new Set())
const successMessage = ref('')
const formData = ref({
  name: '',
  description: '',
  image: ''
})

// Computed
const filteredCategories = computed(() => {
  if (!searchQuery.value) return categories.value

  const query = searchQuery.value.toLowerCase()
  return categories.value.filter(category =>
    category.name.toLowerCase().includes(query) ||
    (category.description && category.description.toLowerCase().includes(query))
  )
})

const isExpanded = (categoryId) => expanded.value.has(categoryId)

const toggleProducts = (categoryId) => {
  const next = new Set(expanded.value)
  if (next.has(categoryId)) {
    next.delete(categoryId)
  } else {
    next.add(categoryId)
  }
  expanded.value = next
}

const getPrimaryImage = (product) => {
  // Backend returns filtered array with only primary image
  if (product.images && product.images.length > 0) {
    const imageUrl = product.images[0].imageUrl
    // If the URL is relative, prepend the backend URL
    if (imageUrl && !imageUrl.startsWith('http')) {
      return `${imageUrl}`
    }
    return imageUrl
  }
  return null
}

// Methods
const handleImageUpload = (event) => {
  const file = event.target.files?.[0]
  if (!file) return

  // Validate file size (5MB max)
  const maxSize = 5 * 1024 * 1024
  if (file.size > maxSize) {
    imageError.value = true
    toast.error('File size must be less than 5MB')
    return
  }

  // Validate file type
  if (!file.type.startsWith('image/')) {
    imageError.value = true
    toast.error('Please select a valid image file')
    return
  }

  imageFile.value = file
  imageError.value = false

  // Create preview
  const reader = new FileReader()
  reader.onload = (e) => {
    imagePreview.value = e.target?.result
  }
  reader.readAsDataURL(file)
}

const openCreateModal = () => {
  isEditMode.value = false
  formData.value = {
    name: '',
    description: '',
    image: ''
  }
  imageFile.value = null
  imagePreview.value = null
  imageError.value = false
  showModal.value = true
}

const openEditModal = (category) => {
  isEditMode.value = true
  formData.value = {
    id: category.id,
    name: category.name,
    description: category.description || '',
    image: category.image || ''
  }
  imageFile.value = null
  imagePreview.value = null
  imageError.value = false
  showModal.value = true
}

const closeModal = () => {
  showModal.value = false
  formData.value = {
    name: '',
    description: '',
    image: ''
  }
  imageFile.value = null
  imagePreview.value = null
  imageError.value = false
  if (fileInput.value) {
    fileInput.value.value = ''
  }
}

const handleSubmit = async () => {
  try {
    // Clear previous messages
    successMessage.value = ''
    categoryStore.error = null

    // If a new image file is selected, create FormData for multipart upload
    if (imageFile.value) {
      const formDataForUpload = new FormData()
      formDataForUpload.append('name', formData.value.name)
      formDataForUpload.append('description', formData.value.description)
      formDataForUpload.append('image', imageFile.value)

      if (isEditMode.value) {
        await categoryStore.updateCategory(formData.value.id, formDataForUpload)
        successMessage.value = 'Category updated successfully!'
      } else {
        await categoryStore.createCategory(formDataForUpload)
        successMessage.value = 'Category created successfully!'
      }
    } else {
      if (isEditMode.value) {
        await categoryStore.updateCategory(formData.value.id, {
          name: formData.value.name,
          description: formData.value.description,
          image: formData.value.image
        })
        successMessage.value = 'Category updated successfully!'
      } else {
        await categoryStore.createCategory({
          name: formData.value.name,
          description: formData.value.description,
          image: formData.value.image
        })
        successMessage.value = 'Category created successfully!'
      }
    }    // Only close modal if no error occurred
    if (!categoryStore.error) {
      closeModal()
      // Show success message for 3 seconds
      setTimeout(() => {
        successMessage.value = ''
      }, 3000)
    }
  } catch (err) {
    console.error('Error submitting form:', err)
    categoryStore.error = err.message || 'An error occurred'
  }
}

const confirmDelete = (category) => {
  categoryToDelete.value = category
  showDeleteModal.value = true
}

const handleDelete = async () => {
  try {
    await categoryStore.deleteCategory(categoryToDelete.value.id)
    showDeleteModal.value = false
    categoryToDelete.value = null
  } catch (error) {
    console.error('Error deleting category:', error)
  }
}

// Lifecycle
onMounted(async () => {
  await categoryStore.fetchAllCategories()
})
</script>
