
<template>
  <main class="portfolio">

    <!-- NAVEGACIÓN -->
    <nav class="navbar">
      <RouterLink :to="{ name: homeRoute }" class="brand">
        <span class="brand-mark">J.</span>
        <span>PORTFOLIO</span>
      </RouterLink>

      <div class="nav-links">
        <a href="#inicio">{{ t('navigation.home') }}</a>
        <a href="#proyectos">{{ t('navigation.projects') }}</a>
        <a v-if="hasAbout" href="#sobre-mi">
          {{ t('navigation.about') }}
        </a>
        <a v-if="experience.length" href="#experiencia">
          {{ t('navigation.experience') }}
        </a>
        <a v-if="hasContact" href="#contacto">
          {{ t('navigation.contact') }}
        </a>
      </div>

      <div class="nav-actions">
        <LanguageSwitcher />
        <RouterLink to="/login" class="admin-link">
          {{ t('navigation.administration') }} ↗
        </RouterLink>
      </div>
    </nav>

    <!-- PRESENTACIÓN -->
    <section id="inicio" class="hero">
      <div class="hero-content">

        <!-- SOLO SE RENDERIZA UNA ETIQUETA -->
        <span
          v-if="!isEnglish"
          class="hero-eyebrow"
        >
          PORTAFOLIO PROFESIONAL
        </span>

        <span
          v-else
          class="hero-eyebrow"
        >
          PROFESSIONAL PORTFOLIO
        </span>

        <h1>{{ profile.name || 'J.' }}</h1>

        <h2 class="hero-headline">
          {{ translatedProfile.headline }}
        </h2>

        <p v-if="profile.location" class="hero-location">
          <span>⌖</span>
          {{ profile.location }}
        </p>

        <div class="hero-actions">
          <a href="#proyectos" class="primary-button">
            {{ t('hero.explore') }} →
          </a>

          <a
            v-if="hasContact"
            href="#contacto"
            class="secondary-button"
          >
            {{ t('hero.contact') }} ↗
          </a>
        </div>
      </div>

      <div class="hero-decoration">
        <img
          v-if="profile.profile_image_url"
          :src="profile.profile_image_url"
          :alt="profile.name || 'Profile photo'"
          class="hero-photo"
        />

        <div v-else class="hero-placeholder">
          <div class="decoration-circle"></div>
          <span class="decoration-letter">
            {{ profile.name ? profile.name.charAt(0).toUpperCase() : 'J.' }}
          </span>
        </div>
      </div>

      <div class="hero-bottom">
        <span>{{ t('common.portfolio') }}</span>
        <span>{{ profile.location || 'COLOMBIA' }}</span>
      </div>
    </section>

    <!-- TECNOLOGÍAS: AHORA ENTRE PRESENTACIÓN Y PROYECTOS -->
    <section
      v-if="profile.skills.length"
      id="tecnologias"
      class="technologies-section"
    >
      <div class="technologies-heading">
        <div>
          <span class="eyebrow">
            {{ isEnglish ? 'TOOLS & EXPERTISE' : 'CONOCIMIENTOS Y HERRAMIENTAS' }}
          </span>

          <h2>
            {{ isEnglish ? 'Technologies I use' : 'Tecnologías que utilizo' }}<span>.</span>
          </h2>
        </div>

        <span class="technology-count">
          {{ String(profile.skills.length).padStart(2, '0') }}
          {{ isEnglish ? 'SKILLS' : 'TECNOLOGÍAS' }}
        </span>
      </div>

      <div class="technology-list">
        <span
          v-for="(skill, index) in profile.skills"
          :key="`${skill}-${index}`"
          class="technology-item"
        >
          <span class="technology-dot"></span>
          {{ skill }}
        </span>
      </div>
    </section>

    <!-- PROYECTOS -->
    <section id="proyectos" class="projects-section">
      <div class="section-header">
        <div>
          <span class="eyebrow">
            {{ t('projects.eyebrow') }}
          </span>

          <h2>{{ t('projects.title') }}<span>.</span></h2>
          <p>{{ t('projects.description') }}</p>
        </div>

        <span class="project-counter">
          {{ projects.length }}
          {{ isEnglish ? 'PROJECTS' : 'PROYECTOS' }}
        </span>
      </div>

      <div v-if="loadingProjects" class="loading">
        {{ t('common.loading') }}
      </div>

      <div v-else-if="projectsError" class="loading error">
        {{ isEnglish
          ? 'Unable to load projects.'
          : 'No fue posible cargar los proyectos.'
        }}
      </div>

      <div v-else-if="projects.length" class="project-grid">
        <RouterLink
          v-for="(project, index) in projects"
          :key="project.id"
          :to="{
            name: projectRoute,
            params: { slug: project.slug }
          }"
          class="project-card"
        >
          <div class="project-image">
            <img
              v-if="project.cover_image_url"
              :src="project.cover_image_url"
              :alt="project.displayTitle"
              loading="lazy"
            />

            <span v-if="project.featured" class="featured-label">
              {{ t('projects.featured') }}
            </span>

            <span class="project-number">
              {{ String(index + 1).padStart(2, '0') }}
            </span>

            <span class="view-project">
              {{ t('projects.view') }} ↗
            </span>
          </div>

          <div class="project-info">
            <span v-if="project.project_year" class="project-year">
              {{ project.project_year }}
            </span>

            <h3>{{ project.displayTitle }}</h3>

            <p v-if="project.displayRole" class="project-role">
              {{ project.displayRole }}
            </p>

            <p v-if="project.displayDescription" class="project-description">
              {{ project.displayDescription }}
            </p>
          </div>
        </RouterLink>
      </div>

      <div v-else class="empty-projects">
        <span class="empty-icon">✳</span>
        <h3>{{ t('projects.empty') }}</h3>
        <p>{{ t('projects.emptyDescription') }}</p>
      </div>
    </section>

    <!-- SOBRE MÍ: SOLO BIOGRAFÍA -->
    <section
      v-if="hasAbout"
      id="sobre-mi"
      class="about-section"
    >
      <div class="about-content">
        <span class="eyebrow">
          {{ t('about.eyebrow') }}
        </span>

        <h2>{{ t('about.title') }}<span>.</span></h2>

        <p
          v-if="translatedProfile.biography"
          class="biography"
        >
          {{ translatedProfile.biography }}
        </p>
      </div>
    </section>

    <!-- EXPERIENCIA -->
    <section
      v-if="experience.length"
      id="experiencia"
      class="career-section"
    >
      <div class="career-header">
        <span class="eyebrow">
          {{ t('experience.eyebrow') }}
        </span>

        <h2>{{ t('experience.title') }}<span>.</span></h2>
        <p>{{ t('experience.description') }}</p>
      </div>

      <div class="career-list">
        <article
          v-for="(job, index) in experience"
          :key="job.id || index"
          class="career-row"
        >
          <div class="career-meta">
            <span v-if="job.displayPeriod">
              {{ job.displayPeriod }}
            </span>

            <span v-else-if="job.start_date">
              {{ formatPeriod(job) }}
            </span>

            <span v-if="job.location">
              {{ job.location }}
            </span>

            <span v-if="job.displayModality">
              {{ job.displayModality }}
            </span>
          </div>

          <div class="career-body">
            <h3 v-if="job.displayRole">
              {{ job.displayRole }}
            </h3>

            <p v-if="job.displayCompany" class="career-company">
              {{ job.displayCompany }}
            </p>

            <p v-if="job.displayDescription" class="career-description">
              {{ job.displayDescription }}
            </p>

            <div
              v-if="parseSkills(job.skills).length"
              class="career-skills"
            >
              <span
                v-for="skill in parseSkills(job.skills)"
                :key="skill"
              >
                {{ skill }}
              </span>
            </div>
          </div>
        </article>
      </div>
    </section>

    <!-- CONTACTO -->
    <section
      v-if="hasContact"
      id="contacto"
      class="contact-section"
    >
      <div class="contact-heading">
        <span class="eyebrow">
          {{ t('contact.eyebrow') }}
        </span>

        <h2>{{ t('contact.title') }}<span>.</span></h2>
        <p>{{ t('contact.description') }}</p>
      </div>

      <div class="contact-grid">
        <a
          v-if="profile.email"
          :href="`mailto:${profile.email}`"
          class="contact-card"
        >
          <div class="contact-card-top">
            <span class="contact-icon">✉</span>
            <span class="contact-label">
              {{ t('contact.email') }}
            </span>
          </div>

          <strong class="contact-value">
            {{ profile.email }}
          </strong>

          <span class="contact-action">
            {{ t('contact.sendEmail') }}
            <span>↗</span>
          </span>
        </a>

        <a
          v-for="(social, index) in socialLinks"
          :key="social.id || index"
          :href="social.url"
          target="_blank"
          rel="noopener noreferrer"
          class="contact-card"
        >
          <div class="contact-card-top">
            <span class="contact-icon">
              {{ getSocialIcon(social.name) }}
            </span>

            <span class="contact-label">
              {{ t('contact.platform') }}
            </span>
          </div>

          <strong class="contact-value">
            {{ social.name }}
          </strong>

          <span class="contact-action">
            {{ t('contact.visit') }}
            <span>↗</span>
          </span>
        </a>
      </div>
    </section>

    <!-- FOOTER -->
    <footer class="footer">
      <span>
        {{ profile.name || 'J.' }} · PORTFOLIO © {{ currentYear }}
      </span>

      <span>{{ t('common.footer') }}</span>

      <a href="#inicio">
        {{ t('common.backToTop') }} ↑
      </a>
    </footer>

  </main>
</template>

<script setup>
import {
  ref,
  computed,
  onMounted,
  onUnmounted,
  watch
} from 'vue'

import { useI18n } from 'vue-i18n'
import { useRoute } from 'vue-router'

import { supabase } from '../lib/supabase'
import LanguageSwitcher from '../components/LanguageSwitcher.vue'

// ==================================================
// IDIOMA
// ==================================================

const { t } = useI18n()
const route = useRoute()

// La ruta determina el idioma.
// No depende de la carga del perfil ni de traducciones.
const isEnglish = computed(() => {
  return route.name === 'home-en' ||
    route.name === 'project-detail-en'
})

const homeRoute = computed(() =>
  isEnglish.value ? 'home-en' : 'home-es'
)

const projectRoute = computed(() =>
  isEnglish.value ? 'project-detail-en' : 'project-detail-es'
)

// ==================================================
// ESTADOS
// ==================================================

const projects = ref([])
const loadingProjects = ref(true)
const projectsError = ref(false)

const profile = ref({
  name: '',
  headline: '',
  biography: '',
  profile_image_url: '',
  location: '',
  email: '',
  social_links: [],
  skills: [],
  work_experience: [],
  translations: {},
  behance_url: '',
  linkedin_url: '',
  github_url: '',
  instagram_url: ''
})

const loadingProfile = ref(true)
const profileError = ref(false)

const currentYear = new Date().getFullYear()

let profileRequest = 0
let projectsRequest = 0

// ==================================================
// UTILIDADES
// ==================================================

function clean(value) {
  return String(value ?? '').trim()
}

function safeObject(value) {
  return value && typeof value === 'object' && !Array.isArray(value)
    ? value
    : {}
}

function getSocialIcon(name) {
  const value = clean(name).toLowerCase()

  if (value.includes('linkedin')) return 'in'
  if (value.includes('github')) return '</>'
  if (value.includes('behance')) return 'Bē'
  if (value.includes('instagram')) return '◎'
  if (value.includes('youtube')) return '▶'
  if (value.includes('artstation')) return 'A'

  return '↗'
}

// ==================================================
// PERFIL
// ==================================================

const translatedProfile = computed(() => {
  const translation = safeObject(profile.value.translations?.en)

  return {
    headline: isEnglish.value
      ? clean(translation.headline) || 'Multimedia Engineer'
      : clean(profile.value.headline) || 'Ingeniero Multimedia',

    biography: isEnglish.value
      ? clean(translation.biography)
      : clean(profile.value.biography)
  }
})

// ==================================================
// ENLACES
// ==================================================

const socialLinks = computed(() => {
  const savedLinks = Array.isArray(profile.value.social_links)
    ? profile.value.social_links
    : []

  const legacyLinks = [
    { name: 'Behance', url: profile.value.behance_url },
    { name: 'LinkedIn', url: profile.value.linkedin_url },
    { name: 'GitHub', url: profile.value.github_url },
    { name: 'Instagram', url: profile.value.instagram_url }
  ]

  const source = savedLinks.length ? savedLinks : legacyLinks

  return source.filter(link => {
    if (!clean(link?.name) || !clean(link?.url)) return false

    try {
      const url = new URL(link.url)
      return ['http:', 'https:'].includes(url.protocol)
    } catch {
      return false
    }
  })
})

// ==================================================
// EXPERIENCIA
// ==================================================

const experience = computed(() => {
  const jobs = profile.value.work_experience

  if (!Array.isArray(jobs)) return []

  const savedTranslations =
    profile.value.translations?.en?.work_experience

  return jobs
    .map((job, index) => {
      if (!job || typeof job !== 'object') return null

      const translation = Array.isArray(savedTranslations)
        ? savedTranslations.find(item =>
            (job.id && item.id === job.id) ||
            item.index === index
          ) || {}
        : safeObject(savedTranslations)[job.id] || {}

      return {
        ...job,

        displayRole: isEnglish.value
          ? clean(translation.role)
          : clean(job.role),

        displayCompany: isEnglish.value
          ? clean(translation.company)
          : clean(job.company),

        displayDescription: isEnglish.value
          ? clean(translation.description)
          : clean(job.description),

        displayModality: isEnglish.value
          ? clean(translation.modality)
          : clean(job.modality),

        displayPeriod: isEnglish.value
          ? clean(translation.period)
          : clean(job.period)
      }
    })
    .filter(job => {
      if (!job) return false

      return [
        job.displayRole,
        job.displayCompany,
        job.displayDescription,
        job.displayPeriod,
        job.start_date,
        job.location,
        job.displayModality,
        job.skills
      ].some(value => clean(value))
    })
})

// ==================================================
// VISIBILIDAD
// ==================================================

const hasAbout = computed(() =>
  Boolean(translatedProfile.value.biography)
)

const hasContact = computed(() =>
  Boolean(clean(profile.value.email) || socialLinks.value.length)
)

// ==================================================
// HABILIDADES
// ==================================================

function parseSkills(value) {
  if (Array.isArray(value)) {
    return value.map(clean).filter(Boolean)
  }

  return String(value ?? '')
    .split(',')
    .map(clean)
    .filter(Boolean)
}

// ==================================================
// FECHAS
// ==================================================

function formatPeriod(job) {
  const start = clean(job.start_date)

  const end = job.current
    ? (isEnglish.value ? 'Present' : 'Actualidad')
    : clean(job.end_date)

  return [start, end].filter(Boolean).join(' – ')
}

// ==================================================
// PROYECTOS
// ==================================================

function translatedProject(project) {
  const translation = safeObject(
    project.translations?.[isEnglish.value ? 'en' : 'es']
  )

  return {
    ...project,

    displayTitle: isEnglish.value
      ? clean(translation.title)
      : clean(project.title),

    displayRole: isEnglish.value
      ? clean(translation.role)
      : clean(project.role),

    displayDescription: isEnglish.value
      ? clean(translation.short_description) ||
        clean(translation.description)
      : clean(project.short_description) ||
        clean(project.description)
  }
}

// ==================================================
// CARGAR PROYECTOS
// ==================================================

async function loadProjects() {
  const requestId = ++projectsRequest

  loadingProjects.value = true
  projectsError.value = false

  try {
    const { data, error } = await supabase
      .from('projects')
      .select(`
        id,
        title,
        slug,
        short_description,
        description,
        role,
        project_year,
        cover_image_url,
        featured,
        translations
      `)
      .eq('is_published', true)
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false })

    if (error) throw error
    if (requestId !== projectsRequest) return

    projects.value = (data || []).map(translatedProject)

  } catch (err) {
    if (requestId !== projectsRequest) return

    console.error('Error cargando proyectos:', err)
    projectsError.value = true

  } finally {
    if (requestId === projectsRequest) {
      loadingProjects.value = false
    }
  }
}

// ==================================================
// CARGAR PERFIL
// ==================================================

async function loadProfile() {
  const requestId = ++profileRequest

  loadingProfile.value = true
  profileError.value = false

  try {
    const { data, error } = await supabase
      .from('portfolio_profile')
      .select('*')
      .eq('id', true)
      .maybeSingle()

    if (error) throw error
    if (requestId !== profileRequest) return

    if (!data) return

    profile.value = {
      ...data,

      name: clean(data.name),
      headline: clean(data.headline),
      biography: clean(data.biography),
      profile_image_url: clean(data.profile_image_url),
      location: clean(data.location),
      email: clean(data.email),

      skills: Array.isArray(data.skills)
        ? data.skills.map(clean).filter(Boolean)
        : [],

      social_links: Array.isArray(data.social_links)
        ? data.social_links
        : [],

      work_experience: Array.isArray(data.work_experience)
        ? data.work_experience
        : [],

      translations: safeObject(data.translations)
    }

  } catch (err) {
    if (requestId !== profileRequest) return

    console.error('Error cargando perfil:', err)
    profileError.value = true

  } finally {
    if (requestId === profileRequest) {
      loadingProfile.value = false
    }
  }
}

// ==================================================
// ACTUALIZACIÓN DE IDIOMA
// ==================================================

watch(
  isEnglish,
  () => {
    projects.value = projects.value.map(translatedProject)
  },
  { flush: 'sync' }
)

// ==================================================
// INICIALIZACIÓN
// ==================================================

onMounted(async () => {
  document.documentElement.lang = isEnglish.value ? 'en' : 'es'

  await Promise.all([
    loadProfile(),
    loadProjects()
  ])
})

onUnmounted(() => {
  profileRequest++
  projectsRequest++
})
</script>

<style scoped>
/* BASE */

.portfolio {
  width: 100%;
  min-height: 100vh;
  overflow-x: clip;
  background: #111214;
  color: #f1f2f3;
  font-family: Arial, Helvetica, sans-serif;
}

.eyebrow {
  display: block;
  color: #35c6d8;
  font-size: 10px;
  letter-spacing: 3px;
  font-weight: 700;
  line-height: 1.7;
}

/* NAVEGACIÓN */

.navbar {
  min-height: 78px;
  padding: 0 7%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
  border-bottom: 1px solid #292a2e;
}

.brand {
  display: flex;
  align-items: center;
  gap: 11px;
  color: #f1f2f3;
  text-decoration: none;
  font-size: 10px;
  letter-spacing: 3px;
  font-weight: bold;
  flex-shrink: 0;
}

.brand-mark {
  width: 36px;
  height: 36px;
  display: grid;
  place-items: center;
  background: #35c6d8;
  color: #11191b;
  border-radius: 7px;
  font-size: 19px;
}

.nav-links {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 25px;
}

.nav-links a,
.admin-link {
  color: #929397;
  text-decoration: none;
  font-size: 11px;
  transition: color .2s;
}

.nav-links a:hover,
.admin-link:hover {
  color: #35c6d8;
}

.nav-actions {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-shrink: 0;
}

.admin-link {
  border: 1px solid #35363b;
  padding: 11px 15px;
  border-radius: 5px;
  white-space: nowrap;
}

/* PRESENTACIÓN */

.hero {
  position: relative;
  min-height: 590px;
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(230px, 310px);
  align-items: center;
  gap: clamp(35px, 6vw, 90px);
  padding: 75px 8% 105px;
  overflow: hidden;
  box-sizing: border-box;
}

.hero-content {
  position: relative;
  z-index: 2;
  min-width: 0;
  max-width: 850px;
}

.hero-eyebrow {
  display: block;
  min-height: 17px;
  margin-bottom: 26px;
  color: #35c6d8;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 3px;
  line-height: 1.7;
}

.hero h1 {
  max-width: 100%;
  margin: 0 0 16px;
  font-size: clamp(38px, 5vw, 70px);
  line-height: 1.08;
  letter-spacing: -2.8px;
  font-weight: 700;
  overflow-wrap: anywhere;
}

.hero-headline {
  max-width: 700px;
  margin: 0 0 24px;
  color: #35c6d8;
  font-size: clamp(25px, 3.4vw, 44px);
  line-height: 1.2;
  letter-spacing: -1.2px;
  overflow-wrap: anywhere;
}

.hero-location {
  color: #929397;
  font-size: 13px;
  line-height: 1.9;
}

.hero-location span {
  color: #35c6d8;
}

.hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 30px;
}

.primary-button,
.secondary-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 14px 19px;
  border-radius: 5px;
  font-size: 11px;
  font-weight: bold;
  text-decoration: none;
  transition: .2s;
}

.primary-button {
  background: #35c6d8;
  color: #11191b;
}

.primary-button:hover {
  background: #83e5ed;
  transform: translateY(-2px);
}

.secondary-button {
  border: 1px solid #414248;
  color: #eeeeef;
}

.secondary-button:hover {
  border-color: #35c6d8;
  color: #35c6d8;
}

.hero-decoration {
  position: relative;
  width: 100%;
  max-width: 310px;
  aspect-ratio: 1;
  justify-self: end;
  display: grid;
  place-items: center;
  min-width: 0;
}

.hero-photo {
  width: 100%;
  height: 100%;
  display: block;
  object-fit: cover;
  object-position: center;
  border: 1px solid #35c6d8;
  border-radius: 50%;
  box-shadow: 0 0 70px #35c6d815;
}

.hero-placeholder {
  position: relative;
  width: 100%;
  aspect-ratio: 1;
  display: grid;
  place-items: center;
}

.decoration-circle {
  position: absolute;
  inset: 0;
  border: 1px solid #35c6d855;
  border-radius: 50%;
}

.decoration-letter {
  color: #35c6d822;
  font-size: clamp(90px, 12vw, 150px);
  font-weight: bold;
}

.hero-bottom {
  position: absolute;
  bottom: 27px;
  left: 8%;
  right: 8%;
  display: flex;
  justify-content: space-between;
  gap: 15px;
  color: #66686e;
  font-size: 9px;
  letter-spacing: 2px;
}

/* TECNOLOGÍAS */

.technologies-section {
  padding: 58px 10% 65px;
  background: #18191c;
  border-top: 1px solid #292a2e;
  border-bottom: 1px solid #292a2e;
}

.technologies-heading {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  gap: 20px;
  margin-bottom: 28px;
}

.technologies-heading h2 {
  margin-top: 12px;
  font-size: clamp(25px, 3vw, 34px);
  letter-spacing: -1px;
}

.technologies-heading h2 span {
  color: #35c6d8;
}

.technology-count {
  color: #777981;
  font-size: 9px;
  letter-spacing: 2px;
  white-space: nowrap;
}

.technology-list {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.technology-item {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  padding: 11px 15px;
  border: 1px solid #35363b;
  border-radius: 6px;
  background: #202125;
  color: #d8d9dc;
  font-size: 11px;
  transition: .2s;
}

.technology-item:hover {
  border-color: #35c6d8;
  color: #35c6d8;
  transform: translateY(-2px);
}

.technology-dot {
  width: 6px;
  height: 6px;
  flex: 0 0 6px;
  border-radius: 50%;
  background: #35c6d8;
}

/* PROYECTOS */

.projects-section {
  padding: 100px 10%;
  background: #111214;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  gap: 20px;
  margin-bottom: 45px;
}

.section-header h2 {
  margin: 18px 0 12px;
  font-size: clamp(34px, 4vw, 46px);
  letter-spacing: -2px;
}

.section-header h2 span,
.career-header h2 span,
.contact-section h2 span,
.about-content h2 span {
  color: #35c6d8;
}

.section-header p {
  color: #929397;
  font-size: 13px;
  line-height: 1.7;
}

.project-counter {
  color: #35c6d8;
  font-size: 10px;
  letter-spacing: 2px;
  white-space: nowrap;
}

.project-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 42px 25px;
  align-items: start;
}

.project-card {
  display: block;
  min-width: 0;
  color: inherit;
  text-decoration: none;
}

.project-image {
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 10;
  overflow: hidden;
  background: #202125;
  border-radius: 8px;
}

.project-image img {
  width: 100%;
  height: 100%;
  display: block;
  object-fit: cover;
  transition: transform .5s;
}

.project-card:hover .project-image img {
  transform: scale(1.04);
}

.featured-label,
.project-number {
  position: absolute;
  padding: 8px 11px;
  font-size: 9px;
  letter-spacing: 1px;
}

.featured-label {
  top: 15px;
  left: 15px;
  background: #35c6d8;
  color: #11191b;
}

.project-number {
  bottom: 15px;
  right: 15px;
  background: #111214cc;
  color: white;
}

.view-project {
  position: absolute;
  top: 15px;
  right: 15px;
  padding: 10px 13px;
  background: #35c6d8;
  color: #11191b;
  border-radius: 5px;
  font-size: 10px;
  font-weight: bold;
  opacity: 0;
  transform: translateY(5px);
  transition: .2s;
}

.project-card:hover .view-project,
.project-card:focus-visible .view-project {
  opacity: 1;
  transform: translateY(0);
}

.project-info {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  padding: 20px 2px 5px;
}

.project-year {
  margin-bottom: 11px;
  color: #35c6d8;
  font-size: 11px;
}

.project-info h3 {
  width: 100%;
  margin: 0;
  color: #f1f2f3;
  font-size: clamp(19px, 2vw, 23px);
  line-height: 1.35;
  overflow-wrap: anywhere;
}

.project-role {
  width: 100%;
  margin-top: 10px;
  color: #35c6d8;
  font-size: 11px;
  line-height: 1.7;
  overflow-wrap: anywhere;
}

.project-description {
  width: 100%;
  margin-top: 13px;
  color: #929397;
  font-size: 13px;
  line-height: 1.85;
  overflow-wrap: anywhere;
}

.empty-projects {
  min-height: 260px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: 15px;
  text-align: center;
}

.empty-icon {
  color: #35c6d8;
  font-size: 40px;
}

.empty-projects h3 {
  font-size: 18px;
}

.empty-projects p {
  max-width: 350px;
  color: #929397;
  font-size: 12px;
  line-height: 1.7;
}

.loading {
  min-height: 240px;
  display: grid;
  place-items: center;
  color: #929397;
}

.error {
  color: #ff8585;
}

/* SOBRE MÍ */

.about-section {
  padding: 105px 12%;
  background: #18191c;
}

.about-content {
  max-width: 950px;
  margin: auto;
}

.about-content h2 {
  margin: 20px 0 28px;
  font-size: clamp(36px, 5vw, 58px);
  letter-spacing: -2px;
}

.biography {
  max-width: 850px;
  color: #b0b1b6;
  font-size: 15px;
  line-height: 2;
  white-space: pre-line;
  overflow-wrap: anywhere;
}

/* EXPERIENCIA */

.career-section {
  padding: 90px 10%;
  background: #111214;
}

.career-header {
  margin-bottom: 35px;
}

.career-header h2,
.contact-section h2 {
  margin: 16px 0;
  font-size: clamp(32px, 4vw, 48px);
  letter-spacing: -1.5px;
}

.career-header > p,
.contact-heading > p {
  color: #929397;
  font-size: 13px;
  line-height: 1.8;
}

.career-list {
  max-width: 1050px;
}

.career-row {
  display: grid;
  grid-template-columns: minmax(150px, 1fr) minmax(0, 3fr);
  gap: 35px;
  padding: 30px 0;
  border-top: 1px solid #35363b;
}

.career-meta {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 9px;
  color: #aeb3ba;
  font-size: 11px;
  line-height: 1.6;
}

.career-body {
  min-width: 0;
}

.career-body h3 {
  margin: 0 0 8px;
  font-size: 22px;
}

.career-company {
  margin-bottom: 15px;
  color: #35c6d8;
  font-size: 13px;
}

.career-description {
  color: #b6bac1;
  font-size: 13px;
  line-height: 1.9;
  white-space: pre-line;
}

.career-skills {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 18px;
}

.career-skills span {
  padding: 8px 12px;
  border: 1px solid #35363b;
  border-radius: 20px;
  color: #35c6d8;
  font-size: 10px;
}

/* CONTACTO */

.contact-section {
  width: 100%;
  min-width: 0;
  padding: 100px 8%;
  background: #18191c;
}

.contact-heading {
  max-width: 760px;
  margin-bottom: 38px;
}

.contact-section h2 {
  margin-bottom: 15px;
}

.contact-section h2 span {
  color: #35c6d8;
}

.contact-heading > p {
  max-width: 680px;
}

.contact-grid {
  width: 100%;
  min-width: 0;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 18px;
}

.contact-card {
  min-width: 0;
  min-height: 190px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 22px;
  padding: 25px;
  border: 1px solid #303238;
  border-radius: 9px;
  background: linear-gradient(145deg, #202125, #18191c);
  color: #f1f2f3;
  text-decoration: none;
  transition: .25s;
}

.contact-card:hover,
.contact-card:focus-visible {
  border-color: #35c6d8;
  background: #1c2427;
  transform: translateY(-4px);
  outline: none;
}

.contact-card-top {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.contact-icon {
  width: 37px;
  height: 37px;
  flex: 0 0 37px;
  display: grid;
  place-items: center;
  border-radius: 7px;
  background: #203b40;
  color: #35c6d8;
  font-size: 15px;
  font-weight: 700;
}

.contact-label {
  min-width: 0;
  color: #929397;
  font-size: 9px;
  letter-spacing: 1.5px;
  line-height: 1.6;
}

.contact-value {
  display: block;
  width: 100%;
  min-width: 0;
  color: #f1f2f3;
  font-size: clamp(13px, 1.2vw, 16px);
  line-height: 1.6;
  overflow-wrap: anywhere;
  word-break: break-word;
}

.contact-action {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding-top: 14px;
  border-top: 1px solid #303238;
  color: #35c6d8;
  font-size: 11px;
  font-weight: 600;
}

.contact-action span {
  font-size: 15px;
  transition: transform .2s;
}

.contact-card:hover .contact-action span {
  transform: translate(3px, -3px);
}

/* FOOTER */

.footer {
  padding: 30px 8%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 15px;
  flex-wrap: wrap;
  border-top: 1px solid #292a2e;
  color: #777981;
  font-size: 9px;
  letter-spacing: 1px;
}

.footer a {
  color: #35c6d8;
  text-decoration: none;
}

/* RESPONSIVE */

@media (max-width: 1050px) {
  .hero {
    grid-template-columns: minmax(0, 1fr) 240px;
    gap: 35px;
    padding-left: 6%;
    padding-right: 6%;
  }

  .hero h1 {
    font-size: clamp(37px, 5vw, 55px);
  }

  .hero-decoration {
    max-width: 240px;
  }

  .projects-section,
  .career-section {
    padding-left: 6%;
    padding-right: 6%;
  }

  .navbar {
    padding-left: 4%;
    padding-right: 4%;
    gap: 12px;
  }

  .nav-links {
    gap: 15px;
  }

  .contact-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 850px) {
  .navbar {
    flex-wrap: wrap;
    padding: 15px 5%;
  }

  .nav-links {
    order: 3;
    width: 100%;
    justify-content: flex-start;
    overflow-x: auto;
    padding: 5px 0;
  }

  .nav-actions {
    margin-left: auto;
  }
}

@media (max-width: 700px) {
  .hero {
    min-height: auto;
    display: flex;
    flex-direction: column;
    align-items: stretch;
    gap: 30px;
    padding: 65px 25px 90px;
  }

  .hero h1 {
    max-width: 100%;
    font-size: clamp(37px, 9vw, 55px);
    letter-spacing: -1.8px;
  }

  .hero-headline {
    font-size: clamp(24px, 6vw, 34px);
  }

  .hero-decoration {
    width: 170px;
    max-width: 170px;
    align-self: center;
    justify-self: center;
  }

  .hero-bottom {
    left: 25px;
    right: 25px;
    bottom: 25px;
    font-size: 7px;
  }

  .technologies-section {
    padding: 55px 22px;
  }

  .technologies-heading {
    align-items: flex-start;
    flex-direction: column;
  }

  .projects-section {
    padding: 75px 22px;
  }

  .section-header {
    align-items: flex-start;
    flex-direction: column;
  }

  .section-header h2 {
    font-size: 36px;
  }

  .project-grid {
    grid-template-columns: 1fr;
    gap: 28px;
  }

  .project-info {
    padding-top: 16px;
  }

  .project-info h3 {
    font-size: 21px;
  }

  .view-project {
    opacity: 1;
    transform: none;
  }

  .about-section {
    padding: 75px 25px;
  }

  .career-section {
    padding: 70px 25px;
  }

  .career-row {
    grid-template-columns: 1fr;
    gap: 14px;
  }

  .contact-section {
    padding: 75px 22px;
  }

  .contact-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
  }

  .contact-card {
    min-height: 175px;
    padding: 18px;
  }

  .footer {
    padding: 25px;
    flex-direction: column;
    align-items: flex-start;
  }
}

@media (max-width: 480px) {
  .contact-grid {
    grid-template-columns: minmax(0, 1fr);
  }

  .contact-card {
    min-height: 155px;
  }

  .hero {
    padding-left: 19px;
    padding-right: 19px;
  }

  .hero h1 {
    font-size: 36px;
  }

  .hero-bottom {
    left: 19px;
    right: 19px;
  }

  .projects-section {
    padding-left: 18px;
    padding-right: 18px;
  }
}
</style>
