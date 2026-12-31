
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

      <!-- IDIOMAS -->
      <section class="profile-section">
        <div class="section-heading">
          <span class="section-number">00</span>
          <div>
            <h2>Idiomas del perfil</h2>
            <p>Administra tu información en español e inglés.</p>
          </div>
        </div>

        <div class="language-tabs">
          <button
            type="button"
            :class="{ active: activeTab === 'es' }"
            @click="activeTab = 'es'"
          >
            ES · Español
          </button>

          <button
            type="button"
            :class="{ active: activeTab === 'en' }"
            @click="activeTab = 'en'"
          >
            EN · English
          </button>
        </div>

        <div v-if="activeTab === 'en'" class="translation-notice">
          <strong>English profile</strong>
          <p>
            Las traducciones se guardan independientemente.
            Tu fotografía, nombre, ubicación y habilidades permanecen compartidos.
            Los enlaces tienen nombre, dirección y visibilidad independientes por idioma.
          </p>
        </div>
      </section>

      <!-- ESPAÑOL -->
      <template v-if="activeTab === 'es'">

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
              placeholder="Cuéntales a los visitantes quién eres..."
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
              <p>
                Configura diferentes direcciones para cada idioma.
              </p>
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
                <label>Nombre en español</label>
                <input
                  v-model="link.name"
                  placeholder="LinkedIn, GitHub, YouTube..."
                  maxlength="60"
                />
              </div>

              <div class="field">
                <label>Enlace en español</label>
                <input
                  v-model="link.url"
                  type="url"
                  placeholder="https://..."
                />
              </div>

              <div class="social-language-divider">
                <span>ENGLISH VERSION</span>
                <small>
                  Personaliza el nombre y la dirección que aparecerán en inglés.
                </small>
              </div>

              <div class="field">
                <label>English name</label>
                <input
                  v-model="link.name_en"
                  placeholder="LinkedIn, GitHub, YouTube..."
                  maxlength="60"
                />
              </div>

              <div class="field">
                <label>English URL</label>
                <input
                  v-model="link.url_en"
                  type="url"
                  placeholder="https://..."
                />
                <small>
                  Si lo dejas vacío, se utilizará el enlace en español.
                </small>
              </div>

              <div class="social-visibility">
                <label class="current-checkbox">
                  <input type="checkbox" v-model="link.show_es" />
                  Mostrar en español
                </label>

                <label class="current-checkbox">
                  <input type="checkbox" v-model="link.show_en" />
                  Show in English
                </label>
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
            Puedes utilizar diferentes perfiles para cada idioma.
            Los enlaces desactivados no aparecerán en la página correspondiente.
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
              placeholder="JavaScript, Vue.js, Python, C++, SQL..."
            ></textarea>
            <small>Separa cada habilidad con una coma.</small>
          </div>
        </section>

        <!-- EXPERIENCIA -->
        <section class="profile-section">
          <div class="section-heading">
            <span class="section-number">05</span>
            <div>
              <h2>Experiencia laboral</h2>
              <p>Tu trayectoria profesional. Sin imágenes.</p>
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
                  <h3>{{ job.role || 'Nueva experiencia' }}</h3>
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
                  <input v-model="job.start_date" type="month" />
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
                <input type="checkbox" v-model="job.current" />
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
                  placeholder="Describe tus responsabilidades..."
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
            Las experiencias vacías se omiten en la página pública.
          </p>
        </section>

      </template>

      <!-- INGLÉS -->
      <template v-else>

        <section class="profile-section">
          <div class="section-heading">
            <span class="section-number">01</span>
            <div>
              <h2>Professional presentation</h2>
              <p>Edit your professional headline and biography.</p>
            </div>
          </div>

          <div class="shared-profile">
            <span>SHARED IDENTITY</span>
            <strong>{{ form.name }}</strong>
            <small>{{ form.location }}</small>
          </div>

          <div class="field">
            <label>Professional headline</label>
            <input
              v-model="translations.en.headline"
              maxlength="180"
              placeholder="Multimedia Engineer | Software Developer"
            />
            <small>
              {{ fieldStatus(form.headline, translations.en.headline) }}
            </small>
          </div>

          <div class="field">
            <label>Professional biography</label>
            <textarea
              v-model="translations.en.biography"
              rows="8"
              placeholder="Write your professional biography in English..."
            ></textarea>
            <small>
              {{ fieldStatus(form.biography, translations.en.biography) }}
            </small>
          </div>
        </section>

        <!-- EXPERIENCIAS EN INGLÉS -->
        <section class="profile-section">
          <div class="section-heading">
            <span class="section-number">02</span>
            <div>
              <h2>Work experience translations</h2>
              <p>Translate your professional experience.</p>
            </div>
          </div>

          <div
            v-if="experience.length"
            class="experience-list"
          >
            <article
              v-for="(job, index) in experience"
              :key="job.id"
              class="experience-item"
            >
              <header class="experience-heading">
                <div>
                  <span class="social-number">
                    EXPERIENCE {{ String(index + 1).padStart(2, '0') }}
                  </span>
                  <h3>{{ job.role || 'Professional experience' }}</h3>
                  <p>{{ job.company }}</p>
                </div>

                <span
                  class="translation-badge"
                  :class="{ complete: isExperienceTranslated(job) }"
                >
                  {{ isExperienceTranslated(job) ? 'Translated' : 'Pending' }}
                </span>
              </header>

              <div class="field">
                <label>Job title</label>
                <input
                  v-model="getExperienceTranslation(job.id).role"
                  placeholder="Software Developer"
                />
                <small>
                  {{ fieldStatus(
                    job.role,
                    getExperienceTranslation(job.id).role
                  ) }}
                </small>
              </div>

              <div class="field">
                <label>Company or organization</label>
                <input
                  v-model="getExperienceTranslation(job.id).company"
                  placeholder="Company name"
                />
              </div>

              <div class="field">
                <label>Responsibilities and achievements</label>
                <textarea
                  v-model="getExperienceTranslation(job.id).description"
                  rows="5"
                  placeholder="Describe your responsibilities and achievements..."
                ></textarea>
                <small>
                  {{ fieldStatus(
                    job.description,
                    getExperienceTranslation(job.id).description
                  ) }}
                </small>
              </div>

              <div class="field">
                <label>Work modality</label>
                <select
                  v-model="getExperienceTranslation(job.id).modality"
                >
                  <option value="">Not specified</option>
                  <option value="On-site">On-site</option>
                  <option value="Hybrid">Hybrid</option>
                  <option value="Remote">Remote</option>
                </select>
              </div>

              <div class="field">
                <label>Employment period</label>
                <input
                  v-model="getExperienceTranslation(job.id).period"
                  placeholder="January 2025 – Present"
                />
              </div>

              <div class="shared-information">
                <strong>Shared information</strong>
                <p>
                  Dates, location and technologies remain shared.
                </p>
                <span v-if="job.location">{{ job.location }}</span>
              </div>
            </article>
          </div>

          <div v-else class="empty-experience">
            <h3>No work experience available.</h3>
            <p>Add your experience in the Spanish tab first.</p>
          </div>
        </section>

        <!-- PROGRESO -->
        <section class="profile-section">
          <div class="section-heading">
            <span class="section-number">03</span>
            <div>
              <h2>Translation progress</h2>
              <p>Review your English profile.</p>
            </div>
          </div>

          <div class="progress-track">
            <div
              class="progress-fill"
              :style="{ width: `${translationProgress.percentage}%` }"
            ></div>
          </div>

          <div class="progress-labels">
            <strong>{{ translationProgress.percentage }}% completed</strong>
            <span>
              {{ translationProgress.completed }} /
              {{ translationProgress.total }} fields
            </span>
          </div>

          <p class="help-text">
            Missing translations are indicated as pending.
          </p>
        </section>

      </template>

      <!-- MENSAJES -->
      <p v-if="error" class="feedback error">{{ error }}</p>
      <p v-if="success" class="feedback success">{{ success }}</p>

      <div class="actions">
        <button
          type="submit"
          class="save-button"
          :disabled="saving"
        >
          {{
            saving
              ? 'Guardando...'
              : activeTab === 'en'
                ? 'Save translations →'
                : 'Guardar cambios →'
          }}
        </button>
      </div>

    </form>
  </main>
</template>

<script setup>
import {
  ref,
  reactive,
  computed,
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

const activeTab = ref('es')

const skillsInput = ref('')
const socialLinks = ref([])
const experience = ref([])

const photoFile = ref(null)
const preview = ref('')
const removeCurrentPhoto = ref(false)

const loadedTranslations = ref({})

const form = reactive({
  name: '',
  headline: '',
  biography: '',
  profile_image_url: '',
  location: '',
  email: ''
})

const translations = reactive({
  en: {
    headline: '',
    biography: '',
    work_experience: {}
  }
})

// --------------------------------------------------
// UTILIDADES
// --------------------------------------------------

function clean(value) {
  return String(value ?? '').trim()
}

function deepClone(value) {
  return JSON.parse(JSON.stringify(value))
}

function fieldStatus(original, translation) {
  if (!clean(original)) return 'No original content.'

  return clean(translation)
    ? 'Translation entered.'
    : 'Pending translation.'
}

// Traducciones conocidas.

function translateKnownRole(value) {
  const normalized = clean(value).toLowerCase()

  const dictionary = {
    'ingeniero multimedia': 'Multimedia Engineer',
    'desarrollador de software': 'Software Developer',
    'diseñador ui/ux': 'UI/UX Designer',
    'diseñador ux/ui': 'UX/UI Designer',
    'diseñador de videojuegos': 'Game Designer',
    'desarrollador de videojuegos': 'Game Developer',
    'diseñador gráfico': 'Graphic Designer',
    'programador': 'Programmer',
    'desarrollador web': 'Web Developer'
  }

  return dictionary[normalized] || ''
}

function translateModality(value) {
  const dictionary = {
    'Presencial': 'On-site',
    'Híbrido': 'Hybrid',
    'Remoto': 'Remote'
  }

  return dictionary[value] || ''
}

// --------------------------------------------------
// ENLACES BILINGÜES
// --------------------------------------------------

function createSocial(name = '', url = '', id = '', options = {}) {
  const safeName = name ?? ''
  const safeUrl = url ?? ''

  return {
    id: id || crypto.randomUUID(),
    name: safeName,
    url: safeUrl,
    name_en: options.name_en ?? safeName,
    url_en: options.url_en ?? safeUrl,
    show_es: options.show_es !== false,
    show_en: options.show_en !== false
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

  function validateUrl(value, label, required = false) {
    const url = clean(value)

    if (!url && !required) return ''

    if (!url) {
      throw new Error(`Completa la dirección del enlace "${label}".`)
    }

    let parsed

    try {
      parsed = new URL(url)
    } catch {
      throw new Error(`La dirección de "${label}" no es válida.`)
    }

    if (!['http:', 'https:'].includes(parsed.protocol)) {
      throw new Error(
        `La dirección de "${label}" debe comenzar con https:// o http://.`
      )
    }

    return parsed.href
  }

  for (const link of socialLinks.value) {
    const name = clean(link.name)
    const nameEn = clean(link.name_en) || name
    const url = clean(link.url)
    const urlEn = clean(link.url_en) || url

    if (!name && !url && !clean(link.name_en) && !clean(link.url_en)) {
      continue
    }

    if (!name || !url) {
      throw new Error(
        'Cada enlace necesita nombre y URL en español. Completa ambos o elimina el enlace.'
      )
    }

    const validUrl = validateUrl(url, name, true)
    const validUrlEn = validateUrl(urlEn, nameEn || name)

    if (link.show_en && !nameEn) {
      throw new Error(
        'Añade un nombre en inglés o desactiva su visibilidad en inglés.'
      )
    }

    result.push({
      id: link.id,
      name,
      url: validUrl,
      name_en: nameEn,
      url_en: validUrlEn || validUrl,
      show_es: link.show_es !== false,
      show_en: link.show_en !== false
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

  if (target < 0 || target >= experience.value.length) return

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

      if (!item.period && item.start_date) {
        item.period = item.current
          ? `${item.start_date} – Actualidad`
          : `${item.start_date}${item.end_date ? ` – ${item.end_date}` : ''}`
      }

      return item
    })
    .filter(job => [
      job.role,
      job.company,
      job.period,
      job.location,
      job.modality,
      job.description,
      job.skills
    ].some(Boolean))
}

// --------------------------------------------------
// TRADUCCIONES DE EXPERIENCIA
// --------------------------------------------------

function ensureExperienceTranslation(id) {
  if (!translations.en.work_experience[id]) {
    translations.en.work_experience[id] = {
      role: '',
      company: '',
      description: '',
      modality: '',
      period: ''
    }
  }

  return translations.en.work_experience[id]
}

function getExperienceTranslation(id) {
  return ensureExperienceTranslation(id)
}

function isExperienceTranslated(job) {
  const translation = getExperienceTranslation(job.id)

  const required = [
    ['role', job.role],
    ['company', job.company],
    ['description', job.description]
  ].filter(([, original]) => clean(original))

  if (!required.length) return true

  return required.every(([key]) => clean(translation[key]))
}

// --------------------------------------------------
// PROGRESO
// --------------------------------------------------

const translationProgress = computed(() => {
  const fields = [
    [form.headline, translations.en.headline],
    [form.biography, translations.en.biography]
  ]

  let total = fields.filter(([original]) => clean(original)).length

  let completed = fields.filter(([original, translated]) => {
    return clean(original) && clean(translated)
  }).length

  for (const job of experience.value) {
    const translation = translations.en.work_experience[job.id] || {}

    for (const key of ['role', 'company', 'description']) {
      if (!clean(job[key])) continue

      total++

      if (clean(translation[key])) completed++
    }
  }

  return {
    total,
    completed,
    percentage: total
      ? Math.round(completed / total * 100)
      : 0
  }
})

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

      // Enlaces antiguos y nuevos.
      if (Array.isArray(data.social_links)) {
        socialLinks.value = data.social_links
          .filter(link => link && typeof link === 'object')
          .map(link => createSocial(
            link.name,
            link.url,
            link.id,
            {
              name_en: link.name_en,
              url_en: link.url_en,
              show_es: link.show_es,
              show_en: link.show_en
            }
          ))
      } else {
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

      // Experiencias.
      experience.value = Array.isArray(data.work_experience)
        ? data.work_experience.map(createExperience)
        : []

      // Traducciones existentes.
      const saved =
        data.translations &&
        typeof data.translations === 'object'
          ? deepClone(data.translations)
          : {}

      loadedTranslations.value = saved

      const english = saved.en || {}

      translations.en.headline =
        clean(english.headline) ||
        translateKnownRole(form.headline) ||
        (
          form.headline.includes('Desarrollador de Software')
            ? 'Multimedia Engineer | Software Developer'
            : ''
        )

      translations.en.biography = clean(english.biography)

      // Migración compatible: traducciones antiguas por ID o por índice.
      const savedExperience = english.work_experience

      experience.value.forEach((job, index) => {
        let existing = null

        if (Array.isArray(savedExperience)) {
          existing = savedExperience.find(item => {
            return item.id === job.id
          }) || savedExperience[index]
        } else if (
          savedExperience &&
          typeof savedExperience === 'object'
        ) {
          existing = savedExperience[job.id]
        }

        const legacy = savedExperience?.[String(index)]

        const previous = existing || legacy || {}

        const defaultRole = translateKnownRole(job.role)

        translations.en.work_experience[job.id] = {
          role: clean(previous.role) || defaultRole,
          company: clean(previous.company) || job.company,
          description: clean(previous.description),
          modality: clean(previous.modality) ||
            translateModality(job.modality),
          period: clean(previous.period) ||
            (job.current && job.start_date
              ? `${job.start_date} – Present`
              : '')
        }
      })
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

  return url.slice(index + marker.length).split('?')[0]
}

// --------------------------------------------------
// PREPARAR TRADUCCIONES
// --------------------------------------------------

function buildTranslations() {
  const existing = loadedTranslations.value || {}

  const savedExperience = {}

  for (const job of experience.value) {
    const translation = translations.en.work_experience[job.id]

    if (!translation) continue

    savedExperience[job.id] = {
      role: clean(translation.role),
      company: clean(translation.company),
      description: clean(translation.description),
      modality: clean(translation.modality),
      period: clean(translation.period)
    }
  }

  return {
    ...existing,

    en: {
      ...(existing.en || {}),

      headline: clean(translations.en.headline),
      biography: clean(translations.en.biography),

      work_experience: savedExperience
    }
  }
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
    activeTab.value = 'es'
    error.value = err.message
    return
  }

  if (!await checkAdmin()) {
    error.value =
      'No tienes autorización para guardar estos cambios.'
    return
  }

  saving.value = true

  let uploadedPath = null

  try {
    let imageUrl = removeCurrentPhoto.value
      ? null
      : clean(form.profile_image_url) || null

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

      // Conserva nombres, URL y visibilidad de ambos idiomas.
      social_links: validLinks,

      work_experience: normalizeExperience(),

      // Compatibilidad con las columnas antiguas.
      // Estas direcciones representan la versión española.
      behance_url: legacyUrl('Behance'),
      linkedin_url: legacyUrl('LinkedIn'),
      github_url: legacyUrl('GitHub'),
      instagram_url: legacyUrl('Instagram'),

      skills: clean(skillsInput.value)
        .split(',')
        .map(clean)
        .filter(Boolean),

      translations: buildTranslations(),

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
        console.error('Error eliminando fotografía anterior:', cleanupError)
      }
    }

    form.profile_image_url = imageUrl || ''

    photoFile.value = null
    removeCurrentPhoto.value = false

    if (preview.value) {
      URL.revokeObjectURL(preview.value)
    }

    preview.value = ''

    loadedTranslations.value = buildTranslations()

    success.value = activeTab.value === 'en'
      ? 'English translations saved successfully.'
      : 'Tu perfil se guardó correctamente.'

  } catch (err) {
    console.error('Error guardando perfil:', err)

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

.page-header p,
.section-heading p {
  color: #898a90;
  font-size: 11px;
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

/* IDIOMAS */

.language-tabs {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.language-tabs button {
  min-height: 57px;
  padding: 13px;
  background: #202125;
  border: 1px solid #35363b;
  border-radius: 7px;
  color: #bfc0c3;
  font-size: 12px;
  cursor: pointer;
  transition: .2s;
}

.language-tabs button.active {
  background: #203b40;
  border-color: #35c6d8;
  color: #35c6d8;
}

.translation-notice,
.shared-profile,
.shared-information {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 18px;
  padding: 17px;
  background: #202125;
  border: 1px solid #35363b;
  border-radius: 7px;
}

.translation-notice strong,
.shared-profile > span {
  color: #35c6d8;
  font-size: 10px;
  letter-spacing: 1px;
}

.translation-notice p,
.shared-information p {
  color: #929397;
  font-size: 11px;
  line-height: 1.8;
}

.shared-profile strong {
  font-size: 14px;
}

.shared-profile small,
.shared-information > span {
  color: #929397;
  font-size: 11px;
}

/* CAMPOS */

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

.field input:disabled {
  opacity: .4;
  cursor: not-allowed;
}

.field textarea {
  resize: vertical;
  line-height: 1.7;
}

.field small,
.help-text {
  color: #777981;
  font-size: 10px;
  line-height: 1.7;
}

.field-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px;
}

/* FOTOGRAFÍA */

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

/* ENLACES POR IDIOMA */

.social-language-divider {
  display: flex;
  flex-direction: column;
  gap: 7px;
  margin: 24px 0 18px;
  padding-top: 18px;
  border-top: 1px solid #35363b;
}

.social-language-divider span {
  color: #35c6d8;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 1.5px;
}

.social-language-divider small {
  color: #929397;
  font-size: 10px;
  line-height: 1.6;
}

.social-visibility {
  display: flex;
  flex-wrap: wrap;
  gap: 18px;
  padding: 14px;
  margin-bottom: 20px;
  background: #191a1e;
  border: 1px solid #35363b;
  border-radius: 6px;
}

.social-visibility .current-checkbox {
  margin: 0;
}

/* LISTAS */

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

.experience-heading p {
  margin-top: 6px;
  color: #35c6d8;
  font-size: 11px;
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
}

.translation-badge {
  padding: 7px 10px;
  border-radius: 5px;
  background: #3a3020;
  color: #e5bd7d;
  font-size: 9px;
  white-space: nowrap;
}

.translation-badge.complete {
  background: #203c31;
  color: #64ce9b;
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

/* PROGRESO */

.progress-track {
  height: 7px;
  overflow: hidden;
  border-radius: 20px;
  background: #303136;
}

.progress-fill {
  height: 100%;
  border-radius: inherit;
  background: #35c6d8;
  transition: width .2s;
}

.progress-labels {
  display: flex;
  justify-content: space-between;
  gap: 10px;
  margin-top: 13px;
}

.progress-labels strong {
  color: #35c6d8;
  font-size: 12px;
}

.progress-labels span {
  color: #929397;
  font-size: 10px;
}

.empty-experience {
  padding: 35px;
  border: 1px dashed #414248;
  border-radius: 7px;
  text-align: center;
}

.empty-experience h3 {
  font-size: 14px;
}

.empty-experience p {
  margin-top: 8px;
  color: #929397;
  font-size: 11px;
}

/* GUARDAR */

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

/* RESPONSIVE */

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

  .language-tabs {
    grid-template-columns: 1fr;
  }

  .actions button {
    width: 100%;
  }

  .actions {
    justify-content: stretch;
  }

  .progress-labels {
    flex-direction: column;
  }
}
</style>
