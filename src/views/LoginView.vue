
<template>
  <main class="login-page">
    <div class="login-card">

      <div class="brand">
        <span class="brand-mark">J.</span>
        <span class="brand-name">PORTFOLIO</span>
      </div>

      <div class="login-heading">
        <span class="eyebrow">ÁREA PRIVADA</span>
        <h1>Bienvenido de nuevo.</h1>
        <p>Ingresa tus credenciales para administrar tu portafolio.</p>
      </div>

      <form @submit.prevent="login">
        <div class="field">
          <label for="email">Correo electrónico</label>
          <input
            id="email"
            v-model="email"
            type="email"
            placeholder="tu@correo.com"
            autocomplete="username"
            required
          />
        </div>

        <div class="field">
          <label for="password">Contraseña</label>
          <input
            id="password"
            v-model="password"
            type="password"
            placeholder="Introduce tu contraseña"
            autocomplete="current-password"
            required
          />
        </div>

        <button class="recovery-link" type="button" @click="recoverPassword">
          ¿Olvidaste tu contraseña?
        </button>

        <p v-if="error" class="error-message">{{ error }}</p>
        <p v-if="message" class="success-message">{{ message }}</p>

        <button class="login-button" type="submit" :disabled="loading">
          <span>{{ loading ? 'Verificando...' : 'Iniciar sesión' }}</span>
          <span class="button-arrow">→</span>
        </button>
      </form>

      <RouterLink to="/" class="back-link">
        ← Volver al portafolio
      </RouterLink>

      <div class="login-footer">
        <span>ACCESO RESTRINGIDO</span>
        <span>© 2026</span>
      </div>
    </div>
  </main>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { supabase } from '../lib/supabase'

const router = useRouter()

const email = ref('')
const password = ref('')
const loading = ref(false)
const error = ref('')
const message = ref('')

async function login() {
  loading.value = true
  error.value = ''
  message.value = ''

  const { error: loginError } =
    await supabase.auth.signInWithPassword({
      email: email.value,
      password: password.value
    })

  loading.value = false

  if (loginError) {
    error.value = 'No se pudo iniciar sesión. Comprueba tus datos.'
    return
  }

  await router.push('/admin')
}

async function recoverPassword() {
  error.value = ''
  message.value = ''

  if (!email.value) {
    error.value = 'Primero introduce tu correo electrónico.'
    return
  }

  loading.value = true

  const { error: recoveryError } =
    await supabase.auth.resetPasswordForEmail(email.value, {
      redirectTo: `${window.location.origin}/reset-password`
    })

  loading.value = false

  if (recoveryError) {
    error.value = recoveryError.message
    return
  }

  message.value = 'Si el correo está registrado, recibirás un enlace para recuperar tu contraseña.'
}
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 30px 20px;
  background: #111214;
  color: #f4f4f4;
  font-family: Arial, sans-serif;
}

.login-card {
  width: 100%;
  max-width: 430px;
  padding: 48px 42px;
  background: #18191c;
  border: 1px solid #292a2e;
  border-radius: 12px;
}

.brand {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 65px;
}

.brand-mark {
  width: 39px;
  height: 39px;
  display: flex;
  justify-content: center;
  align-items: center;
  background: #35c6d8;
  color: #11191b;
  border-radius: 8px;
  font-size: 20px;
  font-weight: 800;
}

.brand-name {
  font-size: 11px;
  letter-spacing: 3px;
  color: #a3a3a3;
  font-weight: 700;
}

.login-heading {
  margin-bottom: 35px;
}

.eyebrow {
  color: #35c6d8;
  font-size: 10px;
  letter-spacing: 3px;
  font-weight: 700;
}

.login-heading h1 {
  margin: 15px 0 12px;
  font-size: 34px;
  line-height: 1.2;
  letter-spacing: -1.5px;
  font-weight: 600;
}

.login-heading p {
  color: #929397;
  font-size: 14px;
  line-height: 1.7;
  margin: 0;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-bottom: 22px;
}

.field label {
  color: #d0d0d0;
  font-size: 12px;
  font-weight: 600;
}

.field input {
  width: 100%;
  box-sizing: border-box;
  padding: 15px 14px;
  background: #202125;
  border: 1px solid #35363b;
  border-radius: 6px;
  color: #ffffff;
  font-size: 14px;
  outline: none;
}

.field input:focus {
  border-color: #35c6d8;
}

.field input::placeholder {
  color: #686970;
}

.recovery-link {
  display: block;
  margin: -5px 0 22px auto;
  padding: 0;
  background: none;
  border: none;
  color: #35c6d8;
  font-size: 12px;
  cursor: pointer;
}

.login-button {
  width: 100%;
  padding: 16px 18px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: #35c6d8;
  border: none;
  border-radius: 6px;
  color: #11191b;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
}

.login-button:hover:not(:disabled) {
  background: #83e5ed;
}

.login-button:disabled {
  opacity: 0.6;
  cursor: wait;
}

.button-arrow {
  font-size: 20px;
}

.error-message {
  color: #ff8585;
  font-size: 12px;
  margin-bottom: 15px;
}

.success-message {
  color: #35c6d8;
  font-size: 12px;
  margin-bottom: 15px;
}

.back-link {
  display: block;
  width: fit-content;
  margin: 27px auto 0;
  color: #999a9f;
  text-decoration: none;
  font-size: 12px;
}

.back-link:hover {
  color: #35c6d8;
}

.login-footer {
  display: flex;
  justify-content: space-between;
  margin-top: 55px;
  padding-top: 20px;
  border-top: 1px solid #303136;
  color: #696a70;
  font-size: 9px;
  letter-spacing: 1.5px;
}

@media (max-width: 480px) {
  .login-card {
    padding: 35px 24px;
  }

  .login-heading h1 {
    font-size: 29px;
  }
}
</style>
