<template>
  <div class="space-y-6">
    <PageHeader title="Categories Management" subtitle="Manage your product categories">
      <template #actions>
        <button v-if="canManageCategories" type="button" @click="openCreateModal" class="btn-primary btn-sm">
          <Plus :size="17" />
          Add Category
        </button>
      </template>
    </PageHeader>

    <!-- Stats Cards -->
    <div class="grid grid-cols-1 gap-5 md:grid-cols-3">
      <div class="card flex items-center justify-between p-5 sm:p-6">
        <div>
          <p class="text-[11px] font-bold uppercase tracking-[0.12em] text-ink-400">Total Categories</p>
          <p class="mt-2 font-display text-3xl font-bold tracking-tight text-ink-900">{{ categories.length }}</p>
        </div>
        <div class="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-500 text-white shadow-soft">
          <Folder :size="21" />
        </div>
      </div>
    </div>

    <!-- Search and Filter -->
    <div class="card p-4">
      <div class="relative w-full sm:max-w-sm">
        <Search class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" :size="18" />
        <input v-model="searchQuery" type="text" placeholder="Search categories..."
          class="input pl-10" />
      </div>
    </div>

    <!-- Categories Table -->
    <div class="card overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full min-w-[760px] text-sm">
          <thead class="bg-ink-50/80 text-left text-[11px] font-bold uppercase tracking-[0.12em] text-ink-500">
            <tr>
              <th class="px-5 py-3 sm:px-6">Image</th>
              <th class="px-5 py-3 sm:px-6">Name</th>
              <th class="px-5 py-3 sm:px-6">Products Count</th>
              <th class="px-5 py-3 sm:px-6">Description</th>
              <th class="px-5 py-3 text-right sm:px-6">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-ink-100">
            <tr v-if="loading">
              <td colspan="5" class="px-5 py-10 text-center text-ink-500 sm:px-6">
                <div class="flex items-center justify-center gap-2">
                  <div class="h-5 w-5 animate-spin rounded-full border-b-2 border-brand-600"></div>
                  <span>Loading categories...</span>
                </div>
              </td>
            </tr>
            <tr v-else-if="filteredCategories.length === 0">
              <td colspan="5" class="px-5 py-10 text-center text-ink-400 sm:px-6">
                No categories found
              </td>
            </tr>
            <template v-else v-for="category in filteredCategories" :key="category.id">
              <tr class="transition-colors hover:bg-brand-50/40">
                <td class="px-5 py-4 sm:px-6">
                  <div class="h-14 w-16 overflow-hidden rounded-xl bg-ink-100">
                    <img v-if="category.image" :src="category.image" :alt="category.name"
                      class="h-full w-full object-cover" />
                    <div v-else class="flex h-full w-full items-center justify-center">
                      <ImageIcon class="text-ink-400" :size="22" />
                    </div>
                  </div>
                </td>
                <td class="px-5 py-4 font-semibold text-ink-900 sm:px-6">
                  {{ category.name }}
                </td>
                <td class="px-5 py-4 sm:px-6">
                  <div class="flex items-center gap-2 text-ink-600">
                    <span>{{ category.products?.length || 0 }}</span>
                    <button v-if="(category.products?.length || 0) > 0" @click="toggleProducts(category.id)"
                      class="grid h-7 w-7 place-items-center rounded-lg text-ink-500 transition-colors hover:bg-brand-50 hover:text-brand-600"
                      :title="isExpanded(category.id) ? 'Hide products' : 'View products'">
                      <ChevronDown v-if="isExpanded(category.id)" :size="16" />
                      <ChevronRight v-else :size="16" />
                    </button>
                  </div>
                </td>
                <td class="px-5 py-4 sm:px-6">
                  <div class="max-w-md truncate text-ink-600">
                    {{ category.description || 'No description' }}
                  </div>
                </td>
                <td class="px-5 py-4 sm:px-6">
                  <div v-if="canManageCategories" class="flex items-center justify-end gap-2">
                    <button @click="openEditModal(category)"
                      class="grid h-9 w-9 place-items-center rounded-lg text-brand-600 transition-colors hover:bg-brand-50" title="Edit">
                      <Edit2 :size="17" />
                    </button>
                    <button @click="confirmDelete(category)"
                      class="grid h-9 w-9 place-items-center rounded-lg text-red-600 transition-colors hover:bg-red-50" title="Delete">
                      <Trash2 :size="17" />
                    </button>
                  </div>
                </td>
              </tr>
              <!-- Products dropdown -->
              <tr v-if="isExpanded(category.id)" class="bg-ink-50/70">
                <td class="px-5 py-4 sm:px-6" colspan="5">
                  <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    <div v-for="product in category.products" :key="product.id"
                      class="flex items-start gap-3 rounded-xl border border-ink-100 bg-white p-3">
                      <div class="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-ink-100">
                        <img v-if="getPrimaryImage(product)" :src="getPrimaryImage(product)" :alt="product.name"
                          class="h-full w-full object-cover" @error="(e) => e.target.style.display = 'none'" />
                        <div class="absolute inset-0 flex items-center justify-center text-xs text-ink-400"
                          :class="{ 'hidden': getPrimaryImage(product) }">
                          <ImageIcon :size="20" />
                        </div>
                      </div>
                      <div class="min-w-0 space-y-1">
                        <p class="line-clamp-2 text-sm font-semibold text-ink-900">{{ product.name }}</p>
                        <p class="text-xs text-ink-500">Stock: {{ product.stock ?? '—' }}</p>
                        <p class="text-sm font-semibold text-ink-800">${{ Number(product.price).toFixed(2) }}</p>
                      </div>
                    </div>
                  </div>
                </td>
              </tr>
            </template>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Create/Edit Modal -->
    <div v-if="showModal" class="fixed inset-0 z-50 flex items-center justify-center bg-ink-900/50 p-4 backdrop-blur-[2px]"
      @click.self="closeModal">
      <div class="card relative max-h-[90vh] w-full max-w-2xl overflow-y-auto shadow-lift">
        <div class="flex items-center justify-between border-b border-ink-100 px-6 py-5">
          <h3 class="font-display text-lg font-bold text-ink-900">
            {{ isEditMode ? 'Edit Category' : 'Create New Category' }}
          </h3>
          <button type="button" @click="closeModal" class="btn-ghost !p-2" aria-label="Close">
            <X :size="18" />
          </button>
        </div>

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
                class="flex-1 cursor-pointer rounded-xl border-2 border-dashed border-ink-200 px-4 py-6 text-center transition-colors hover:border-brand-400 hover:bg-brand-50">
                <div>
                  <Upload class="mx-auto mb-2 text-ink-400" :size="24" />
                  <span class="block text-sm font-semibold text-ink-700">Click to upload image</span>
                  <span class="mt-1 block text-xs text-ink-400">(PNG, JPG, GIF max 5MB)</span>
                </div>
                <input ref="fileInput" type="file" accept="image/*" @change="handleImageUpload" class="hidden" />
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
            <button type="button" @click="closeModal" class="btn-secondary btn-sm">
              Cancel
            </button>
            <button type="submit" :disabled="categoryStore.loading" class="btn-primary btn-sm">
              {{ categoryStore.loading ? 'Saving...' : (isEditMode ? 'Update' : 'Create') }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Delete Confirmation Modal -->
    <div v-if="showDeleteModal" class="fixed inset-0 z-50 flex items-center justify-center bg-ink-900/50 p-4 backdrop-blur-[2px]"
      @click.self="showDeleteModal = false">
      <div class="card w-full max-w-md p-6 shadow-lift">
        <div class="flex items-start gap-4">
          <div class="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-red-50 text-red-600">
            <AlertCircle :size="22" />
          </div>
          <div class="min-w-0">
            <h3 class="font-display text-lg font-bold text-ink-900">Delete Category</h3>
            <p class="mt-1 text-sm leading-relaxed text-ink-600">
              Are you sure you want to delete "{{ categoryToDelete?.name }}"? This action cannot be undone.
            </p>
          </div>
        </div>

        <div class="mt-6 flex items-center justify-end gap-3">
          <button @click="showDeleteModal = false" class="btn-secondary btn-sm">
            Cancel
          </button>
          <button @click="handleDelete" :disabled="categoryStore.loading" class="btn-sm inline-flex items-center justify-center rounded-xl bg-red-600 px-3.5 py-2 text-xs font-semibold text-white transition-all hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50">
            {{ categoryStore.loading ? 'Deleting...' : 'Delete' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { storeToRefs } from 'pinia'
import { useCategory } from '@/stores/categories'
import { useAuthStore } from '@/stores/auth'
import { PERMISSIONS, can } from '@/constants/permissions'
import { toast } from '@/utils/toast'
import { Plus, Search, Edit2, Trash2, Folder, ImageIcon, AlertCircle, Upload, ChevronDown, ChevronRight, X } from 'lucide-vue-next'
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
