<template>
  <nav class="navbar">
    <div class="navbar-inner">
      <RouterLink to="/" class="logo">
        <span class="logo-icon">⚡</span>
        ShiftTrack
      </RouterLink>

      <div class="nav-links">
        <RouterLink
          v-for="link in navLinks"
          :key="link.to"
          :to="link.to"
          class="nav-link"
          active-class="nav-link--active"
        >
          <span class="nav-link-icon">{{ link.icon }}</span>
          {{ link.label }}
        </RouterLink>

        <button @click="handleLogout" class="logout-btn">
          Выйти
        </button>
      </div>
    </div>
  </nav>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const router = useRouter()

const navLinks = computed(() => {
  const links = [
    { to: '/', label: 'Смены', icon: '📋' },
    { to: '/salary', label: 'Зарплата', icon: '💰' },
    { to: '/settings', label: 'Настройки', icon: '⚙️' },
  ]
  if (auth.isAdmin) links.push({ to: '/admin', label: 'Админ', icon: '🛡' })
  return links
})

function handleLogout() {
  auth.logout()
  router.push('/login')
}
</script>

<style scoped>
.navbar {
  background: #0f0f13;
  border-bottom: 1px solid rgba(255,255,255,0.07);
  position: sticky;
  top: 0;
  z-index: 100;
  backdrop-filter: blur(12px);
}

.navbar-inner {
  max-width: 1000px;
  margin: 0 auto;
  padding: 0 24px;
  height: 56px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.logo {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 700;
  font-size: 16px;
  letter-spacing: -0.3px;
  color: #fff;
  text-decoration: none;
}

.logo-icon {
  font-size: 18px;
}

.nav-links {
  display: flex;
  align-items: center;
  gap: 2px;
}

.nav-link {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 500;
  color: rgba(255,255,255,0.5);
  text-decoration: none;
  transition: all 0.15s ease;
}

.nav-link:hover {
  color: rgba(255,255,255,0.9);
  background: rgba(255,255,255,0.06);
}

.nav-link--active {
  color: #fff;
  background: rgba(255,255,255,0.1);
}

.nav-link-icon {
  font-size: 14px;
}

.logout-btn {
  margin-left: 12px;
  padding: 6px 14px;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 500;
  color: rgba(255, 100, 100, 0.8);
  background: transparent;
  border: 1px solid rgba(255, 100, 100, 0.2);
  cursor: pointer;
  transition: all 0.15s ease;
}

.logout-btn:hover {
  color: #ff6464;
  background: rgba(255, 100, 100, 0.08);
  border-color: rgba(255, 100, 100, 0.4);
}
</style>