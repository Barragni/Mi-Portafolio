
<template>
  <main class="editor-page">

    <!-- ENCABEZADO -->
    <header class="header">
      <div>
        <span class="eyebrow">GESTIÓN DE CONTENIDO</span>
        <h1>Editar proyecto</h1>
        <p>Administra el contenido original y sus traducciones.</p>
      </div>

      <button
        class="back-button"
        type="button"
        :disabled="saving"
        @click="router.push('/admin/projects')"
      >
        ← Volver
      </button>
    </header>

    <div v-if="loading" class="message">
      Cargando proyecto...
    </div>

    <form
      v-else-if="!loadError"
      class="form"
      @submit.prevent="saveChanges"
    >

      <!-- SELECTOR DE IDIOMA -->
      <section class="section language-section">
        <div class="section-heading">
          <span class="section-number">01</span>

          <div>
            <h2>Idiomas del proyecto</h2>
            <p>
              Administra el contenido original y su traducción.
            </p>
          </div>
        </div>

        <div class="language-tabs">
          <button
            type="button"
            :class="{ active: activeTab === 'es' }"
            @click="activeTab = 'es'"
          >
            <span>ES</span>
            Español · Original
          </button>

          <button
            type="button"
            :class="{ active: activeTab === 'en' }"
            @click="activeTab = 'en'"
          >
            <span>EN</span>
            English · Translation

            <small>
              {{ translationProgress.completed }}/{{ translationProgress.total }}
            </small>
          </button>
        </div>

        <div
          v-if="activeTab === 'en'"
          class="translation-notice"
        >
          <strong>English translation</strong>
          <p>
            Edita las traducciones manualmente. Las imágenes,
            videos, estilos, posiciones y estructura de los
            bloques son compartidos.
          </p>
        </div>
      </section>

      <!-- ==========================================
           ESPAÑOL
      =========================================== -->
      <template v-if="activeTab === 'es'">

        <!-- INFORMACIÓN GENERAL -->
        <section class="section">
          <div class="section-heading">
            <span class="section-number">02</span>

            <div>
              <h2>Información general</h2>
              <p>Los datos principales de tu proyecto.</p>
            </div>
          </div>

          <div class="field">
            <label for="title">Nombre del proyecto *</label>
            <input
              id="title"
              v-model="form.title"
              maxlength="120"
              required
            />
          </div>

          <div class="field">
            <label for="short">Descripción corta</label>
            <input
              id="short"
              v-model="form.short_description"
              maxlength="180"
            />
          </div>

          <div class="field">
            <label for="description">
              Descripción completa · Sobre el proyecto
            </label>

            <textarea
              id="description"
              v-model="form.description"
              rows="6"
            ></textarea>

            <div class="alignment-control">
              <span>Alineación</span>

              <div class="alignment-options">
                <button
                  v-for="option in alignmentOptions"
                  :key="option.value"
                  type="button"
                  :class="{ active: aboutAlignment === option.value }"
                  :aria-pressed="aboutAlignment === option.value"
                  :title="option.label"
                  @click="aboutAlignment = option.value"
                >
                  {{ option.icon }}
                </button>
              </div>
            </div>
          </div>

          <div class="field">
            <label for="year">Año del proyecto</label>
            <input
              id="year"
              v-model.number="form.project_year"
              type="number"
              min="1900"
              max="2100"
            />
          </div>
        </section>

        <!-- INFORMACIÓN PROFESIONAL -->
        <section class="section">
          <div class="section-heading">
            <span class="section-number">03</span>

            <div>
              <h2>Información profesional</h2>
              <p>Tu participación y las herramientas utilizadas.</p>
            </div>
          </div>

          <div class="field">
            <label for="role">Mi rol en el proyecto</label>
            <input id="role" v-model="form.role" />
          </div>

          <div class="field">
            <label for="tools">Herramientas y tecnologías</label>

            <input
              id="tools"
              v-model="toolsInput"
              placeholder="Vue, Figma, Photoshop, Python..."
            />

            <small>
              Separa cada herramienta mediante una coma.
            </small>
          </div>
        </section>

        <!-- MULTIMEDIA -->
        <section class="section">
          <div class="section-heading">
            <span class="section-number">04</span>

            <div>
              <h2>Contenido multimedia</h2>
              <p>Administra las imágenes y videos del proyecto.</p>
            </div>
          </div>

          <div class="field">
            <label>Portada actual</label>

            <img
              v-if="form.cover_image_url"
              :src="form.cover_image_url"
              class="cover"
              alt="Portada actual"
            />

            <div v-else class="no-cover">
              No hay una portada disponible.
            </div>

            <label for="cover">Reemplazar portada</label>

            <input
              id="cover"
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              @change="selectCover"
            />

            <small>JPG, PNG, WEBP o GIF. Máximo 10 MB.</small>

            <div v-if="coverPreview" class="new-cover">
              <span>Nueva portada seleccionada</span>

              <img :src="coverPreview" alt="Nueva portada" />

              <button
                type="button"
                class="remove-button"
                @click="removeCover"
              >
                Cancelar reemplazo
              </button>
            </div>
          </div>

          <div class="field">
            <label>Galería actual y nuevas imágenes</label>

            <div class="gallery">
              <div
                v-for="(url, index) in form.gallery_urls"
                :key="url"
                class="gallery-item"
              >
                <img :src="url" :alt="`Imagen ${index + 1}`" />

                <button
                  type="button"
                  @click="removeExistingImage(index)"
                  aria-label="Eliminar imagen"
                >
                  ×
                </button>
              </div>

              <div
                v-for="(url, index) in previews"
                :key="url"
                class="gallery-item"
              >
                <img :src="url" alt="Nueva imagen" />

                <button
                  type="button"
                  @click="removeNewImage(index)"
                  aria-label="Eliminar imagen"
                >
                  ×
                </button>
              </div>
            </div>

            <label for="gallery">Agregar imágenes</label>

            <input
              id="gallery"
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp,image/gif"
              @change="selectGallery"
            />

            <small>
              Máximo 20 imágenes en total y 10 MB por imagen.
            </small>
          </div>

          <div class="field">
            <label for="video">Enlace del video principal</label>
            <input
              id="video"
              v-model="form.video_url"
              type="url"
              placeholder="https://..."
            />
          </div>

          <div class="field">
            <label for="project-url">Enlace externo del proyecto</label>
            <input
              id="project-url"
              v-model="form.project_url"
              type="url"
              placeholder="https://..."
            />
          </div>
        </section>

        <!-- CONSTRUCTOR NARRATIVO -->
        <section class="section builder-section">
          <div class="section-heading">
            <span class="section-number">05</span>

            <div>
              <h2>Presentación narrativa</h2>
              <p>
                Edita la estructura visual compartida por ambos idiomas.
              </p>
            </div>
          </div>

          <ProjectContentEditor
            v-model="contentBlocks"
            :project-id="String(route.params.id)"
          />
        </section>

      </template>

      <!-- ==========================================
           INGLÉS
      =========================================== -->
      <template v-else>

        <section class="section">
          <div class="section-heading">
            <span class="section-number">02</span>

            <div>
              <h2>General information</h2>
              <p>Translate the main project information.</p>
            </div>
          </div>

          <div class="field">
            <label>Project title</label>

            <input
              v-model="translations.en.title"
              placeholder="Project title in English"
            />

            <small>{{ fieldStatus(form.title, translations.en.title) }}</small>
          </div>

          <div class="field">
            <label>Short description</label>

            <textarea
              v-model="translations.en.short_description"
              rows="3"
              placeholder="Write the short description in English..."
            ></textarea>

            <small>
              {{ fieldStatus(form.short_description, translations.en.short_description) }}
            </small>
          </div>

          <div class="field">
            <label>Full description</label>

            <textarea
              v-model="translations.en.description"
              rows="7"
              placeholder="Write the full project description in English..."
            ></textarea>

            <small>
              {{ fieldStatus(form.description, translations.en.description) }}
            </small>
          </div>
        </section>

        <section class="section">
          <div class="section-heading">
            <span class="section-number">03</span>

            <div>
              <h2>Professional information</h2>
              <p>Translate your contribution to the project.</p>
            </div>
          </div>

          <div class="field">
            <label>My role in the project</label>

            <input
              v-model="translations.en.role"
              placeholder="Example: Software Developer"
            />

            <small>
              {{ fieldStatus(form.role, translations.en.role) }}
            </small>
          </div>

          <div class="shared-information">
            <strong>Shared information</strong>

            <p>
              Project year, tools, images, videos, and external
              links are shared between both languages.
            </p>

            <div class="shared-tools">
              <span v-for="tool in form.tools" :key="tool">
                {{ tool }}
              </span>
            </div>
          </div>
        </section>

        <!-- TRADUCCIÓN DE BLOQUES -->
        <section class="section">
          <div class="section-heading">
            <span class="section-number">04</span>

            <div>
              <h2>Content block translations</h2>
              <p>
                Translate each narrative block individually.
                Its layout and media remain shared.
              </p>
            </div>
          </div>

          <div
            v-if="contentBlocks.blocks.length"
            class="translation-list"
          >
            <article
              v-for="(block, index) in contentBlocks.blocks"
              :key="block.id"
              class="translation-block"
            >
              <header class="translation-block-header">
                <div>
                  <span>
                    BLOCK {{ String(index + 1).padStart(2, '0') }}
                  </span>

                  <h3>
                    {{ blockLabels[block.type] || block.type }}
                  </h3>
                </div>

                <span
                  class="block-status"
                  :class="{ complete: isBlockTranslated(block) }"
                >
                  {{ isBlockTranslated(block) ? 'Translated' : 'Pending' }}
                </span>
              </header>

              <div
                v-for="field in getBlockFields(block)"
                :key="field.key"
                class="field translation-field"
              >
                <label>{{ field.label }}</label>

                <textarea
                  v-if="field.kind === 'textarea'"
                  :value="getBlockTranslation(block, field.key)"
                  :rows="field.rows || 4"
                  :placeholder="field.placeholder"
                  @input="setBlockTranslation(
                    block,
                    field.key,
                    $event.target.value
                  )"
                ></textarea>

                <input
                  v-else
                  :value="getBlockTranslation(block, field.key)"
                  :placeholder="field.placeholder"
                  @input="setBlockTranslation(
                    block,
                    field.key,
                    $event.target.value
                  )"
                />

                <small>
                  {{
                    fieldStatus(
                      block.data[field.key],
                      getBlockTranslation(block, field.key)
                    )
                  }}
                </small>
              </div>

              <!-- GALERÍAS -->
              <div
                v-if="block.type === 'gallery'"
                class="nested-translations"
              >
                <h4>Gallery captions</h4>

                <div
                  v-for="(image, imageIndex) in block.data.images || []"
                  :key="image.id || imageIndex"
                  class="nested-translation"
                >
                  <img
                    v-if="image.url"
                    :src="image.url"
                    alt="Gallery image"
                  />

                  <div class="field">
                    <label>Image {{ imageIndex + 1 }} · Caption</label>

                    <input
                      :value="getImageTranslation(block, image, 'caption')"
                      placeholder="Image caption in English"
                      @input="setImageTranslation(
                        block,
                        image,
                        'caption',
                        $event.target.value
                      )"
                    />
                  </div>

                  <div class="field">
                    <label>Alternative text</label>

                    <input
                      :value="getImageTranslation(block, image, 'alt')"
                      placeholder="Describe the image in English"
                      @input="setImageTranslation(
                        block,
                        image,
                        'alt',
                        $event.target.value
                      )"
                    />
                  </div>
                </div>
              </div>

              <!-- ENLACES -->
              <div
                v-if="block.data.links?.length"
                class="nested-translations"
              >
                <h4>Link labels</h4>

                <div
                  v-for="link in block.data.links"
                  :key="link.id"
                  class="field"
                >
                  <label>{{ link.label || 'Unnamed link' }}</label>

                  <input
                    :value="getLinkTranslation(block, link)"
                    placeholder="English link label"
                    @input="setLinkTranslation(
                      block,
                      link,
                      $event.target.value
                    )"
                  />
                </div>
              </div>

              <p
                v-if="!getBlockFields(block).length &&
                  !block.data.images?.length &&
                  !block.data.links?.length"
                class="shared-information"
              >
                This block only contains shared media or layout.
              </p>
            </article>
          </div>

          <div v-else class="empty-translations">
            <h3>No narrative blocks yet.</h3>
            <p>Add blocks in the Spanish tab first.</p>
          </div>
        </section>

        <!-- PROGRESO -->
        <section class="section">
          <div class="section-heading">
            <span class="section-number">05</span>

            <div>
              <h2>Translation progress</h2>
              <p>Review the English content.</p>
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
              {{ translationProgress.completed }}
              / {{ translationProgress.total }} fields
            </span>
          </div>

          <p class="help-text">
            Empty fields use the original Spanish text as a fallback.
          </p>
        </section>

      </template>

      <!-- VISTA PREVIA COMPARTIDA -->
      <section class="section preview-section">
        <div class="section-heading">
          <span class="section-number">06</span>

          <div>
            <h2>Vista previa del proyecto</h2>
            <p>
              Comprueba cómo se verá la publicación en ambos idiomas.
            </p>
          </div>
        </div>

        <ProjectContentPreview
          :model-value="contentBlocks"
          :title="form.title"
          :description="form.short_description"
          :about-description="form.description"
          :about-alignment="aboutAlignment"
          :translations="{ en: translations.en }"
          :locale="activeTab"
        />
      </section>

      <!-- PUBLICACIÓN -->
      <section class="section">
        <div class="section-heading">
          <span class="section-number">07</span>

          <div>
            <h2>Publicación</h2>
            <p>Controla la visibilidad de tu trabajo.</p>
          </div>
        </div>

        <label class="check">
          <input type="checkbox" v-model="form.featured" />

          <span>
            <strong>Destacar este proyecto</strong>
            <small>
              Podrá aparecer en las secciones destacadas.
            </small>
          </span>
        </label>

        <label class="check">
          <input type="checkbox" v-model="form.is_published" />

          <span>
            <strong>Proyecto publicado</strong>
            <small>
              Si está activado, será visible para los visitantes.
            </small>
          </span>
        </label>
      </section>

      <!-- MENSAJES -->
      <p v-if="error" class="feedback error">
        {{ error }}
      </p>

      <p v-if="success" class="feedback success">
        {{ success }}
      </p>

      <!-- ACCIONES -->
      <div class="actions">
        <button
          type="button"
          class="back-button"
          :disabled="saving"
          @click="router.push('/admin/projects')"
        >
          Cancelar
        </button>

        <button
          type="submit"
          class="save-button"
          :disabled="saving"
        >
          {{
            saving
              ? 'Guardando...'
              : 'Guardar cambios →'
          }}
        </button>
      </div>

    </form>

    <div v-else class="message error">
      {{ loadError }}

      <button
        class="back-button"
        @click="router.push('/admin/projects')"
      >
        Volver a proyectos
      </button>
    </div>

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

import { useRoute, useRouter } from 'vue-router'
import { supabase } from '../lib/supabase'

import ProjectContentEditor from '../components/project-builder/ProjectContentEditor.vue'
import ProjectContentPreview from '../components/project-builder/ProjectContentPreview.vue'

// --------------------------------------------------
// CONFIGURACIÓN
// --------------------------------------------------

const route = useRoute()
const router = useRouter()

const ADMIN_UID = '1ca7cbcb-f56c-4dce-8afa-2fdb87811ca5'

// --------------------------------------------------
// ESTADOS
// --------------------------------------------------

const loading = ref(true)
const saving = ref(false)

const error = ref('')
const success = ref('')
const loadError = ref('')

const activeTab = ref('es')

const toolsInput = ref('')

const coverFile = ref(null)
const coverPreview = ref('')

const newImages = ref([])
const previews = ref([])
const removedImages = ref([])

const oldCoverUrl = ref('')

const contentBlocks = ref({
  version: 2,
  blocks: []
})

const translations = reactive({
  en: {
    title: '',
    short_description: '',
    description: '',
    role: '',
    blocks: {}
  }
})

const loadedOriginalTranslations = ref({})

// --------------------------------------------------
// ALINEACIÓN
// --------------------------------------------------

const alignmentOptions = [
  { value: 'left', label: 'Izquierda', icon: '☰' },
  { value: 'center', label: 'Centro', icon: '≡' },
  { value: 'right', label: 'Derecha', icon: '☷' },
  { value: 'justify', label: 'Justificado', icon: '▤' }
]

const aboutAlignment = ref('justify')

// --------------------------------------------------
// FORMULARIO
// --------------------------------------------------

const form = reactive({
  title: '',
  slug: '',
  short_description: '',
  description: '',
  role: '',
  project_year: null,
  tools: [],
  cover_image_url: '',
  gallery_urls: [],
  video_url: '',
  project_url: '',
  is_published: false,
  featured: false
})

// --------------------------------------------------
// ETIQUETAS
// --------------------------------------------------

const blockLabels = {
  text: 'Texto',
  image: 'Imagen',
  gallery: 'Galería',
  video: 'Video',
  text_image: 'Texto + imagen',
  quote: 'Cita',
  links: 'Enlaces'
}

// --------------------------------------------------
// UTILIDADES
// --------------------------------------------------

function cleanText(value) {
  return String(value ?? '').trim()
}

function cleanArray(value) {
  return Array.isArray(value) ? value.filter(Boolean) : []
}

function deepClone(value) {
  return JSON.parse(JSON.stringify(value))
}

function fieldStatus(original, translation) {
  if (!cleanText(original)) {
    return 'No hay contenido original.'
  }

  return cleanText(translation)
    ? 'Traducción introducida.'
    : 'Pendiente de traducción · Se mostrará el original.'
}

// --------------------------------------------------
// AUTORIZACIÓN
// --------------------------------------------------

async function checkAdmin() {
  const {
    data: { user },
    error: authError
  } = await supabase.auth.getUser()

  if (
    authError ||
    !user ||
    user.id !== ADMIN_UID
  ) {
    await supabase.auth.signOut()
    await router.replace('/login')
    return false
  }

  return true
}

// --------------------------------------------------
// NORMALIZAR IDENTIFICADORES DE BLOQUES
// --------------------------------------------------

function ensureBlockIds() {
  for (const block of contentBlocks.value.blocks) {
    if (!block.id) {
      block.id = crypto.randomUUID()
    }

    if (!block.data) {
      block.data = {}
    }

    if (Array.isArray(block.data.images)) {
      block.data.images.forEach(image => {
        if (!image.id) {
          image.id = crypto.randomUUID()
        }
      })
    }

    if (Array.isArray(block.data.links)) {
      block.data.links.forEach(link => {
        if (!link.id) {
          link.id = crypto.randomUUID()
        }
      })
    }
  }
}

// --------------------------------------------------
// CARGAR PROYECTO
// --------------------------------------------------

async function loadProject() {
  if (!await checkAdmin()) return

  try {
    const {
      data,
      error: queryError
    } = await supabase
      .from('projects')
      .select('*')
      .eq('id', route.params.id)
      .single()

    if (queryError) throw queryError

    Object.assign(form, {
      title: cleanText(data.title),
      slug: cleanText(data.slug),
      short_description: cleanText(data.short_description),
      description: cleanText(data.description),
      role: cleanText(data.role),
      project_year: data.project_year ?? null,
      tools: cleanArray(data.tools),
      cover_image_url: cleanText(data.cover_image_url),
      gallery_urls: cleanArray(data.gallery_urls),
      video_url: cleanText(data.video_url),
      project_url: cleanText(data.project_url),
      is_published: Boolean(data.is_published),
      featured: Boolean(data.featured)
    })

    toolsInput.value = form.tools.join(', ')
    oldCoverUrl.value = form.cover_image_url

    const saved = data.content_blocks

    contentBlocks.value =
      saved &&
      typeof saved === 'object' &&
      Array.isArray(saved.blocks)
        ? deepClone(saved)
        : {
            version: 2,
            blocks: []
          }

    aboutAlignment.value = [
      'left',
      'center',
      'right',
      'justify'
    ].includes(saved?.aboutAlignment)
      ? saved.aboutAlignment
      : 'justify'

    ensureBlockIds()

    // Cargar todas las traducciones existentes.
    const existingTranslations =
      data.translations &&
      typeof data.translations === 'object'
        ? deepClone(data.translations)
        : {}

    loadedOriginalTranslations.value = existingTranslations

    const english = existingTranslations.en || {}

    Object.assign(translations.en, {
      title: cleanText(english.title),
      short_description: cleanText(english.short_description),
      description: cleanText(english.description),
      role: cleanText(english.role),

      blocks:
        english.blocks &&
        typeof english.blocks === 'object'
          ? deepClone(english.blocks)
          : {}
    })

  } catch (err) {
    console.error('Error cargando proyecto:', err)

    loadError.value =
      `No fue posible cargar el proyecto: ${err.message || 'Error desconocido.'}`

  } finally {
    loading.value = false
  }
}

// --------------------------------------------------
// CAMPOS TRADUCIBLES
// --------------------------------------------------

function getBlockFields(block) {
  const definitions = {
    text: [
      {
        key: 'heading',
        label: 'Title',
        kind: 'input',
        placeholder: 'Section title in English'
      },
      {
        key: 'subtitle',
        label: 'Subtitle',
        kind: 'input',
        placeholder: 'Section subtitle in English'
      },
      {
        key: 'body',
        label: 'Paragraphs',
        kind: 'textarea',
        rows: 6,
        placeholder: 'Write the content in English...'
      }
    ],

    image: [
      {
        key: 'caption',
        label: 'Image caption',
        kind: 'input',
        placeholder: 'Image caption in English'
      },
      {
        key: 'alt',
        label: 'Alternative text',
        kind: 'input',
        placeholder: 'Describe the image in English'
      }
    ],

    gallery: [],

    video: [
      {
        key: 'heading',
        label: 'Video title',
        kind: 'input',
        placeholder: 'Video title in English'
      },
      {
        key: 'caption',
        label: 'Video description',
        kind: 'textarea',
        rows: 4,
        placeholder: 'Video description in English'
      }
    ],

    text_image: [
      {
        key: 'heading',
        label: 'Title',
        kind: 'input',
        placeholder: 'Section title in English'
      },
      {
        key: 'body',
        label: 'Text',
        kind: 'textarea',
        rows: 6,
        placeholder: 'Write the content in English...'
      },
      {
        key: 'caption',
        label: 'Image caption',
        kind: 'input',
        placeholder: 'Image caption in English'
      }
    ],

    quote: [
      {
        key: 'text',
        label: 'Quote',
        kind: 'textarea',
        rows: 4,
        placeholder: 'Write the quote in English...'
      },
      {
        key: 'author',
        label: 'Author',
        kind: 'input',
        placeholder: 'Author name'
      }
    ],

    links: []
  }

  return definitions[block.type] || []
}

// --------------------------------------------------
// TRADUCCIONES DE BLOQUES
// --------------------------------------------------

function ensureBlockTranslation(block) {
  if (!translations.en.blocks[block.id]) {
    translations.en.blocks[block.id] = {
      images: {},
      links: {}
    }
  }

  const entry = translations.en.blocks[block.id]

  if (!entry.images) entry.images = {}
  if (!entry.links) entry.links = {}

  return entry
}

function getBlockTranslation(block, key) {
  return cleanText(
    translations.en.blocks?.[block.id]?.[key]
  )
}

function setBlockTranslation(block, key, value) {
  const entry = ensureBlockTranslation(block)
  entry[key] = value
}

function getImageTranslation(block, image, key) {
  return cleanText(
    translations.en.blocks?.[block.id]?.images?.[image.id]?.[key]
  )
}

function setImageTranslation(block, image, key, value) {
  if (!image.id) return

  const entry = ensureBlockTranslation(block)

  if (!entry.images[image.id]) {
    entry.images[image.id] = {}
  }

  entry.images[image.id][key] = value
}

function getLinkTranslation(block, link) {
  return cleanText(
    translations.en.blocks?.[block.id]?.links?.[link.id]?.label
  )
}

function setLinkTranslation(block, link, value) {
  if (!link.id) return

  const entry = ensureBlockTranslation(block)

  if (!entry.links[link.id]) {
    entry.links[link.id] = {}
  }

  entry.links[link.id].label = value
}

// --------------------------------------------------
// PROGRESO
// --------------------------------------------------

const translationProgress = computed(() => {
  const values = [
    [form.title, translations.en.title],
    [form.short_description, translations.en.short_description],
    [form.description, translations.en.description],
    [form.role, translations.en.role]
  ]

  let total = values.filter(([original]) => cleanText(original)).length

  let completed = values.filter(([original, translated]) => {
    return cleanText(original) && cleanText(translated)
  }).length

  for (const block of contentBlocks.value.blocks) {
    for (const field of getBlockFields(block)) {
      if (!cleanText(block.data[field.key])) continue

      total++

      if (getBlockTranslation(block, field.key)) {
        completed++
      }
    }

    for (const image of block.data.images || []) {
      if (cleanText(image.caption)) {
        total++

        if (getImageTranslation(block, image, 'caption')) {
          completed++
        }
      }

      if (cleanText(image.alt)) {
        total++

        if (getImageTranslation(block, image, 'alt')) {
          completed++
        }
      }
    }

    for (const link of block.data.links || []) {
      if (!cleanText(link.label)) continue

      total++

      if (getLinkTranslation(block, link)) {
        completed++
      }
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

function isBlockTranslated(block) {
  const fields = getBlockFields(block).filter(field => {
    return cleanText(block.data[field.key])
  })

  const translatedFields = fields.filter(field => {
    return getBlockTranslation(block, field.key)
  })

  const images = (block.data.images || []).filter(image => {
    return cleanText(image.caption) || cleanText(image.alt)
  })

  const translatedImages = images.filter(image => {
    return (
      (!cleanText(image.caption) ||
        getImageTranslation(block, image, 'caption')) &&
      (!cleanText(image.alt) ||
        getImageTranslation(block, image, 'alt'))
    )
  })

  const links = (block.data.links || []).filter(link => {
    return cleanText(link.label)
  })

  const translatedLinks = links.filter(link => {
    return getLinkTranslation(block, link)
  })

  const total = fields.length + images.length + links.length

  if (!total) return true

  return (
    translatedFields.length +
    translatedImages.length +
    translatedLinks.length
  ) === total
}

// --------------------------------------------------
// IMÁGENES
// --------------------------------------------------

function validImage(file) {
  return Boolean(
    file &&
    [
      'image/jpeg',
      'image/png',
      'image/webp',
      'image/gif'
    ].includes(file.type) &&
    file.size <= 10 * 1024 * 1024
  )
}

function selectCover(event) {
  const file = event.target.files?.[0]

  if (!file) return

  if (!validImage(file)) {
    error.value = 'La imagen debe ser válida y pesar máximo 10 MB.'
    event.target.value = ''
    return
  }

  if (coverPreview.value) {
    URL.revokeObjectURL(coverPreview.value)
  }

  coverFile.value = file
  coverPreview.value = URL.createObjectURL(file)

  error.value = ''
  event.target.value = ''
}

function removeCover() {
  if (coverPreview.value) {
    URL.revokeObjectURL(coverPreview.value)
  }

  coverFile.value = null
  coverPreview.value = ''
}

function selectGallery(event) {
  const files = Array.from(event.target.files || [])

  if (files.some(file => !validImage(file))) {
    error.value =
      'Las imágenes deben tener un formato válido y pesar máximo 10 MB.'

    event.target.value = ''
    return
  }

  if (
    form.gallery_urls.length +
    newImages.value.length +
    files.length > 20
  ) {
    error.value = 'El máximo de imágenes de galería es 20.'
    event.target.value = ''
    return
  }

  files.forEach(file => {
    newImages.value.push(file)
    previews.value.push(URL.createObjectURL(file))
  })

  error.value = ''
  event.target.value = ''
}

function removeExistingImage(index) {
  const url = form.gallery_urls.splice(index, 1)[0]

  if (url) {
    removedImages.value.push(url)
  }
}

function removeNewImage(index) {
  URL.revokeObjectURL(previews.value[index])

  previews.value.splice(index, 1)
  newImages.value.splice(index, 1)
}

// --------------------------------------------------
// STORAGE
// --------------------------------------------------

function storagePath(url) {
  if (!url) return null

  const marker = '/project-images/'
  const index = url.indexOf(marker)

  return index < 0
    ? null
    : url.slice(index + marker.length).split('?')[0]
}

async function uploadImage(file, folder) {
  const extension = file.name.split('.').pop().toLowerCase()

  const path =
    `${route.params.id}/${folder}/${crypto.randomUUID()}.${extension}`

  const { error: uploadError } = await supabase.storage
    .from('project-images')
    .upload(path, file, {
      contentType: file.type,
      upsert: false
    })

  if (uploadError) throw uploadError

  return supabase.storage
    .from('project-images')
    .getPublicUrl(path)
    .data.publicUrl
}

// --------------------------------------------------
// PREPARAR TRADUCCIONES
// --------------------------------------------------

function buildTranslations() {
  const existing = loadedOriginalTranslations.value || {}

  return {
    ...existing,

    en: {
      ...(existing.en || {}),

      title: cleanText(translations.en.title),
      short_description: cleanText(translations.en.short_description),
      description: cleanText(translations.en.description),
      role: cleanText(translations.en.role),

      blocks: deepClone(translations.en.blocks)
    }
  }
}

// --------------------------------------------------
// GUARDAR
// --------------------------------------------------

async function saveChanges() {
  error.value = ''
  success.value = ''

  const title = cleanText(form.title)

  if (!title) {
    activeTab.value = 'es'
    error.value = 'El título es obligatorio.'
    return
  }

  if (!await checkAdmin()) return

  saving.value = true

  const uploadedUrls = []

  try {
    let coverUrl = form.cover_image_url || null

    if (coverFile.value) {
      coverUrl = await uploadImage(coverFile.value, 'cover')
      uploadedUrls.push(coverUrl)
    }

    const addedGallery = []

    for (const file of newImages.value) {
      const url = await uploadImage(file, 'gallery')

      addedGallery.push(url)
      uploadedUrls.push(url)
    }

    const tools = cleanText(toolsInput.value)
      .split(',')
      .map(cleanText)
      .filter(Boolean)

    const translationsToSave = buildTranslations()

    const projectData = {
      title,
      slug: cleanText(form.slug),

      short_description:
        cleanText(form.short_description) || null,

      description:
        cleanText(form.description) || null,

      role:
        cleanText(form.role) || null,

      project_year: form.project_year || null,

      tools,

      cover_image_url: coverUrl,

      gallery_urls: [
        ...cleanArray(form.gallery_urls),
        ...addedGallery
      ],

      video_url:
        cleanText(form.video_url) || null,

      project_url:
        cleanText(form.project_url) || null,

      content_blocks: {
        ...contentBlocks.value,
        version: 2,
        aboutAlignment: aboutAlignment.value,

        blocks: Array.isArray(contentBlocks.value.blocks)
          ? contentBlocks.value.blocks
          : []
      },

      translations: translationsToSave,

      is_published: Boolean(form.is_published),
      featured: Boolean(form.featured),

      updated_at: new Date().toISOString()
    }

    const { error: updateError } = await supabase
      .from('projects')
      .update(projectData)
      .eq('id', route.params.id)

    if (updateError) throw updateError

    // Eliminar imágenes antiguas solo después del guardado.
    const oldFiles = [...removedImages.value]

    if (coverFile.value && oldCoverUrl.value) {
      oldFiles.push(oldCoverUrl.value)
    }

    const paths = oldFiles
      .map(storagePath)
      .filter(Boolean)

    if (paths.length) {
      const { error: cleanupError } = await supabase.storage
        .from('project-images')
        .remove(paths)

      if (cleanupError) {
        console.error('Error limpiando imágenes antiguas:', cleanupError)
      }
    }

    form.cover_image_url = coverUrl || ''
    form.gallery_urls = projectData.gallery_urls

    oldCoverUrl.value = coverUrl || ''

    coverFile.value = null
    newImages.value = []
    removedImages.value = []

    if (coverPreview.value) {
      URL.revokeObjectURL(coverPreview.value)
    }

    coverPreview.value = ''

    previews.value.forEach(url => {
      URL.revokeObjectURL(url)
    })

    previews.value = []

    // Actualizar copia de seguridad de traducciones.
    loadedOriginalTranslations.value = deepClone(translationsToSave)

    success.value = activeTab.value === 'en'
      ? 'English translations saved successfully!'
      : '¡Proyecto actualizado correctamente!'

  } catch (err) {
    console.error('Error actualizando proyecto:', err)

    error.value =
      err.message || 'No fue posible actualizar el proyecto.'

    const paths = uploadedUrls
      .map(storagePath)
      .filter(Boolean)

    if (paths.length) {
      await supabase.storage
        .from('project-images')
        .remove(paths)
    }

  } finally {
    saving.value = false
  }
}

// --------------------------------------------------
// INICIALIZACIÓN
// --------------------------------------------------

onMounted(loadProject)

onUnmounted(() => {
  if (coverPreview.value) {
    URL.revokeObjectURL(coverPreview.value)
  }

  previews.value.forEach(url => {
    URL.revokeObjectURL(url)
  })
})
</script>

<style scoped>
.editor-page {
  max-width: 1100px;
  margin: auto;
  padding: 40px;
  color: #f1f2f3;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 15px;
  margin-bottom: 30px;
}

.eyebrow {
  color: #35c6d8;
  font-size: 10px;
  letter-spacing: 2px;
  font-weight: bold;
}

.header h1 {
  margin: 12px 0 8px;
  font-size: 29px;
}

.header p,
.section-heading p {
  color: #929397;
  font-size: 12px;
  line-height: 1.6;
}

.form {
  display: grid;
  gap: 20px;
}

.section {
  min-width: 0;
  padding: 27px;
  background: #18191c;
  border: 1px solid #292a2e;
  border-radius: 9px;
}

.section-heading {
  display: flex;
  align-items: center;
  gap: 15px;
  margin-bottom: 25px;
}

.section-number {
  width: 37px;
  height: 37px;
  display: grid;
  place-items: center;
  flex-shrink: 0;
  border-radius: 7px;
  background: #203b40;
  color: #35c6d8;
  font-size: 12px;
  font-weight: bold;
}

.section-heading h2 {
  margin-bottom: 5px;
  font-size: 14px;
}

.section-heading p {
  font-size: 11px;
}

/* IDIOMAS */

.language-tabs {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.language-tabs button {
  display: flex;
  align-items: center;
  gap: 12px;
  min-height: 58px;
  padding: 13px;
  border: 1px solid #35363b;
  border-radius: 7px;
  background: #202125;
  color: #bfc0c3;
  font-size: 12px;
  text-align: left;
  cursor: pointer;
  transition: .2s;
}

.language-tabs button.active {
  border-color: #35c6d8;
  background: #203b40;
  color: #35c6d8;
}

.language-tabs button > span {
  font-size: 13px;
  font-weight: bold;
}

.language-tabs button small {
  margin-left: auto;
  color: #35c6d8;
  font-size: 10px;
}

.translation-notice,
.shared-information {
  margin-top: 18px;
  padding: 17px;
  border: 1px solid #35363b;
  border-radius: 7px;
  background: #202125;
}

.translation-notice strong,
.shared-information strong {
  color: #35c6d8;
  font-size: 12px;
}

.translation-notice p,
.shared-information p {
  margin-top: 8px;
  color: #929397;
  font-size: 11px;
  line-height: 1.8;
}

/* CAMPOS */

.field {
  display: flex;
  flex-direction: column;
  gap: 9px;
  margin-bottom: 20px;
  min-width: 0;
}

.field:last-child {
  margin-bottom: 0;
}

.field label {
  color: #d0d0d0;
  font-size: 11px;
  font-weight: 600;
}

input:not([type="checkbox"]):not([type="file"]),
textarea,
select {
  width: 100%;
  box-sizing: border-box;
  padding: 13px;
  background: #202125;
  border: 1px solid #35363b;
  border-radius: 6px;
  color: white;
  font-size: 12px;
  outline: none;
}

input:focus,
textarea:focus,
select:focus {
  border-color: #35c6d8;
}

textarea {
  resize: vertical;
  min-height: 100px;
  line-height: 1.7;
}

.field small {
  color: #929397;
  font-size: 10px;
  line-height: 1.6;
}

.alignment-control {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
}

.alignment-control > span {
  color: #aeb6c1;
  font-size: 11px;
}

.alignment-options {
  display: flex;
  gap: 5px;
  padding: 4px;
  border: 1px solid #353b45;
  border-radius: 9px;
  background: #20252d;
}

.alignment-options button {
  width: 36px;
  height: 34px;
  border: 1px solid transparent;
  border-radius: 6px;
  background: transparent;
  color: #aeb6c1;
  font-size: 17px;
  cursor: pointer;
}

.alignment-options button.active {
  border-color: #35c6d8;
  background: #203b40;
  color: #6de0eb;
}

/* TRADUCCIONES */

.translation-list {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.translation-block {
  min-width: 0;
  padding: 20px;
  border: 1px solid #35363b;
  border-radius: 8px;
  background: #202125;
}

.translation-block-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin-bottom: 20px;
}

.translation-block-header > div > span {
  color: #35c6d8;
  font-size: 9px;
  letter-spacing: 1.5px;
}

.translation-block-header h3 {
  margin-top: 7px;
  font-size: 14px;
}

.block-status {
  padding: 6px 9px;
  border-radius: 4px;
  background: #3a3020;
  color: #e5bd7d;
  font-size: 9px;
}

.block-status.complete {
  background: #203c31;
  color: #64ce9b;
}

.translation-field {
  padding-bottom: 17px;
  border-bottom: 1px solid #303136;
}

.nested-translations {
  display: flex;
  flex-direction: column;
  gap: 15px;
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid #35363b;
}

.nested-translations h4 {
  color: #35c6d8;
  font-size: 11px;
}

.nested-translation {
  display: grid;
  grid-template-columns: 85px minmax(0, 1fr);
  gap: 12px;
  padding-bottom: 15px;
  border-bottom: 1px solid #35363b;
}

.nested-translation img {
  width: 85px;
  height: 85px;
  object-fit: cover;
  border-radius: 5px;
}

.nested-translation .field {
  grid-column: 2;
}

.empty-translations {
  padding: 35px;
  border: 1px dashed #414248;
  border-radius: 7px;
  text-align: center;
}

.empty-translations h3 {
  font-size: 14px;
}

.empty-translations p {
  margin-top: 8px;
  color: #929397;
  font-size: 11px;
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

.progress-labels span,
.help-text {
  color: #929397;
  font-size: 10px;
}

.help-text {
  margin-top: 14px;
  line-height: 1.7;
}

/* MULTIMEDIA */

.cover {
  display: block;
  width: 220px;
  max-height: 160px;
  object-fit: cover;
  border-radius: 7px;
}

.no-cover {
  padding: 20px;
  background: #202125;
  color: #929397;
  border-radius: 6px;
  font-size: 11px;
}

.new-cover {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 10px;
  margin-top: 15px;
}

.new-cover span {
  color: #35c6d8;
  font-size: 11px;
}

.new-cover img {
  width: 220px;
  max-height: 160px;
  object-fit: cover;
  border-radius: 7px;
}

.gallery {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.gallery-item {
  position: relative;
  width: 105px;
  height: 90px;
}

.gallery-item img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 6px;
}

.gallery-item button {
  position: absolute;
  top: 3px;
  right: 3px;
  width: 23px;
  height: 23px;
  background: #18191c;
  color: #ff8585;
  border: none;
  border-radius: 50%;
  cursor: pointer;
}

.remove-button {
  background: transparent;
  color: #ff8585;
  border: none;
  font-size: 11px;
  cursor: pointer;
}

/* PUBLICACIÓN */

.check {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 18px 0;
  cursor: pointer;
}

.check input {
  accent-color: #35c6d8;
  width: 16px;
  height: 16px;
}

.check span {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.check strong {
  font-size: 11px;
}

.check small {
  color: #777981;
  font-size: 10px;
}

/* VISTA PREVIA */

.preview-section {
  overflow: hidden;
}

.preview-section :deep(.content-preview) {
  width: 100%;
  min-width: 0;
}

/* BOTONES */

.back-button,
.save-button {
  padding: 13px 18px;
  border-radius: 6px;
  cursor: pointer;
  font-size: 12px;
}

.back-button {
  background: transparent;
  color: #aaa;
  border: 1px solid #35363b;
}

.back-button:hover {
  border-color: #35c6d8;
  color: #35c6d8;
}

.save-button {
  background: #35c6d8;
  color: #11191b;
  border: none;
  font-weight: bold;
}

.save-button:hover:not(:disabled) {
  background: #83e5ed;
}

.save-button:disabled {
  opacity: .5;
  cursor: wait;
}

.actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

/* MENSAJES */

.feedback {
  padding: 13px;
  border-radius: 6px;
  font-size: 12px;
  line-height: 1.6;
}

.error {
  color: #ff8585;
  background: #422527;
}

.success {
  color: #64ce9b;
  background: #203c31;
}

.message {
  padding: 60px;
  text-align: center;
  color: #aaa;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 15px;
}

/* RESPONSIVE */

@media (max-width: 650px) {
  .editor-page {
    padding: 20px;
  }

  .header {
    align-items: flex-start;
    flex-direction: column;
  }

  .section {
    padding: 20px;
  }

  .language-tabs {
    grid-template-columns: 1fr;
  }

  .alignment-control {
    align-items: flex-start;
    flex-direction: column;
  }

  .nested-translation {
    grid-template-columns: 1fr;
  }

  .nested-translation .field {
    grid-column: 1;
  }

  .actions {
    flex-direction: column-reverse;
  }

  .actions button {
    width: 100%;
  }

  .progress-labels {
    flex-direction: column;
  }
}
</style>
