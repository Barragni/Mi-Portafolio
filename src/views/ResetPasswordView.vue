
<template>
  <main class="reset-page">
    <section class="reset-card">
      <div class="brand">
        <span class="brand-mark">J.</span>
        <span class="brand-name">PORTFOLIO</span>
      </div>

      <span class="eyebrow">RECUPERACIÓN DE CUENTA</span>
      <h1>Nueva contraseña.</h1>
      <p class="description">
        Establece una nueva contraseña para acceder a tu administrador.
      </p>

      <form @submit.prevent="updatePassword">
        <label for="password">Nueva contraseña</label>
        <input
          id="password"
          v-model="password"
          type="password"
          placeholder="Mínimo 8 caracteres"
          minlength="8"
          required
        />

        <label for="confirm">Confirmar contraseña</label>
        <input
          id="confirm"
          v-model="confirmPassword"
          type="password"
          placeholder="Repite tu contraseña"
          minlength="8"
          required
        />

        <p v-if="error" class="error">{{ error }}</p>
        <p v-if="success" class="success">{{ success }}</p>

        <button type="submit" :disabled="loading || !validSession">
          {{ loading ? 'Guardando...' : 'Guardar nueva contraseña' }}
          <span>→</span>
        </button>
      </form>

      <RouterLink to="/login" class="back-link">
        ← Volver al inicio de sesión
      </RouterLink>
    </section>
  </main>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { supabase } from '../lib/supabase'

const router = useRouter()

const password = ref('')
const confirmPassword = ref('')
const loading = ref(false)
const error = ref('')
const success = ref('')
const validSession = ref(false)

onMounted(async () => {
  const { data, error: sessionError } =
    await supabase.auth.getSession()

  validSession.value = !!data.session && !sessionError

  if (!validSession.value) {
    error.value = 'El enlace ha caducado o no es válido. Solicita uno nuevo.'
  }
})

async function updatePassword() {
  error.value = ''
  success.value = ''

  if (!validSession.value) return

  if (password.value.length < 8) {
    error.value = 'La contraseña debe tener al menos 8 caracteres.'
    return
  }

  if (password.value !== confirmPassword.value) {
    error.value = 'Las contraseñas no coinciden.'
    return
  }

  loading.value = true

  const { error: updateError } = await supabase.auth.updateUser({
    password: password.value
  })

  loading.value = false

  if (updateError) {
    error.value = updateError.message
    return
  }

  success.value = 'Contraseña actualizada correctamente.'

  await supabase.auth.signOut()

  setTimeout(() => {
    router.push('/login')
  }, 1800)
}
</script>

<style scoped>
.reset-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 25px;
  background: #111214;
  color: #f4f4f4;
  font-family: Arial, sans-serif;
}

.reset-card {
  width: 100%;
  max-width: 430px;
  padding: 45px;
  background: #18191c;
  border: 1px solid #292a2e;
  border-radius: 12px;
}

.brand {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 55px;
}

.brand-mark {
  background: #35c6d8;
  color: #11191b;
  padding: 10px;
  border-radius: 8px;
  font-weight: 800;
}

.brand-name {
  font-size: 11px;
  letter-spacing: 3px;
  color: #aaa;
}

.eyebrow {
  color: #35c6d8;
  font-size: 10px;
  letter-spacing: 2px;
  font-weight: bold;
}

h1 {
  font-size: 32px;
  margin: 15px 0;
}

.description {
  color: #929397;
  font-size: 14px;
  line-height: 1.7;
  margin-bottom: 30px;
}

form {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

label {
  font-size: 12px;
  color: #d0d0d0;
  font-weight: 600;
}

input {
  padding: 15px;
  margin-bottom: 12px;
  background: #202125;
  border: 1px solid #35363b;
  border-radius: 6px;
  color: white;
  outline: none;
}

input:focus {
  border-color: #35c6d8;
}

button {
  display: flex;
  justify-content: space-between;
  padding: 16px;
  background: #35c6d8;
  border: none;
  border-radius: 6px;
  color: #11191b;
  font-weight: bold;
  cursor: pointer;
}

button:hover:not(:disabled) {
  background: #83e5ed;
}

button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.error {
  color: #ff8585;
  font-size: 12px;
}

.success {
  color: #35c6d8;
  font-size: 12px;
}

.back-link {
  display: block;
  text-align: center;
  margin-top: 30px;
  color: #999;
  text-decoration: none;
  font-size: 12px;
}

.back-link:hover {
  color: #35c6d8;
}
</style>
