<template>
  <div class="shifts-view">
    <div class="page-header">
      <div>
        <h1 class="page-title">Смены</h1>
        <p class="page-subtitle">{{ currentMonthLabel }}</p>
      </div>
      <button @click="openCreate" class="btn-primary">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
          <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
        </svg>
        Добавить смену
      </button>
    </div>

    <!-- Month navigator -->
    <div class="month-nav">
      <button @click="prevMonth" class="month-btn">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polyline points="15,18 9,12 15,6"/>
        </svg>
      </button>
      <span class="month-label">{{ currentMonthLabel }}</span>
      <button @click="nextMonth" class="month-btn">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polyline points="9,18 15,12 9,6"/>
        </svg>
      </button>
    </div>

    <!-- Loading -->
    <div v-if="shiftsStore.loading" class="state-container">
      <div class="spinner"></div>
      <p>Загружаем смены...</p>
    </div>

    <!-- Error -->
    <div v-else-if="shiftsStore.error" class="alert alert--error">
      {{ shiftsStore.error }}
    </div>

    <!-- Empty -->
    <div v-else-if="!shiftsStore.shifts.length" class="state-container">
      <div class="state-icon">📋</div>
      <p class="state-title">Смен нет</p>
      <p class="state-sub">За этот месяц смен не найдено</p>
      <button @click="openCreate" class="btn-primary" style="margin-top:16px">Добавить первую смену</button>
    </div>

    <!-- Shifts list -->
    <div v-else class="shifts-list">
      <ShiftCard
        v-for="shift in shiftsStore.shifts"
        :key="shift.id"
        :shift="shift"
        @edit="openEdit"
        @delete="handleDelete"
      />
    </div>

    <!-- Shift Form Modal -->
    <ShiftForm
      v-if="showForm"
      :shift="editingShift"
      :loading="formLoading"
      :error="formError"
      @close="closeForm"
      @submit="handleSubmit"
    />

    <!-- Delete confirm -->
    <div v-if="deletingId" class="modal-overlay" @click.self="deletingId = null">
      <div class="modal">
        <div class="modal__icon modal__icon--danger">🗑️</div>
        <h3 class="modal__title">Удалить смену?</h3>
        <p class="modal__text">Это действие нельзя отменить.</p>
        <div class="modal__actions">
          <button @click="deletingId = null" class="btn-ghost">Отмена</button>
          <button @click="confirmDelete" class="btn-danger">Удалить</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useShiftsStore } from '@/stores/shifts'
import ShiftCard from '@/components/ShiftCard.vue'
import ShiftForm from '@/components/ShiftForm.vue'

const shiftsStore = useShiftsStore()

const today = new Date()
const year = ref(today.getFullYear())
const month = ref(today.getMonth())

const currentMonthLabel = computed(() =>
  new Date(year.value, month.value, 1).toLocaleDateString('ru-RU', {
    month: 'long', year: 'numeric',
  })
)

function getRange() {
  const from = new Date(year.value, month.value, 1).toISOString().split('T')[0]
  const to = new Date(year.value, month.value + 1, 0).toISOString().split('T')[0]
  return { from, to }
}

function loadShifts() { shiftsStore.fetchShifts(getRange()) }

function prevMonth() {
  if (month.value === 0) { month.value = 11; year.value-- }
  else month.value--
  loadShifts()
}

function nextMonth() {
  if (month.value === 11) { month.value = 0; year.value++ }
  else month.value++
  loadShifts()
}

onMounted(loadShifts)

const showForm = ref(false)
const editingShift = ref(null)
const formLoading = ref(false)
const formError = ref('')

function openCreate() { editingShift.value = null; formError.value = ''; showForm.value = true }
function openEdit(shift) { editingShift.value = { ...shift }; formError.value = ''; showForm.value = true }
function closeForm() { showForm.value = false; editingShift.value = null }

async function handleSubmit(formData) {
  formLoading.value = true; formError.value = ''
  try {
    if (editingShift.value?.id) await shiftsStore.updateShift(editingShift.value.id, formData)
    else await shiftsStore.createShift(formData)
    closeForm()
  } catch (e) {
    formError.value = e?.response?.data?.message || 'Ошибка сохранения'
  } finally {
    formLoading.value = false
  }
}

const deletingId = ref(null)
function handleDelete(id) { deletingId.value = id }
async function confirmDelete() {
  try { await shiftsStore.deleteShift(deletingId.value) }
  catch { /* ignore */ }
  finally { deletingId.value = null }
}
</script>

<style scoped>
.shifts-view { max-width: 680px; }

.page-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 24px;
}

.page-title {
  font-size: 28px;
  font-weight: 800;
  letter-spacing: -0.5px;
  color: var(--text);
}

.page-subtitle {
  font-size: 13px;
  color: var(--text-muted);
  margin-top: 2px;
  text-transform: capitalize;
}

.btn-primary {
  display: flex;
  align-items: center;
  gap: 7px;
  background: var(--accent);
  color: #fff;
  border: none;
  border-radius: 10px;
  padding: 9px 16px;
  font-size: 13px;
  font-weight: 600;
  font-family: inherit;
  cursor: pointer;
  transition: all 0.15s ease;
  white-space: nowrap;
}

.btn-primary:hover {
  background: #6b5ef0;
  transform: translateY(-1px);
  box-shadow: 0 4px 16px var(--accent-glow);
}

.month-nav {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 20px;
  width: fit-content;
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: 10px;
  padding: 6px 8px;
}

.month-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: 6px;
  border: none;
  background: transparent;
  color: var(--text-muted);
  cursor: pointer;
  transition: all 0.15s;
}

.month-btn:hover {
  background: rgba(255,255,255,0.08);
  color: var(--text);
}

.month-label {
  font-size: 13px;
  font-weight: 600;
  color: var(--text);
  min-width: 150px;
  text-align: center;
  text-transform: capitalize;
}

.state-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 64px 24px;
  color: var(--text-muted);
  text-align: center;
}

.spinner {
  width: 28px;
  height: 28px;
  border: 2px solid var(--border);
  border-top-color: var(--accent);
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
  margin-bottom: 12px;
}

@keyframes spin { to { transform: rotate(360deg); } }

.state-icon { font-size: 40px; margin-bottom: 12px; }
.state-title { font-size: 16px; font-weight: 600; color: var(--text); }
.state-sub { font-size: 13px; color: var(--text-muted); margin-top: 4px; }

.alert {
  border-radius: var(--radius);
  padding: 14px 16px;
  font-size: 13px;
  margin-bottom: 16px;
}

.alert--error {
  background: var(--red-light);
  border: 1px solid rgba(248,113,113,0.2);
  color: var(--red);
}

.shifts-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.6);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 50;
  padding: 16px;
}

.modal {
  background: var(--bg-elevated);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  padding: 28px 24px 24px;
  width: 100%;
  max-width: 360px;
  text-align: center;
}

.modal__icon { font-size: 36px; margin-bottom: 12px; }
.modal__title { font-size: 17px; font-weight: 700; margin-bottom: 6px; }
.modal__text { font-size: 13px; color: var(--text-muted); margin-bottom: 20px; }

.modal__actions {
  display: flex;
  gap: 8px;
}

.btn-ghost {
  flex: 1;
  background: transparent;
  color: var(--text-muted);
  border: 1px solid var(--border);
  border-radius: 10px;
  padding: 10px;
  font-size: 13px;
  font-weight: 500;
  font-family: inherit;
  cursor: pointer;
  transition: all 0.15s;
}

.btn-ghost:hover {
  color: var(--text);
  border-color: var(--border-hover);
}

.btn-danger {
  flex: 1;
  background: var(--red-light);
  color: var(--red);
  border: 1px solid rgba(248,113,113,0.25);
  border-radius: 10px;
  padding: 10px;
  font-size: 13px;
  font-weight: 600;
  font-family: inherit;
  cursor: pointer;
  transition: all 0.15s;
}

.btn-danger:hover {
  background: rgba(248,113,113,0.2);
}
</style>