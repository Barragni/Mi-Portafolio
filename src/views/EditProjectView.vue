
<template>
  <main class="editor-page">

    <!-- ENCABEZADO -->
    <header class="header">
      <div>
        <span class="eyebrow">GESTIÓN DE CONTENIDO</span>
        <h1>Editar proyecto</h1>
        <p>Modifica la información y presentación de tu trabajo.</p>
      </div>

      <button
        class="back-button"
        type="button"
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
      @submit.prevent="saveChanges"
      class="form"
    >

      <!-- 01 INFORMACIÓN GENERAL -->
      <section class="section">
        <div class="section-heading">
          <span class="section-number">01</span>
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
          <label for="shortDescription">Descripción corta</label>
          <input
            id="shortDescription"
            v-model="form.short_description"
            maxlength="180"
          />
        </div>

        <div class="field">
          <label for="description">Descripción completa</label>
          <textarea
            id="description"
            v-model="form.description"
            rows="6"
          ></textarea>
        </div>

        <div class="grid">
          <div class="field">
            <label for="category">Categoría</label>

            <select
              id="category"
              v-model="form.category"
              :disabled="loadingCategories"
            >
              <option value="">Sin categoría</option>

              <option
                v-for="category in categories"
                :key="category.id"
                :value="category.name"
              >
                {{ category.name }}
              </option>

              <option
                v-if="form.category && !categories.some(item => item.name === form.category)"
                :value="form.category"
              >
                {{ form.category }} (categoría anterior)
              </option>
            </select>

            <small>
              <RouterLink
                to="/admin/categories"
                class="category-link"
              >
                Administrar categorías
              </RouterLink>
            </small>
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
        </div>
      </section>

      <!-- 02 INFORMACIÓN PROFESIONAL -->
      <section class="section">
        <div class="section-heading">
          <span class="section-number">02</span>
          <div>
            <h2>Información profesional</h2>
            <p>Tu participación y las herramientas utilizadas.</p>
          </div>
        </div>

        <div class="field">
          <label for="role">Mi rol en el proyecto</label>
          <input
            id="role"
            v-model="form.role"
          />
        </div>

        <div class="field">
          <label for="tools">Herramientas y tecnologías</label>
          <input
            id="tools"
            v-model="toolsInput"
            placeholder="Vue, Figma, Photoshop, Python..."
          />
          <small>Separa cada herramienta mediante una coma.</small>
        </div>
      </section>

      <!-- 03 CONTENIDO MULTIMEDIA -->
      <section class="section">
        <div class="section-heading">
          <span class="section-number">03</span>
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

            <img
              :src="coverPreview"
              alt="Nueva portada"
            />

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
              <img
                :src="url"
                :alt="`Imagen ${index + 1}`"
              />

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
              <img
                :src="url"
                alt="Nueva imagen"
              />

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
          <label for="video">Enlace del video</label>
          <input
            id="video"
            v-model="form.video_url"
            type="url"
            placeholder="https://www.youtube.com/watch?v=..."
          />
        </div>

        <div class="field">
          <label for="projectUrl">Enlace externo del proyecto</label>
          <input
            id="projectUrl"
            v-model="form.project_url"
            type="url"
            placeholder="https://..."
          />
        </div>
      </section>

      <!-- 04 PRESENTACIÓN NARRATIVA -->
      <section class="section builder-section">
        <div class="section-heading">
          <span class="section-number">04</span>
          <div>
            <h2>Presentación narrativa</h2>
            <p>
              Construye y organiza el contenido visual de tu proyecto.
            </p>
          </div>
        </div>

        <ProjectContentEditor
          v-model="contentBlocks"
          :project-id="String(route.params.id)"
        />

        <div class="preview-section">
          <div class="preview-heading">
            <span class="eyebrow">VISTA PREVIA</span>
            <h3>Presentación del proyecto</h3>
          </div>

          <ProjectContentRenderer
            :model-value="contentBlocks"
          />

          <p
            v-if="!contentBlocks.blocks.length"
            class="empty-preview"
          >
            Este proyecto todavía no tiene bloques narrativos.
            Puedes agregarlos desde el constructor.
          </p>
        </div>
      </section>

      <!-- 05 PUBLICACIÓN -->
      <section class="section">
        <div class="section-heading">
          <span class="section-number">05</span>
          <div>
            <h2>Publicación</h2>
            <p>Controla la visibilidad de tu trabajo.</p>
          </div>
        </div>

        <label class="check">
          <input
            type="checkbox"
            v-model="form.featured"
          />

          <span>
            <strong>Destacar este proyecto</strong>
            <small>
              Podrá aparecer en las secciones destacadas.
            </small>
          </span>
        </label>

        <label class="check">
          <input
            type="checkbox"
            v-model="form.is_published"
          />

          <span>
            <strong>Proyecto publicado</strong>
            <small>
              Si está activado, será visible para los visitantes.
            </small>
          </span>
        </label>
      </section>

      <!-- MENSAJES -->
      <p
        v-if="error"
        class="feedback error"
      >
        {{ error }}
      </p>

      <p
        v-if="success"
        class="feedback success"
      >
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
          {{ saving ? 'Guardando...' : 'Guardar cambios →' }}
        </button>
      </div>

    </form>

    <div
      v-else
      class="message error"
    >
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
  onMounted,
  onUnmounted
} from 'vue'

import {
  useRoute,
  useRouter
} from 'vue-router'

import { supabase } from '../lib/supabase'

import ProjectContentEditor from '../components/project-builder/ProjectContentEditor.vue'
import ProjectContentRenderer from '../components/project-builder/ProjectContentRenderer.vue'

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
const loadingCategories = ref(true)
const saving = ref(false)

const error = ref('')
const success = ref('')
const loadError = ref('')

const categories = ref([])
const toolsInput = ref('')

const coverFile = ref(null)
const coverPreview = ref('')

const newImages = ref([])
const previews = ref([])
const removedImages = ref([])

const oldCoverUrl = ref('')

const contentBlocks = ref({
  version: 1,
  blocks: []
})

// --------------------------------------------------
// FORMULARIO
// --------------------------------------------------

const form = reactive({
  title: '',
  slug: '',
  short_description: '',
  description: '',
  category: '',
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
// NORMALIZACIÓN DE TEXTO
// --------------------------------------------------

function cleanText(value) {
  return String(value ?? '').trim()
}

function cleanArray(value) {
  return Array.isArray(value)
    ? value.filter(Boolean)
    : []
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
// CATEGORÍAS
// --------------------------------------------------

async function loadCategories() {
  try {
    const { data, error } = await supabase
      .from('categories')
      .select('id, name, slug')
      .order('name', {
        ascending: true
      })

    if (error) throw error

    categories.value = data || []

  } catch (err) {
    console.error(
      'Error cargando categorías:',
      err
    )
  } finally {
    loadingCategories.value = false
  }
}

// --------------------------------------------------
// CARGAR PROYECTO
// --------------------------------------------------

async function loadProject() {
  if (!await checkAdmin()) return

  try {
    const { data, error: queryError } = await supabase
      .from('projects')
      .select('*')
      .eq('id', route.params.id)
      .single()

    if (queryError) throw queryError

    // Información general.
    Object.assign(form, {
      title: cleanText(data.title),
      slug: cleanText(data.slug),
      short_description: cleanText(data.short_description),
      description: cleanText(data.description),
      category: cleanText(data.category),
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

    // Recuperar los bloques narrativos.
    const savedContent = data.content_blocks

    contentBlocks.value =
      savedContent &&
      typeof savedContent === 'object' &&
      Array.isArray(savedContent.blocks)
        ? JSON.parse(JSON.stringify(savedContent))
        : {
            version: 1,
            blocks: []
          }

  } catch (err) {
    console.error(
      'Error cargando proyecto:',
      err
    )

    loadError.value =
      'No fue posible cargar el proyecto: ' +
      (err.message || 'Error desconocido.')

  } finally {
    loading.value = false
  }
}

// --------------------------------------------------
// VALIDACIÓN DE IMÁGENES
// --------------------------------------------------

function validImage(file) {
  const allowed = [
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/gif'
  ]

  return (
    file &&
    allowed.includes(file.type) &&
    file.size <= 10 * 1024 * 1024
  )
}

// --------------------------------------------------
// PORTADA
// --------------------------------------------------

function selectCover(event) {
  const file = event.target.files?.[0]

  if (!file) return

  if (!validImage(file)) {
    error.value =
      'La imagen debe ser válida y pesar máximo 10 MB.'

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

// --------------------------------------------------
// GALERÍA TRADICIONAL
// --------------------------------------------------

function selectGallery(event) {
  const files = Array.from(
    event.target.files || []
  )

  if (files.some(file => !validImage(file))) {
    error.value =
      'Las imágenes deben tener un formato válido y pesar máximo 10 MB.'

    event.target.value = ''
    return
  }

  const total =
    form.gallery_urls.length +
    newImages.value.length +
    files.length

  if (total > 20) {
    error.value =
      'El máximo de imágenes de galería es 20.'

    event.target.value = ''
    return
  }

  files.forEach(file => {
    newImages.value.push(file)

    previews.value.push(
      URL.createObjectURL(file)
    )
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
  const preview = previews.value[index]

  if (preview) {
    URL.revokeObjectURL(preview)
  }

  previews.value.splice(index, 1)
  newImages.value.splice(index, 1)
}

// --------------------------------------------------
// SUPABASE STORAGE
// --------------------------------------------------

function storagePath(url) {
  if (!url) return null

  const marker = '/project-images/'
  const index = url.indexOf(marker)

  if (index < 0) return null

  return url
    .slice(index + marker.length)
    .split('?')[0]
}

async function uploadImage(file, folder) {
  const extension = file.name
    .split('.')
    .pop()
    .toLowerCase()

  const path = [
    route.params.id,
    folder,
    `${crypto.randomUUID()}.${extension}`
  ].join('/')

  const { error: uploadError } = await supabase.storage
    .from('project-images')
    .upload(path, file, {
      contentType: file.type,
      upsert: false
    })

  if (uploadError) {
    throw uploadError
  }

  return supabase.storage
    .from('project-images')
    .getPublicUrl(path)
    .data.publicUrl
}

// --------------------------------------------------
// GUARDAR CAMBIOS
// --------------------------------------------------

async function saveChanges() {
  error.value = ''
  success.value = ''

  const title = cleanText(form.title)

  if (!title) {
    error.value = 'El título es obligatorio.'
    return
  }

  if (!await checkAdmin()) return

  saving.value = true

  const uploadedUrls = []

  try {
    // PORTADA
    let coverUrl = form.cover_image_url || null

    if (coverFile.value) {
      coverUrl = await uploadImage(
        coverFile.value,
        'cover'
      )

      uploadedUrls.push(coverUrl)
    }

    // GALERÍA
    const addedGallery = []

    for (const file of newImages.value) {
      const url = await uploadImage(
        file,
        'gallery'
      )

      addedGallery.push(url)
      uploadedUrls.push(url)
    }

    // HERRAMIENTAS
    const tools = cleanText(toolsInput.value)
      .split(',')
      .map(item => cleanText(item))
      .filter(Boolean)

    // CONTENIDO NARRATIVO
    const normalizedBlocks = {
      version: 1,
      blocks: Array.isArray(contentBlocks.value.blocks)
        ? contentBlocks.value.blocks
        : []
    }

    // DATOS DEL PROYECTO
    const projectData = {
      title,

      slug: cleanText(form.slug),

      short_description:
        cleanText(form.short_description) || null,

      description:
        cleanText(form.description) || null,

      category:
        cleanText(form.category) || null,

      role:
        cleanText(form.role) || null,

      project_year:
        form.project_year || null,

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

      content_blocks: normalizedBlocks,

      is_published: Boolean(form.is_published),

      featured: Boolean(form.featured),

      updated_at: new Date().toISOString()
    }

    // ACTUALIZAR SUPABASE
    const { error: updateError } = await supabase
      .from('projects')
      .update(projectData)
      .eq('id', route.params.id)

    if (updateError) {
      throw updateError
    }

    // LIMPIAR IMÁGENES TRADICIONALES RETIRADAS.
    const oldFiles = [
      ...removedImages.value
    ]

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
        console.error(
          'No se pudieron eliminar algunos archivos antiguos:',
          cleanupError
        )
      }
    }

    success.value = '¡Proyecto actualizado correctamente!'

    // Actualizar referencias locales.
    form.cover_image_url = coverUrl || ''
    form.gallery_urls = projectData.gallery_urls

    oldCoverUrl.value = coverUrl || ''

    coverFile.value = null
    newImages.value = []
    removedImages.value = []

    // Liberar previsualizaciones locales.
    if (coverPreview.value) {
      URL.revokeObjectURL(coverPreview.value)
    }

    coverPreview.value = ''

    previews.value.forEach(url => {
      URL.revokeObjectURL(url)
    })

    previews.value = []

    // Dar tiempo para leer el mensaje de éxito.
    // No abandonar inmediatamente el formulario.
    
  } catch (err) {
    console.error(
      'Error actualizando proyecto:',
      err
    )

    error.value =
      err.message ||
      'No fue posible actualizar el proyecto.'

    // Retirar únicamente los archivos nuevos
    // subidos por esta operación si falla el guardado.
    const paths = uploadedUrls
      .map(storagePath)
      .filter(Boolean)

    if (paths.length) {
      const { error: cleanupError } = await supabase.storage
        .from('project-images')
        .remove(paths)

      if (cleanupError) {
        console.error(
          'Error limpiando archivos nuevos:',
          cleanupError
        )
      }
    }

  } finally {
    saving.value = false
  }
}

// --------------------------------------------------
// INICIALIZACIÓN
// --------------------------------------------------

onMounted(async () => {
  await Promise.all([
    loadCategories(),
    loadProject()
  ])
})

// --------------------------------------------------
// LIMPIEZA LOCAL
// --------------------------------------------------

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

h1 {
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
  font-size: 14px;
  margin-bottom: 5px;
}

.section-heading p {
  font-size: 11px;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 9px;
  margin-bottom: 20px;
}

.field:last-child {
  margin-bottom: 0;
}

label {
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
  min-height: 120px;
  line-height: 1.7;
}

.field small {
  color: #777981;
  font-size: 10px;
}

.category-link {
  color: #35c6d8;
  text-decoration: none;
}

.grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 15px;
}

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
  background: #18191c;
  color: #ff8585;
  border: none;
  border-radius: 50%;
  cursor: pointer;
  width: 23px;
  height: 23px;
}

.remove-button {
  background: transparent;
  color: #ff8585;
  border: none;
  font-size: 11px;
  cursor: pointer;
}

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

.builder-section {
  overflow: hidden;
}

.preview-section {
  margin-top: 35px;
  padding-top: 25px;
  border-top: 1px solid #35363b;
}

.preview-heading {
  margin-bottom: 25px;
}

.preview-heading h3 {
  margin-top: 12px;
  font-size: 16px;
}

.empty-preview {
  color: #929397;
  font-size: 12px;
  margin-top: 20px;
}

@media(max-width: 650px) {
  .editor-page {
    padding: 20px;
  }

  .grid {
    grid-template-columns: 1fr;
  }

  .header {
    align-items: flex-start;
    flex-direction: column;
  }

  .section {
    padding: 20px;
  }

  .actions {
    flex-direction: column-reverse;
  }

  .actions button {
    width: 100%;
  }
}
</style>
