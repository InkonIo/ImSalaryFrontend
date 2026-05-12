<template>
  <div class="max-w-lg mx-auto">
    <h1 class="text-2xl font-bold text-gray-800 mb-6">Зарплата</h1>

    <div class="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 space-y-4 mb-6">
      <div class="grid grid-cols-2 gap-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">С</label>
          <input v-model="from" type="date" class="input" />
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">По</label>
          <input v-model="to" type="date" class="input" />
        </div>
      </div>

      <button
        @click="calculate"
        :disabled="!from || !to || shiftsStore.loading"
        class="w-full bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg py-2.5 text-sm font-semibold transition-colors disabled:opacity-50"
      >
        {{ shiftsStore.loading ? 'Считаем...' : 'Рассчитать зарплату' }}
      </button>
    </div>

    <div v-if="shiftsStore.error" class="bg-red-50 text-red-600 rounded-xl p-4 text-sm mb-4">
      {{ shiftsStore.error }}
    </div>

    <div v-if="salary" class="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 space-y-4">
      <h2 class="font-semibold text-gray-700">Результат за период</h2>

      <div class="grid grid-cols-2 gap-3">
        <StatCard label="Итого часов" :value="salary.totalHours + ' ч'" icon="⏱" />
        <StatCard label="Ночных часов" :value="salary.nightHours + ' ч'" icon="🌙" />
        <StatCard label="Gross" :value="formatMoney(salary.grossAmount)" icon="💰" :highlight="true" />
        <StatCard label="Net" :value="formatMoney(salary.netAmount)" icon="💳" :highlight="true" />
      </div>

      <div v-if="salary.details?.length" class="border-t pt-4">
        <p class="text-xs text-gray-400 font-medium mb-2">Детализация по сменам</p>
        <div class="space-y-1 max-h-48 overflow-y-auto">
          <div
            v-for="d in salary.details"
            :key="d.date"
            class="flex justify-between text-xs text-gray-600"
          >
            <span>{{ d.date }} — {{ d.shiftType }}</span>
            <span class="font-medium">{{ formatMoney(d.amount) }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, defineComponent, h } from 'vue'
import { useShiftsStore } from '@/stores/shifts'

const shiftsStore = useShiftsStore()
const salary = computed(() => shiftsStore.salary)

const now = new Date()
const from = ref(new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0])
const to = ref(new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString().split('T')[0])

async function calculate() {
  await shiftsStore.fetchSalary({ from: from.value, to: to.value })
}

function formatMoney(val) {
  if (val == null) return '—'
  return new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'KZT', maximumFractionDigits: 0 }).format(val)
}

// StatCard inline component
const StatCard = defineComponent({
  props: {
    label: String,
    value: String,
    icon: String,
    highlight: Boolean,
  },
  setup(props) {
    return () => h('div', {
      class: `rounded-xl p-3 border ${props.highlight ? 'bg-indigo-50 border-indigo-100' : 'bg-gray-50 border-gray-100'}`
    }, [
      h('div', { class: 'text-lg' }, props.icon),
      h('div', { class: 'text-xs text-gray-500 mt-1' }, props.label),
      h('div', { class: `font-semibold text-sm mt-0.5 ${props.highlight ? 'text-indigo-700' : 'text-gray-800'}` }, props.value),
    ])
  }
})
</script>

<style scoped>
.input {
  @apply w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400;
}
</style>