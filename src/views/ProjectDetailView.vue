
<template>
  <main class="detail-page">

    <!-- NAVEGACIÓN -->
    <nav class="detail-nav">
      <RouterLink to="/" class="brand">
        <span class="brand-mark">J.</span>
        <span>PORTFOLIO</span>
      </RouterLink>

      <RouterLink to="/#proyectos" class="back-link">
        ← Volver a proyectos
      </RouterLink>
    </nav>

    <!-- ESTADOS -->
    <div v-if="loading" class="state-message">
      Cargando proyecto...
    </div>

    <div v-else-if="error" class="state-message">
      <h2>Proyecto no disponible</h2>
      <p>{{ error }}</p>

      <RouterLink to="/" class="back-button">
        Volver al portafolio
      </RouterLink>
    </div>

    <!-- PROYECTO -->
    <template v-else-if="project">

      <!-- PORTADA -->
      <header
        class="project-hero"
        :class="{ 'hero-no-cover': !project.cover_image_url }"
      >
        <div class="hero-content">
          <h1>{{ project.title }}</h1>

          <p v-if="displayDescription">
            {{ displayDescription }}
          </p>

          <div
            v-if="project.project_year || project.role"
            class="project-meta"
          >
            <span v-if="project.project_year">
              {{ project.project_year }}
            </span>

            <span v-if="project.role">
              {{ project.role }}
            </span>
          </div>
        </div>

        <div
          v-if="project.cover_image_url"
          class="hero-cover"
        >
          <img
            :src="project.cover_image_url"
            :alt="project.title"
          />
        </div>
      </header>

      <!-- INFORMACIÓN GENERAL -->
      <section
        v-if="hasOverview"
        class="project-content"
      >
        <div v-if="displayLongDescription" class="description-section">
          <span class="eyebrow">SOBRE EL PROYECTO</span>

          <h2>
            Una mirada al proceso<span>.</span>
          </h2>

          <p class="description">
            {{ displayLongDescription }}
          </p>
        </div>

        <aside
          v-if="
            project.role ||
            project.project_year ||
            project.tools.length ||
            project.project_url
          "
          class="project-information"
        >
          <div v-if="project.role" class="info-item">
            <span>MI PARTICIPACIÓN</span>
            <strong>{{ project.role }}</strong>
          </div>

          <div v-if="project.project_year" class="info-item">
            <span>AÑO</span>
            <strong>{{ project.project_year }}</strong>
          </div>

          <div v-if="project.tools.length" class="info-item">
            <span>HERRAMIENTAS</span>

            <div class="tools">
              <span
                v-for="tool in project.tools"
                :key="tool"
              >
                {{ tool }}
              </span>
            </div>
          </div>

          <a
            v-if="safeExternalUrl"
            :href="safeExternalUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="external-link"
          >
            Ver proyecto externo ↗
          </a>
        </aside>
      </section>

      <!-- CONTENIDO NARRATIVO -->
      <section
        v-if="hasContentBlocks"
        class="dynamic-content-section"
      >
        <ProjectContentRenderer
          :model-value="project.content_blocks"
        />
      </section>

      <!-- GALERÍA ANTIGUA -->
      <section
        v-if="!hasContentBlocks && project.gallery_urls.length"
        class="gallery-section"
      >
        <div class="section-heading">
          <span class="eyebrow">GALERÍA</span>

          <h2>
            Detalles del proyecto<span>.</span>
          </h2>
        </div>

        <div class="gallery">
          <img
            v-for="(image, index) in project.gallery_urls"
            :key="image"
            :src="image"
            :alt="`${project.title} - imagen ${index + 1}`"
            loading="lazy"
          />
        </div>
      </section>

      <!-- VIDEO ANTIGUO -->
      <section
        v-if="!hasContentBlocks && legacyVideo"
        class="video-section"
      >
        <h2>
          En movimiento<span>.</span>
        </h2>

        <div class="video-container">
          <iframe
            v-if="legacyVideo.type === 'embed'"
            :src="legacyVideo.url"
            title="Video del proyecto"
            allowfullscreen
          ></iframe>

          <video
            v-else
            :src="legacyVideo.url"
            controls
            playsinline
            preload="metadata"
          ></video>
        </div>
      </section>

      <!-- FINAL DEL PROYECTO -->
      <section class="detail-contact">
        <span class="eyebrow">FIN DEL PROYECTO</span>

        <h2>
          Gracias por explorar mi trabajo.
        </h2>

        <button
          type="button"
          class="back-button explore-button"
          @click="exploreMoreProjects"
        >
          ← Explorar más proyectos
        </button>
      </section>

    </template>

    <!-- FOOTER -->
    <footer class="footer">
      <span>J. PORTFOLIO © 2026</span>

      <span>
        DISEÑADO Y DESARROLLADO CON CURIOSIDAD.
      </span>
    </footer>

  </main>
</template>

<script setup>
import {
  ref,
  computed,
  onMounted,
  watch,
  nextTick
} from 'vue'

import {
  useRoute,
  useRouter
} from 'vue-router'

import { supabase } from '../lib/supabase'

import ProjectContentRenderer from '../components/project-builder/ProjectContentRenderer.vue'

// --------------------------------------------------
// CONFIGURACIÓN
// --------------------------------------------------

const route = useRoute()
const router = useRouter()

// --------------------------------------------------
// ESTADOS
// --------------------------------------------------

const project = ref(null)
const loading = ref(true)
const error = ref('')

// --------------------------------------------------
// INFORMACIÓN DEL PROYECTO
// --------------------------------------------------

const displayDescription = computed(() => {
  return (
    cleanText(project.value?.short_description) ||
    cleanText(project.value?.description)
  )
})

const displayLongDescription = computed(() => {
  return cleanText(project.value?.description)
})

const hasContentBlocks = computed(() => {
  return (
    Array.isArray(project.value?.content_blocks?.blocks) &&
    project.value.content_blocks.blocks.length > 0
  )
})

const hasOverview = computed(() => {
  return Boolean(
    displayLongDescription.value ||
    project.value?.role ||
    project.value?.project_year ||
    project.value?.tools?.length ||
    project.value?.project_url
  )
})

const safeExternalUrl = computed(() => {
  return safeUrl(project.value?.project_url)
})

const legacyVideo = computed(() => {
  return videoSource(project.value?.video_url)
})

// --------------------------------------------------
// UTILIDADES
// --------------------------------------------------

function cleanText(value) {
  return String(value ?? '').trim()
}

function safeUrl(value) {
  if (!cleanText(value)) return ''

  try {
    const url = new URL(value)

    return ['http:', 'https:'].includes(url.protocol)
      ? url.href
      : ''
  } catch {
    return ''
  }
}

// --------------------------------------------------
// VIDEOS
// --------------------------------------------------

function videoSource(value) {
  const safe = safeUrl(value)

  if (!safe) return null

  try {
    const url = new URL(safe)

    if (
      ['youtu.be', 'www.youtu.be'].includes(url.hostname)
    ) {
      const id = url.pathname
        .split('/')
        .filter(Boolean)[0]

      return id
        ? {
            type: 'embed',
            url: `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}`
          }
        : null
    }

    if (
      ['youtube.com', 'www.youtube.com'].includes(url.hostname)
    ) {
      const id = url.searchParams.get('v')

      if (id) {
        return {
          type: 'embed',
          url: `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}`
        }
      }

      if (url.pathname.startsWith('/embed/')) {
        return {
          type: 'embed',
          url: safe
        }
      }
    }

    if (
      ['vimeo.com', 'www.vimeo.com'].includes(url.hostname)
    ) {
      const id = url.pathname
        .split('/')
        .filter(Boolean)[0]

      return /^\d+$/.test(id)
        ? {
            type: 'embed',
            url: `https://player.vimeo.com/video/${id}`
          }
        : null
    }

    if (/\.(mp4|webm|ogg)$/i.test(url.pathname)) {
      return {
        type: 'file',
        url: safe
      }
    }

    return null

  } catch {
    return null
  }
}

// --------------------------------------------------
// CARGAR PROYECTO
// --------------------------------------------------

async function loadProject() {
  loading.value = true
  error.value = ''
  project.value = null

  try {
    const {
      data,
      error: queryError
    } = await supabase
      .from('projects')
      .select('*')
      .eq('slug', route.params.slug)
      .eq('is_published', true)
      .maybeSingle()

    if (queryError) throw queryError

    if (!data) {
      error.value =
        'Este proyecto no existe o no está publicado.'

      return
    }

    project.value = {
      ...data,

      gallery_urls: Array.isArray(data.gallery_urls)
        ? data.gallery_urls.filter(Boolean)
        : [],

      tools: Array.isArray(data.tools)
        ? data.tools.map(cleanText).filter(Boolean)
        : [],

      content_blocks:
        data.content_blocks &&
        typeof data.content_blocks === 'object' &&
        Array.isArray(data.content_blocks.blocks)
          ? data.content_blocks
          : {
              version: 1,
              blocks: []
            }
    }

  } catch (err) {
    console.error('Error cargando proyecto:', err)

    error.value = 'No fue posible cargar el proyecto.'

  } finally {
    loading.value = false
  }
}

// --------------------------------------------------
// VOLVER A INICIO DESDE ARRIBA
// --------------------------------------------------

async function exploreMoreProjects() {
  try {
    // Navegar a la página principal sin hash.
    await router.push({
      path: '/',
      hash: ''
    })

    // Esperar a que Vue actualice la página.
    await nextTick()

    // Reiniciar el desplazamiento.
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: 'instant'
    })

    // Segunda comprobación tras el siguiente frame.
    requestAnimationFrame(() => {
      window.scrollTo({
        top: 0,
        left: 0,
        behavior: 'instant'
      })
    })

  } catch (err) {
    console.error('Error volviendo al inicio:', err)

    // Alternativa segura.
    window.location.assign('/')
  }
}

// --------------------------------------------------
// INICIALIZACIÓN
// --------------------------------------------------

onMounted(loadProject)

watch(
  () => route.params.slug,
  loadProject
)
</script>

<style scoped>
.detail-page {
  min-height: 100vh;
  background: #111214;
  color: #f1f2f3;
  font-family: Arial, sans-serif;
}

/* NAVEGACIÓN */

.detail-nav {
  min-height: 80px;
  padding: 0 8%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid #292a2e;
}

.brand {
  display: flex;
  align-items: center;
  gap: 12px;
  text-decoration: none;
  color: white;
  font-size: 10px;
  font-weight: bold;
  letter-spacing: 3px;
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

.back-link {
  color: #929397;
  font-size: 12px;
  text-decoration: none;
}

.back-link:hover {
  color: #35c6d8;
}

/* PORTADA */

.project-hero {
  padding: 90px 10%;
  display: grid;
  grid-template-columns: .9fr 1.1fr;
  gap: 55px;
  align-items: center;
}

.project-hero.hero-no-cover {
  grid-template-columns: 1fr;
}

.hero-content h1 {
  margin: 0 0 23px;
  font-size: clamp(38px, 5vw, 65px);
  line-height: 1.1;
  letter-spacing: -2px;
}

.hero-content > p {
  color: #929397;
  font-size: 14px;
  line-height: 1.8;
}

.project-meta {
  display: flex;
  gap: 20px;
  flex-wrap: wrap;
  margin-top: 30px;
  color: #35c6d8;
  font-size: 11px;
}

.hero-cover {
  overflow: hidden;
  border-radius: 8px;
  background: #202125;
}

.hero-cover img {
  display: block;
  width: 100%;
  max-height: 550px;
  object-fit: cover;
}

/* INFORMACIÓN */

.project-content {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 300px;
  gap: 70px;
  padding: 80px 12%;
  background: #18191c;
}

.description-section h2,
.section-heading h2,
.video-section h2 {
  margin: 20px 0;
  font-size: 32px;
  letter-spacing: -1px;
}

.description-section h2 span,
.section-heading h2 span,
.video-section h2 span {
  color: #35c6d8;
}

.description {
  color: #a5a6ab;
  font-size: 14px;
  line-height: 2;
  white-space: pre-line;
}

.project-information {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.info-item {
  display: flex;
  flex-direction: column;
  gap: 9px;
}

.info-item > span {
  color: #777981;
  font-size: 9px;
  letter-spacing: 2px;
}

.info-item strong {
  color: #eeeeef;
  font-size: 12px;
}

.tools {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.tools span {
  padding: 7px 10px;
  border: 1px solid #35363b;
  border-radius: 4px;
  color: #35c6d8;
  font-size: 10px;
}

.external-link {
  width: fit-content;
  color: #35c6d8;
  font-size: 12px;
  text-decoration: none;
}

/* CONTENIDO NARRATIVO */

.dynamic-content-section {
  padding: 65px 10%;
  background: #111214;
}

/* GALERÍA ANTIGUA */

.gallery-section,
.video-section {
  padding: 90px 10%;
}

.section-heading {
  margin-bottom: 35px;
}

.gallery {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 22px;
}

.gallery img {
  display: block;
  width: 100%;
  height: auto;
  max-height: 650px;
  object-fit: contain;
  background: #18191c;
  border-radius: 7px;
}

/* VIDEO */

.video-section {
  background: #18191c;
}

.video-container {
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 9;
  background: #090a0b;
  border-radius: 8px;
  overflow: hidden;
}

.video-container iframe,
.video-container video {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  border: 0;
}

/* FINAL DEL PROYECTO */

.detail-contact {
  padding: 110px 20px;
  text-align: center;
}

.detail-contact h2 {
  margin: 25px 0 30px;
  font-size: 32px;
}

.back-button {
  display: inline-block;
  padding: 14px 20px;
  border: none;
  border-radius: 5px;
  background: #35c6d8;
  color: #11191b;
  font-family: inherit;
  font-size: 11px;
  font-weight: bold;
  text-decoration: none;
  cursor: pointer;
  transition: background .2s, transform .2s;
}

.back-button:hover {
  background: #83e5ed;
  transform: translateY(-2px);
}

.explore-button {
  margin-top: 0;
}

/* ESTADOS */

.state-message {
  min-height: 65vh;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: 15px;
  padding: 30px;
  color: #929397;
  text-align: center;
}

.state-message h2 {
  color: white;
}

/* FOOTER */

.footer {
  display: flex;
  justify-content: space-between;
  gap: 15px;
  flex-wrap: wrap;
  padding: 30px 8%;
  border-top: 1px solid #292a2e;
  color: #777981;
  font-size: 9px;
  letter-spacing: 1px;
}

/* RESPONSIVE */

@media (max-width: 750px) {
  .project-hero,
  .project-content {
    grid-template-columns: 1fr;
    gap: 35px;
    padding: 55px 7%;
  }

  .project-information {
    padding-top: 25px;
    border-top: 1px solid #35363b;
  }

  .gallery {
    grid-template-columns: 1fr;
  }

  .gallery-section,
  .video-section,
  .dynamic-content-section {
    padding: 55px 7%;
  }

  .detail-contact h2 {
    font-size: 25px;
  }

  .footer {
    padding: 25px 7%;
  }
}

@media (max-width: 450px) {
  .detail-nav {
    padding: 0 5%;
  }

  .hero-content h1 {
    font-size: 38px;
  }

  .footer {
    flex-direction: column;
  }
}
</style>
