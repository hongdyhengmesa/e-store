<script setup>
import { ref } from 'vue'

const props = defineProps({
    activeTab: { type: String, default: 'overview' },
    reviews: { type: Array, default: () => [] },
    rating: { type: Number, default: 0 },
    comment: { type: String, default: '' },
    isAuthenticated: { type: Boolean, default: false },
    currentUserId: { type: Number, default: null },
    pagination: { type: Object, default: () => ({ page: 1, limit: 10, total: 0, pages: 0 }) },
    specifications: { type: Array, default: () => [] },
    description: { type: String, default: '' }
})

const emit = defineEmits(['update:activeTab', 'update:rating', 'update:comment', 'submit-review', 'delete-review', 'edit-review', 'update-page', 'close-form'])

const showReviewForm = ref(false)
const editingReviewId = ref(null)
const editingRating = ref(0)
const editingComment = ref('')

const startEdit = (review) => {
    editingReviewId.value = review.id
    editingRating.value = review.rating
    editingComment.value = review.comment
    showReviewForm.value = false
}

const cancelEdit = () => {
    editingReviewId.value = null
    editingRating.value = 0
    editingComment.value = ''
}

import { toast } from '@/utils/toast'

const submitEdit = () => {
    if (editingRating.value < 1) return toast.error('Please select rating (1-5)')
    if (!editingComment.value.trim()) return toast.error('Please write comment')

    emit('edit-review', {
        reviewId: editingReviewId.value,
        rating: editingRating.value,
        comment: editingComment.value
    })
    cancelEdit()
}
</script>


<template>
    <!-- TAB HEADER (UI) -->
    <div class="flex gap-6 overflow-x-auto border-b border-ink-200 sm:gap-8">
        <button type="button" @click="emit('update:activeTab', 'overview')"
            class="whitespace-nowrap border-b-2 py-3 text-sm font-semibold transition-colors duration-200 sm:py-4"
            :class="props.activeTab === 'overview'
                ? 'border-brand-600 text-brand-600'
                : 'border-transparent text-ink-500 hover:text-ink-800'">
            Overview
        </button>

        <button type="button" @click="emit('update:activeTab', 'reviews')"
            class="whitespace-nowrap border-b-2 py-3 text-sm font-semibold transition-colors duration-200 sm:py-4"
            :class="props.activeTab === 'reviews'
                ? 'border-brand-600 text-brand-600'
                : 'border-transparent text-ink-500 hover:text-ink-800'">
            Reviews ({{ reviews.length }})
        </button>
    </div>

    <!-- TAB CONTENT -->
    <div class="mt-6 sm:mt-8">
        <!-- OVERVIEW TAB -->
        <div v-if="props.activeTab === 'overview'" class="space-y-6">

            <!-- Specifications Table -->
            <div v-if="specifications.length > 0">
                <h2 class="font-display text-xl font-bold text-ink-900 sm:text-2xl">Specifications</h2>
                <div class="card mt-4 overflow-hidden">
                    <table class="w-full">
                        <tbody>
                            <tr v-for="(spec, index) in specifications" :key="spec.id"
                                :class="index % 2 === 0 ? 'bg-white' : 'bg-ink-50'">
                                <td class="w-1/3 px-4 py-3 text-sm font-semibold text-ink-700 sm:px-6 sm:py-4">{{ spec.key }}</td>
                                <td class="px-4 py-3 text-sm text-ink-600 sm:px-6 sm:py-4">{{ spec.value }}</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>

            <div v-else class="text-sm italic text-ink-400">
                No specifications available for this product.
            </div>
        </div>

        <!-- REVIEWS TAB -->
        <div v-else class="space-y-6">
            <h2 class="font-display text-xl font-bold text-ink-900 sm:text-2xl">Customer Reviews</h2>

            <!-- LOGIN PROMPT FOR VISITORS -->
            <div v-if="!isAuthenticated" class="rounded-xl border-l-4 border-brand-500 bg-brand-50 p-4 sm:p-5">
                <p class="font-medium text-brand-900">
                    Sign in to write a review and share your experience with other customers.
                </p>
            </div>

            <!-- WRITE REVIEW BUTTON (only for logged-in users) -->
            <div v-else-if="!showReviewForm" class="flex justify-start">
                <button type="button" class="btn-primary"
                    @click="showReviewForm = true">
                    Write a Review
                </button>
            </div>

            <!-- REVIEW FORM (only when user clicks "Write Review") -->
            <div v-if="isAuthenticated && showReviewForm" class="card p-5 sm:p-6">
                <h3 class="font-display text-lg font-bold text-ink-900">Share Your Review</h3>

                <!-- Rating Stars -->
                <div class="mt-5">
                    <label class="label">Your Rating</label>
                    <div class="flex items-center gap-1 sm:gap-2">
                        <button v-for="i in 5" :key="i" type="button"
                            class="text-3xl leading-none transition-transform duration-100 hover:scale-110"
                            @click="emit('update:rating', i)">
                            <span :class="i <= rating ? 'text-amber-400' : 'text-ink-200'">★</span>
                        </button>
                        <span v-if="rating" class="ml-2 text-sm font-medium text-ink-500">
                            {{ rating }} out of 5
                        </span>
                    </div>
                </div>

                <!-- Comment Textarea -->
                <div class="mt-5">
                    <label for="review" class="label">Your Comment</label>
                    <textarea id="review" rows="4"
                        class="input resize-y"
                        placeholder="Share your experience with this product..." :value="comment"
                        @input="emit('update:comment', $event.target.value)" />
                </div>

                <!-- Submit Button -->
                <div class="mt-5 flex flex-wrap gap-3">
                    <button type="button" class="btn-primary"
                        @click="() => { emit('submit-review'); showReviewForm = false; }">
                        Submit Review
                    </button>
                    <button type="button" class="btn-outline"
                        @click="showReviewForm = false">
                        Cancel
                    </button>
                </div>
            </div>

            <!-- EXISTING REVIEWS -->
            <div class="mt-8">
                <div v-if="reviews.length === 0" class="card p-10 text-center">
                    <p class="text-ink-500">No reviews yet. Be the first to review this product!</p>
                </div>

                <div v-else class="space-y-4">
                    <div v-for="r in reviews" :key="r.id"
                        class="card card-hover p-5">

                        <!-- Review Header -->
                        <div class="mb-3 flex items-start justify-between gap-3">
                            <div>
                                <p class="font-semibold text-ink-900">{{ r.user?.username || 'Anonymous' }}</p>
                                <p class="mt-1 text-xs text-ink-400">
                                    {{ new Date(r.createdAt).toLocaleDateString('en-US', {
                                        year: 'numeric', month:
                                            'long', day: 'numeric'
                                    }) }}
                                </p>
                            </div>

                            <!-- Edit/Delete Buttons (only for review owner) -->
                            <div v-if="isAuthenticated && currentUserId === r.userId" class="flex shrink-0 gap-2">
                                <button type="button"
                                    class="text-sm font-semibold text-brand-600 hover:text-brand-700 transition-colors"
                                    @click="startEdit(r)" title="Edit this review">
                                    Edit
                                </button>
                                <button type="button"
                                    class="text-sm font-semibold text-rose-600 hover:text-rose-700 transition-colors"
                                    @click="emit('delete-review', r.id)" title="Delete this review">
                                    Delete
                                </button>
                            </div>
                        </div>

                        <!-- Rating Stars -->
                        <div class="mb-3 flex gap-1">
                            <span v-for="i in 5" :key="i">
                                <span :class="i <= r.rating ? 'text-amber-400' : 'text-ink-200'">★</span>
                            </span>
                        </div>

                        <!-- Comment Text -->
                        <p class="leading-relaxed text-ink-600">{{ r.comment }}</p>
                    </div>
                </div>

                <!-- PAGINATION CONTROLS -->
                <div v-if="pagination.pages > 1" class="mt-6 flex flex-wrap items-center justify-center gap-2">
                    <button type="button" :disabled="pagination.page === 1"
                        @click="emit('update-page', pagination.page - 1)"
                        class="btn-outline btn-sm">
                        Previous
                    </button>
                    <span class="px-2 text-sm text-ink-500">
                        Page {{ pagination.page }} of {{ pagination.pages }}
                    </span>
                    <button type="button" :disabled="pagination.page === pagination.pages"
                        @click="emit('update-page', pagination.page + 1)"
                        class="btn-outline btn-sm">
                        Next
                    </button>
                </div>
            </div>

            <!-- EDIT REVIEW MODAL -->
            <div v-if="editingReviewId"
                class="fixed inset-0 z-50 flex items-center justify-center bg-ink-900/60 p-4 backdrop-blur-sm">
                <div class="card max-h-[90vh] w-full max-w-md overflow-y-auto p-6">
                    <h3 class="font-display text-lg font-bold text-ink-900">Edit Your Review</h3>

                    <!-- Rating Stars -->
                    <div class="mt-5">
                        <label class="label">Your Rating</label>
                        <div class="flex items-center gap-1 sm:gap-2">
                            <button v-for="i in 5" :key="i" type="button"
                                class="text-3xl leading-none transition-transform duration-100 hover:scale-110"
                                @click="editingRating = i">
                                <span :class="i <= editingRating ? 'text-amber-400' : 'text-ink-200'">★</span>
                            </button>
                            <span v-if="editingRating" class="ml-2 text-sm font-medium text-ink-500">
                                {{ editingRating }} out of 5
                            </span>
                        </div>
                    </div>

                    <!-- Comment Textarea -->
                    <div class="mt-5">
                        <label for="edit-review" class="label">Your
                            Comment</label>
                        <textarea id="edit-review" rows="4" v-model="editingComment"
                            class="input resize-y"
                            placeholder="Update your review..." />
                    </div>

                    <!-- Buttons -->
                    <div class="mt-5 flex gap-3">
                        <button type="button"
                            class="btn-primary flex-1"
                            @click="submitEdit">
                            Save Changes
                        </button>
                        <button type="button"
                            class="btn-outline flex-1"
                            @click="cancelEdit">
                            Cancel
                        </button>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>
