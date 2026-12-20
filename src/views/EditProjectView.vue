
<template>
  <main class="editor-page">
    <header class="header">
      <div>
        <span class="eyebrow">GESTIÓN DE CONTENIDO</span>
        <h1>Editar proyecto</h1>
        <p>Modifica la información y presentación de tu trabajo.</p>
      </div>
      <button class="back-button" @click="router.push('/admin/projects')">
        ← Volver
      </button>
    </header>

    <div v-if="loading" class="message">Cargando proyecto...</div>

    <form v-else-if="!loadError" @submit.prevent="saveChanges" class="form">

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
          <label>Nombre del proyecto *</label>
          <input v-model="form.title" maxlength="120" required/>
        </div>

        <div class="field">
          <label>Descripción corta</label>
          <input v-model="form.short_description" maxlength="180"/>
        </div>

        <div class="field">
          <label>Descripción completa</label>
          <textarea v-model="form.description" rows="6"></textarea>
        </div>

        <div class="grid">
          <div class="field">
            <label>Categoría</label>
            <select v-model="form.category" :disabled="loadingCategories">
              <option value="">Sin categoría</option>
              <option v-for="category in categories" :key="category.id" :value="category.name">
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
              <RouterLink to="/admin/categories" class="category-link">
                Administrar categorías
              </RouterLink>
            </small>
          </div>

          <div class="field">
            <label>Año del proyecto</label>
            <input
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
          <label>Mi rol en el proyecto</label>
          <input v-model="form.role"/>
        </div>

        <div class="field">
          <label>Herramientas y tecnologías</label>
          <input v-model="toolsInput" placeholder="Vue, Figma, Python..."/>
          <small>Separa cada herramienta mediante una coma.</small>
        </div>
      </section>

      <!-- 03 MULTIMEDIA TRADICIONAL -->
      <section class="section">
        <div class="section-heading">
          <span class="section-number">03</span>
          <div>
            <h2>Contenido multimedia</h2>
            <p>Administra los recursos tradicionales del proyecto.</p>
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

          <div v-else class="no-cover">No hay una portada disponible.</div>

          <label>Reemplazar portada</label>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            @change="selectCover"
          />

          <div v-if="coverPreview" class="new-cover">
            <span>Nueva portada seleccionada</span>
            <img :src="coverPreview" alt="Nueva portada"/>
            <button type="button" class="remove-button" @click="removeCover">
              Cancelar reemplazo
            </button>
          </div>
        </div>

        <div class="field">
          <label>Galería actual y nuevas imágenes</label>

          <div class="gallery">
            <div
              v-for="(url,index) in form.gallery_urls"
              :key="url"
              class="gallery-item"
            >
              <img :src="url" :alt="`Imagen ${index + 1}`"/>
              <button type="button" @click="removeExistingImage(index)">×</button>
            </div>

            <div
              v-for="(url,index) in previews"
              :key="url"
              class="gallery-item"
            >
              <img :src="url" alt="Nueva imagen"/>
              <button type="button" @click="removeNewImage(index)">×</button>
            </div>
          </div>

          <label>Agregar imágenes</label>
          <input
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp,image/gif"
            @change="selectGallery"
          />
          <small>Máximo 20 imágenes en total y 10 MB por imagen.</small>
        </div>

        <div class="field">
          <label>Enlace del video principal</label>
          <input v-model="form.video_url" type="url" placeholder="https://..."/>
        </div>

        <div class="field">
          <label>Enlace externo del proyecto</label>
          <input v-model="form.project_url" type="url" placeholder="https://..."/>
        </div>
      </section>

      <!-- 04 CONSTRUCTOR NARRATIVO -->
      <section class="section builder-section">
        <div class="section-heading">
          <span class="section-number">04</span>
          <div>
            <h2>Presentación narrativa</h2>
            <p>Edita la estructura visual de este proyecto.</p>
          </div>
        </div>

        <ProjectContentEditor
          v-model="contentBlocks"
          :project-id="String(route.params.id)"
        />

        <div class="preview-section">
          <div class="preview-heading">
            <span class="eyebrow">VISTA PREVIA</span>
            <h3>Así se organizará tu presentación</h3>
          </div>

          <ProjectContentRenderer :model-value="contentBlocks"/>

          <p v-if="!contentBlocks.blocks.length" class="empty-preview">
            Este proyecto todavía no tiene bloques narrativos.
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
          <input type="checkbox" v-model="form.featured"/>
          <span>
            <strong>Destacar este proyecto</strong>
            <small>Podrá aparecer en las secciones destacadas.</small>
          </span>
        </label>

        <label class="check">
          <input type="checkbox" v-model="form.is_published"/>
          <span>
            <strong>Proyecto publicado</strong>
            <small>Si está activado, será visible para los visitantes.</small>
          </span>
        </label>
      </section>

      <p v-if="error" class="feedback error">{{ error }}</p>
      <p v-if="success" class="feedback success">{{ success }}</p>

      <div class="actions">
        <button
          type="button"
          class="back-button"
          :disabled="saving"
          @click="router.push('/admin/projects')"
        >
          Cancelar
        </button>

        <button type="submit" class="save-button" :disabled="saving">
          {{ saving ? 'Guardando...' : 'Guardar cambios →' }}
        </button>
      </div>
    </form>

    <div v-else class="message error">
      {{ loadError }}
      <button class="back-button" @click="router.push('/admin/projects')">
        Volver a proyectos
      </button>
    </div>
  </main>
</template>

<script setup>
import { ref, reactive, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { supabase } from '../lib/supabase'
import ProjectContentEditor from '../components/project-builder/ProjectContentEditor.vue'
import ProjectContentRenderer from '../components/project-builder/ProjectContentRenderer.vue'

const route = useRoute()
const router = useRouter()

const ADMIN_UID = '1ca7cbcb-f56c-4dce-8afa-2fdb87811ca5'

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

async function checkAdmin() {
  const { data: { user }, error: authError } =
    await supabase.auth.getUser()

  if (authError || !user || user.id !== ADMIN_UID) {
    await supabase.auth.signOut()
    await router.replace('/login')
    return false
  }

  return true
}

async function loadCategories() {
  try {
    const { data, error } = await supabase
      .from('categories')
      .select('id,name,slug')
      .order('name', { ascending: true })

    if (error) throw error
    categories.value = data || []
  } catch (err) {
    console.error('Error cargando categorías:', err)
  } finally {
    loadingCategories.value = false
  }
}

async function loadProject() {
  if (!await checkAdmin()) return

  try {
    const { data, error } = await supabase
      .from('projects')
      .select('*')
      .eq('id', route.params.id)
      .single()

    if (error) throw error

    Object.assign(form, data)

    form.gallery_urls = Array.isArray(data.gallery_urls)
      ? [...data.gallery_urls]
      : []

    form.tools = Array.isArray(data.tools) ? data.tools : []
    toolsInput.value = form.tools.join(', ')
    oldCoverUrl.value = data.cover_image_url || ''

    contentBlocks.value =
      data.content_blocks &&
      Array.isArray(data.content_blocks.blocks)
        ? JSON.parse(JSON.stringify(data.content_blocks))
        : { version: 1, blocks: [] }

  } catch (err) {
    console.error('Error cargando proyecto:', err)
    loadError.value = 'No fue posible cargar el proyecto: ' + err.message
  } finally {
    loading.value = false
  }
}

function validImage(file) {
  return [
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/gif'
  ].includes(file.type) && file.size <= 10 * 1024 * 1024
}

function selectCover(event) {
  const file = event.target.files?.[0]
  if (!file) return

  if (!validImage(file)) {
    error.value = 'La imagen debe ser válida y pesar máximo 10 MB.'
    event.target.value = ''
    return
  }

  if (coverPreview.value) URL.revokeObjectURL(coverPreview.value)

  coverFile.value = file
  coverPreview.value = URL.createObjectURL(file)
  error.value = ''
  event.target.value = ''
}

function removeCover() {
  if (coverPreview.value) URL.revokeObjectURL(coverPreview.value)
  coverFile.value = null
  coverPreview.value = ''
}

function selectGallery(event) {
  const files = Array.from(event.target.files || [])

  if (files.some(file => !validImage(file))) {
    error.value = 'Las imágenes deben tener un formato válido y pesar máximo 10 MB.'
    event.target.value = ''
    return
  }

  if (form.gallery_urls.length + newImages.value.length + files.length > 20) {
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
  removedImages.value.push(url)
}

function removeNewImage(index) {
  URL.revokeObjectURL(previews.value[index])
  previews.value.splice(index, 1)
  newImages.value.splice(index, 1)
}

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
  const path = `${route.params.id}/${folder}/${crypto.randomUUID()}.${extension}`

  const { error } = await supabase.storage
    .from('project-images')
    .upload(path, file, {
      contentType: file.type,
      upsert: false
    })

  if (error) throw error

  return supabase.storage
    .from('project-images')
    .getPublicUrl(path).data.publicUrl
}

async function saveChanges() {
  error.value = ''
  success.value = ''

  if (!form.title.trim()) {
    error.value = 'El título es obligatorio.'
    return
  }

  if (!await checkAdmin()) return

  saving.value = true
  const uploadedUrls = []

  try {
    let coverUrl = form.cover_image_url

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

    const projectData = {
      title: form.title.trim(),
      slug: form.slug,
      short_description: form.short_description.trim() || null,
      description: form.description.trim() || null,
      category: form.category || null,
      role: form.role.trim() || null,
      project_year: form.project_year || null,
      tools: toolsInput.value
        .split(',')
        .map(item => item.trim())
        .filter(Boolean),
      cover_image_url: coverUrl,
      gallery_urls: [...form.gallery_urls, ...addedGallery],
      video_url: form.video_url.trim() || null,
      project_url: form.project_url.trim() || null,

      // Guardar la presentación narrativa.
      content_blocks: {
        version: 1,
        blocks: contentBlocks.value.blocks
      },

      is_published: form.is_published,
      featured: form.featured,
      updated_at: new Date().toISOString()
    }

    const { error: updateError } = await supabase
      .from('projects')
      .update(projectData)
      .eq('id', route.params.id)

    if (updateError) throw updateError

    // Eliminar imágenes tradicionales retiradas.
    const oldFiles = [...removedImages.value]

    if (coverFile.value && oldCoverUrl.value) {
      oldFiles.push(oldCoverUrl.value)
    }

    const paths = oldFiles.map(storagePath).filter(Boolean)

    if (paths.length) {
      const { error: cleanupError } = await supabase.storage
        .from('project-images')
        .remove(paths)

      if (cleanupError) {
        console.error('Error eliminando archivos antiguos:', cleanupError)
      }
    }

    await router.push('/admin/projects')

  } catch (err) {
    console.error('Error actualizando proyecto:', err)

    error.value = err.message || 'No fue posible actualizar el proyecto.'

    // Si falla el guardado, retirar solamente las imágenes nuevas subidas
    // desde este formulario. Los bloques existentes permanecen intactos.
    const paths = uploadedUrls.map(storagePath).filter(Boolean)

    if (paths.length) {
      await supabase.storage
        .from('project-images')
        .remove(paths)
    }

  } finally {
    saving.value = false
  }
}

onMounted(async () => {
  await Promise.all([
    loadCategories(),
    loadProject()
  ])
})

onUnmounted(() => {
  if (coverPreview.value) URL.revokeObjectURL(coverPreview.value)
  previews.value.forEach(url => URL.revokeObjectURL(url))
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
}

@media(max-width:650px) {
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
