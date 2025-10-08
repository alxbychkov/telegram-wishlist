<script setup lang="ts">
import { ref, watch } from 'vue'
import type { WishlistItem, CreateWishlistItemDto, UpdateWishlistItemDto } from '../../types'

const props = defineProps<{
  show: boolean
  item?: WishlistItem | null
  loading?: boolean
}>()

const emit = defineEmits<{
  close: []
  submit: [data: CreateWishlistItemDto | UpdateWishlistItemDto]
}>()

const formData = ref<CreateWishlistItemDto>({
  title: '',
  description: '',
  url: '',
  imageUrl: '',
  price: undefined,
  priority: 0
})

watch(() => props.show, (show) => {
  if (show) {
    if (props.item) {
      formData.value = {
        title: props.item.title,
        description: props.item.description || '',
        url: props.item.url || '',
        imageUrl: props.item.imageUrl || '',
        price: props.item.price,
        priority: props.item.priority
      }
    } else {
      formData.value = {
        title: '',
        description: '',
        url: '',
        imageUrl: '',
        price: undefined,
        priority: 0
      }
    }
  }
})

function handleSubmit() {
  const data = { ...formData.value }
  if (!data.price) delete data.price
  if (!data.description) data.description = undefined
  if (!data.url) data.url = undefined
  if (!data.imageUrl) data.imageUrl = undefined
  
  emit('submit', data)
}
</script>

<template>
  <div v-if="show" class="modal-overlay" @click.self="emit('close')">
    <div class="modal">
      <div class="modal-header">
        <h2 class="modal-title">
          {{ item ? 'Редактировать подарок' : 'Добавить подарок' }}
        </h2>
      </div>
      
      <form @submit.prevent="handleSubmit">
        <div class="form-group">
          <label class="form-label">Название *</label>
          <input 
            v-model="formData.title"
            type="text"
            class="input"
            placeholder="Например: iPhone 15 Pro"
            required
          />
        </div>

        <div class="form-group">
          <label class="form-label">Описание</label>
          <textarea 
            v-model="formData.description"
            class="textarea"
            placeholder="Добавьте описание, размер, цвет и т.д."
          ></textarea>
        </div>

        <div class="form-group">
          <label class="form-label">Ссылка</label>
          <input 
            v-model="formData.url"
            type="url"
            class="input"
            placeholder="https://example.com/product"
          />
        </div>

        <div class="form-group">
          <label class="form-label">Ссылка на изображение</label>
          <input 
            v-model="formData.imageUrl"
            type="url"
            class="input"
            placeholder="https://example.com/image.jpg"
          />
        </div>

        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Цена (₽)</label>
            <input 
              v-model.number="formData.price"
              type="number"
              class="input"
              placeholder="0"
              min="0"
            />
          </div>

          <div class="form-group">
            <label class="form-label">Приоритет</label>
            <select v-model.number="formData.priority" class="select">
              <option :value="0">Низкий</option>
              <option :value="1">Средний</option>
              <option :value="2">Высокий</option>
            </select>
          </div>
        </div>

        <div class="modal-footer">
          <button 
            type="button" 
            class="btn btn-secondary"
            @click="emit('close')"
            :disabled="loading"
          >
            Отмена
          </button>
          <button 
            type="submit" 
            class="btn btn-primary"
            :disabled="loading || !formData.title"
          >
            <span v-if="loading" class="spinner"></span>
            <span v-else>{{ item ? 'Сохранить' : 'Добавить' }}</span>
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<style scoped>
.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--spacing-md);
}

@media (max-width: 640px) {
  .form-row {
    grid-template-columns: 1fr;
  }
}
</style>