<template>
  <div class="shift-card">
    <div class="shift-card__header">
      <div class="shift-card__left">
        <span class="shift-type-badge" :style="typeBadgeStyle">
          {{ shift.shiftType }}
        </span>
        <span class="shift-date">{{ formatDate(shift.date) }}</span>
      </div>
      <div class="shift-card__actions">
        <button @click="$emit('edit', shift)" class="action-btn" title="Редактировать">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
          </svg>
        </button>
        <button @click="$emit('delete', shift.id)" class="action-btn action-btn--danger" title="Удалить">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="3,6 5,6 21,6"/>
            <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
            <path d="M10 11v6M14 11v6"/>
          </svg>
        </button>
      </div>
    </div>

    <div class="shift-card__info">
      <div class="info-item">
        <span class="info-label">Время</span>
        <span class="info-value">{{ shift.startTime }} — {{ shift.endTime }}</span>
      </div>
      <div class="info-item">
        <span class="info-label">Часов</span>
        <span class="info-value info-value--accent">{{ hoursWorked }} ч</span>
      </div>
      <div v-if="shift.nightHours > 0" class="info-item">
        <span class="info-label">Ночных</span>
        <span class="info-value info-value--night">{{ shift.nightHours }} ч</span>
      </div>
      <div v-if="shift.breaks?.length" class="info-item">
        <span class="info-label">Перерывы</span>
        <span class="info-value">{{ shift.breaks.length }} шт</span>
      </div>
    </div>

    <div v-if="shift.notes" class="shift-card__notes">
      {{ shift.notes }}
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  shift: { type: Object, required: true },
})

defineEmits(['edit', 'delete'])

const TYPE_COLORS = {
  C:        ['#60a5fa', 'rgba(96,165,250,0.12)'],
  DLV:      ['#4ade80', 'rgba(74,222,128,0.12)'],
  DLK:      ['#34d399', 'rgba(52,211,153,0.12)'],
  TRN:      ['#a78bfa', 'rgba(167,139,250,0.12)'],
  TRAINING: ['#c084fc', 'rgba(192,132,252,0.12)'],
  GEL:      ['#fbbf24', 'rgba(251,191,36,0.12)'],
  MR:       ['#fb923c', 'rgba(251,146,60,0.12)'],
  K:        ['#f472b6', 'rgba(244,114,182,0.12)'],
  NT1:      ['#94a3b8', 'rgba(148,163,184,0.12)'],
  NT2:      ['#cbd5e1', 'rgba(203,213,225,0.12)'],
  NT3:      ['#e2e8f0', 'rgba(226,232,240,0.10)'],
  SUP:      ['#f87171', 'rgba(248,113,113,0.12)'],
}

const typeBadgeStyle = computed(() => {
  const [color, bg] = TYPE_COLORS[props.shift.shiftType] || ['#94a3b8', 'rgba(148,163,184,0.12)']
  return { color, background: bg }
})

function formatDate(dateStr) {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  return d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short', weekday: 'short' })
}

const hoursWorked = computed(() => {
  if (props.shift.totalHours != null) return props.shift.totalHours
  if (!props.shift.startTime || !props.shift.endTime) return '—'
  const [sh, sm] = props.shift.startTime.split(':').map(Number)
  const [eh, em] = props.shift.endTime.split(':').map(Number)
  let mins = (eh * 60 + em) - (sh * 60 + sm)
  if (mins < 0) mins += 24 * 60
  return (mins / 60).toFixed(1)
})
</script>

<style scoped>
.shift-card {
  background: var(--bg-card);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  padding: 16px 18px;
  transition: border-color 0.15s, transform 0.15s, box-shadow 0.15s;
}

.shift-card:hover {
  border-color: var(--border-hover);
  transform: translateY(-1px);
  box-shadow: 0 4px 24px rgba(0,0,0,0.3);
}

.shift-card__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}

.shift-card__left {
  display: flex;
  align-items: center;
  gap: 10px;
}

.shift-type-badge {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.5px;
  padding: 3px 9px;
  border-radius: 6px;
  text-transform: uppercase;
}

.shift-date {
  font-size: 14px;
  font-weight: 600;
  color: var(--text);
}

.shift-card__actions {
  display: flex;
  gap: 4px;
  opacity: 0;
  transition: opacity 0.15s;
}

.shift-card:hover .shift-card__actions {
  opacity: 1;
}

.action-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  border-radius: 8px;
  border: none;
  background: transparent;
  color: var(--text-muted);
  cursor: pointer;
  transition: all 0.15s;
}

.action-btn:hover {
  background: rgba(255,255,255,0.08);
  color: var(--text);
}

.action-btn--danger:hover {
  background: var(--red-light);
  color: var(--red);
}

.shift-card__info {
  display: flex;
  gap: 20px;
  flex-wrap: wrap;
}

.info-item {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.info-label {
  font-size: 11px;
  color: var(--text-dim);
  text-transform: uppercase;
  letter-spacing: 0.5px;
  font-weight: 600;
}

.info-value {
  font-size: 14px;
  font-weight: 600;
  color: var(--text);
}

.info-value--accent {
  color: var(--accent);
}

.info-value--night {
  color: #a5b4fc;
}

.shift-card__notes {
  margin-top: 10px;
  padding-top: 10px;
  border-top: 1px solid var(--border);
  font-size: 12px;
  color: var(--text-muted);
  font-style: italic;
}
</style>