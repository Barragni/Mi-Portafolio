
<template>
  <main class="portfolio">

    <!-- NAVEGACIÓN -->
    <nav class="navbar">
      <RouterLink to="/" class="brand">
        <span class="brand-mark">J.</span>
        <span>PORTFOLIO</span>
      </RouterLink>

      <div class="nav-links">
        <a href="#inicio">Inicio</a>
        <a href="#proyectos">Proyectos</a>

        <a v-if="hasAbout" href="#sobre-mi">
          Sobre mí
        </a>

        <a v-if="experience.length" href="#experiencia">
          Experiencia
        </a>

        <a v-if="hasContact" href="#contacto">
          Contacto
        </a>
      </div>

      <RouterLink to="/login" class="admin-link">
        Administración ↗
      </RouterLink>
    </nav>

    <!-- 01. PRESENTACIÓN PRINCIPAL -->
    <section id="inicio" class="hero">

      <div class="hero-content">
        <span class="eyebrow">
          PORTAFOLIO PROFESIONAL
        </span>

        <h1>
          {{ profile.name || 'Ideas que se convierten' }}
        </h1>

        <h2
          v-if="profile.headline"
          class="hero-headline"
        >
          {{ profile.headline }}
        </h2>

        <p
          v-if="profile.location"
          class="hero-location"
        >
          <span>⌖</span>
          {{ profile.location }}
        </p>

        <div class="hero-actions">
          <a href="#proyectos" class="primary-button">
            Explorar proyectos →
          </a>

          <a
            v-if="hasContact"
            href="#contacto"
            class="secondary-button"
          >
            Contactar ↗
          </a>
        </div>
      </div>

      <div class="hero-decoration">
        <img
          v-if="profile.profile_image_url"
          :src="profile.profile_image_url"
          :alt="profile.name || 'Fotografía de perfil'"
          class="hero-photo"
        />

        <div v-else class="hero-placeholder">
          <div class="decoration-circle"></div>

          <span class="decoration-letter">
            {{ profile.name
              ? profile.name.charAt(0).toUpperCase()
              : 'J.'
            }}
          </span>
        </div>
      </div>

      <div class="hero-bottom">
        <span>PORTAFOLIO INDEPENDIENTE</span>
        <span>{{ profile.location || 'COLOMBIA' }}</span>
      </div>
    </section>

    <!-- 02. PROYECTOS -->
    <section id="proyectos" class="projects-section">

      <div class="section-header">
        <div>
          <span class="eyebrow">TRABAJO SELECCIONADO</span>

          <h2>
            Mis proyectos<span>.</span>
          </h2>

          <p>
            Una selección de trabajos, ideas y experiencias.
          </p>
        </div>

        <span class="project-counter">
          {{ projects.length }} PROYECTOS
        </span>
      </div>

      <div v-if="loadingProjects" class="loading">
        Cargando proyectos...
      </div>

      <div
        v-else-if="projectsError"
        class="loading error"
      >
        No fue posible cargar los proyectos.
      </div>

      <div
        v-else-if="projects.length"
        class="project-grid"
      >
        <RouterLink
          v-for="(project, index) in projects"
          :key="project.id"
          :to="{
            name: 'project-detail',
            params: { slug: project.slug }
          }"
          class="project-card"
        >
          <div class="project-image">
            <img
              v-if="project.cover_image_url"
              :src="project.cover_image_url"
              :alt="project.title"
              loading="lazy"
            />

            <span
              v-if="project.featured"
              class="featured-label"
            >
              DESTACADO
            </span>

            <span class="project-number">
              {{ String(index + 1).padStart(2, '0') }}
            </span>

            <span class="view-project">
              Ver proyecto ↗
            </span>
          </div>

          <div class="project-info">

            <span
              v-if="project.project_year"
              class="project-year"
            >
              {{ project.project_year }}
            </span>

            <h3>{{ project.title }}</h3>

            <p
              v-if="project.role"
              class="project-role"
            >
              {{ project.role }}
            </p>

            <p
              v-if="project.short_description"
              class="project-description"
            >
              {{ project.short_description }}
            </p>

            <p
              v-else-if="project.description"
              class="project-description"
            >
              {{ project.description }}
            </p>

          </div>
        </RouterLink>
      </div>

      <div v-else class="empty-projects">
        <span class="empty-icon">✳</span>

        <h3>Los proyectos están en camino.</h3>

        <p>
          Próximamente encontrarás aquí una selección
          de mis trabajos y experiencias.
        </p>
      </div>
    </section>

    <!-- 03. SOBRE MÍ -->
    <section
      v-if="hasAbout"
      id="sobre-mi"
      class="about-section"
    >
      <div class="about-content">

        <span class="eyebrow">
          PERFIL PROFESIONAL
        </span>

        <h2>
          Sobre mí<span>.</span>
        </h2>

        <!-- BIOGRAFÍA: ÚNICA VEZ EN EL PORTAFOLIO -->
        <p
          v-if="profile.biography"
          class="biography"
        >
          {{ profile.biography }}
        </p>

        <!-- HABILIDADES -->
        <div
          v-if="profile.skills.length"
          class="skills-section"
        >
          <span class="skills-eyebrow">
            CONOCIMIENTOS Y HABILIDADES
          </span>

          <h3>
            Herramientas y tecnologías.
          </h3>

          <div class="skills">
            <span
              v-for="skill in profile.skills"
              :key="skill"
            >
              {{ skill }}
            </span>
          </div>
        </div>

      </div>
    </section>

    <!-- 04. EXPERIENCIA LABORAL -->
    <section
      v-if="experience.length"
      id="experiencia"
      class="career-section"
    >
      <div class="career-header">
        <span class="eyebrow">
          TRAYECTORIA PROFESIONAL
        </span>

        <h2>
          Experiencia laboral<span>.</span>
        </h2>

        <p>
          Mi recorrido profesional, responsabilidades
          y experiencias de trabajo.
        </p>
      </div>

      <div class="career-list">
        <article
          v-for="(job, index) in experience"
          :key="job.id || index"
          class="career-row"
        >
          <div class="career-meta">

            <span v-if="job.period">
              {{ job.period }}
            </span>

            <span v-else-if="job.start_date">
              {{ formatPeriod(job) }}
            </span>

            <span v-if="job.location">
              {{ job.location }}
            </span>

            <span v-if="job.modality">
              {{ job.modality }}
            </span>

          </div>

          <div class="career-body">

            <h3 v-if="job.role">
              {{ job.role }}
            </h3>

            <p
              v-if="job.company"
              class="career-company"
            >
              {{ job.company }}
            </p>

            <p
              v-if="job.description"
              class="career-description"
            >
              {{ job.description }}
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

    <!-- 05. CONTACTO -->
    <section
      v-if="hasContact"
      id="contacto"
      class="contact-section"
    >
      <span class="eyebrow">
        CONTACTO PROFESIONAL
      </span>

      <h2>
        Conectemos<span>.</span>
      </h2>

      <p>
        Puedes encontrarme en las siguientes plataformas
        o comunicarte directamente conmigo.
      </p>

      <div class="contact-grid">

        <a
          v-if="profile.email"
          :href="`mailto:${profile.email}`"
          class="contact-card email-card"
        >
          <span class="contact-label">
            CORREO ELECTRÓNICO
          </span>

          <strong>{{ profile.email }}</strong>

          <span class="contact-action">
            Enviar correo ↗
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
          <span class="contact-label">
            PLATAFORMA PROFESIONAL
          </span>

          <strong>{{ social.name }}</strong>

          <span class="contact-action">
            Visitar perfil ↗
          </span>
        </a>

      </div>
    </section>

    <!-- FOOTER -->
    <footer class="footer">
      <span>
        {{ profile.name || 'J.' }} · PORTFOLIO © {{ currentYear }}
      </span>

      <span>
        DISEÑADO Y DESARROLLADO CON CURIOSIDAD.
      </span>

      <a href="#inicio">
        VOLVER ARRIBA ↑
      </a>
    </footer>

  </main>
</template>

<script setup>
import {
  ref,
  computed,
  onMounted
} from 'vue'

import { supabase } from '../lib/supabase'

// --------------------------------------------------
// ESTADOS
// --------------------------------------------------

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
  behance_url: '',
  linkedin_url: '',
  github_url: '',
  instagram_url: ''
})

function clean(value) {
  return String(value ?? '').trim()
}

// --------------------------------------------------
// ENLACES
// --------------------------------------------------

const socialLinks = computed(() => {
  const savedLinks = Array.isArray(profile.value.social_links)
    ? profile.value.social_links
    : []

  const legacyLinks = [
    {
      name: 'Behance',
      url: profile.value.behance_url
    },
    {
      name: 'LinkedIn',
      url: profile.value.linkedin_url
    },
    {
      name: 'GitHub',
      url: profile.value.github_url
    },
    {
      name: 'Instagram',
      url: profile.value.instagram_url
    }
  ]

  const source = savedLinks.length
    ? savedLinks
    : legacyLinks

  return source
    .filter(link => {
      if (!clean(link?.name) || !clean(link?.url)) {
        return false
      }

      try {
        const url = new URL(link.url)

        return ['http:', 'https:'].includes(url.protocol)
      } catch {
        return false
      }
    })
    .map(link => ({
      ...link,
      name: clean(link.name),
      url: clean(link.url)
    }))
})

// --------------------------------------------------
// EXPERIENCIA
// --------------------------------------------------

const experience = computed(() => {
  if (!Array.isArray(profile.value.work_experience)) {
    return []
  }

  return profile.value.work_experience.filter(job => {
    if (!job || typeof job !== 'object') {
      return false
    }

    return [
      job.role,
      job.company,
      job.description,
      job.period,
      job.start_date,
      job.location,
      job.modality,
      job.skills
    ].some(value => clean(value))
  })
})

// --------------------------------------------------
// VISIBILIDAD DE SECCIONES
// --------------------------------------------------

const hasAbout = computed(() => {
  return Boolean(
    clean(profile.value.biography) ||
    profile.value.skills.length
  )
})

const hasContact = computed(() => {
  return Boolean(
    clean(profile.value.email) ||
    socialLinks.value.length
  )
})

const currentYear = new Date().getFullYear()

// --------------------------------------------------
// HABILIDADES
// --------------------------------------------------

function parseSkills(value) {
  if (Array.isArray(value)) {
    return value.map(clean).filter(Boolean)
  }

  return String(value ?? '')
    .split(',')
    .map(clean)
    .filter(Boolean)
}

// --------------------------------------------------
// FECHAS
// --------------------------------------------------

function formatPeriod(job) {
  const start = clean(job.start_date)

  const end = job.current
    ? 'Actualidad'
    : clean(job.end_date)

  return [start, end].filter(Boolean).join(' – ')
}

// --------------------------------------------------
// CARGAR PROYECTOS
// --------------------------------------------------

async function loadProjects() {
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
        featured
      `)
      .eq('is_published', true)
      .order('sort_order', {
        ascending: true
      })
      .order('created_at', {
        ascending: false
      })

    if (error) throw error

    projects.value = data || []

  } catch (err) {
    console.error('Error cargando proyectos:', err)
    projectsError.value = true

  } finally {
    loadingProjects.value = false
  }
}

// --------------------------------------------------
// CARGAR PERFIL
// --------------------------------------------------

async function loadProfile() {
  const { data, error } = await supabase
    .from('portfolio_profile')
    .select('*')
    .eq('id', true)
    .maybeSingle()

  if (error) {
    console.error('Error cargando perfil:', error)
    return
  }

  if (!data) return

  profile.value = {
    ...profile.value,
    ...data,

    name: clean(data.name),
    headline: clean(data.headline),
    biography: clean(data.biography),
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
      : []
  }
}

// --------------------------------------------------
// INICIALIZACIÓN
// --------------------------------------------------

onMounted(async () => {
  await Promise.all([
    loadProjects(),
    loadProfile()
  ])
})
</script>

<style scoped>
.portfolio {
  min-height: 100vh;
  background: #111214;
  color: #f1f2f3;
  font-family: Arial, Helvetica, sans-serif;
}

/* NAVEGACIÓN */

.navbar {
  min-height: 78px;
  padding: 0 7%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 25px;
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

.admin-link {
  border: 1px solid #35363b;
  padding: 11px 15px;
  border-radius: 5px;
  white-space: nowrap;
}

/* PRESENTACIÓN PRINCIPAL */

.hero {
  position: relative;
  min-height: 590px;
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(230px, 310px);
  align-items: center;
  gap: clamp(35px, 6vw, 90px);
  padding: 75px 8% 105px;
  overflow: hidden;
}

.hero-content {
  position: relative;
  z-index: 2;
  min-width: 0;
  max-width: 850px;
}

.eyebrow {
  color: #35c6d8;
  font-size: 10px;
  letter-spacing: 3px;
  font-weight: bold;
  line-height: 1.7;
}

.hero h1 {
  max-width: 100%;
  margin: 26px 0 16px;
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

/* PROYECTOS */

.projects-section {
  padding: 100px 10%;
  background: #18191c;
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

.skills-section {
  margin-top: 45px;
  padding-top: 30px;
  border-top: 1px solid #292a2e;
}

.skills-eyebrow {
  color: #35c6d8;
  font-size: 9px;
  letter-spacing: 2px;
}

.skills-section h3 {
  margin: 13px 0 20px;
  color: #f1f2f3;
  font-size: 19px;
}

.skills {
  display: flex;
  flex-wrap: wrap;
  gap: 9px;
}

.skills span,
.career-skills span {
  padding: 9px 13px;
  border: 1px solid #35363b;
  border-radius: 20px;
  color: #35c6d8;
  font-size: 10px;
}

/* EXPERIENCIA */

.career-section {
  padding: 90px 10%;
  background: #18191c;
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
.contact-section > p {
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

/* CONTACTO */

.contact-section {
  padding: 100px 10%;
  background: #111214;
}

.contact-section h2 {
  margin-bottom: 15px;
}

.contact-section > p {
  margin-bottom: 32px;
}

.contact-grid {
  display: grid;
  grid-template-columns: repeat(
    auto-fit,
    minmax(min(100%, 245px), 1fr)
  );
  gap: 14px;
}

.contact-card {
  display: flex;
  flex-direction: column;
  gap: 15px;
  min-width: 0;
  padding: 24px;
  border: 1px solid #35363b;
  border-radius: 9px;
  background: #18191c;
  color: #f1f2f3;
  text-decoration: none;
  overflow-wrap: anywhere;
  transition: .2s;
}

.contact-card:hover,
.contact-card:focus-visible {
  border-color: #35c6d8;
  background: #1b2023;
  transform: translateY(-2px);
}

.contact-label {
  color: #929397;
  font-size: 9px;
  letter-spacing: 1.5px;
}

.contact-card strong {
  font-size: 15px;
  line-height: 1.6;
}

.contact-action {
  color: #35c6d8;
  font-size: 11px;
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
  .career-section,
  .contact-section {
    padding-left: 6%;
    padding-right: 6%;
  }
}

@media (max-width: 700px) {
  .navbar {
    min-height: 75px;
    padding: 15px 20px;
    flex-wrap: wrap;
    gap: 16px;
  }

  .nav-links {
    order: 3;
    width: 100%;
    justify-content: flex-start;
    overflow-x: auto;
    padding: 5px 0;
    gap: 20px;
  }

  .nav-links a {
    white-space: nowrap;
  }

  .admin-link {
    margin-left: auto;
  }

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

  .project-image {
    aspect-ratio: 16 / 10;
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

  .career-section,
  .contact-section {
    padding: 70px 25px;
  }

  .career-row {
    grid-template-columns: 1fr;
    gap: 14px;
  }

  .footer {
    padding: 25px;
    flex-direction: column;
    align-items: flex-start;
  }
}

@media (max-width: 390px) {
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
