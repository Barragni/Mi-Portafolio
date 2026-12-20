
<template>
  <main class="editor-page">
    <header class="page-header">
      <div>
        <span class="eyebrow">GESTIÓN DE CONTENIDO</span>
        <h1>Nuevo proyecto</h1>
        <p>Completa la información y construye su presentación visual.</p>
      </div>
      <button class="back-button" @click="router.push('/admin/projects')">
        ← Volver a proyectos
      </button>
    </header>

    <form @submit.prevent="saveProject" class="editor-form">

      <section class="form-section">
        <div class="section-heading">
          <span class="section-number">01</span>
          <div>
            <h2>Información general</h2>
            <p>Datos principales del proyecto.</p>
          </div>
        </div>

        <div class="field">
          <label>Nombre del proyecto *</label>
          <input v-model="form.title" maxlength="120" required placeholder="Ej. SpeakEasy"/>
        </div>

        <div class="field">
          <label>Descripción corta</label>
          <input v-model="form.short_description" maxlength="180" placeholder="Resume tu proyecto"/>
        </div>

        <div class="field">
          <label>Descripción completa</label>
          <textarea v-model="form.description" rows="5" placeholder="Introducción general del proyecto..."></textarea>
        </div>

        <div class="field-grid">
          <div class="field">
            <label>Categoría</label>
            <select v-model="form.category">
              <option value="">Seleccionar categoría</option>
              <option v-for="category in categories" :key="category.id" :value="category.name">
                {{ category.name }}
              </option>
            </select>
          </div>

          <div class="field">
            <label>Año</label>
            <input v-model.number="form.project_year" type="number" min="1900" max="2100"/>
          </div>
        </div>
      </section>

      <section class="form-section">
        <div class="section-heading">
          <span class="section-number">02</span>
          <div>
            <h2>Información profesional</h2>
            <p>Tu participación y herramientas utilizadas.</p>
          </div>
        </div>

        <div class="field">
          <label>Mi rol</label>
          <input v-model="form.role" placeholder="Ej. Desarrollador, diseñador UX/UI..."/>
        </div>

        <div class="field">
          <label>Herramientas y tecnologías</label>
          <input v-model="toolsInput" placeholder="Vue, Figma, Python..."/>
          <small>Separa cada herramienta mediante una coma.</small>
        </div>
      </section>

      <section class="form-section">
        <div class="section-heading">
          <span class="section-number">03</span>
          <div>
            <h2>Portada y multimedia</h2>
            <p>Recursos principales del proyecto.</p>
          </div>
        </div>

        <div class="field">
          <label>Imagen de portada *</label>
          <label class="upload-area">
            <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" hidden @change="selectCover"/>
            <img v-if="coverPreview" :src="coverPreview" class="cover-preview"/>
            <template v-else>
              <span class="upload-icon">↑</span>
              <strong>Seleccionar portada</strong>
              <small>Máximo 10 MB.</small>
            </template>
          </label>
          <button v-if="coverPreview" type="button" class="remove-button" @click="removeCover">Eliminar portada</button>
        </div>

        <div class="field">
          <label>Galería tradicional</label>
          <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" multiple @change="selectGallery"/>
          <div v-if="galleryPreviews.length" class="gallery-grid">
            <div v-for="(image,index) in galleryPreviews" :key="image.id" class="gallery-item">
              <img :src="image.url"/>
              <button type="button" @click="removeGalleryImage(index)">×</button>
            </div>
          </div>
        </div>

        <div class="field">
          <label>Enlace de video principal</label>
          <input v-model="form.video_url" type="url" placeholder="https://youtube.com/..."/>
        </div>

        <div class="field">
          <label>Enlace externo</label>
          <input v-model="form.project_url" type="url" placeholder="https://..."/>
        </div>
      </section>

      <!-- NUEVO CONSTRUCTOR -->
      <section class="form-section content-section">
        <div class="section-heading">
          <span class="section-number">04</span>
          <div>
            <h2>Presentación narrativa</h2>
            <p>Construye el caso de estudio mediante bloques de contenido.</p>
          </div>
        </div>

        <ProjectContentEditor
          v-model="contentBlocks"
          :project-id="draftProjectId"
        />

        <div class="preview-section">
          <h3>Vista previa de la presentación</h3>
          <ProjectContentRenderer :model-value="contentBlocks"/>
          <p v-if="!contentBlocks.blocks.length" class="preview-empty">
            Agrega bloques para visualizar tu presentación.
          </p>
        </div>
      </section>

      <section class="form-section">
        <div class="section-heading">
          <span class="section-number">05</span>
          <div>
            <h2>Publicación</h2>
            <p>Define la visibilidad del proyecto.</p>
          </div>
        </div>

        <label class="toggle-option">
          <input type="checkbox" v-model="form.featured"/>
          <span>
            <strong>Destacar proyecto</strong>
            <small>Mostrarlo como trabajo destacado.</small>
          </span>
        </label>

        <div class="publish-options">
          <label class="publish-choice" :class="{selected:!form.is_published}">
            <input type="radio" :value="false" v-model="form.is_published"/>
            <span><strong>Guardar borrador</strong><small>Solo visible para ti.</small></span>
          </label>

          <label class="publish-choice" :class="{selected:form.is_published}">
            <input type="radio" :value="true" v-model="form.is_published"/>
            <span><strong>Publicar proyecto</strong><small>Visible para los visitantes.</small></span>
          </label>
        </div>
      </section>

      <p v-if="error" class="feedback error">{{ error }}</p>

      <div class="form-actions">
        <button type="button" class="cancel-button" @click="router.push('/admin/projects')" :disabled="saving">Cancelar</button>
        <button type="submit" class="save-button" :disabled="saving">
          {{ saving ? 'Guardando...' : form.is_published ? 'Publicar proyecto →' : 'Guardar borrador →' }}
        </button>
      </div>
    </form>
  </main>
</template>

<script setup>
import { ref, reactive, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { supabase } from '../lib/supabase'
import ProjectContentEditor from '../components/project-builder/ProjectContentEditor.vue'
import ProjectContentRenderer from '../components/project-builder/ProjectContentRenderer.vue'

const router = useRouter()
const ADMIN_UID = '1ca7cbcb-f56c-4dce-8afa-2fdb87811ca5'

const saving = ref(false)
const error = ref('')
const categories = ref([])
const toolsInput = ref('')
const coverFile = ref(null)
const coverPreview = ref('')
const galleryFiles = ref([])
const galleryPreviews = ref([])
const contentBlocks = ref({ version: 1, blocks: [] })
const draftProjectId = ref(crypto.randomUUID())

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

function makeSlug(value) {
  return value.normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase().trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

function validImage(file) {
  return ['image/jpeg','image/png','image/webp','image/gif'].includes(file.type)
    && file.size <= 10 * 1024 * 1024
}

async function checkAdmin() {
  const { data: { user }, error } = await supabase.auth.getUser()
  if (error || !user || user.id !== ADMIN_UID) {
    await supabase.auth.signOut()
    await router.replace('/login')
    return false
  }
  return true
}

async function loadCategories() {
  const { data, error } = await supabase
    .from('categories')
    .select('id,name')
    .order('name')

  if (error) throw error
  categories.value = data || []
}

function selectCover(event) {
  const file = event.target.files?.[0]
  if (!file) return
  if (!validImage(file)) {
    error.value = 'Selecciona una imagen válida de máximo 10 MB.'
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
    error.value = 'Todas las imágenes deben ser válidas y pesar máximo 10 MB.'
    event.target.value = ''
    return
  }
  if (galleryFiles.value.length + files.length > 20) {
    error.value = 'Máximo 20 imágenes en la galería.'
    event.target.value = ''
    return
  }
  files.forEach(file => {
    galleryFiles.value.push(file)
    galleryPreviews.value.push({
      id: crypto.randomUUID(),
      url: URL.createObjectURL(file)
    })
  })
  error.value = ''
  event.target.value = ''
}

function removeGalleryImage(index) {
  URL.revokeObjectURL(galleryPreviews.value[index].url)
  galleryFiles.value.splice(index, 1)
  galleryPreviews.value.splice(index, 1)
}

async function uploadImage(file, projectId, folder) {
  const extension = file.name.split('.').pop().toLowerCase()
  const path = `${projectId}/${folder}/${crypto.randomUUID()}.${extension}`

  const { error } = await supabase.storage
    .from('project-images')
    .upload(path, file, { contentType: file.type })

  if (error) throw error

  return {
    path,
    url: supabase.storage.from('project-images').getPublicUrl(path).data.publicUrl
  }
}

async function saveProject() {
  error.value = ''

  if (!form.title.trim()) {
    error.value = 'El título es obligatorio.'
    return
  }

  if (!coverFile.value) {
    error.value = 'Selecciona una imagen de portada.'
    return
  }

  if (!await checkAdmin()) return

  saving.value = true
  const uploadedPaths = []

  try {
    const projectId = crypto.randomUUID()

    const cover = await uploadImage(coverFile.value, projectId, 'cover')
    uploadedPaths.push(cover.path)

    const galleryUrls = []

    for (const file of galleryFiles.value) {
      const image = await uploadImage(file, projectId, 'gallery')
      galleryUrls.push(image.url)
      uploadedPaths.push(image.path)
    }

    const baseSlug = makeSlug(form.title)
    if (!baseSlug) throw new Error('El título no genera un enlace válido.')

    let slug = baseSlug
    let suffix = 2

    while (true) {
      const { data, error } = await supabase
        .from('projects').select('id').eq('slug', slug).maybeSingle()
      if (error) throw error
      if (!data) break
      slug = `${baseSlug}-${suffix++}`
    }

    const projectData = {
      title: form.title.trim(),
      slug,
      short_description: form.short_description.trim() || null,
      description: form.description.trim() || null,
      category: form.category || null,
      role: form.role.trim() || null,
      project_year: form.project_year || null,
      tools: toolsInput.value.split(',').map(x => x.trim()).filter(Boolean),
      cover_image_url: cover.url,
      gallery_urls: galleryUrls,
      video_url: form.video_url.trim() || null,
      project_url: form.project_url.trim() || null,
      content_blocks: contentBlocks.value,
      is_published: form.is_published,
      featured: form.featured,
      sort_order: 0
    }

    const { error: insertError } = await supabase
      .from('projects').insert(projectData)

    if (insertError) throw insertError

    await router.push('/admin/projects')

  } catch (err) {
    console.error(err)
    error.value = err.message || 'No fue posible guardar el proyecto.'

    if (uploadedPaths.length) {
      await supabase.storage.from('project-images').remove(uploadedPaths)
    }
  } finally {
    saving.value = false
  }
}

onMounted(async () => {
  if (!await checkAdmin()) return
  try {
    await loadCategories()
  } catch (err) {
    error.value = 'No fue posible cargar las categorías: ' + err.message
  }
})

onUnmounted(() => {
  if (coverPreview.value) URL.revokeObjectURL(coverPreview.value)
  galleryPreviews.value.forEach(image => URL.revokeObjectURL(image.url))
})
</script>

<style scoped>
.editor-page{max-width:1150px;margin:auto;padding:42px;color:#f1f2f3}
.page-header{display:flex;justify-content:space-between;align-items:center;gap:20px;margin-bottom:35px}
.eyebrow{color:#35c6d8;font-size:10px;letter-spacing:2px;font-weight:700}
.page-header h1{margin:12px 0 8px;font-size:29px}
.page-header p,.section-heading p{color:#898a90;font-size:12px;line-height:1.6}
.form-section{padding:28px;background:#18191c;border:1px solid #292a2e;border-radius:9px}
.editor-form{display:flex;flex-direction:column;gap:20px}
.section-heading{display:flex;align-items:center;gap:15px;margin-bottom:27px}
.section-number{width:37px;height:37px;display:grid;place-items:center;border-radius:7px;background:#203b40;color:#35c6d8;font-size:12px;font-weight:bold}
.section-heading h2{font-size:14px;margin-bottom:5px}
.field{display:flex;flex-direction:column;gap:10px;margin-bottom:22px}
.field label{color:#d4d5d8;font-size:11px;font-weight:600}
.field input:not([type=file]),.field textarea,.field select{width:100%;box-sizing:border-box;padding:14px;background:#202125;border:1px solid #35363b;border-radius:6px;color:white;font-size:12px;outline:none}
.field input:focus,.field textarea:focus,.field select:focus{border-color:#35c6d8}
.field textarea{resize:vertical;line-height:1.7}
.field small{color:#777981;font-size:10px}
.field-grid{display:grid;grid-template-columns:1fr 1fr;gap:18px}
.upload-area{min-height:145px;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:10px;padding:18px;border:1px dashed #45474d;border-radius:8px;background:#202125;cursor:pointer}
.upload-icon{color:#35c6d8;font-size:27px}
.upload-area strong{font-size:12px}
.upload-area small{color:#777981}
.cover-preview{max-width:100%;max-height:240px;object-fit:contain}
.remove-button{background:none;border:none;color:#ff8585;cursor:pointer}
.gallery-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(100px,1fr));gap:12px}
.gallery-item{height:100px;position:relative}
.gallery-item img{width:100%;height:100%;object-fit:cover;border-radius:5px}
.gallery-item button{position:absolute;top:3px;right:3px;border:0;border-radius:50%;background:#111;color:#ff8585;cursor:pointer}
.toggle-option,.publish-choice{display:flex;align-items:center;gap:13px;padding:17px;background:#202125;border:1px solid #35363b;border-radius:7px;cursor:pointer;margin-bottom:12px}
.toggle-option input,.publish-choice input{accent-color:#35c6d8}
.toggle-option span,.publish-choice span{display:flex;flex-direction:column;gap:5px}
.toggle-option strong,.publish-choice strong{font-size:11px}
.toggle-option small,.publish-choice small{color:#777981;font-size:10px}
.publish-options{display:grid;grid-template-columns:1fr 1fr;gap:15px}
.publish-choice.selected{border-color:#35c6d8;background:#203439}
.content-section{overflow:hidden}
.preview-section{margin-top:35px;padding-top:25px;border-top:1px solid #35363b}
.preview-section h3{font-size:14px;margin-bottom:25px}
.preview-empty{color:#898a90;font-size:12px}
.back-button,.cancel-button{padding:12px 16px;background:transparent;border:1px solid #35363b;border-radius:6px;color:#b5b6ba;font-size:11px;cursor:pointer}
.save-button{padding:14px 22px;background:#35c6d8;border:0;border-radius:6px;color:#11191b;font-size:12px;font-weight:bold;cursor:pointer}
.save-button:disabled{opacity:.5}
.form-actions{display:flex;justify-content:flex-end;gap:12px;padding:20px 0}
.feedback{padding:14px;border-radius:6px;font-size:12px}
.error{background:#422527;color:#ffaaaa}
@media(max-width:650px){.editor-page{padding:22px 16px}.page-header{flex-direction:column;align-items:flex-start}.field-grid,.publish-options{grid-template-columns:1fr}.form-section{padding:19px}.form-actions{flex-direction:column-reverse}.form-actions button{width:100%}}
</style>
