
<template>
  <main class="profile-page">

    <header class="page-header">
      <div>
        <span class="eyebrow">CONFIGURACIÓN PERSONAL</span>
        <h1>Mi perfil</h1>
        <p>Administra la información que aparecerá en tu portafolio.</p>
      </div>
    </header>

    <div v-if="loading" class="loading">
      Cargando información...
    </div>

    <form v-else @submit.prevent="saveProfile">

      <!-- INFORMACIÓN PERSONAL -->
      <section class="profile-section">
        <div class="section-heading">
          <span class="section-number">01</span>
          <div>
            <h2>Información personal</h2>
            <p>Tu identidad y presentación profesional.</p>
          </div>
        </div>

        <div class="field">
          <label>Nombre completo</label>
          <input v-model="form.name" placeholder="Tu nombre"/>
        </div>

        <div class="field">
          <label>Titular profesional</label>
          <input v-model="form.headline" placeholder="Ingeniero Multimedia | Desarrollador de Software"/>
        </div>

        <div class="field">
          <label>Biografía</label>
          <textarea v-model="form.biography" rows="6" placeholder="Cuéntales a los visitantes quién eres..."></textarea>
        </div>

        <div class="field">
          <label>Ubicación</label>
          <input v-model="form.location" placeholder="Bogotá, Colombia"/>
        </div>

        <div class="field">
          <label>Correo de contacto</label>
          <input v-model="form.email" type="email" placeholder="tu@correo.com"/>
        </div>
      </section>

      <!-- FOTOGRAFÍA -->
      <section class="profile-section">
        <div class="section-heading">
          <span class="section-number">02</span>
          <div>
            <h2>Fotografía de perfil</h2>
            <p>Una imagen para acompañar tu presentación.</p>
          </div>
        </div>

        <div class="photo-area">
          <img
            v-if="preview || form.profile_image_url"
            :src="preview || form.profile_image_url"
            class="profile-photo"
            alt="Fotografía de perfil"
          />

          <div v-else class="photo-placeholder">J.</div>

          <div class="photo-controls">
            <label class="upload-button">
              Seleccionar fotografía
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                hidden
                @change="selectPhoto"
              />
            </label>

            <button
              v-if="preview || form.profile_image_url"
              type="button"
              class="remove-button"
              @click="removePhoto"
            >
              Quitar fotografía
            </button>

            <small>JPG, PNG o WEBP. Máximo 10 MB.</small>
          </div>
        </div>
      </section>

      <!-- ENLACES PERSONALIZADOS -->
      <section class="profile-section">
        <div class="section-heading">
          <span class="section-number">03</span>
          <div>
            <h2>Redes y plataformas</h2>
            <p>Agrega todos los enlaces que quieras y personaliza sus nombres.</p>
          </div>
        </div>

        <div class="social-list">

          <article
            v-for="(link, index) in socialLinks"
            :key="link.id"
            class="social-item"
          >
            <div class="social-item-heading">
              <span class="social-number">
                {{ String(index + 1).padStart(2, '0') }}
              </span>

              <strong>Enlace {{ index + 1 }}</strong>

              <button
                type="button"
                class="remove-social"
                @click="removeSocial(index)"
              >
                Eliminar ×
              </button>
            </div>

            <div class="field">
              <label>Nombre del sitio o plataforma</label>
              <input
                v-model="link.name"
                placeholder="Ej. Behance, LinkedIn, YouTube..."
                maxlength="60"
              />
            </div>

            <div class="field">
              <label>Dirección URL</label>
              <input
                v-model="link.url"
                type="url"
                placeholder="https://..."
              />
            </div>
          </article>

        </div>

        <button
          type="button"
          class="add-social-button"
          @click="addSocial"
        >
          <span>＋</span> Agregar otro enlace
        </button>

        <p class="help-text">
          No hay un límite fijo de enlaces. Puedes agregar, modificar o eliminar los que necesites.
        </p>
      </section>

      <!-- HABILIDADES -->
      <section class="profile-section">
        <div class="section-heading">
          <span class="section-number">04</span>
          <div>
            <h2>Habilidades y tecnologías</h2>
            <p>Las herramientas y conocimientos que deseas destacar.</p>
          </div>
        </div>

        <div class="field">
          <label>Habilidades</label>
          <input
            v-model="skillsInput"
            placeholder="JavaScript, Vue.js, SQL, PostgreSQL..."
          />
          <small>Separa cada habilidad con una coma.</small>
        </div>
      </section>

      <p v-if="error" class="feedback error">{{ error }}</p>
      <p v-if="success" class="feedback success">{{ success }}</p>

      <div class="actions">
        <button type="submit" class="save-button" :disabled="saving">
          {{ saving ? 'Guardando...' : 'Guardar cambios →' }}
        </button>
      </div>

    </form>
  </main>
</template>

<script setup>
import { ref, reactive, onMounted, onUnmounted } from 'vue'
import { supabase } from '../lib/supabase'

const ADMIN_UID = '1ca7cbcb-f56c-4dce-8afa-2fdb87811ca5'

const loading = ref(true)
const saving = ref(false)
const error = ref('')
const success = ref('')

const skillsInput = ref('')
const socialLinks = ref([])

const photoFile = ref(null)
const preview = ref('')
const removeCurrentPhoto = ref(false)

const form = reactive({
  name: '',
  headline: '',
  biography: '',
  profile_image_url: '',
  location: '',
  email: ''
})

function clean(value) {
  return String(value ?? '').trim()
}

function createSocial(name = '', url = '') {
  return {
    id: crypto.randomUUID(),
    name,
    url
  }
}

function addSocial() {
  socialLinks.value.push(createSocial())
}

function removeSocial(index) {
  socialLinks.value.splice(index, 1)
}

async function checkAdmin() {
  const { data: { user }, error } = await supabase.auth.getUser()

  return !error && user && user.id === ADMIN_UID
}

async function loadProfile() {
  if (!await checkAdmin()) {
    error.value = 'No tienes autorización para acceder.'
    loading.value = false
    return
  }

  const { data, error: queryError } = await supabase
    .from('portfolio_profile')
    .select('*')
    .eq('id', true)
    .maybeSingle()

  if (queryError) {
    error.value = 'No fue posible cargar el perfil.'
    loading.value = false
    return
  }

  if (data) {
    Object.keys(form).forEach(key => {
      form[key] = data[key] ?? ''
    })

    skillsInput.value = Array.isArray(data.skills)
      ? data.skills.join(', ')
      : ''

    if (Array.isArray(data.social_links) && data.social_links.length) {
      socialLinks.value = data.social_links.map(link =>
        createSocial(link.name ?? '', link.url ?? '')
      )
    } else {
      // Recuperar los enlaces antiguos si todavía no existe la lista nueva.
      const oldLinks = [
        ['Behance', data.behance_url],
        ['LinkedIn', data.linkedin_url],
        ['GitHub', data.github_url],
        ['Instagram', data.instagram_url]
      ]

      socialLinks.value = oldLinks
        .filter(([, url]) => clean(url))
        .map(([name, url]) => createSocial(name, url))
    }
  }

  loading.value = false
}

function selectPhoto(event) {
  const file = event.target.files?.[0]
  if (!file) return

  const validTypes = ['image/jpeg', 'image/png', 'image/webp']

  if (!validTypes.includes(file.type) || file.size > 10 * 1024 * 1024) {
    error.value = 'Selecciona una imagen válida de máximo 10 MB.'
    event.target.value = ''
    return
  }

  if (preview.value) URL.revokeObjectURL(preview.value)

  photoFile.value = file
  preview.value = URL.createObjectURL(file)
  removeCurrentPhoto.value = false
  error.value = ''
  event.target.value = ''
}

function removePhoto() {
  if (preview.value) URL.revokeObjectURL(preview.value)

  preview.value = ''
  photoFile.value = null
  removeCurrentPhoto.value = true
}

function getStoragePath(url) {
  if (!url) return null

  const marker = '/project-images/'
  const index = url.indexOf(marker)

  return index === -1
    ? null
    : url.slice(index + marker.length).split('?')[0]
}

async function saveProfile() {
  error.value = ''
  success.value = ''

  if (socialLinks.value.some(link => {
    const hasName = clean(link.name)
    const hasUrl = clean(link.url)
    return hasName !== hasUrl
  })) {
    error.value = 'Cada enlace debe tener tanto un nombre como una dirección URL.'
    return
  }

  const validLinks = socialLinks.value
    .map(link => ({
      name: clean(link.name),
      url: clean(link.url)
    }))
    .filter(link => link.name && link.url)

  const invalidLink = validLinks.find(link => {
    try {
      const url = new URL(link.url)
      return !['http:', 'https:'].includes(url.protocol)
    } catch {
      return true
    }
  })

  if (invalidLink) {
    error.value = `La dirección de "${invalidLink.name}" no es válida. Utiliza una URL que comience con https://`
    return
  }

  if (!await checkAdmin()) {
    error.value = 'No tienes autorización para guardar estos cambios.'
    return
  }

  saving.value = true
  let uploadedPath = null

  try {
    let imageUrl = removeCurrentPhoto.value
      ? null
      : clean(form.profile_image_url) || null

    if (photoFile.value) {
      const extension = photoFile.value.name.split('.').pop().toLowerCase()
      const path = `profile/${crypto.randomUUID()}.${extension}`

      const { error: uploadError } = await supabase.storage
        .from('project-images')
        .upload(path, photoFile.value, {
          contentType: photoFile.value.type
        })

      if (uploadError) throw uploadError

      uploadedPath = path

      imageUrl = supabase.storage
        .from('project-images')
        .getPublicUrl(path).data.publicUrl
    }

    // Mantener compatibilidad con los campos antiguos.
    const findLegacy = name =>
      validLinks.find(link => link.name.toLowerCase() === name.toLowerCase())?.url || null

    const profileData = {
      id: true,
      name: clean(form.name) || null,
      headline: clean(form.headline) || null,
      biography: clean(form.biography) || null,
      profile_image_url: imageUrl,
      location: clean(form.location) || null,
      email: clean(form.email) || null,

      social_links: validLinks,

      behance_url: findLegacy('Behance'),
      linkedin_url: findLegacy('LinkedIn'),
      github_url: findLegacy('GitHub'),
      instagram_url: findLegacy('Instagram'),

      skills: clean(skillsInput.value)
        .split(',')
        .map(item => item.trim())
        .filter(Boolean),

      updated_at: new Date().toISOString()
    }

    const { data: existing, error: lookupError } = await supabase
      .from('portfolio_profile')
      .select('id')
      .eq('id', true)
      .maybeSingle()

    if (lookupError) throw lookupError

    const result = existing
      ? await supabase
          .from('portfolio_profile')
          .update(profileData)
          .eq('id', true)
      : await supabase
          .from('portfolio_profile')
          .insert(profileData)

    if (result.error) throw result.error

    const oldPath = getStoragePath(form.profile_image_url)

    if (
      oldPath &&
      (removeCurrentPhoto.value || photoFile.value) &&
      oldPath !== uploadedPath
    ) {
      const { error: cleanupError } = await supabase.storage
        .from('project-images')
        .remove([oldPath])

      if (cleanupError) {
        console.error('No se pudo retirar la fotografía anterior:', cleanupError)
      }
    }

    form.profile_image_url = imageUrl || ''
    photoFile.value = null
    removeCurrentPhoto.value = false

    if (preview.value) URL.revokeObjectURL(preview.value)
    preview.value = ''

    success.value = 'Tu perfil se guardó correctamente.'

  } catch (err) {
    console.error('Error guardando perfil:', err)

    if (uploadedPath) {
      await supabase.storage.from('project-images').remove([uploadedPath])
    }

    error.value = err.message || 'No fue posible guardar tu perfil.'
  } finally {
    saving.value = false
  }
}

onMounted(loadProfile)

onUnmounted(() => {
  if (preview.value) URL.revokeObjectURL(preview.value)
})
</script>

<style scoped>
.profile-page {
  max-width: 1050px;
  margin: auto;
  padding: 42px;
  color: #f1f2f3;
}

.page-header {
  margin-bottom: 32px;
}

.eyebrow {
  color: #35c6d8;
  font-size: 10px;
  letter-spacing: 2px;
  font-weight: bold;
}

.page-header h1 {
  margin: 13px 0 8px;
  font-size: 29px;
}

.page-header p {
  color: #898a90;
  font-size: 12px;
}

.profile-section {
  padding: 28px;
  margin-bottom: 20px;
  background: #18191c;
  border: 1px solid #292a2e;
  border-radius: 9px;
}

.section-heading {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-bottom: 27px;
}

.section-number {
  width: 37px;
  height: 37px;
  display: grid;
  place-items: center;
  border-radius: 7px;
  background: #203b40;
  color: #35c6d8;
  font-size: 12px;
  font-weight: bold;
}

.section-heading h2 {
  font-size: 14px;
  margin-bottom: 5px;
}

.section-heading p {
  color: #898a90;
  font-size: 11px;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 9px;
  margin-bottom: 22px;
}

.field:last-child {
  margin-bottom: 0;
}

.field label {
  color: #d4d5d8;
  font-size: 11px;
  font-weight: 600;
}

.field input,
.field textarea {
  width: 100%;
  box-sizing: border-box;
  padding: 14px;
  background: #202125;
  border: 1px solid #35363b;
  border-radius: 6px;
  color: white;
  font-size: 12px;
  outline: none;
}

.field input:focus,
.field textarea:focus {
  border-color: #35c6d8;
}

.field textarea {
  resize: vertical;
  line-height: 1.7;
}

.field small,
.photo-controls small,
.help-text {
  color: #777981;
  font-size: 10px;
}

.photo-area {
  display: flex;
  align-items: center;
  gap: 25px;
  flex-wrap: wrap;
}

.profile-photo,
.photo-placeholder {
  width: 115px;
  height: 115px;
  border-radius: 10px;
  object-fit: cover;
  background: #203b40;
}

.photo-placeholder {
  display: grid;
  place-items: center;
  color: #35c6d8;
  font-size: 40px;
  font-weight: bold;
}

.photo-controls {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 12px;
}

.upload-button {
  padding: 11px 15px;
  background: #35c6d8;
  color: #11191b;
  border-radius: 5px;
  font-size: 11px;
  font-weight: bold;
  cursor: pointer;
}

.remove-button {
  border: none;
  background: transparent;
  color: #ff8585;
  font-size: 11px;
  cursor: pointer;
}

.social-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.social-item {
  padding: 20px;
  background: #202125;
  border: 1px solid #35363b;
  border-radius: 8px;
}

.social-item-heading {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 18px;
}

.social-number {
  color: #35c6d8;
  font-size: 11px;
}

.social-item-heading strong {
  flex: 1;
  font-size: 12px;
}

.remove-social {
  background: transparent;
  border: none;
  color: #ff8585;
  font-size: 11px;
  cursor: pointer;
}

.add-social-button {
  display: flex;
  align-items: center;
  gap: 9px;
  margin-top: 20px;
  padding: 13px 17px;
  background: #203b40;
  border: 1px solid #35c6d8;
  border-radius: 6px;
  color: #35c6d8;
  font-size: 11px;
  font-weight: bold;
  cursor: pointer;
}

.add-social-button:hover {
  background: #29484d;
}

.add-social-button span {
  font-size: 17px;
}

.help-text {
  margin-top: 13px;
  line-height: 1.6;
}

.actions {
  display: flex;
  justify-content: flex-end;
  padding: 15px 0 40px;
}

.save-button {
  padding: 14px 23px;
  background: #35c6d8;
  color: #11191b;
  border: none;
  border-radius: 6px;
  font-size: 12px;
  font-weight: bold;
  cursor: pointer;
}

.save-button:hover:not(:disabled) {
  background: #83e5ed;
}

.save-button:disabled {
  opacity: .6;
  cursor: wait;
}

.feedback {
  padding: 13px;
  border-radius: 6px;
  font-size: 12px;
  margin: 15px 0;
}

.error {
  background: #422527;
  color: #ffaaaa;
}

.success {
  background: #203c31;
  color: #64ce9b;
}

.loading {
  padding: 60px;
  text-align: center;
  color: #929397;
}

@media(max-width: 650px) {
  .profile-page {
    padding: 25px 17px;
  }

  .profile-section {
    padding: 20px;
  }

  .social-item {
    padding: 15px;
  }
}
</style>
