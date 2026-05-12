import { defineStore } from 'pinia'
import { ref } from 'vue'
import { shiftsApi } from '@/api/shifts'

export const useShiftsStore = defineStore('shifts', () => {
  const shifts = ref([])
  const salary = ref(null)
  const loading = ref(false)
  const error = ref(null)

  // ── Shifts ─────────────────────────────────────────────
  async function fetchShifts(params) {
    loading.value = true
    error.value = null
    try {
      const { data } = await shiftsApi.getShifts(params)
      shifts.value = data
    } catch (e) {
      error.value = e?.response?.data?.message || 'Ошибка загрузки смен'
    } finally {
      loading.value = false
    }
  }

  async function createShift(payload) {
    const { data } = await shiftsApi.createShift(payload)
    shifts.value.push(data)
    return data
  }

  async function updateShift(id, payload) {
    const { data } = await shiftsApi.updateShift(id, payload)
    const idx = shifts.value.findIndex((s) => s.id === id)
    if (idx !== -1) shifts.value[idx] = data
    return data
  }

  async function deleteShift(id) {
    await shiftsApi.deleteShift(id)
    shifts.value = shifts.value.filter((s) => s.id !== id)
  }

  // ── Salary ─────────────────────────────────────────────
  async function fetchSalary(params) {
    loading.value = true
    error.value = null
    try {
      const { data } = await shiftsApi.getSalary(params)
      salary.value = data
    } catch (e) {
      error.value = e?.response?.data?.message || 'Ошибка расчёта зарплаты'
    } finally {
      loading.value = false
    }
  }

  // ── Breaks ─────────────────────────────────────────────
  async function addBreak(shiftId, payload) {
    const { data } = await shiftsApi.addBreak(shiftId, payload)
    const shift = shifts.value.find((s) => s.id === shiftId)
    if (shift) {
      shift.breaks = shift.breaks ? [...shift.breaks, data] : [data]
    }
    return data
  }

  async function updateBreak(shiftId, breakId, payload) {
    const { data } = await shiftsApi.updateBreak(shiftId, breakId, payload)
    const shift = shifts.value.find((s) => s.id === shiftId)
    if (shift?.breaks) {
      const idx = shift.breaks.findIndex((b) => b.id === breakId)
      if (idx !== -1) shift.breaks[idx] = data
    }
    return data
  }

  async function deleteBreak(shiftId, breakId) {
    await shiftsApi.deleteBreak(shiftId, breakId)
    const shift = shifts.value.find((s) => s.id === shiftId)
    if (shift?.breaks) {
      shift.breaks = shift.breaks.filter((b) => b.id !== breakId)
    }
  }

  return {
    shifts,
    salary,
    loading,
    error,
    fetchShifts,
    createShift,
    updateShift,
    deleteShift,
    fetchSalary,
    addBreak,
    updateBreak,
    deleteBreak,
  }
})