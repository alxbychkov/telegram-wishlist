<script setup lang="ts">
import { ref, watch } from 'vue';
import type {
  WishlistItem,
  CreateWishlistItemDto,
  UpdateWishlistItemDto,
} from '../../types';
import { wishlistApi } from '../../api/wishlist.api';
import { useTelegram } from '../../composables/useTelegram';

const { notification } = useTelegram();

const props = defineProps<{
  show: boolean;
  item?: WishlistItem | null;
  loading?: boolean;
}>();

const emit = defineEmits<{
  close: [];
  submit: [data: CreateWishlistItemDto | UpdateWishlistItemDto];
}>();

const formData = ref<CreateWishlistItemDto>({
  title: '',
  description: '',
  url: '',
  imageUrl: '',
  price: undefined,
  priority: 0,
});

const isParsingUrl = ref(false);
const parseError = ref<string | null>(null);

watch(
  () => props.show,
  (show) => {
    if (show) {
      parseError.value = null;

      if (props.item) {
        formData.value = {
          title: props.item.title,
          description: props.item.description || '',
          url: props.item.url || '',
          imageUrl: props.item.imageUrl || '',
          price: props.item.price,
          priority: props.item.priority,
        };
      } else {
        formData.value = {
          title: '',
          description: '',
          url: '',
          imageUrl: '',
          price: undefined,
          priority: 0,
        };
      }
    }
  }
);

// Следим за изменением URL и автоматически парсим
watch(
  () => formData.value.url,
  async (newUrl, oldUrl) => {
    // Только если URL изменился и не пустой
    if (!newUrl || newUrl === oldUrl) return;

    // Проверяем что это валидный URL
    try {
      new URL(newUrl);
    } catch {
      return;
    }

    // Автоматически парсим только при создании нового item
    if (!props.item && !formData.value.title) {
      await handleParseUrl();
    }
  }
);

async function handleParseUrl() {
  if (!formData.value.url) {
    parseError.value = 'Введите URL';
    return;
  }

  isParsingUrl.value = true;
  parseError.value = null;

  try {
    const result = await wishlistApi.parseUrl(formData.value.url);

    // Заполняем только пустые поля
    if (result.data.title && !formData.value.title) {
      formData.value.title = result.data.title;
    }
    if (result.data.description && !formData.value.description) {
      formData.value.description = result.data.description;
    }
    if (result.data.price && !formData.value.price) {
      formData.value.price = result.data.price;
    }
    if (result.data.imageUrl && !formData.value.imageUrl) {
      formData.value.imageUrl = result.data.imageUrl;
    }

    notification('success');
  } catch (err: any) {
    console.error('Parse URL error:', err);
    parseError.value = 'Не удалось получить данные по ссылке';
    notification('error');
  } finally {
    isParsingUrl.value = false;
  }
}

function handleSubmit() {
  const data = { ...formData.value };
  if (!data.price) delete data.price;
  if (!data.description) data.description = undefined;
  if (!data.url) data.url = undefined;
  if (!data.imageUrl) data.imageUrl = undefined;

  emit('submit', data);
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
          <label class="form-label">Ссылка на товар</label>
          <div class="url-input-group">
            <input 
              v-model="formData.url"
              type="url"
              class="input"
              placeholder="https://example.com/product"
            />
            <button 
              type="button"
              class="btn-parse"
              @click="handleParseUrl"
              :disabled="isParsingUrl || !formData.url"
              title="Автозаполнение данных"
            >
              {{ isParsingUrl ? '⏳' : '🔍' }}
            </button>
          </div>
          <p v-if="parseError" class="form-error">{{ parseError }}</p>
          <p v-else class="form-hint">
            💡 Вставьте ссылку и данные заполнятся автоматически
          </p>
        </div>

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

.url-input-group {
  display: flex;
  gap: var(--spacing-xs);
}

.url-input-group .input {
  flex: 1;
}

.btn-parse {
  flex-shrink: 0;
  width: 48px;
  height: 48px;
  padding: 0;
  background-color: var(--tg-theme-button-color);
  color: var(--tg-theme-button-text-color);
  border: none;
  border-radius: var(--border-radius-sm);
  font-size: 20px;
  cursor: pointer;
  transition: opacity 0.2s;
}

.btn-parse:hover {
  opacity: 0.9;
}

.btn-parse:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.form-hint {
  margin-top: var(--spacing-xs);
  font-size: 12px;
  color: var(--tg-theme-hint-color);
}

@media (max-width: 640px) {
  .form-row {
    grid-template-columns: 1fr;
  }
}
</style>
