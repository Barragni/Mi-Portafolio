
<template>
  <main class="media-page">

    <header class="page-header">
      <div>
        <span class="eyebrow">GESTIÓN DE ARCHIVOS</span>
        <h1>Biblioteca multimedia</h1>
        <p>Administra las imágenes y recursos de tu portafolio.</p>
      </div>

      <label class="upload-button">
        + Subir archivos
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          multiple
          hidden
          @change="selectFiles"
        />
      </label>
    </header>

    <!-- ESTADÍSTICAS -->
    <section class="stats-grid">
      <article class="stat-card">
        <span>Archivos encontrados</span>
        <strong>{{ media.length }}</strong>
      </article>

      <article class="stat-card">
        <span>Espacio utilizado</span>
        <strong>{{ formatSize(totalSize) }}</strong>
      </article>

      <article class="stat-card">
        <span>Imágenes</span>
        <strong>{{ media.length }}</strong>
      </article>
    </section>

    <!-- CARGA DE ARCHIVOS -->
    <section v-if="selectedFiles.length" class="upload-panel">
      <div class="panel-heading">
        <div>
          <h2>Archivos seleccionados</h2>
          <p>{{ selectedFiles.length }} imágenes preparadas para subir.</p>
        </div>

        <button class="cancel-button" @click="clearSelection" :disabled="uploading">
          Cancelar
        </button>
      </div>

      <div class="selected-grid">
        <div
          v-for="(file, index) in selectedFiles"
          :key="file.id"
          class="selected-item"
        >
          <img :src="file.preview" :alt="file.file.name"/>

          <div>
            <strong>{{ file.file.name }}</strong>
            <small>{{ formatSize(file.file.size) }}</small>
          </div>

          <button
            v-if="!uploading"
            @click="removeSelected(index)"
          >×</button>
        </div>
      </div>

      <div v-if="uploading" class="progress-container">
        <div class="progress-track">
          <div class="progress-bar" :style="{ width: progress + '%' }"></div>
        </div>
        <span>{{ progress }}% · Subiendo archivos...</span>
      </div>

      <button
        class="upload-button submit-upload"
        @click="uploadFiles"
        :disabled="uploading"
      >
        {{ uploading ? 'Subiendo...' : 'Subir archivos a la biblioteca →' }}
      </button>
    </section>

    <!-- FILTROS -->
    <section class="toolbar">
      <input
        v-model="search"
        type="search"
        placeholder="Buscar archivos..."
      />

      <select v-model="folderFilter">
        <option value="all">Todas las carpetas</option>
        <option v-for="folder in folders" :key="folder" :value="folder">
          {{ folder }}
        </option>
      </select>
    </section>

    <!-- BIBLIOTECA -->
    <section class="library-section">

      <div class="library-heading">
        <div>
          <h2>Mis archivos</h2>
          <p>{{ filteredMedia.length }} archivos encontrados</p>
        </div>
      </div>

      <div v-if="loading" class="state-message">
        Cargando biblioteca...
      </div>

      <div v-else-if="error" class="state-message error">
        {{ error }}
        <button class="refresh-button" @click="loadMedia">
          Reintentar
        </button>
      </div>

      <div v-else-if="filteredMedia.length === 0" class="state-message">
        <div class="empty-icon">▧</div>
        <h3>No se encontraron archivos</h3>
        <p>Sube tus primeras imágenes para comenzar.</p>
      </div>

      <div v-else class="media-grid">
        <article
          v-for="item in filteredMedia"
          :key="item.path"
          class="media-card"
        >
          <button class="image-preview" @click="openPreview(item)">
            <img :src="item.url" :alt="item.name" loading="lazy"/>
          </button>

          <div class="media-info">
            <strong :title="item.name">{{ item.name }}</strong>
            <span>{{ item.folder }}</span>
            <small>{{ formatSize(item.size) }}</small>
          </div>

          <div class="media-actions">
            <button @click="copyUrl(item.url)">
              Copiar URL
            </button>

            <button
              class="delete-button"
              @click="deleteMedia(item)"
              :disabled="deletingPath === item.path"
            >
              {{ deletingPath === item.path ? '...' : 'Eliminar' }}
            </button>
          </div>
        </article>
      </div>

    </section>

    <p v-if="feedback" class="feedback">{{ feedback }}</p>

    <!-- PREVISUALIZACIÓN -->
    <div
      v-if="selectedMedia"
      class="preview-overlay"
      @click.self="closePreview"
    >
      <div class="preview-modal">
        <button class="close-button" @click="closePreview">×</button>

        <img :src="selectedMedia.url" :alt="selectedMedia.name"/>

        <div class="preview-details">
          <strong>{{ selectedMedia.name }}</strong>
          <span>{{ selectedMedia.folder }}</span>
          <span>{{ formatSize(selectedMedia.size) }}</span>
        </div>

        <button class="refresh-button" @click="copyUrl(selectedMedia.url)">
          Copiar dirección de imagen
        </button>
      </div>
    </div>

  </main>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { supabase } from '../lib/supabase'

const router = useRouter()
const ADMIN_UID = '1ca7cbcb-f56c-4dce-8afa-2fdb87811ca5'

const media = ref([])
const loading = ref(true)
const uploading = ref(false)
const error = ref('')
const feedback = ref('')
const search = ref('')
const folderFilter = ref('all')
const selectedMedia = ref(null)
const selectedFiles = ref([])
const deletingPath = ref(null)
const progress = ref(0)

const folders = computed(() =>
  [...new Set(media.value.map(item => item.folder))].sort()
)

const filteredMedia = computed(() =>
  media.value.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(search.value.toLowerCase())
    const matchesFolder = folderFilter.value === 'all' || item.folder === folderFilter.value
    return matchesSearch && matchesFolder
  })
)

const totalSize = computed(() =>
  media.value.reduce((total, item) => total + item.size, 0)
)

function formatSize(bytes) {
  if (!bytes) return 'Tamaño desconocido'
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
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

function validImage(file) {
  return [
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/gif'
  ].includes(file.type) && file.size <= 10 * 1024 * 1024
}

function selectFiles(event) {
  const files = Array.from(event.target.files || [])

  if (files.some(file => !validImage(file))) {
    feedback.value = 'Todas las imágenes deben ser JPG, PNG, WEBP o GIF y pesar máximo 10 MB.'
    event.target.value = ''
    return
  }

  if (selectedFiles.value.length + files.length > 30) {
    feedback.value = 'Puedes subir un máximo de 30 archivos por operación.'
    event.target.value = ''
    return
  }

  files.forEach(file => {
    selectedFiles.value.push({
      id: crypto.randomUUID(),
      file,
      preview: URL.createObjectURL(file)
    })
  })

  feedback.value = ''
  event.target.value = ''
}

function removeSelected(index) {
  URL.revokeObjectURL(selectedFiles.value[index].preview)
  selectedFiles.value.splice(index, 1)
}

function clearSelection() {
  selectedFiles.value.forEach(item => URL.revokeObjectURL(item.preview))
  selectedFiles.value = []
  progress.value = 0
}

async function listFolder(folderPath = '', depth = 0) {
  if (depth > 3) return []

  const { data, error: listError } = await supabase.storage
    .from('project-images')
    .list(folderPath, {
      limit: 100,
      sortBy: { column: 'name', order: 'asc' }
    })

  if (listError) throw listError

  const results = []

  for (const item of data || []) {
    const path = folderPath
      ? `${folderPath}/${item.name}`
      : item.name

    const isFolder = item.id === null || item.metadata === null

    if (isFolder) {
      results.push(...await listFolder(path, depth + 1))
      continue
    }

    const type = item.metadata?.mimetype || ''

    if (!type.startsWith('image/')) continue

    const { data: publicData } = supabase.storage
      .from('project-images')
      .getPublicUrl(path)

    results.push({
      name: item.name,
      path,
      folder: folderPath || 'Principal',
      size: item.metadata?.size || 0,
      type,
      url: publicData.publicUrl
    })
  }

  return results
}

async function loadMedia() {
  loading.value = true
  error.value = ''

  if (!await checkAdmin()) return

  try {
    media.value = await listFolder()
  } catch (err) {
    error.value = err.message || 'No fue posible consultar el almacenamiento.'
  } finally {
    loading.value = false
  }
}

async function uploadFiles() {
  if (!selectedFiles.value.length || uploading.value) return
  if (!await checkAdmin()) return

  uploading.value = true
  progress.value = 0
  feedback.value = ''

  const completed = []

  try {
    for (let i = 0; i < selectedFiles.value.length; i++) {
      const item = selectedFiles.value[i]
      const extension = item.file.name.split('.').pop().toLowerCase()
      const path = `library/${crypto.randomUUID()}.${extension}`

      const { error: uploadError } = await supabase.storage
        .from('project-images')
        .upload(path, item.file, {
          contentType: item.file.type,
          upsert: false
        })

      if (uploadError) throw uploadError

      completed.push(path)
      progress.value = Math.round(((i + 1) / selectedFiles.value.length) * 100)
    }

    clearSelection()
    await loadMedia()
    feedback.value = '¡Todos los archivos se subieron correctamente!'

  } catch (err) {
    console.error(err)

    if (completed.length) {
      await supabase.storage.from('project-images').remove(completed)
    }

    feedback.value = err.message || 'No fue posible subir los archivos.'
  } finally {
    uploading.value = false
  }
}

function openPreview(item) {
  selectedMedia.value = item
}

function closePreview() {
  selectedMedia.value = null
}

async function copyUrl(url) {
  try {
    await navigator.clipboard.writeText(url)
    feedback.value = 'Dirección copiada correctamente.'
  } catch {
    feedback.value = 'No se pudo copiar la dirección.'
  }
}

async function deleteMedia(item) {
  const confirmed = window.confirm(
    `¿Eliminar "${item.name}"? Si algún proyecto utiliza esta imagen, dejará de mostrarse correctamente.`
  )

  if (!confirmed || !await checkAdmin()) return

  deletingPath.value = item.path

  const { error } = await supabase.storage
    .from('project-images')
    .remove([item.path])

  deletingPath.value = null

  if (error) {
    feedback.value = 'No se pudo eliminar el archivo.'
    return
  }

  media.value = media.value.filter(file => file.path !== item.path)

  if (selectedMedia.value?.path === item.path) closePreview()

  feedback.value = 'Archivo eliminado correctamente.'
}

onMounted(loadMedia)

onUnmounted(() => {
  selectedFiles.value.forEach(item => URL.revokeObjectURL(item.preview))
})
</script>

<style scoped>
.media-page {
  max-width: 1450px;
  margin: auto;
  padding: 42px;
  color: #f1f2f3;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
  margin-bottom: 30px;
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
.library-heading p {
  color: #898a90;
  font-size: 12px;
}

.upload-button {
  display: inline-block;
  padding: 13px 19px;
  background: #35c6d8;
  border-radius: 6px;
  color: #11191b;
  font-size: 11px;
  font-weight: bold;
  cursor: pointer;
}

.upload-button:hover {
  background: #83e5ed;
}

.upload-button:has(input:disabled) {
  opacity: .5;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
  margin-bottom: 25px;
}

.stat-card {
  padding: 20px;
  background: #18191c;
  border: 1px solid #292a2e;
  border-radius: 8px;
}

.stat-card span {
  display: block;
  color: #929397;
  font-size: 11px;
}

.stat-card strong {
  display: block;
  margin-top: 13px;
  font-size: 25px;
}

.upload-panel,
.library-section {
  padding: 25px;
  margin-bottom: 22px;
  background: #18191c;
  border: 1px solid #292a2e;
  border-radius: 9px;
}

.panel-heading,
.library-heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 15px;
  margin-bottom: 22px;
}

.panel-heading h2,
.library-heading h2 {
  font-size: 15px;
  margin-bottom: 7px;
}

.panel-heading p {
  color: #929397;
  font-size: 11px;
}

.cancel-button {
  background: transparent;
  color: #ff8585;
  border: 1px solid #704044;
  border-radius: 5px;
  padding: 9px 13px;
  font-size: 10px;
  cursor: pointer;
}

.selected-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 12px;
}

.selected-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px;
  background: #202125;
  border-radius: 6px;
  min-width: 0;
}

.selected-item img {
  width: 55px;
  height: 55px;
  object-fit: cover;
  border-radius: 5px;
}

.selected-item div {
  flex: 1;
  min-width: 0;
}

.selected-item strong,
.selected-item small {
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.selected-item strong {
  font-size: 10px;
}

.selected-item small {
  margin-top: 6px;
  color: #929397;
  font-size: 9px;
}

.selected-item button {
  background: transparent;
  border: none;
  color: #ff8585;
  font-size: 20px;
  cursor: pointer;
}

.submit-upload {
  margin-top: 20px;
  border: none;
}

.progress-container {
  margin-top: 22px;
  color: #35c6d8;
  font-size: 10px;
}

.progress-track {
  height: 7px;
  margin-bottom: 9px;
  background: #303136;
  border-radius: 10px;
  overflow: hidden;
}

.progress-bar {
  height: 100%;
  background: #35c6d8;
  transition: width .2s;
}

.toolbar {
  display: flex;
  gap: 13px;
  margin-bottom: 22px;
}

.toolbar input,
.toolbar select {
  padding: 13px;
  background: #18191c;
  border: 1px solid #35363b;
  border-radius: 6px;
  color: white;
  font-size: 12px;
}

.toolbar input {
  flex: 1;
}

.library-heading p {
  margin-top: 5px;
}

.media-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(190px, 1fr));
  gap: 18px;
}

.media-card {
  overflow: hidden;
  background: #202125;
  border: 1px solid #35363b;
  border-radius: 8px;
}

.image-preview {
  display: block;
  width: 100%;
  height: 165px;
  padding: 0;
  border: none;
  background: #151619;
  cursor: zoom-in;
}

.image-preview img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.media-info {
  display: flex;
  flex-direction: column;
  gap: 7px;
  padding: 13px;
}

.media-info strong {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 11px;
}

.media-info span,
.media-info small {
  color: #85868b;
  font-size: 10px;
}

.media-actions {
  display: flex;
  gap: 7px;
  padding: 0 13px 13px;
}

.media-actions button {
  flex: 1;
  padding: 8px 5px;
  background: transparent;
  border: 1px solid #35c6d8;
  border-radius: 5px;
  color: #35c6d8;
  font-size: 9px;
  cursor: pointer;
}

.media-actions .delete-button {
  border-color: #704044;
  color: #ff8585;
}

.state-message {
  min-height: 260px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: 14px;
  color: #929397;
  font-size: 12px;
  text-align: center;
}

.state-message h3 {
  color: #eeeeef;
}

.state-message.error {
  color: #ff8585;
}

.empty-icon {
  color: #35c6d8;
  font-size: 38px;
}

.feedback {
  margin-top: 15px;
  color: #35c6d8;
  font-size: 12px;
}

.preview-overlay {
  position: fixed;
  inset: 0;
  z-index: 100;
  display: grid;
  place-items: center;
  padding: 25px;
  background: #000d;
}

.preview-modal {
  position: relative;
  width: min(850px, 100%);
  padding: 25px;
  background: #18191c;
  border: 1px solid #35363b;
  border-radius: 10px;
}

.preview-modal > img {
  display: block;
  max-width: 100%;
  max-height: 65vh;
  margin: auto;
  object-fit: contain;
}

.close-button {
  position: absolute;
  top: 8px;
  right: 12px;
  background: transparent;
  border: none;
  color: white;
  font-size: 27px;
  cursor: pointer;
}

.preview-details {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin: 20px 0;
  font-size: 11px;
  color: #929397;
}

.preview-details strong {
  color: white;
}

@media(max-width: 750px) {
  .media-page {
    padding: 25px 17px;
  }

  .stats-grid {
    grid-template-columns: 1fr;
  }

  .page-header {
    align-items: flex-start;
    flex-direction: column;
  }

  .toolbar {
    flex-direction: column;
  }
}
</style>
