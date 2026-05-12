import api from './axios'

export const shiftsApi = {
  // ── Shifts ──────────────────────────────────────────────
  getShifts(params) {
    // params: { from, to } — ISO date strings
    return api.get('/shifts', { params })
  },

  createShift(data) {
    return api.post('/shifts', data)
  },

  getShift(id) {
    return api.get(`/shifts/${id}`)
  },

  updateShift(id, data) {
    return api.put(`/shifts/${id}`, data)
  },

  deleteShift(id) {
    return api.delete(`/shifts/${id}`)
  },

  // ── Salary ──────────────────────────────────────────────
  getSalary(params) {
    // params: { from, to }
    return api.get('/shifts/salary', { params })
  },

  // ── Import ──────────────────────────────────────────────
  importShifts(formData) {
    return api.post('/shifts/import', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
  },

  // ── Breaks ──────────────────────────────────────────────
  addBreak(shiftId, data) {
    return api.post(`/shifts/${shiftId}/breaks`, data)
  },

  updateBreak(shiftId, breakId, data) {
    return api.put(`/shifts/${shiftId}/breaks/${breakId}`, data)
  },

  deleteBreak(shiftId, breakId) {
    return api.delete(`/shifts/${shiftId}/breaks/${breakId}`)
  },
}