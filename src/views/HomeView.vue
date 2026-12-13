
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
        <a href="#sobre-mi">Sobre mí</a>
        <a href="#contacto">Contacto</a>
      </div>

      <RouterLink to="/login" class="admin-link">
        Administración ↗
      </RouterLink>
    </nav>

    <!-- INICIO -->
    <section id="inicio" class="hero">

      <div class="hero-content">
        <span class="eyebrow">
          PORTAFOLIO PERSONAL · {{ profile.name || '2026' }}
        </span>

        <h1>
          {{ heroTitle }}
          <span>{{ heroHighlight }}</span>
        </h1>

        <p>
          {{ profile.headline || 'Un espacio donde reúno mis proyectos, procesos creativos y experiencias profesionales.' }}
        </p>

        <div class="hero-actions">
          <a href="#proyectos" class="primary-button">
            Explorar proyectos →
          </a>

          <a href="#sobre-mi" class="secondary-button">
            Conóceme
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

        <template v-else>
          <div class="decoration-circle"></div>
          <div class="decoration-letter">J.</div>
        </template>

        <span>CREATIVITY / TECHNOLOGY / DESIGN</span>
      </div>

      <div class="hero-bottom">
        <span>PORTAFOLIO INDEPENDIENTE</span>
        <span>{{ profile.location || 'COLOMBIA' }}</span>
      </div>

    </section>

    <!-- PROYECTOS -->
    <section id="proyectos" class="projects-section">

      <div class="section-header">
        <div>
          <span class="eyebrow">TRABAJO SELECCIONADO</span>
          <h2>Mis proyectos<span>.</span></h2>
          <p>Una selección de trabajos, ideas y experiencias.</p>
        </div>

        <span class="project-counter">
          {{ filteredProjects.length }} PROYECTOS
        </span>
      </div>

      <div class="filters">
        <button
          :class="{ selected: activeCategory === 'Todos' }"
          @click="activeCategory = 'Todos'"
        >
          Todos
        </button>

        <button
          v-for="category in categories"
          :key="category"
          :class="{ selected: activeCategory === category }"
          @click="activeCategory = category"
        >
          {{ category }}
        </button>
      </div>

      <div v-if="loadingProjects" class="loading">
        Cargando proyectos...
      </div>

      <div v-else-if="projectsError" class="loading error">
        No fue posible cargar los proyectos.
      </div>

      <div v-else-if="filteredProjects.length" class="project-grid">

        <RouterLink
          v-for="(project, index) in filteredProjects"
          :key="project.id"
          :to="{ name: 'project-detail', params: { slug: project.slug } }"
          class="project-card"
        >
          <div class="project-image">
            <img
              :src="project.cover_image_url"
              :alt="project.title"
              loading="lazy"
            />

            <span v-if="project.featured" class="featured-label">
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
            <div class="project-meta">
              <span>{{ project.category || 'Proyecto' }}</span>
              <span>{{ project.project_year || '' }}</span>
            </div>

            <h3>{{ project.title }}</h3>

            <p>
              {{ project.short_description || project.description || 'Proyecto de mi portafolio.' }}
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

    <!-- SOBRE MÍ -->
    <section id="sobre-mi" class="about-section">

      <div class="about-image">
        <img
          v-if="profile.profile_image_url"
          :src="profile.profile_image_url"
          :alt="profile.name || 'Fotografía personal'"
          loading="lazy"
        />

        <div v-else class="about-placeholder">
          J.
        </div>
      </div>

      <div class="about-content">
        <span class="eyebrow">UN POCO SOBRE MÍ</span>

        <h2>
          {{ profile.name || 'Sobre mí' }}
          <span>.</span>
        </h2>

        <h3 v-if="profile.headline">
          {{ profile.headline }}
        </h3>

        <p>
          {{ profile.biography || 'Aquí encontrarás una presentación personal, mi trayectoria, intereses y las experiencias que han dado forma a mi trabajo.' }}
        </p>

        <div v-if="profile.skills?.length" class="skills">
          <span v-for="skill in profile.skills" :key="skill">
            {{ skill }}
          </span>
        </div>

        <p v-if="profile.location" class="location">
          <span>⌖</span> {{ profile.location }}
        </p>
      </div>

    </section>

    <!-- REDES SOCIALES -->
    <section
      v-if="socialLinks.length"
      class="social-section"
    >
      <span class="eyebrow">ENCUÉNTRAME EN</span>

      <div class="social-links">
        <a
          v-for="social in socialLinks"
          :key="social.name"
          :href="social.url"
          target="_blank"
          rel="noopener noreferrer"
        >
          {{ social.name }} ↗
        </a>
      </div>
    </section>

    <!-- CONTACTO -->
    <section id="contacto" class="contact-section">
      <span class="eyebrow">HABLEMOS</span>

      <h2>¿Tienes algo en mente?</h2>

      <p>
        Estoy abierto a nuevas ideas, colaboraciones
        y oportunidades profesionales.
      </p>

      <a
        v-if="profile.email"
        :href="`mailto:${profile.email}`"
        class="primary-button"
      >
        Escríbeme →
      </a>

      <span v-else class="contact-placeholder">
        Próximamente, un espacio para conectar.
      </span>
    </section>

    <!-- FOOTER -->
    <footer class="footer">
      <span>{{ profile.name || 'J.' }} · PORTFOLIO © 2026</span>
      <span>DISEÑADO Y DESARROLLADO CON CURIOSIDAD.</span>
      <a href="#inicio">VOLVER ARRIBA ↑</a>
    </footer>

  </main>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { supabase } from '../lib/supabase'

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
  behance_url: '',
  linkedin_url: '',
  github_url: '',
  instagram_url: '',
  skills: []
})

const activeCategory = ref('Todos')

const heroTitle = 'Ideas que se convierten'
const heroHighlight = 'en experiencias.'

const categories = computed(() => {
  return [...new Set(
    projects.value
      .map(project => project.category)
      .filter(Boolean)
  )].sort()
})

const filteredProjects = computed(() => {
  if (activeCategory.value === 'Todos') {
    return projects.value
  }

  return projects.value.filter(
    project => project.category === activeCategory.value
  )
})

const socialLinks = computed(() => {
  const links = [
    { name: 'Behance', url: profile.value.behance_url },
    { name: 'LinkedIn', url: profile.value.linkedin_url },
    { name: 'GitHub', url: profile.value.github_url },
    { name: 'Instagram', url: profile.value.instagram_url }
  ]

  return links.filter(link => link.url)
})

async function loadProjects() {
  loadingProjects.value = true
  projectsError.value = false

  const { data, error } = await supabase
    .from('projects')
    .select(`
      id,
      title,
      slug,
      short_description,
      description,
      category,
      project_year,
      cover_image_url,
      featured
    `)
    .eq('is_published', true)
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error cargando proyectos:', error)
    projectsError.value = true
    loadingProjects.value = false
    return
  }

  projects.value = data || []
  loadingProjects.value = false
}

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

  if (data) {
    profile.value = {
      ...profile.value,
      ...data
    }
  }
}

onMounted(async () => {
  await Promise.all([
    loadProjects(),
    loadProfile()
  ])
})
</script>

<style scoped>
.portfolio {
  background: #111214;
  color: #f1f2f3;
  font-family: Arial, Helvetica, sans-serif;
}

.navbar {
  height: 82px;
  padding: 0 7%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid #292a2e;
}

.brand {
  display: flex;
  align-items: center;
  gap: 11px;
  text-decoration: none;
  font-size: 10px;
  letter-spacing: 3px;
  font-weight: bold;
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
  gap: 35px;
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
}

.hero {
  min-height: 620px;
  position: relative;
  display: flex;
  align-items: center;
  padding: 70px 10%;
  overflow: hidden;
}

.hero-content {
  position: relative;
  z-index: 2;
  max-width: 740px;
}

.eyebrow {
  color: #35c6d8;
  font-size: 10px;
  letter-spacing: 3px;
  font-weight: bold;
}

.hero h1 {
  margin: 28px 0;
  font-size: clamp(42px, 6vw, 76px);
  line-height: 1.08;
  letter-spacing: -3px;
  font-weight: 600;
}

.hero h1 span,
.about-content h2 span {
  display: block;
  color: #35c6d8;
}

.hero-content > p {
  max-width: 490px;
  color: #929397;
  line-height: 1.8;
  font-size: 14px;
}

.hero-actions {
  display: flex;
  gap: 15px;
  margin-top: 35px;
}

.primary-button,
.secondary-button {
  display: inline-block;
  padding: 15px 21px;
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
}

.hero-decoration {
  position: absolute;
  right: 12%;
  top: 50%;
  transform: translateY(-50%);
  width: 350px;
  height: 350px;
  display: grid;
  place-items: center;
}

.decoration-circle {
  position: absolute;
  width: 290px;
  height: 290px;
  border: 1px solid #35c6d855;
  border-radius: 50%;
  box-shadow: 0 0 100px #35c6d811;
}

.decoration-letter {
  font-size: 170px;
  font-weight: bold;
  color: #35c6d822;
}

.hero-photo {
  width: 290px;
  height: 290px;
  border-radius: 50%;
  object-fit: cover;
  border: 1px solid #35c6d8;
}

.hero-decoration > span {
  position: absolute;
  bottom: -5px;
  color: #777981;
  font-size: 8px;
  letter-spacing: 3px;
  white-space: nowrap;
}

.hero-bottom {
  position: absolute;
  bottom: 30px;
  left: 10%;
  right: 10%;
  display: flex;
  justify-content: space-between;
  color: #66686e;
  font-size: 9px;
  letter-spacing: 2px;
}

.projects-section {
  padding: 110px 10%;
  background: #18191c;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  gap: 20px;
}

.section-header h2 {
  margin: 18px 0 12px;
  font-size: 42px;
  letter-spacing: -2px;
}

.section-header h2 span {
  color: #35c6d8;
}

.section-header p {
  color: #929397;
  font-size: 13px;
}

.project-counter {
  color: #35c6d8;
  font-size: 10px;
  letter-spacing: 2px;
}

.filters {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin: 40px 0;
}

.filters button {
  padding: 10px 17px;
  background: transparent;
  border: 1px solid #35363b;
  border-radius: 30px;
  color: #929397;
  font-size: 11px;
  cursor: pointer;
}

.filters button.selected,
.filters button:hover {
  background: #203b40;
  border-color: #35c6d8;
  color: #35c6d8;
}

.project-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 40px 25px;
}

.project-card {
  display: block;
  min-width: 0;
  color: inherit;
  text-decoration: none;
  cursor: pointer;
}

.project-image {
  height: 330px;
  position: relative;
  overflow: hidden;
  background: #202125;
  border-radius: 7px;
}

.project-image img {
  width: 100%;
  height: 100%;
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
  right: 15px;
  top: 15px;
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
  padding: 19px 2px;
}

.project-meta {
  display: flex;
  justify-content: space-between;
  color: #35c6d8;
  font-size: 10px;
  margin-bottom: 12px;
}

.project-info h3 {
  font-size: 20px;
  margin-bottom: 10px;
}

.project-info p {
  color: #929397;
  font-size: 12px;
  line-height: 1.7;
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
  color: #929397;
  font-size: 12px;
  max-width: 350px;
  line-height: 1.7;
}

.loading {
  min-height: 260px;
  display: grid;
  place-items: center;
  color: #929397;
}

.error {
  color: #ff8585;
}

.about-section {
  padding: 120px 12%;
  display: grid;
  grid-template-columns: minmax(200px, 0.8fr) 1.2fr;
  align-items: center;
  gap: 75px;
}

.about-image img,
.about-placeholder {
  width: 100%;
  max-width: 330px;
  aspect-ratio: 1;
  border-radius: 9px;
  object-fit: cover;
}

.about-placeholder {
  display: grid;
  place-items: center;
  background: #18191c;
  border: 1px solid #35c6d855;
  color: #35c6d8;
  font-size: 110px;
  font-weight: bold;
}

.about-content h2 {
  margin: 22px 0;
  font-size: clamp(35px, 5vw, 58px);
  letter-spacing: -2px;
}

.about-content h3 {
  color: #35c6d8;
  font-size: 15px;
  margin-bottom: 18px;
}

.about-content > p {
  color: #929397;
  line-height: 1.9;
  font-size: 14px;
  white-space: pre-line;
}

.skills {
  display: flex;
  flex-wrap: wrap;
  gap: 9px;
  margin-top: 25px;
}

.skills span {
  padding: 9px 12px;
  border: 1px solid #35363b;
  border-radius: 20px;
  color: #35c6d8;
  font-size: 10px;
}

.about-content .location {
  margin-top: 24px;
  font-size: 11px;
}

.location span {
  color: #35c6d8;
}

.social-section {
  padding: 65px 12%;
  background: #18191c;
}

.social-links {
  display: flex;
  flex-wrap: wrap;
  gap: 30px;
  margin-top: 25px;
}

.social-links a {
  color: #d0d0d0;
  font-size: 13px;
  text-decoration: none;
}

.social-links a:hover {
  color: #35c6d8;
}

.contact-section {
  padding: 100px 20px;
  background: #18191c;
  text-align: center;
}

.contact-section h2 {
  margin: 23px 0 15px;
  font-size: 37px;
}

.contact-section p {
  margin-bottom: 30px;
  color: #929397;
  font-size: 13px;
}

.contact-placeholder {
  color: #777981;
  font-size: 12px;
}

.footer {
  padding: 30px 8%;
  display: flex;
  justify-content: space-between;
  gap: 15px;
  flex-wrap: wrap;
  color: #777981;
  font-size: 9px;
  letter-spacing: 1px;
}

.footer a {
  color: #35c6d8;
  text-decoration: none;
}

@media(max-width: 800px) {
  .nav-links {
    gap: 15px;
  }

  .hero-decoration {
    opacity: .25;
    right: -100px;
  }

  .project-image {
    height: 260px;
  }

  .about-section {
    gap: 35px;
    padding: 85px 8%;
  }
}

@media(max-width: 600px) {
  .navbar {
    height: auto;
    min-height: 75px;
    padding: 15px 20px;
    flex-wrap: wrap;
    gap: 15px;
  }

  .nav-links {
    order: 3;
    width: 100%;
    justify-content: space-between;
    gap: 8px;
  }

  .nav-links a {
    font-size: 10px;
  }

  .admin-link {
    font-size: 9px;
  }

  .hero {
    min-height: 550px;
    padding: 60px 25px;
  }

  .hero h1 {
    letter-spacing: -2px;
  }

  .hero-bottom {
    left: 25px;
    right: 25px;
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
    font-size: 35px;
  }

  .project-grid {
    grid-template-columns: 1fr;
  }

  .project-image {
    height: 270px;
  }

  .about-section {
    grid-template-columns: 1fr;
    padding: 75px 25px;
  }

  .about-image img,
  .about-placeholder {
    max-width: 260px;
    margin: auto;
  }

  .contact-section h2 {
    font-size: 29px;
  }
}
</style>
