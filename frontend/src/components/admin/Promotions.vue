<template>
  <div class="space-y-6">
    <!-- Header Section -->
    <div>
      <PageHeader title="Promotions" subtitle="Manage your active and upcoming promotions">
        <template #actions>
          <button v-if="canManagePromotions" type="button" @click="showCreateModal = true" class="btn-primary btn-sm">
            <Plus :size="16" /> Add promotion
          </button>
        </template>
      </PageHeader>

      <div class="mt-6 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard title="All promotions" :value="promotionStore.promotions.length" :icon="Tag" />
        <StatCard title="Active" :value="activeCount" :icon="CircleCheck" icon-color="green" />
        <StatCard title="Upcoming" :value="upcomingCount" :icon="CalendarDays" icon-color="purple" />
        <StatCard title="Expired" :value="expiredCount" :icon="Clock" icon-color="gray" />
      </div>
    </div>

    <div class="card flex flex-wrap items-center justify-between gap-4 p-4">
      <div class="relative w-full sm:max-w-xs">
        <Search class="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" :size="18" />
        <input v-model="search" type="search" class="input pl-10" placeholder="Search promotions…" aria-label="Search promotions" />
      </div>
      <div class="flex flex-wrap gap-2">
        <button v-for="status in ['all', 'active', 'upcoming', 'expired']" :key="status"
          @click="filterStatus = status" :aria-pressed="filterStatus === status"
          class="rounded-full px-3 py-2 text-xs font-semibold capitalize transition-colors"
          :class="filterStatus === status ? 'bg-brand-600 text-white' : 'bg-ink-50 text-ink-600 hover:bg-brand-50'">
          {{ status }}
        </button>
      </div>
    </div>

    <div class="card overflow-hidden">
      <div v-if="promotionStore.loading" class="skeleton m-5 h-36 rounded-xl"></div>
      <EmptyState v-else-if="!filteredPromotions.length" icon="Tag"
        :title="promotionStore.promotions.length ? 'No matching promotions' : 'No promotions yet'">
        <button v-if="search || filterStatus !== 'all'" class="btn-outline btn-sm" @click="search = ''; filterStatus = 'all'">Clear filters</button>
      </EmptyState>
      <div v-else class="admin-table-wrap overflow-x-auto">
        <table class="admin-table w-full min-w-[760px] text-sm">
          <thead class="bg-ink-50/80 text-left text-[11px] font-bold uppercase tracking-[0.12em] text-ink-500">
            <tr>
              <th class="p-4">Name</th>
              <th class="p-4">Type &amp; Value</th>
              <th class="p-4">Products</th>
              <th class="p-4">Valid Period</th>
              <th class="p-4">Status</th>
              <th class="p-4">Actions</th>
            </tr>
          </thead>

          <tbody class="divide-y divide-ink-100">
            <tr
              v-for="promo in filteredPromotions"
              :key="promo.id"
              class="transition-colors hover:bg-brand-50/40"
            >
              <!-- Name -->
              <td class="p-4">
                <p class="font-semibold text-ink-900">{{ promo.name }}</p>
                <p class="mt-1 text-xs text-ink-500">ID: {{ promo.id }}</p>
              </td>

              <!-- Type & Value -->
              <td data-label="Type &amp; Value" class="p-4">
                <span v-if="promo.type === 'percentage'" class="chip bg-brand-50 text-brand-700">
                  {{ promo.value }}%
                </span>
                <span v-else class="chip bg-emerald-50 text-emerald-700">
                  ${{ promo.value }}
                </span>
              </td>

              <!-- Products Count -->
              <td data-label="Products" class="p-4">
                <div class="flex items-center gap-2">
                  <Check :size="16" class="text-ink-400" />
                  <span class="text-ink-600">{{ promo.products?.length || 0 }} {{ promo.products?.length === 1 ? 'product' : 'products' }}</span>
                </div>
              </td>

              <!-- Valid Period -->
              <td data-label="Valid Period" class="p-4">
                <div class="text-sm">
                  <p class="font-medium text-ink-800">{{ formatDate(promo.startDate) }}</p>
                  <p class="text-ink-500">→ {{ formatDate(promo.endDate) }}</p>
                </div>
              </td>

              <!-- Status Badge -->
              <td data-label="Status" class="p-4">
                <span
                  :class="[
                    'chip',
                    getStatusClass(promo)
                  ]"
                >
                  {{ getStatusText(promo) }}
                </span>
              </td>

              <!-- Actions -->
              <td data-label="Actions" class="p-4">
                <div v-if="canManagePromotions" class="flex gap-2">
                  <button @click="openEditModal(promo)" class="grid h-9 w-9 place-items-center rounded-lg text-ink-500 transition-colors hover:bg-brand-50 hover:text-brand-600" title="Edit">
                    <Pencil :size="16" />
                  </button>
                  <button @click="deletePromo(promo)" class="grid h-9 w-9 place-items-center rounded-lg text-ink-500 transition-colors hover:bg-red-50 hover:text-red-600" title="Delete">
                    <Trash2 :size="16" />
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Create Promotion Modal -->
    <AdminDialog v-if="showCreateModal" :title="editingPromo ? 'Edit promotion' : 'Add promotion'"
      :icon="Tag" width="max-w-2xl" :busy="isSubmitting" @close="closeModal">
      <!-- Modal Body -->
      <div class="space-y-6 p-5 sm:p-6">
        <!-- Promotion Name -->
        <div>
          <label class="label">Promotion Name</label>
          <input
            v-model="formData.name"
            type="text"
            placeholder="e.g., Summer Sale 2026, Black Friday"
            class="input"
          />
          <p class="mt-1 text-xs text-ink-500">A clear, descriptive name for your promotion</p>
        </div>

        <!-- Discount Type & Value -->
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <!-- Type -->
          <div>
            <label class="label">Discount Type</label>
            <select
              v-model="formData.type"
              class="input"
            >
              <option value="percentage">Percentage (%)</option>
              <option value="fixed_amount">Fixed Amount ($)</option>
            </select>
          </div>

          <!-- Value -->
          <div>
            <label class="label">Discount Value</label>
            <div class="relative">
              <input
                v-model.number="formData.value"
                type="number"
                :placeholder="formData.type === 'percentage' ? 'e.g., 20' : 'e.g., 50'"
                class="input pr-10"
                min="0"
              />
              <span class="absolute right-4 top-1/2 -translate-y-1/2 font-semibold text-ink-500">
                {{ formData.type === 'percentage' ? '%' : '$' }}
              </span>
            </div>
          </div>
        </div>

        <!-- Date Range -->
        <div class="space-y-4">
          <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <!-- Start Date -->
            <div>
              <label class="label">Start Date &amp; Time</label>
              <input
                v-model="formData.startDate"
                type="datetime-local"
                class="input"
              />
              <div class="mt-2 flex flex-wrap gap-2">
                <button
                  type="button"
                  @click="setStartDateToday"
                  class="rounded-lg bg-ink-100 px-2.5 py-1 text-xs font-semibold text-ink-600 transition-colors hover:bg-brand-50 hover:text-brand-700"
                >
                  Today
                </button>
                <button
                  type="button"
                  @click="setStartDateTomorrow"
                  class="rounded-lg bg-ink-100 px-2.5 py-1 text-xs font-semibold text-ink-600 transition-colors hover:bg-brand-50 hover:text-brand-700"
                >
                  Tomorrow
                </button>
              </div>
            </div>

            <!-- End Date -->
            <div>
              <label class="label">End Date &amp; Time</label>
              <input
                v-model="formData.endDate"
                type="datetime-local"
                :class="[
                  'input',
                  dateValidationError ? '!border-red-300 !ring-red-100' : ''
                ]"
              />
              <div class="mt-2 flex flex-wrap gap-2">
                <button
                  type="button"
                  @click="setEndDate(7)"
                  class="rounded-lg bg-ink-100 px-2.5 py-1 text-xs font-semibold text-ink-600 transition-colors hover:bg-brand-50 hover:text-brand-700"
                >
                  +7 days
                </button>
                <button
                  type="button"
                  @click="setEndDate(30)"
                  class="rounded-lg bg-ink-100 px-2.5 py-1 text-xs font-semibold text-ink-600 transition-colors hover:bg-brand-50 hover:text-brand-700"
                >
                  +30 days
                </button>
              </div>
              <p v-if="dateValidationError" class="mt-2 text-xs font-medium text-red-600">
                {{ dateValidationError }}
              </p>
            </div>
          </div>
        </div>

        <!-- Product Selection -->
        <div>
          <label class="label">Select Products</label>
          <div class="max-h-48 overflow-y-auto rounded-xl border border-ink-200 p-3">
            <div class="space-y-1">
              <div v-if="availableProducts.length === 0" class="py-4 text-sm text-ink-400">
                No products available
              </div>
              <label
                v-for="product in availableProducts"
                :key="product.id"
                class="flex cursor-pointer items-center gap-3 rounded-lg p-2 transition-colors hover:bg-ink-50"
              >
                <input
                  type="checkbox"
                  :checked="formData.productIds.includes(product.id)"
                  @change="toggleProduct(product.id)"
                  class="h-4 w-4 rounded border-ink-300 text-brand-600 focus:ring-brand-500"
                />
                <div class="min-w-0 flex-1">
                  <p class="truncate text-sm font-semibold text-ink-800">{{ product.name }}</p>
                  <p class="text-xs text-ink-500">${{ product.price }}</p>
                </div>
              </label>
            </div>
          </div>
          <p class="mt-2 text-xs text-ink-500">{{ formData.productIds.length }} {{ formData.productIds.length === 1 ? 'product' : 'products' }} selected</p>
        </div>

        <!-- Description (Optional) -->
        <div>
          <label class="label">Description (Optional)</label>
          <textarea
            v-model="formData.description"
            placeholder="Add details about your promotion..."
            rows="3"
            class="input resize-y"
          />
        </div>

        <!-- Preview -->
        <div class="rounded-xl border border-ink-100 bg-ink-50 p-4">
          <p class="mb-3 text-sm font-bold text-ink-800">Preview</p>
          <div class="space-y-2 text-sm">
            <p><span class="text-ink-500">Name:</span> <span class="font-semibold text-ink-800">{{ formData.name || 'Not set' }}</span></p>
            <p><span class="text-ink-500">Discount:</span> <span class="font-semibold text-ink-800">{{ formData.value }}{{ formData.type === 'percentage' ? '%' : '$' }}</span></p>
            <p><span class="text-ink-500">Valid:</span> <span class="font-semibold text-ink-800">{{ formData.startDate || 'Not set' }} to {{ formData.endDate || 'Not set' }}</span></p>
            <p><span class="text-ink-500">Products:</span> <span class="font-semibold text-ink-800">{{ formData.productIds.length }} selected</span></p>
          </div>
        </div>
      </div>

      <!-- Modal Footer -->
      <div class="sticky bottom-0 z-10 flex flex-wrap gap-3 justify-end border-t border-ink-100 bg-white px-5 py-4 sm:px-6">
        <button
          @click="closeModal"
          :disabled="isSubmitting"
          class="btn-outline btn-sm"
        >
          Cancel
        </button>
        <button
          @click="savePromotion"
          :disabled="!isFormValid || isSubmitting"
          :class="[
            'btn-sm inline-flex items-center justify-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold text-white transition-all',
            (isFormValid && !isSubmitting)
              ? 'bg-brand-600 shadow-glow hover:bg-brand-700'
              : 'cursor-not-allowed bg-ink-300'
          ]"
        >
          <span v-if="isSubmitting">{{ editingPromo ? 'Updating...' : 'Creating...' }}</span>
          <span v-else>{{ editingPromo ? 'Update Promotion' : 'Create Promotion' }}</span>
        </button>
      </div>
    </AdminDialog>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import StatCard from './StatCard.vue';
import { Search, Tag, CircleCheck, CalendarDays, Clock, Plus, Check, Trash2, Pencil } from 'lucide-vue-next';
import AdminDialog from './AdminDialog.vue'
import PageHeader from '@/components/admin/PageHeader.vue';
import EmptyState from '@/components/admin/EmptyState.vue';
import { usePromotion } from '@/stores/promotions';
import { useProduct } from '@/stores/products';
import { useAuthStore } from '@/stores/auth';
import { PERMISSIONS, can } from '@/constants/permissions';
import { toast } from '@/utils/toast';

const promotionStore = usePromotion();
const productStore = useProduct();
const authStore = useAuthStore();
const canManagePromotions = computed(() => can(authStore.user?.roleId, PERMISSIONS.PROMOTIONS_MANAGE));
const search = ref('');
const filterStatus = ref('all');
const showCreateModal = ref(false);
const editingPromo = ref(null);

// Form data for creating promotion
const formData = ref({
  name: '',
  type: 'percentage',
  value: null,
  startDate: '',
  endDate: '',
  productIds: [],
  description: ''
});

const isSubmitting = ref(false);

// Helper function to format dates
const formatDate = (dateString) => {
  if (!dateString) return 'Not set';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

// Set start date to today at 00:00
const setStartDateToday = () => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  formData.value.startDate = today.toISOString().slice(0, 16);
};

// Set start date to tomorrow at 00:00
const setStartDateTomorrow = () => {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(0, 0, 0, 0);
  formData.value.startDate = tomorrow.toISOString().slice(0, 16);
};

// Set end date to N days from start date
const setEndDate = (days) => {
  if (!formData.value.startDate) {
    setStartDateToday();
  }
  const startDate = new Date(formData.value.startDate);
  const endDate = new Date(startDate);
  endDate.setDate(endDate.getDate() + days);
  endDate.setHours(23, 59, 59, 0);
  formData.value.endDate = endDate.toISOString().slice(0, 16);
};

// Validate date range
const dateValidationError = computed(() => {
  if (!formData.value.startDate || !formData.value.endDate) return null;
  const startDate = new Date(formData.value.startDate);
  const endDate = new Date(formData.value.endDate);
  if (endDate <= startDate) {
    return 'End date must be after start date';
  }
  return null;
});

// Helper function to get promotion status
const getPromotionStatus = (promo) => {
  const now = new Date();
  const startDate = new Date(promo.startDate);
  const endDate = new Date(promo.endDate);

  if (now < startDate) return 'upcoming';
  if (now > endDate) return 'expired';
  return 'active';
};

// Get status class for badge styling
const getStatusClass = (promo) => {
  const status = getPromotionStatus(promo);
  switch (status) {
    case 'active':
      return 'bg-green-100 text-green-700';
    case 'upcoming':
      return 'bg-blue-100 text-blue-700';
    case 'expired':
      return 'bg-gray-100 text-gray-700';
    default:
      return 'bg-gray-100 text-gray-700';
  }
};

// Get status text
const getStatusText = (promo) => {
  const status = getPromotionStatus(promo);
  switch (status) {
    case 'active':
      return 'Active';
    case 'upcoming':
      return 'Upcoming';
    case 'expired':
      return 'Expired';
    default:
      return 'Unknown';
  }
};

// Computed properties for stats
const activeCount = computed(() => {
  return promotionStore.promotions.filter(p => getPromotionStatus(p) === 'active').length;
});

const upcomingCount = computed(() => {
  return promotionStore.promotions.filter(p => getPromotionStatus(p) === 'upcoming').length;
});

const expiredCount = computed(() => {
  return promotionStore.promotions.filter(p => getPromotionStatus(p) === 'expired').length;
});

// Filter promotions based on selected status
const filteredPromotions = computed(() => {
  const term = search.value.trim().toLowerCase();
  return promotionStore.promotions.filter(p =>
    (filterStatus.value === 'all' || getPromotionStatus(p) === filterStatus.value) &&
    p.name.toLowerCase().includes(term)
  );
});

// Available products for selection
const availableProducts = computed(() => {
  return productStore.products || [];
});

// Check if form is valid
const isFormValid = computed(() => {
  return (
    formData.value.name?.trim() &&
    formData.value.value &&
    formData.value.startDate &&
    formData.value.endDate &&
    formData.value.productIds.length > 0 &&
    !dateValidationError.value
  );
});

// Toggle product selection
const toggleProduct = (productId) => {
  const index = formData.value.productIds.indexOf(productId);
  if (index > -1) {
    formData.value.productIds.splice(index, 1);
  } else {
    formData.value.productIds.push(productId);
  }
};

// Save promotion (create or update)
const savePromotion = async () => {
  if (!isFormValid.value || isSubmitting.value) return;

  isSubmitting.value = true;
  try {
    const promotionData = {
      name: formData.value.name,
      type: formData.value.type,
      value: formData.value.value,
      startDate: formData.value.startDate,
      endDate: formData.value.endDate,
      productIds: formData.value.productIds,
      isActive: true
    };

    if (editingPromo.value) {
      await promotionStore.updatePromotion(editingPromo.value.id, promotionData);
      toast.success('Promotion updated successfully!');
    } else {
      await promotionStore.createPromotion(promotionData);
      toast.success('Promotion created successfully!');
    }

    closeModal();
  } catch (e) {
    console.error('Error saving promotion:', e);
    toast.error('Failed to save promotion: ' + e.message);
  } finally {
    isSubmitting.value = false;
  }
};

// Open modal for editing
const openEditModal = (promo) => {
  editingPromo.value = promo;
  formData.value = {
    name: promo.name,
    type: promo.type,
    value: promo.value,
    startDate: promo.startDate,
    endDate: promo.endDate,
    productIds: promo.products?.map(p => p.id) || [],
    description: promo.description || ''
  };
  showCreateModal.value = true;
};

// Close modal and reset
const closeModal = () => {
  showCreateModal.value = false;
  editingPromo.value = null;
  resetForm();
};

// Delete promotion with confirmation
const deletePromo = async (promo) => {
  if (!(await toast.confirm(`Delete promotion "${promo.name}"?`))) return;

  try {
    await promotionStore.deletePromotion(promo.id);
    toast.success('Promotion deleted successfully!');
  } catch (e) {
    console.error('Error deleting promotion:', e);
    toast.error('Failed to delete promotion: ' + e.message);
  }
};

// Reset form
const resetForm = () => {
  formData.value = {
    name: '',
    type: 'percentage',
    value: null,
    startDate: '',
    endDate: '',
    productIds: [],
    description: ''
  };
};

onMounted(async () => {
  if (!promotionStore.promotions?.length) {
    try {
      await promotionStore.fetchAllPromotions();
    } catch (e) {
      /* noop */
    }
  }

  // Load products if not already loaded
  if (!productStore.products?.length) {
    try {
      await productStore.fetchAllProducts();
    } catch (e) {
      /* noop */
    }
  }
});
</script>
