<template>
  <div class="auth-page">
    <!-- Left panel — branding -->
    <div class="brand-panel">
      <div class="brand-content">
        <div class="brand-logo">
          <span class="brand-logo__icon">⚡</span>
          <span class="brand-logo__text">ShiftTrack</span>
        </div>
        <div class="brand-hero">
          <h1 class="brand-title">Контролируйте<br>каждую смену</h1>
          <p class="brand-desc">Учёт рабочего времени, расчёт зарплаты и аналитика в одном месте.</p>
        </div>
        <div class="brand-stats">
          <div class="stat">
            <span class="stat__value">12+</span>
            <span class="stat__label">типов смен</span>
          </div>
          <div class="stat">
            <span class="stat__value">∞</span>
            <span class="stat__label">истории</span>
          </div>
          <div class="stat">
            <span class="stat__value">KZT</span>
            <span class="stat__label">расчёт gross/net</span>
          </div>
        </div>
      </div>
      <div class="brand-grid" aria-hidden="true">
        <div v-for="i in 48" :key="i" class="grid-cell" :class="{ 'grid-cell--lit': litCells.includes(i) }"></div>
      </div>
    </div>

    <!-- Right panel — form -->
    <div class="form-panel">
      <div class="form-panel__inner">

        <div class="form-header">
          <h2 class="form-title">Добро пожаловать</h2>
          <p class="form-subtitle">Войдите в аккаунт, чтобы продолжить</p>
        </div>

        <form @submit.prevent="handleLogin" class="form" novalidate>
          <div class="field">
            <label class="field__label" for="email">Email</label>
            <div class="field__wrap">
              <svg class="field__icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                <rect x="2" y="4" width="20" height="16" rx="2"/>
                <path d="M2 7l10 7 10-7"/>
              </svg>
              <input
                id="email"
                v-model="form.email"
                type="email"
                required
                placeholder="you@example.com"
                class="field__input"
                :class="{ 'field__input--error': error }"
                autocomplete="email"
              />
            </div>
          </div>

          <div class="field">
            <div class="field__label-row">
              <label class="field__label" for="password">Пароль</label>
              <button type="button" @click="showForgot = !showForgot" class="link-btn">
                Забыли пароль?
              </button>
            </div>
            <div class="field__wrap">
              <svg class="field__icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                <rect x="3" y="11" width="18" height="11" rx="2"/>
                <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
              </svg>
              <input
                id="password"
                v-model="form.password"
                :type="showPass ? 'text' : 'password'"
                required
                placeholder="••••••••"
                class="field__input"
                :class="{ 'field__input--error': error }"
                autocomplete="current-password"
              />
              <button type="button" @click="showPass = !showPass" class="field__eye" :aria-label="showPass ? 'Скрыть' : 'Показать'">
                <svg v-if="!showPass" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                  <path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7z"/><circle cx="12" cy="12" r="3"/>
                </svg>
                <svg v-else width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                  <path d="M17.94 17.94A10.06 10.06 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/>
                </svg>
              </button>
            </div>
          </div>

          <Transition name="slide">
            <p v-if="error" class="form-error" role="alert">{{ error }}</p>
          </Transition>

          <button type="submit" :disabled="loading" class="btn-submit">
            <span v-if="!loading">Войти</span>
            <span v-else class="btn-submit__loading">
              <span class="dot"></span><span class="dot"></span><span class="dot"></span>
            </span>
          </button>
        </form>

        <!-- Forgot password -->
        <Transition name="expand">
          <div v-if="showForgot" class="forgot-block">
            <p class="forgot-block__title">Восстановление пароля</p>
            <div class="field__wrap">
              <svg class="field__icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                <rect x="2" y="4" width="20" height="16" rx="2"/>
                <path d="M2 7l10 7 10-7"/>
              </svg>
              <input
                v-model="forgotEmail"
                type="email"
                placeholder="Введите ваш email"
                class="field__input"
              />
            </div>
            <button @click="handleForgot" :disabled="forgotLoading" class="btn-forgot">
              {{ forgotLoading ? 'Отправляем...' : 'Отправить ссылку' }}
            </button>
            <Transition name="slide">
              <p v-if="forgotMsg" class="forgot-msg">{{ forgotMsg }}</p>
            </Transition>
          </div>
        </Transition>

        <p class="form-footer">
          Нет аккаунта?
          <RouterLink to="/register" class="link-btn link-btn--accent">Зарегистрироваться →</RouterLink>
        </p>

      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { authApi } from '@/api/auth'

const auth = useAuthStore()
const router = useRouter()

const form = ref({ email: '', password: '' })
const loading = ref(false)
const error = ref('')
const showPass = ref(false)

const showForgot = ref(false)
const forgotEmail = ref('')
const forgotLoading = ref(false)
const forgotMsg = ref('')

// Animated background grid
const litCells = ref([])
function animateGrid() {
  const pick = () => Math.floor(Math.random() * 48) + 1
  setInterval(() => {
    const next = []
    for (let i = 0; i < 8; i++) next.push(pick())
    litCells.value = next
  }, 900)
}
onMounted(animateGrid)

async function handleLogin() {
  loading.value = true
  error.value = ''
  try {
    await auth.login(form.value)
    router.push('/')
  } catch (e) {
    error.value = e?.response?.data?.message || 'Неверный email или пароль'
  } finally {
    loading.value = false
  }
}

async function handleForgot() {
  forgotLoading.value = true
  forgotMsg.value = ''
  try {
    await authApi.forgotPassword(forgotEmail.value)
    forgotMsg.value = 'Ссылка отправлена на почту ✓'
  } catch {
    forgotMsg.value = 'Ошибка. Проверьте email.'
  } finally {
    forgotLoading.value = false
  }
}
</script>

<style scoped>
/* ── Layout ─────────────────────────────────────────── */
.auth-page {
  min-height: 100vh;
  display: grid;
  grid-template-columns: 1fr 1fr;
  background: #0a0a0f;
}

@media (max-width: 768px) {
  .auth-page { grid-template-columns: 1fr; }
  .brand-panel { display: none; }
}

/* ── Brand panel ─────────────────────────────────────── */
.brand-panel {
  position: relative;
  overflow: hidden;
  background: #0d0d14;
  border-right: 1px solid rgba(255,255,255,0.06);
  display: flex;
  align-items: stretch;
}

.brand-content {
  position: relative;
  z-index: 2;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 48px;
  width: 100%;
}

.brand-logo {
  display: flex;
  align-items: center;
  gap: 10px;
}
.brand-logo__icon { font-size: 22px; }
.brand-logo__text {
  font-size: 18px;
  font-weight: 700;
  color: #fff;
  letter-spacing: -0.3px;
}

.brand-hero { margin-top: auto; padding: 80px 0 40px; }

.brand-title {
  font-size: clamp(32px, 3.5vw, 48px);
  font-weight: 800;
  line-height: 1.1;
  letter-spacing: -1.5px;
  color: #fff;
  margin: 0 0 16px;
}

.brand-desc {
  font-size: 15px;
  color: rgba(255,255,255,0.45);
  line-height: 1.6;
  max-width: 320px;
  margin: 0;
}

.brand-stats {
  display: flex;
  gap: 32px;
  padding-top: 40px;
  border-top: 1px solid rgba(255,255,255,0.07);
}

.stat { display: flex; flex-direction: column; gap: 4px; }
.stat__value {
  font-size: 22px;
  font-weight: 800;
  color: #7c6ef5;
  letter-spacing: -0.5px;
}
.stat__label { font-size: 12px; color: rgba(255,255,255,0.35); }

/* animated grid bg */
.brand-grid {
  position: absolute;
  inset: 0;
  display: grid;
  grid-template-columns: repeat(8, 1fr);
  grid-template-rows: repeat(6, 1fr);
  opacity: 0.4;
  pointer-events: none;
}

.grid-cell {
  border: 1px solid rgba(255,255,255,0.03);
  transition: background 0.6s ease;
}

.grid-cell--lit {
  background: rgba(124, 110, 245, 0.12);
  border-color: rgba(124, 110, 245, 0.18);
}

/* ── Form panel ──────────────────────────────────────── */
.form-panel {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 48px 24px;
  background: #0a0a0f;
}

.form-panel__inner {
  width: 100%;
  max-width: 400px;
}

/* ── Form header ─────────────────────────────────────── */
.form-header { margin-bottom: 36px; }

.form-title {
  font-size: 26px;
  font-weight: 800;
  letter-spacing: -0.6px;
  color: #fff;
  margin: 0 0 6px;
}

.form-subtitle {
  font-size: 14px;
  color: rgba(255,255,255,0.4);
  margin: 0;
}

/* ── Fields ──────────────────────────────────────────── */
.form { display: flex; flex-direction: column; gap: 16px; }

.field { display: flex; flex-direction: column; gap: 7px; }

.field__label-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.field__label {
  font-size: 12px;
  font-weight: 600;
  color: rgba(255,255,255,0.5);
  letter-spacing: 0.4px;
  text-transform: uppercase;
}

.field__wrap {
  position: relative;
  display: flex;
  align-items: center;
}

.field__icon {
  position: absolute;
  left: 14px;
  color: rgba(255,255,255,0.25);
  pointer-events: none;
  flex-shrink: 0;
}

.field__input {
  width: 100%;
  background: rgba(255,255,255,0.04);
  border: 1px solid rgba(255,255,255,0.1);
  border-radius: 10px;
  padding: 12px 14px 12px 42px;
  color: #fff;
  font-family: inherit;
  font-size: 14px;
  transition: border-color 0.15s, background 0.15s;
  outline: none;
}

.field__input::placeholder { color: rgba(255,255,255,0.2); }

.field__input:focus {
  border-color: rgba(124,110,245,0.6);
  background: rgba(124,110,245,0.05);
}

.field__input--error {
  border-color: rgba(248,113,113,0.5) !important;
}

.field__eye {
  position: absolute;
  right: 12px;
  background: none;
  border: none;
  color: rgba(255,255,255,0.3);
  cursor: pointer;
  padding: 4px;
  display: flex;
  align-items: center;
  transition: color 0.15s;
}
.field__eye:hover { color: rgba(255,255,255,0.6); }

/* ── Submit button ───────────────────────────────────── */
.btn-submit {
  margin-top: 8px;
  width: 100%;
  background: #7c6ef5;
  color: #fff;
  border: none;
  border-radius: 10px;
  padding: 13px;
  font-family: inherit;
  font-size: 15px;
  font-weight: 700;
  cursor: pointer;
  transition: background 0.15s, transform 0.1s, box-shadow 0.15s;
}

.btn-submit:hover:not(:disabled) {
  background: #6b5ef0;
  box-shadow: 0 6px 24px rgba(124,110,245,0.35);
  transform: translateY(-1px);
}

.btn-submit:active:not(:disabled) { transform: translateY(0); }
.btn-submit:disabled { opacity: 0.5; cursor: not-allowed; }

.btn-submit__loading {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
}

.dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: rgba(255,255,255,0.7);
  animation: bounce 1s infinite ease-in-out;
}
.dot:nth-child(2) { animation-delay: 0.15s; }
.dot:nth-child(3) { animation-delay: 0.3s; }

@keyframes bounce {
  0%, 80%, 100% { transform: scale(0.7); opacity: 0.4; }
  40% { transform: scale(1); opacity: 1; }
}

/* ── Error ───────────────────────────────────────────── */
.form-error {
  font-size: 13px;
  color: #f87171;
  background: rgba(248,113,113,0.08);
  border: 1px solid rgba(248,113,113,0.2);
  border-radius: 8px;
  padding: 10px 14px;
  margin: 0;
}

/* ── Forgot block ────────────────────────────────────── */
.forgot-block {
  margin-top: 20px;
  padding: 18px;
  background: rgba(255,255,255,0.03);
  border: 1px solid rgba(255,255,255,0.08);
  border-radius: 12px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  overflow: hidden;
}

.forgot-block__title {
  font-size: 13px;
  font-weight: 600;
  color: rgba(255,255,255,0.6);
  margin: 0;
}

.btn-forgot {
  width: 100%;
  background: rgba(255,255,255,0.06);
  color: rgba(255,255,255,0.7);
  border: 1px solid rgba(255,255,255,0.1);
  border-radius: 8px;
  padding: 10px;
  font-family: inherit;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.15s;
}

.btn-forgot:hover:not(:disabled) {
  background: rgba(255,255,255,0.1);
  color: #fff;
}

.btn-forgot:disabled { opacity: 0.5; cursor: not-allowed; }

.forgot-msg {
  font-size: 12px;
  color: #4ade80;
  margin: 0;
  text-align: center;
}

/* ── Footer ──────────────────────────────────────────── */
.form-footer {
  margin-top: 24px;
  text-align: center;
  font-size: 13px;
  color: rgba(255,255,255,0.35);
}

/* ── Link buttons ────────────────────────────────────── */
.link-btn {
  background: none;
  border: none;
  cursor: pointer;
  font-family: inherit;
  font-size: 12px;
  color: rgba(255,255,255,0.35);
  transition: color 0.15s;
  text-decoration: none;
  padding: 0;
}

.link-btn:hover { color: rgba(255,255,255,0.7); }

.link-btn--accent {
  font-size: 13px;
  color: #7c6ef5;
  font-weight: 600;
}
.link-btn--accent:hover { color: #a899f8; }

/* ── Transitions ─────────────────────────────────────── */
.slide-enter-active, .slide-leave-active {
  transition: all 0.2s ease;
}
.slide-enter-from, .slide-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}

.expand-enter-active, .expand-leave-active {
  transition: all 0.25s ease;
  max-height: 200px;
}
.expand-enter-from, .expand-leave-to {
  opacity: 0;
  max-height: 0;
}
</style>