<template>
  <div class="modal-overlay" @click.self="$emit('close')">
    <div class="modal modal--form">
      <div class="modal__header">
        <h3 class="modal__title">{{ shift ? 'Редактировать смену' : 'Новая смена' }}</h3>
        <button @click="$emit('close')" class="modal__close">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>
      </div>

      <form @submit.prevent="handleSubmit" class="form">
        <div class="form-group">
          <label class="label">Дата</label>
          <input v-model="form.date" type="date" class="input" required>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label class="label">Начало</label>
            <input v-model="form.startTime" type="time" class="input" required>
          </div>
          <div class="form-group">
            <label class="label">Конец</label>
            <input v-model="form.endTime" type="time" class="input" required>
          </div>
        </div>

        <div class="form-group">
          <label class="label">Тип смены</label>
          <select v-model="form.shiftType" class="input" required>
            <option v-for="type in shiftTypes" :key="type" :value="type">
              {{ type }}
            </option>
          </select>
        </div>

        <div class="form-group">
          <label class="label">Заметки</label>
          <textarea v-model="form.notes" class="input" rows="3" placeholder="Добавьте детали..."></textarea>
        </div>

        <div v-if="error" class="form-error">{{ error }}</div>

        <div class="modal__actions">
          <button type="button" @click="$emit('close')" class="btn-ghost" :disabled="loading">Отмена</button>
          <button type="submit" class="btn-primary" :disabled="loading">
            {{ loading ? 'Сохранение...' : (shift ? 'Обновить' : 'Создать') }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { reactive, watch } from 'vue'

const props = defineProps({
  shift: Object,
  loading: Boolean,
  error: String
})

const emit = defineEmits(['close', 'submit'])

// Твой список типов из Enum на бэкенде
const shiftTypes = [
  'C', 'DLV', 'DLK', 'TRN', 'TRAINING', 
  'GEL', 'MR', 'K', 'NT1', 'NT2', 'NT3', 'SUP'
]

const form = reactive({
  date: new Date().toISOString().split('T')[0],
  shiftType: 'C',
  startTime: '08:00',
  endTime: '17:00',
  notes: ''
})

function resetForm() {
  form.date = new Date().toISOString().split('T')[0]
  form.shiftType = 'C'
  form.startTime = '08:00'
  form.endTime = '17:00'
  form.notes = ''
}

watch(() => props.shift, (newVal) => {
  if (newVal) {
    form.date = newVal.shiftDate || newVal.date || ''
    form.shiftType = newVal.type || newVal.shiftType || 'C'
    form.startTime = newVal.startTime || '08:00'
    form.endTime = newVal.endTime || '17:00'
    form.notes = newVal.note || newVal.notes || ''
  } else {
    resetForm()
  }
}, { immediate: true })

function handleSubmit() {
  const payload = {
    shiftDate: form.date,
    type: form.shiftType,
    startTime: form.startTime,
    endTime: form.endTime,
    note: form.notes
  }
  emit('submit', payload)
}
</script>

<style scoped>
.modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.6); backdrop-filter: blur(4px); display: flex; align-items: center; justify-content: center; z-index: 100; padding: 16px; }
.modal--form { background: var(--bg-elevated); border: 1px solid var(--border); border-radius: 16px; width: 100%; max-width: 400px; padding: 24px; }
.modal__header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; }
.modal__title { font-size: 18px; font-weight: 700; color: var(--text); }
.modal__close { background: none; border: none; color: var(--text-muted); cursor: pointer; }
.form-group { margin-bottom: 16px; }
.form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.label { display: block; font-size: 12px; font-weight: 600; color: var(--text-muted); margin-bottom: 6px; }
.input { width: 100%; background: var(--bg-card); border: 1px solid var(--border); border-radius: 8px; padding: 10px; color: var(--text); font-family: inherit; font-size: 14px; }
select.input { cursor: pointer; }
.form-error { color: var(--red); font-size: 12px; margin-bottom: 12px; }
.modal__actions { display: flex; gap: 12px; margin-top: 24px; }
.btn-ghost, .btn-primary { flex: 1; padding: 12px; border-radius: 10px; cursor: pointer; font-weight: 600; font-family: inherit; font-size: 14px; }
.btn-ghost { background: transparent; border: 1px solid var(--border); color: var(--text); }
.btn-primary { background: var(--accent); border: none; color: white; }
.btn-primary:disabled { opacity: 0.6; cursor: not-allowed; }
</style>
