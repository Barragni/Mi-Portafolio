
<template>
  <main class="editor-page">

    <header class="page-header">
      <div>
        <span class="eyebrow">GESTIÓN DE CONTENIDO</span>
        <h1>Nuevo proyecto</h1>
        <p>Completa la información para incorporar un trabajo a tu portafolio.</p>
      </div>

      <button class="back-button" @click="router.push('/admin/projects')">
        ← Volver a proyectos
      </button>
    </header>

    <form @submit.prevent="saveProject" class="editor-form">

      <!-- INFORMACIÓN GENERAL -->
      <section class="form-section">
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
            type="text"
            placeholder="Ej. Diseño de identidad visual"
            maxlength="120"
            required
          />
        </div>

        <div class="field">
          <label for="shortDescription">Descripción corta</label>
          <input
            id="shortDescription"
            v-model="form.short_description"
            type="text"
            maxlength="180"
            placeholder="Una frase que resuma tu proyecto"
          />
        </div>

        <div class="field">
          <label for="description">Descripción completa</label>
          <textarea
            id="description"
            v-model="form.description"
            rows="6"
            placeholder="Explica el objetivo, desarrollo y resultado del proyecto..."
          ></textarea>
        </div>

        <div class="field-grid">
          <div class="field">
            <label for="category">Categoría</label>

            <select id="category" v-model="form.category">
              <option value="">Seleccionar categoría</option>
              <option
                v-for="category in categories"
                :key="category.id"
                :value="category.name"
              >
                {{ category.name }}
              </option>
            </select>

            <small v-if="categories.length === 0">
              Todavía no tienes categorías.
              <RouterLink to="/admin/categories" class="category-link">
                Crear categorías
              </RouterLink>
            </small>

            <small v-else>
              Las categorías se administran desde el menú Categorías.
            </small>
          </div>

          <div class="field">
            <label for="year">Año del proyecto</label>
            <input
              id="year"
              v-model.number="form.project_year"
              type="number"
              min="1900"
              :max="new Date().getFullYear() + 5"
              placeholder="2026"
            />
          </div>
        </div>
      </section>

      <!-- INFORMACIÓN PROFESIONAL -->
      <section class="form-section">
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
            placeholder="Ej. Diseñador UX/UI, desarrollador frontend..."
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

      <!-- MULTIMEDIA -->
      <section class="form-section">
        <div class="section-heading">
          <span class="section-number">03</span>
          <div>
            <h2>Contenido multimedia</h2>
            <p>Las imágenes y videos que mostrarán tu trabajo.</p>
          </div>
        </div>

        <div class="field">
          <label>Imagen de portada *</label>

          <label class="upload-area">
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              @change="selectCover"
              hidden
            />

            <img
              v-if="coverPreview"
              :src="coverPreview"
              class="cover-preview"
            />

            <template v-else>
              <span class="upload-icon">↑</span>
              <strong>Seleccionar imagen de portada</strong>
              <small>JPG, PNG, WEBP o GIF. Máximo 10 MB.</small>
            </template>
          </label>

          <button
            v-if="coverPreview"
            type="button"
            class="remove-button"
            @click="removeCover"
          >
            Eliminar portada
          </button>
        </div>

        <div class="field">
          <label>Galería de imágenes</label>

          <label class="upload-area gallery-upload">
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              multiple
              @change="selectGallery"
              hidden
            />
            <span class="upload-icon">＋</span>
            <strong>Agregar imágenes a la galería</strong>
            <small>Puedes seleccionar varias imágenes.</small>
          </label>

          <div v-if="galleryPreviews.length" class="gallery-grid">
            <div
              v-for="(image, index) in galleryPreviews"
              :key="image.id"
              class="gallery-item"
            >
              <img :src="image.url" />
              <button
                type="button"
                @click="removeGalleryImage(index)"
                aria-label="Eliminar imagen"
              >×</button>
            </div>
          </div>
        </div>

        <div class="field">
          <label for="video">Enlace del video</label>
          <input
            id="video"
            v-model="form.video_url"
            type="url"
            placeholder="https://www.youtube.com/watch?v=..."
          />
          <small>Recomendamos YouTube o Vimeo para evitar consumir almacenamiento.</small>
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

      <!-- PUBLICACIÓN -->
      <section class="form-section">
        <div class="section-heading">
          <span class="section-number">04</span>
          <div>
            <h2>Publicación</h2>
            <p>Decide cómo quieres guardar este proyecto.</p>
          </div>
        </div>

        <label class="toggle-option">
          <input type="checkbox" v-model="form.featured"/>
          <span>
            <strong>Destacar este proyecto</strong>
            <small>Podrá aparecer en las secciones destacadas del portafolio.</small>
          </span>
        </label>

        <div class="publish-options">
          <label
            class="publish-choice"
            :class="{ selected: !form.is_published }"
          >
            <input
              type="radio"
              :value="false"
              v-model="form.is_published"
            />
            <span>
              <strong>Guardar como borrador</strong>
              <small>Solo tú podrás verlo.</small>
            </span>
          </label>

          <label
            class="publish-choice"
            :class="{ selected: form.is_published }"
          >
            <input
              type="radio"
              :value="true"
              v-model="form.is_published"
            />
            <span>
              <strong>Publicar proyecto</strong>
              <small>Estará disponible para los visitantes.</small>
            </span>
          </label>
        </div>
      </section>

      <p v-if="error" class="feedback error">{{ error }}</p>
      <p v-if="success" class="feedback success">{{ success }}</p>

      <div class="form-actions">
        <button
          type="button"
          class="cancel-button"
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
          {{ saving ? 'Guardando proyecto...' : form.is_published ? 'Publicar proyecto →' : 'Guardar borrador →' }}
        </button>
      </div>

    </form>
  </main>
</template>

<script setup>
import { ref, reactive, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { supabase } from '../lib/supabase'

const router = useRouter()

const ADMIN_UID = '1ca7cbcb-f56c-4dce-8afa-2fdb87811ca5'

const saving = ref(false)
const loadingCategories = ref(true)
const categories = ref([])
const error = ref('')
const success = ref('')

const toolsInput = ref('')
const coverFile = ref(null)
const coverPreview = ref('')
const galleryFiles = ref([])
const galleryPreviews = ref([])

const form = reactive({
  title: '',
  short_description: '',
  description: '',
  category: '',
  role: '',
  project_year: new Date().getFullYear(),
  video_url: '',
  project_url: '',
  is_published: false,
  featured: false
})

async function loadCategories() {
  loadingCategories.value = true

  const { data, error: queryError } = await supabase
    .from('categories')
    .select('id, name, slug')
    .order('name', { ascending: true })

  if (queryError) {
    console.error('Error cargando categorías:', queryError)
    error.value = 'No fue posible cargar las categorías.'
  } else {
    categories.value = data || []
  }

  loadingCategories.value = false
}

function makeSlug(value) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

function validateImage(file) {
  const allowed = [
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/gif'
  ]

  return allowed.includes(file.type) &&
    file.size <= 10 * 1024 * 1024
}

function selectCover(event) {
  const file = event.target.files?.[0]
  if (!file) return

  if (!validateImage(file)) {
    error.value = 'La portada debe ser JPG, PNG, WEBP o GIF y pesar máximo 10 MB.'
    event.target.value = ''
    return
  }

  error.value = ''

  if (coverPreview.value) {
    URL.revokeObjectURL(coverPreview.value)
  }

  coverFile.value = file
  coverPreview.value = URL.createObjectURL(file)
}

function removeCover() {
  if (coverPreview.value) {
    URL.revokeObjectURL(coverPreview.value)
  }

  coverFile.value = null
  coverPreview.value = ''
}

function selectGallery(event) {
  const selected = Array.from(event.target.files || [])

  const invalid = selected.some(file => !validateImage(file))

  if (invalid) {
    error.value = 'Cada imagen debe pesar máximo 10 MB y tener un formato compatible.'
    event.target.value = ''
    return
  }

  if (galleryFiles.value.length + selected.length > 20) {
    error.value = 'Puedes agregar un máximo de 20 imágenes a la galería.'
    event.target.value = ''
    return
  }

  error.value = ''

  selected.forEach(file => {
    galleryFiles.value.push(file)

    galleryPreviews.value.push({
      id: crypto.randomUUID(),
      url: URL.createObjectURL(file)
    })
  })

  event.target.value = ''
}

function removeGalleryImage(index) {
  URL.revokeObjectURL(galleryPreviews.value[index].url)
  galleryFiles.value.splice(index, 1)
  galleryPreviews.value.splice(index, 1)
}

async function uploadImage(file, projectId, folder) {
  const extension = file.name.split('.').pop().toLowerCase()
  const filePath = `${projectId}/${folder}/${crypto.randomUUID()}.${extension}`

  const { error: uploadError } = await supabase.storage
    .from('project-images')
    .upload(filePath, file, {
      contentType: file.type,
      upsert: false
    })

  if (uploadError) throw uploadError

  const { data } = supabase.storage
    .from('project-images')
    .getPublicUrl(filePath)

  return data.publicUrl
}

async function saveProject() {
  error.value = ''
  success.value = ''

  if (!form.title.trim()) {
    error.value = 'El nombre del proyecto es obligatorio.'
    return
  }

  if (!coverFile.value) {
    error.value = 'Selecciona una imagen de portada.'
    return
  }

  const { data: { user }, error: authError } =
    await supabase.auth.getUser()

  if (authError || !user || user.id !== ADMIN_UID) {
    error.value = 'No tienes autorización para realizar esta acción.'
    await supabase.auth.signOut()
    await router.replace('/login')
    return
  }

  saving.value = true

  const uploadedPaths = []

  try {
    const projectId = crypto.randomUUID()

    const coverUrl = await uploadImage(
      coverFile.value,
      projectId,
      'cover'
    )

    uploadedPaths.push(coverUrl)

    const galleryUrls = []

    for (const file of galleryFiles.value) {
      const url = await uploadImage(file, projectId, 'gallery')
      galleryUrls.push(url)
      uploadedPaths.push(url)
    }

    const tools = toolsInput.value
      .split(',')
      .map(item => item.trim())
      .filter(Boolean)

    const baseSlug = makeSlug(form.title)

    if (!baseSlug) {
      throw new Error('El título no permite generar una dirección válida.')
    }

    let slug = baseSlug
    let suffix = 2

    while (true) {
      const { data: existing, error: slugError } = await supabase
        .from('projects')
        .select('id')
        .eq('slug', slug)
        .maybeSingle()

      if (slugError) throw slugError
      if (!existing) break

      slug = `${baseSlug}-${suffix}`
      suffix++
    }

    const projectData = {
      title: form.title.trim(),
      slug,
      short_description: form.short_description.trim() || null,
      description: form.description.trim() || null,
      category: form.category || null,
      role: form.role.trim() || null,
      project_year: form.project_year || null,
      tools,
      cover_image_url: coverUrl,
      gallery_urls: galleryUrls,
      video_url: form.video_url.trim() || null,
      project_url: form.project_url.trim() || null,
      is_published: form.is_published,
      featured: form.featured,
      sort_order: 0
    }

    const { error: insertError } = await supabase
      .from('projects')
      .insert(projectData)

    if (insertError) throw insertError

    await router.push('/admin/projects')

  } catch (err) {
    console.error('Error al guardar proyecto:', err)

    error.value = err.message || 'No fue posible guardar el proyecto.'

    if (uploadedPaths.length) {
      const paths = uploadedPaths.map(url => {
        const marker = '/project-images/'
        return url.split(marker)[1]
      }).filter(Boolean)

      if (paths.length) {
        await supabase.storage
          .from('project-images')
          .remove(paths)
      }
    }
  } finally {
    saving.value = false
  }
}

onMounted(loadCategories)

onUnmounted(() => {
  if (coverPreview.value) {
    URL.revokeObjectURL(coverPreview.value)
  }

  galleryPreviews.value.forEach(image => {
    URL.revokeObjectURL(image.url)
  })
})
</script>

<style scoped>
.editor-page {
  max-width: 1150px;
  margin: 0 auto;
  padding: 42px;
  color: #f1f2f3;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
  margin-bottom: 35px;
}

.eyebrow {
  color: #35c6d8;
  font-size: 10px;
  letter-spacing: 2px;
  font-weight: 700;
}

.page-header h1 {
  margin: 12px 0 8px;
  font-size: 29px;
}

.page-header p,
.section-heading p {
  color: #898a90;
  font-size: 12px;
  line-height: 1.6;
}

.back-button,
.cancel-button {
  padding: 12px 16px;
  background: transparent;
  border: 1px solid #35363b;
  border-radius: 6px;
  color: #b5b6ba;
  font-size: 11px;
  cursor: pointer;
}

.back-button:hover,
.cancel-button:hover {
  border-color: #35c6d8;
  color: #35c6d8;
}

.editor-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.form-section {
  padding: 28px;
  background: #18191c;
  border: 1px solid #292a2e;
  border-radius: 9px;
}

.section-heading {
  display: flex;
  align-items: center;
  gap: 15px;
  margin-bottom: 28px;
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

.field {
  display: flex;
  flex-direction: column;
  gap: 10px;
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

.field input:not([type="file"]),
.field textarea,
.field select {
  width: 100%;
  box-sizing: border-box;
  padding: 14px;
  background: #202125;
  border: 1px solid #35363b;
  border-radius: 6px;
  color: #f1f2f3;
  font-size: 12px;
  outline: none;
}

.field select {
  cursor: pointer;
}

.field select option {
  background: #202125;
  color: #f1f2f3;
}

.field input:focus,
.field textarea:focus,
.field select:focus {
  border-color: #35c6d8;
}

.field textarea {
  resize: vertical;
  min-height: 120px;
  line-height: 1.7;
}

.field small,
.upload-area small,
.toggle-option small,
.publish-choice small {
  color: #777981;
  font-size: 10px;
  line-height: 1.6;
}

.category-link {
  color: #35c6d8;
  text-decoration: none;
}

.category-link:hover {
  text-decoration: underline;
}

.field-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 18px;
}

.upload-area {
  min-height: 150px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: 10px;
  padding: 18px;
  border: 1px dashed #45474d;
  border-radius: 8px;
  background: #202125;
  cursor: pointer;
  text-align: center;
}

.upload-area:hover {
  border-color: #35c6d8;
}

.upload-area strong {
  font-size: 12px;
  color: #d5d6d8;
}

.upload-icon {
  color: #35c6d8;
  font-size: 27px;
}

.cover-preview {
  max-width: 100%;
  max-height: 240px;
  object-fit: contain;
  border-radius: 6px;
}

.remove-button {
  margin-top: 10px;
  background: none;
  border: none;
  color: #ff8585;
  font-size: 11px;
  cursor: pointer;
}

.gallery-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(115px, 1fr));
  gap: 12px;
  margin-top: 15px;
}

.gallery-item {
  position: relative;
  height: 110px;
  border-radius: 6px;
  overflow: hidden;
  background: #202125;
}

.gallery-item img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.gallery-item button {
  position: absolute;
  top: 5px;
  right: 5px;
  width: 25px;
  height: 25px;
  border: none;
  border-radius: 50%;
  background: #18191c;
  color: #ff8585;
  cursor: pointer;
  font-size: 17px;
}

.toggle-option,
.publish-choice {
  display: flex;
  align-items: center;
  gap: 13px;
  padding: 17px;
  background: #202125;
  border: 1px solid #35363b;
  border-radius: 7px;
  cursor: pointer;
}

.toggle-option {
  margin-bottom: 20px;
}

.toggle-option input,
.publish-choice input {
  accent-color: #35c6d8;
  width: 16px;
  height: 16px;
}

.toggle-option span,
.publish-choice span {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.toggle-option strong,
.publish-choice strong {
  font-size: 11px;
}

.publish-options {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 15px;
}

.publish-choice.selected {
  border-color: #35c6d8;
  background: #203439;
}

.feedback {
  padding: 14px;
  border-radius: 6px;
  font-size: 12px;
}

.error {
  background: #422527;
  color: #ffaaaa;
}

.success {
  background: #203c31;
  color: #64ce9b;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding: 20px 0;
}

.save-button {
  padding: 14px 22px;
  background: #35c6d8;
  border: none;
  border-radius: 6px;
  color: #11191b;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
}

.save-button:hover:not(:disabled) {
  background: #83e5ed;
}

.save-button:disabled {
  opacity: 0.5;
  cursor: wait;
}

@media (max-width: 650px) {
  .editor-page {
    padding: 25px 17px;
  }

  .page-header {
    align-items: flex-start;
    flex-direction: column;
  }

  .field-grid,
  .publish-options {
    grid-template-columns: 1fr;
  }

  .form-section {
    padding: 20px;
  }

  .form-actions {
    flex-direction: column-reverse;
  }

  .form-actions button {
    width: 100%;
  }
}
</style>
