
<template>
  <main class="profile-page">

    <header class="page-header">
      <div>
        <span class="eyebrow">CONFIGURACIÓN PERSONAL</span>
        <h1>Mi perfil</h1>
        <p>Administra tu identidad y trayectoria profesional.</p>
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
          <input
            v-model="form.name"
            placeholder="Tu nombre completo"
            maxlength="120"
          />
        </div>

        <div class="field">
          <label>Titular profesional</label>
          <input
            v-model="form.headline"
            placeholder="Ingeniero Multimedia | Desarrollador de Software"
            maxlength="180"
          />
        </div>

        <div class="field">
          <label>Biografía profesional</label>
          <textarea
            v-model="form.biography"
            rows="7"
            placeholder="Cuéntales a los visitantes quién eres, qué haces y en qué te especializas..."
          ></textarea>
        </div>

        <div class="field-grid">
          <div class="field">
            <label>Ubicación</label>
            <input
              v-model="form.location"
              placeholder="Cúcuta, Colombia"
            />
          </div>

          <div class="field">
            <label>Correo de contacto</label>
            <input
              v-model="form.email"
              type="email"
              placeholder="correo@ejemplo.com"
            />
          </div>
        </div>
      </section>

      <!-- FOTOGRAFÍA -->
      <section class="profile-section">
        <div class="section-heading">
          <span class="section-number">02</span>
          <div>
            <h2>Fotografía de perfil</h2>
            <p>Imagen que acompañará tu presentación.</p>
          </div>
        </div>

        <div class="photo-area">
          <img
            v-if="preview || form.profile_image_url"
            :src="preview || form.profile_image_url"
            class="profile-photo"
            alt="Fotografía de perfil"
          />

          <div v-else class="photo-placeholder">
            {{ form.name ? form.name.charAt(0).toUpperCase() : 'J.' }}
          </div>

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

      <!-- ENLACES -->
      <section class="profile-section">
        <div class="section-heading">
          <span class="section-number">03</span>
          <div>
            <h2>Enlaces y contacto</h2>
            <p>Agrega todas las plataformas donde quieras mostrar tu trabajo.</p>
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

              <strong>
                {{ link.name || `Nuevo enlace ${index + 1}` }}
              </strong>

              <button
                type="button"
                class="remove-social"
                @click="removeSocial(index)"
              >
                Eliminar ×
              </button>
            </div>

            <div class="field">
              <label>Nombre del sitio</label>
              <input
                v-model="link.name"
                placeholder="Ej. LinkedIn, GitHub, YouTube..."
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
          class="add-button"
          @click="addSocial"
        >
          ＋ Agregar otro enlace
        </button>

        <p class="help-text">
          Los enlaces completamente vacíos se ignoran al guardar.
          Cada enlace necesita nombre y dirección.
        </p>
      </section>

      <!-- HABILIDADES -->
      <section class="profile-section">
        <div class="section-heading">
          <span class="section-number">04</span>
          <div>
            <h2>Habilidades y tecnologías</h2>
            <p>Conocimientos que deseas destacar.</p>
          </div>
        </div>

        <div class="field">
          <label>Habilidades</label>
          <textarea
            v-model="skillsInput"
            rows="3"
            placeholder="JavaScript, Vue.js, Python, C++, SQL, PostgreSQL..."
          ></textarea>

          <small>Separa cada habilidad con una coma.</small>
        </div>
      </section>

      <!-- EXPERIENCIA LABORAL -->
      <section class="profile-section">
        <div class="section-heading">
          <span class="section-number">05</span>
          <div>
            <h2>Experiencia laboral</h2>
            <p>Tu trayectoria profesional. Esta sección no utiliza imágenes.</p>
          </div>
        </div>

        <div class="experience-list">
          <article
            v-for="(job, index) in experience"
            :key="job.id"
            class="experience-item"
          >
            <header class="experience-heading">
              <div>
                <span class="social-number">
                  EXPERIENCIA {{ String(index + 1).padStart(2, '0') }}
                </span>

                <h3>
                  {{ job.role || 'Nueva experiencia' }}
                </h3>
              </div>

              <button
                type="button"
                class="remove-social"
                @click="removeExperience(index)"
              >
                Eliminar ×
              </button>
            </header>

            <div class="field-grid">
              <div class="field">
                <label>Cargo desempeñado</label>
                <input
                  v-model="job.role"
                  placeholder="Desarrollador de software"
                />
              </div>

              <div class="field">
                <label>Empresa u organización</label>
                <input
                  v-model="job.company"
                  placeholder="Nombre de la empresa"
                />
              </div>
            </div>

            <div class="field-grid">
              <div class="field">
                <label>Fecha de inicio</label>
                <input
                  v-model="job.start_date"
                  type="month"
                />
              </div>

              <div class="field">
                <label>Fecha de finalización</label>
                <input
                  v-model="job.end_date"
                  type="month"
                  :disabled="job.current"
                />
              </div>
            </div>

            <label class="current-checkbox">
              <input
                type="checkbox"
                v-model="job.current"
              />
              Actualmente trabajo aquí
            </label>

            <div class="field-grid">
              <div class="field">
                <label>Ubicación</label>
                <input
                  v-model="job.location"
                  placeholder="Cúcuta, Colombia"
                />
              </div>

              <div class="field">
                <label>Modalidad</label>
                <select v-model="job.modality">
                  <option value="">Sin especificar</option>
                  <option value="Presencial">Presencial</option>
                  <option value="Híbrido">Híbrido</option>
                  <option value="Remoto">Remoto</option>
                </select>
              </div>
            </div>

            <div class="field">
              <label>Responsabilidades y logros</label>
              <textarea
                v-model="job.description"
                rows="5"
                placeholder="Describe tus responsabilidades, proyectos y resultados..."
              ></textarea>
            </div>

            <div class="field">
              <label>Tecnologías utilizadas</label>
              <input
                v-model="job.skills"
                placeholder="Python, JavaScript, SQL..."
              />
            </div>

            <div class="experience-order">
              <button
                type="button"
                :disabled="index === 0"
                @click="moveExperience(index, -1)"
              >
                ↑ Subir
              </button>

              <button
                type="button"
                :disabled="index === experience.length - 1"
                @click="moveExperience(index, 1)"
              >
                ↓ Bajar
              </button>
            </div>
          </article>
        </div>

        <button
          type="button"
          class="add-button"
          @click="addExperience"
        >
          ＋ Agregar experiencia laboral
        </button>

        <p class="help-text">
          Las experiencias sin información se omitirán en la página pública.
        </p>
      </section>

      <!-- ESTADO -->
      <p v-if="error" class="feedback error">
        {{ error }}
      </p>

      <p v-if="success" class="feedback success">
        {{ success }}
      </p>

      <div class="actions">
        <button
          type="submit"
          class="save-button"
          :disabled="saving"
        >
          {{ saving ? 'Guardando...' : 'Guardar cambios →' }}
        </button>
      </div>

    </form>
  </main>
</template>

<script setup>
import {
  ref,
  reactive,
  onMounted,
  onUnmounted
} from 'vue'

import { supabase } from '../lib/supabase'

const ADMIN_UID = '1ca7cbcb-f56c-4dce-8afa-2fdb87811ca5'

// --------------------------------------------------
// ESTADOS
// --------------------------------------------------

const loading = ref(true)
const saving = ref(false)

const error = ref('')
const success = ref('')

const skillsInput = ref('')
const socialLinks = ref([])
const experience = ref([])

const photoFile = ref(null)
const preview = ref('')
const removeCurrentPhoto = ref(false)

// --------------------------------------------------
// FORMULARIO
// --------------------------------------------------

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

// --------------------------------------------------
// ENLACES
// --------------------------------------------------

function createSocial(name = '', url = '') {
  return {
    id: crypto.randomUUID(),
    name: name ?? '',
    url: url ?? ''
  }
}

function addSocial() {
  socialLinks.value.push(createSocial())
}

function removeSocial(index) {
  socialLinks.value.splice(index, 1)
}

function normalizeSocialLinks() {
  const result = []

  for (const link of socialLinks.value) {
    const name = clean(link.name)
    const url = clean(link.url)

    if (!name && !url) continue

    if (!name || !url) {
      throw new Error(
        'Completa el nombre y la dirección de cada enlace o elimina su espacio.'
      )
    }

    let parsed

    try {
      parsed = new URL(url)
    } catch {
      throw new Error(
        `La dirección de "${name}" no es válida.`
      )
    }

    if (!['http:', 'https:'].includes(parsed.protocol)) {
      throw new Error(
        `La dirección de "${name}" debe comenzar con https:// o http://.`
      )
    }

    result.push({
      name,
      url: parsed.href
    })
  }

  return result
}

// --------------------------------------------------
// EXPERIENCIA LABORAL
// --------------------------------------------------

function createExperience(job = {}) {
  return {
    id: job.id || crypto.randomUUID(),
    role: clean(job.role),
    company: clean(job.company),
    start_date: clean(job.start_date),
    end_date: clean(job.end_date),
    current: Boolean(job.current),
    period: clean(job.period),
    location: clean(job.location),
    modality: clean(job.modality),
    description: clean(job.description),
    skills: clean(job.skills)
  }
}

function addExperience() {
  experience.value.push(createExperience())
}

function removeExperience(index) {
  experience.value.splice(index, 1)
}

function moveExperience(index, direction) {
  const target = index + direction

  if (target < 0 || target >= experience.value.length) {
    return
  }

  const updated = [...experience.value]
  const [item] = updated.splice(index, 1)

  updated.splice(target, 0, item)
  experience.value = updated
}

function normalizeExperience() {
  return experience.value
    .map(job => {
      const item = createExperience(job)

      if (item.current) {
        item.end_date = ''
      }

      if (!item.period) {
        if (item.start_date) {
          item.period = item.current
            ? `${item.start_date} – Actualidad`
            : `${item.start_date}${item.end_date ? ` – ${item.end_date}` : ''}`
        }
      }

      return item
    })
    .filter(job => {
      return [
        job.role,
        job.company,
        job.period,
        job.location,
        job.modality,
        job.description,
        job.skills
      ].some(Boolean)
    })
}

// --------------------------------------------------
// AUTORIZACIÓN
// --------------------------------------------------

async function checkAdmin() {
  const {
    data: { user },
    error: authError
  } = await supabase.auth.getUser()

  return (
    !authError &&
    Boolean(user) &&
    user.id === ADMIN_UID
  )
}

// --------------------------------------------------
// CARGAR PERFIL
// --------------------------------------------------

async function loadProfile() {
  try {
    if (!await checkAdmin()) {
      throw new Error(
        'No tienes autorización para administrar este perfil.'
      )
    }

    const { data, error: queryError } = await supabase
      .from('portfolio_profile')
      .select('*')
      .eq('id', true)
      .maybeSingle()

    if (queryError) throw queryError

    if (data) {
      Object.keys(form).forEach(key => {
        form[key] = data[key] ?? ''
      })

      skillsInput.value = Array.isArray(data.skills)
        ? data.skills.join(', ')
        : ''

      // Enlaces nuevos.
      if (Array.isArray(data.social_links)) {
        socialLinks.value = data.social_links
          .filter(link => link && typeof link === 'object')
          .map(link => createSocial(link.name, link.url))
      } else {
        // Recuperar enlaces antiguos.
        const legacyLinks = [
          ['Behance', data.behance_url],
          ['LinkedIn', data.linkedin_url],
          ['GitHub', data.github_url],
          ['Instagram', data.instagram_url]
        ]

        socialLinks.value = legacyLinks
          .filter(([, url]) => clean(url))
          .map(([name, url]) => createSocial(name, url))
      }

      // Experiencia.
      experience.value = Array.isArray(data.work_experience)
        ? data.work_experience.map(createExperience)
        : []
    }

  } catch (err) {
    error.value = err.message || 'No fue posible cargar el perfil.'
  } finally {
    loading.value = false
  }
}

// --------------------------------------------------
// FOTOGRAFÍA
// --------------------------------------------------

function selectPhoto(event) {
  const file = event.target.files?.[0]

  if (!file) return

  const validTypes = [
    'image/jpeg',
    'image/png',
    'image/webp'
  ]

  if (
    !validTypes.includes(file.type) ||
    file.size > 10 * 1024 * 1024
  ) {
    error.value =
      'Selecciona una imagen JPG, PNG o WEBP de máximo 10 MB.'

    event.target.value = ''
    return
  }

  if (preview.value) {
    URL.revokeObjectURL(preview.value)
  }

  photoFile.value = file
  preview.value = URL.createObjectURL(file)
  removeCurrentPhoto.value = false
  error.value = ''

  event.target.value = ''
}

function removePhoto() {
  if (preview.value) {
    URL.revokeObjectURL(preview.value)
  }

  preview.value = ''
  photoFile.value = null
  removeCurrentPhoto.value = true
}

// --------------------------------------------------
// STORAGE
// --------------------------------------------------

function getStoragePath(url) {
  if (!url) return null

  const marker = '/project-images/'
  const index = url.indexOf(marker)

  if (index === -1) return null

  return url
    .slice(index + marker.length)
    .split('?')[0]
}

// --------------------------------------------------
// GUARDAR PERFIL
// --------------------------------------------------

async function saveProfile() {
  error.value = ''
  success.value = ''

  let validLinks

  try {
    validLinks = normalizeSocialLinks()
  } catch (err) {
    error.value = err.message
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

    // Subir fotografía nueva.
    if (photoFile.value) {
      const extension = photoFile.value.name
        .split('.')
        .pop()
        .toLowerCase()

      uploadedPath = `profile/${crypto.randomUUID()}.${extension}`

      const { error: uploadError } = await supabase.storage
        .from('project-images')
        .upload(uploadedPath, photoFile.value, {
          contentType: photoFile.value.type,
          upsert: false
        })

      if (uploadError) throw uploadError

      imageUrl = supabase.storage
        .from('project-images')
        .getPublicUrl(uploadedPath)
        .data.publicUrl
    }

    // Mantener compatibilidad con columnas antiguas.
    const legacyUrl = name => {
      return validLinks.find(
        link => link.name.toLowerCase() === name.toLowerCase()
      )?.url || null
    }

    const profileData = {
      id: true,

      name: clean(form.name) || null,
      headline: clean(form.headline) || null,
      biography: clean(form.biography) || null,
      profile_image_url: imageUrl,
      location: clean(form.location) || null,
      email: clean(form.email) || null,

      social_links: validLinks,

      work_experience: normalizeExperience(),

      behance_url: legacyUrl('Behance'),
      linkedin_url: legacyUrl('LinkedIn'),
      github_url: legacyUrl('GitHub'),
      instagram_url: legacyUrl('Instagram'),

      skills: clean(skillsInput.value)
        .split(',')
        .map(item => clean(item))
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

    // Eliminar foto anterior solo después de guardar.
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
        console.error(
          'No se pudo eliminar la fotografía anterior:',
          cleanupError
        )
      }
    }

    form.profile_image_url = imageUrl || ''

    photoFile.value = null
    removeCurrentPhoto.value = false

    if (preview.value) {
      URL.revokeObjectURL(preview.value)
    }

    preview.value = ''

    success.value = 'Tu perfil se guardó correctamente.'

  } catch (err) {
    console.error('Error guardando perfil:', err)

    // Limpiar solo la fotografía recién subida
    // si el guardado de la información falla.
    if (uploadedPath) {
      await supabase.storage
        .from('project-images')
        .remove([uploadedPath])
    }

    error.value =
      err.message || 'No fue posible guardar tu perfil.'

  } finally {
    saving.value = false
  }
}

// --------------------------------------------------
// INICIALIZACIÓN
// --------------------------------------------------

onMounted(loadProfile)

onUnmounted(() => {
  if (preview.value) {
    URL.revokeObjectURL(preview.value)
  }
})
</script>

<style scoped>
.profile-page {
  width: 100%;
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
  line-height: 1.7;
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
  flex-shrink: 0;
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
  line-height: 1.6;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 9px;
  margin-bottom: 22px;
  min-width: 0;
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
.field textarea,
.field select {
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
.field textarea:focus,
.field select:focus {
  border-color: #35c6d8;
}

.field textarea {
  resize: vertical;
  line-height: 1.7;
}

.field small {
  color: #777981;
  font-size: 10px;
  line-height: 1.6;
}

.field-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px;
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
  border-radius: 12px;
  object-fit: cover;
}

.photo-placeholder {
  display: grid;
  place-items: center;
  background: #203b40;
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

.remove-button,
.remove-social {
  border: none;
  background: transparent;
  color: #ff8585;
  font-size: 11px;
  cursor: pointer;
}

.social-list,
.experience-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.social-item,
.experience-item {
  padding: 21px;
  background: #202125;
  border: 1px solid #35363b;
  border-radius: 8px;
}

.social-item-heading,
.experience-heading {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 20px;
}

.social-number {
  color: #35c6d8;
  font-size: 11px;
  letter-spacing: 1px;
}

.social-item-heading strong {
  flex: 1;
  font-size: 12px;
}

.experience-heading {
  justify-content: space-between;
  align-items: flex-start;
}

.experience-heading h3 {
  margin-top: 7px;
  font-size: 17px;
}

.current-checkbox {
  display: flex;
  align-items: center;
  gap: 9px;
  margin: 0 0 20px;
  color: #bfc0c3;
  font-size: 11px;
  cursor: pointer;
}

.current-checkbox input {
  accent-color: #35c6d8;
}

.experience-order {
  display: flex;
  gap: 9px;
  flex-wrap: wrap;
}

.experience-order button {
  padding: 9px 13px;
  background: transparent;
  border: 1px solid #414248;
  border-radius: 5px;
  color: #bfc0c3;
  font-size: 10px;
  cursor: pointer;
}

.experience-order button:disabled {
  opacity: .3;
  cursor: default;
}

.add-button {
  display: inline-flex;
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

.add-button:hover {
  background: #29484d;
}

.help-text {
  margin-top: 13px;
  color: #777981;
  font-size: 10px;
  line-height: 1.7;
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
  line-height: 1.6;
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

@media (max-width: 650px) {
  .profile-page {
    padding: 25px 17px;
  }

  .profile-section {
    padding: 20px;
  }

  .social-item,
  .experience-item {
    padding: 15px;
  }

  .field-grid {
    grid-template-columns: 1fr;
    gap: 0;
  }

  .actions button {
    width: 100%;
  }

  .actions {
    justify-content: stretch;
  }
}
</style>
