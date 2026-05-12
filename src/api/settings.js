import api from './axios'

export const settingsApi = {
  getSettings() {
    return api.get('/settings')
  },

  saveSettings(data) {
    // data: { hourlyRate, coefficient, ... }
    return api.put('/settings', data)
  },
}