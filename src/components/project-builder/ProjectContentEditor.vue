
<template>
  <section class="builder">

    <!-- ENCABEZADO -->
    <header class="builder-header">
      <div>
        <span class="eyebrow">CONSTRUCTOR DE CONTENIDO</span>
        <h2>Presentación del proyecto</h2>
        <p>
          Construye la narrativa de tu proyecto mediante bloques.
        </p>
      </div>

      <span class="block-count">
        {{ blocks.length }} bloques
      </span>
    </header>

    <!-- BLOQUES -->
    <div
      v-if="blocks.length"
      class="builder-list"
    >
      <article
        v-for="(block, index) in blocks"
        :key="block.id"
        class="block-card"
        :class="{ dragging: draggingIndex === index }"
        draggable="true"
        @dragstart="startDrag(index, $event)"
        @dragover.prevent
        @drop="dropBlock(index)"
        @dragend="endDrag"
      >

        <!-- BARRA DE HERRAMIENTAS -->
        <header class="block-toolbar">
          <div class="block-identity">
            <span class="drag-handle">⠿</span>

            <span class="block-index">
              {{ String(index + 1).padStart(2, '0') }}
            </span>

            <strong>
              {{ blockLabels[block.type] }}
            </strong>
          </div>

          <div class="block-actions">
            <button
              type="button"
              :disabled="index === 0"
              title="Subir bloque"
              @click="moveBlock(index, -1)"
            >
              ↑
            </button>

            <button
              type="button"
              :disabled="index === blocks.length - 1"
              title="Bajar bloque"
              @click="moveBlock(index, 1)"
            >
              ↓
            </button>

            <button
              type="button"
              title="Duplicar bloque"
              @click="duplicateBlock(index)"
            >
              ▢
            </button>

            <button
              type="button"
              class="delete"
              title="Eliminar bloque"
              @click="removeBlock(index)"
            >
              ×
            </button>
          </div>
        </header>

        <!-- BLOQUE DE TEXTO -->
        <div
          v-if="block.type === 'text'"
          class="block-fields"
        >
          <label>Título de sección</label>

          <input
            v-model="block.data.heading"
            placeholder="Ej. El origen de SpeakEasy"
          />

          <label>Subtítulo</label>

          <input
            v-model="block.data.subtitle"
            placeholder="Una explicación breve"
          />

          <label>Contenido</label>

          <textarea
            v-model="block.data.body"
            rows="7"
            placeholder="Desarrolla aquí el contenido..."
          ></textarea>
        </div>

        <!-- BLOQUE DE IMAGEN -->
        <div
          v-else-if="block.type === 'image'"
          class="block-fields"
        >
          <label>Imagen</label>

          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            @change="uploadSingleImage($event, block)"
          />

          <div
            v-if="block.data.url"
            class="image-preview-container"
          >
            <img
              :src="block.data.url"
              :alt="block.data.alt"
              class="image-preview"
            />

            <button
              type="button"
              class="remove-image"
              @click="block.data.url = ''"
            >
              Quitar imagen del bloque
            </button>
          </div>

          <label>Descripción alternativa</label>

          <input
            v-model="block.data.alt"
            placeholder="Describe la imagen"
          />

          <label>Pie de imagen</label>

          <input
            v-model="block.data.caption"
            placeholder="Descripción opcional"
          />

          <label>Distribución</label>

          <select v-model="block.data.width">
            <option value="full">Ancho completo</option>
            <option value="wide">Ancho amplio</option>
            <option value="normal">Ancho normal</option>
          </select>
        </div>

        <!-- BLOQUE DE GALERÍA -->
        <div
          v-else-if="block.type === 'gallery'"
          class="block-fields"
        >
          <label>Distribución de la galería</label>

          <select v-model="block.data.layout">
            <option value="grid">Cuadrícula</option>
            <option value="two">Dos columnas</option>
            <option value="three">Tres columnas</option>
            <option value="stack">Imágenes verticales</option>
          </select>

          <label>Agregar imágenes</label>

          <input
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp,image/gif"
            @change="uploadGallery($event, block)"
          />

          <div
            v-if="block.data.images.length"
            class="image-grid"
          >
            <article
              v-for="(image, imageIndex) in block.data.images"
              :key="image.id"
              class="gallery-thumb"
            >
              <img
                :src="image.url"
                :alt="image.alt"
              />

              <button
                type="button"
                class="remove-gallery-image"
                @click="removeGalleryImage(block, imageIndex)"
              >
                ×
              </button>

              <input
                v-model="image.caption"
                placeholder="Pie de foto"
              />

              <input
                v-model="image.alt"
                placeholder="Texto alternativo"
              />
            </article>
          </div>

          <small>
            {{ block.data.images.length }} imágenes agregadas.
          </small>
        </div>

        <!-- BLOQUE DE VIDEO -->
        <div
          v-else-if="block.type === 'video'"
          class="block-fields"
        >
          <label>Dirección del video</label>

          <input
            v-model="block.data.url"
            type="url"
            placeholder="https://www.youtube.com/watch?v=..."
          />

          <label>Descripción</label>

          <input
            v-model="block.data.caption"
            placeholder="Describe el video"
          />

          <small>
            Compatible con YouTube, Vimeo y archivos MP4 o WEBM públicos.
          </small>
        </div>

        <!-- BLOQUE TEXTO + IMAGEN -->
        <div
          v-else-if="block.type === 'text_image'"
          class="block-fields"
        >
          <label>Título</label>

          <input
            v-model="block.data.heading"
            placeholder="Título de la sección"
          />

          <label>Contenido</label>

          <textarea
            v-model="block.data.body"
            rows="6"
            placeholder="Explica esta parte del proyecto..."
          ></textarea>

          <label>Imagen</label>

          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            @change="uploadSingleImage($event, block)"
          />

          <img
            v-if="block.data.url"
            :src="block.data.url"
            class="image-preview"
          />

          <label>Posición de la imagen</label>

          <select v-model="block.data.position">
            <option value="left">Izquierda</option>
            <option value="right">Derecha</option>
          </select>

          <label>Pie de imagen</label>

          <input
            v-model="block.data.caption"
            placeholder="Descripción opcional"
          />
        </div>

        <!-- BLOQUE DE CITA -->
        <div
          v-else-if="block.type === 'quote'"
          class="block-fields"
        >
          <label>Frase destacada</label>

          <textarea
            v-model="block.data.text"
            rows="4"
            placeholder="Escribe una frase importante..."
          ></textarea>

          <label>Autor o referencia</label>

          <input
            v-model="block.data.author"
            placeholder="Autor opcional"
          />
        </div>

        <!-- ESTADO DE SUBIDA -->
        <p
          v-if="uploadingId === block.id"
          class="upload-status"
        >
          Subiendo imagen...
        </p>

      </article>
    </div>

    <!-- ESTADO VACÍO -->
    <div
      v-else
      class="empty-blocks"
    >
      <span class="empty-icon">▧</span>

      <strong>Tu presentación está vacía</strong>

      <p>
        Agrega tu primer bloque para comenzar a construirla.
      </p>
    </div>

    <!-- AGREGAR BLOQUES -->
    <section class="add-block">
      <div>
        <h3>Agregar un bloque</h3>

        <p>
          Selecciona el tipo de contenido que deseas incorporar.
        </p>
      </div>

      <div class="block-types">
        <button
          v-for="type in blockTypes"
          :key="type.id"
          type="button"
          @click="addBlock(type.id)"
        >
          <span>{{ type.icon }}</span>
          {{ type.label }}
        </button>
      </div>
    </section>

    <!-- ERRORES -->
    <p
      v-if="error"
      class="error-message"
    >
      {{ error }}
    </p>

    <!-- PIE -->
    <footer class="builder-footer">
      <span>
        Los cambios se guardan desde el formulario del proyecto.
      </span>

      <span>
        {{ blocks.length }} bloques en total
      </span>
    </footer>

  </section>
</template>

<script setup>
import { ref, watch } from 'vue'
import { supabase } from '../../lib/supabase'

const props = defineProps({
  modelValue: {
    type: Object,
    default: () => ({
      version: 1,
      blocks: []
    })
  },

  projectId: {
    type: String,
    default: null
  }
})

const emit = defineEmits([
  'update:modelValue'
])

// --------------------------------------------------
// CONFIGURACIÓN
// --------------------------------------------------

const blockLabels = {
  text: 'Texto y encabezados',
  image: 'Imagen individual',
  gallery: 'Galería',
  video: 'Video',
  text_image: 'Texto e imagen',
  quote: 'Cita destacada'
}

const blockTypes = [
  { id: 'text', label: 'Texto', icon: 'T' },
  { id: 'image', label: 'Imagen', icon: '▧' },
  { id: 'gallery', label: 'Galería', icon: '▦' },
  { id: 'video', label: 'Video', icon: '▶' },
  { id: 'text_image', label: 'Texto + imagen', icon: '◫' },
  { id: 'quote', label: 'Cita', icon: '“' }
]

// --------------------------------------------------
// ESTADO
// --------------------------------------------------

function normalize(value) {
  const source = value && typeof value === 'object'
    ? value
    : {}

  return {
    version: 1,
    blocks: Array.isArray(source.blocks)
      ? JSON.parse(JSON.stringify(source.blocks))
      : []
  }
}

const blocks = ref(
  normalize(props.modelValue).blocks
)

const draggingIndex = ref(null)
const uploadingId = ref(null)
const error = ref('')

let lastEmitted = JSON.stringify({
  version: 1,
  blocks: blocks.value
})

// --------------------------------------------------
// SINCRONIZACIÓN CON V-MODEL
// --------------------------------------------------

watch(
  blocks,
  value => {
    const payload = {
      version: 1,
      blocks: JSON.parse(JSON.stringify(value))
    }

    const serialized = JSON.stringify(payload)

    if (serialized === lastEmitted) {
      return
    }

    lastEmitted = serialized

    emit('update:modelValue', payload)
  },
  {
    deep: true
  }
)

watch(
  () => props.modelValue,
  value => {
    const normalized = normalize(value)
    const serialized = JSON.stringify(normalized)

    if (serialized === lastEmitted) {
      return
    }

    lastEmitted = serialized

    blocks.value = normalized.blocks
  },
  {
    deep: true
  }
)

// --------------------------------------------------
// CREACIÓN DE BLOQUES
// --------------------------------------------------

function makeBlock(type) {
  const defaults = {
    text: {
      heading: '',
      subtitle: '',
      body: ''
    },

    image: {
      url: '',
      alt: '',
      caption: '',
      width: 'full'
    },

    gallery: {
      layout: 'grid',
      images: []
    },

    video: {
      url: '',
      caption: ''
    },

    text_image: {
      heading: '',
      body: '',
      url: '',
      position: 'left',
      caption: ''
    },

    quote: {
      text: '',
      author: ''
    }
  }

  return {
    id: crypto.randomUUID(),
    type,
    data: JSON.parse(
      JSON.stringify(defaults[type])
    )
  }
}

function addBlock(type) {
  if (!blockLabels[type]) return

  blocks.value.push(
    makeBlock(type)
  )

  error.value = ''
}

// --------------------------------------------------
// EDICIÓN Y ORGANIZACIÓN
// --------------------------------------------------

function removeBlock(index) {
  const confirmed = window.confirm(
    '¿Quieres eliminar este bloque de la presentación?'
  )

  if (!confirmed) return

  blocks.value.splice(index, 1)
}

function duplicateBlock(index) {
  const copy = JSON.parse(
    JSON.stringify(blocks.value[index])
  )

  copy.id = crypto.randomUUID()

  if (copy.type === 'gallery') {
    copy.data.images = copy.data.images.map(image => ({
      ...image,
      id: crypto.randomUUID()
    }))
  }

  blocks.value.splice(index + 1, 0, copy)
}

function moveBlock(index, direction) {
  const target = index + direction

  if (
    target < 0 ||
    target >= blocks.value.length
  ) {
    return
  }

  const updated = [...blocks.value]

  const [item] = updated.splice(index, 1)

  updated.splice(target, 0, item)

  blocks.value = updated
}

function startDrag(index, event) {
  draggingIndex.value = index

  if (event.dataTransfer) {
    event.dataTransfer.effectAllowed = 'move'
    event.dataTransfer.setData(
      'text/plain',
      String(index)
    )
  }
}

function dropBlock(targetIndex) {
  const sourceIndex = draggingIndex.value

  if (
    sourceIndex === null ||
    sourceIndex === targetIndex
  ) {
    return
  }

  const updated = [...blocks.value]

  const [item] = updated.splice(sourceIndex, 1)

  updated.splice(targetIndex, 0, item)

  blocks.value = updated
  draggingIndex.value = null
}

function endDrag() {
  draggingIndex.value = null
}

// --------------------------------------------------
// SUPABASE STORAGE
// --------------------------------------------------

async function uploadFile(file) {
  const allowedTypes = [
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/gif'
  ]

  if (!file || !allowedTypes.includes(file.type)) {
    throw new Error(
      'Selecciona una imagen JPG, PNG, WEBP o GIF.'
    )
  }

  if (file.size > 10 * 1024 * 1024) {
    throw new Error(
      'La imagen no puede superar los 10 MB.'
    )
  }

  const extension = file.name
    .split('.')
    .pop()
    .toLowerCase()

  const folder = props.projectId || 'drafts'

  const path = [
    'content-blocks',
    folder,
    `${crypto.randomUUID()}.${extension}`
  ].join('/')

  const { error: uploadError } = await supabase
    .storage
    .from('project-images')
    .upload(path, file, {
      contentType: file.type,
      upsert: false
    })

  if (uploadError) {
    throw uploadError
  }

  const { data } = supabase
    .storage
    .from('project-images')
    .getPublicUrl(path)

  return data.publicUrl
}

// --------------------------------------------------
// IMAGEN INDIVIDUAL
// --------------------------------------------------

async function uploadSingleImage(event, block) {
  const file = event.target.files?.[0]

  if (!file) return

  error.value = ''
  uploadingId.value = block.id

  try {
    const url = await uploadFile(file)

    block.data.url = url
  } catch (err) {
    error.value =
      err.message || 'No se pudo subir la imagen.'
  } finally {
    uploadingId.value = null
    event.target.value = ''
  }
}

// --------------------------------------------------
// GALERÍA
// --------------------------------------------------

async function uploadGallery(event, block) {
  const files = Array.from(
    event.target.files || []
  )

  if (!files.length) return

  if (
    block.data.images.length + files.length > 30
  ) {
    error.value = 'Cada galería admite un máximo de 30 imágenes.'
    event.target.value = ''
    return
  }

  error.value = ''
  uploadingId.value = block.id

  try {
    for (const file of files) {
      const url = await uploadFile(file)

      block.data.images.push({
        id: crypto.randomUUID(),
        url,
        alt: '',
        caption: ''
      })
    }
  } catch (err) {
    error.value =
      err.message || 'No se pudieron subir las imágenes.'
  } finally {
    uploadingId.value = null
    event.target.value = ''
  }
}

function removeGalleryImage(block, index) {
  block.data.images.splice(index, 1)
}
</script>

<style scoped>
.builder {
  display: flex;
  flex-direction: column;
  gap: 22px;
  color: #f1f2f3;
}

.builder-header,
.block-toolbar,
.block-identity,
.block-actions,
.builder-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.eyebrow {
  color: #35c6d8;
  font-size: 10px;
  letter-spacing: 2px;
  font-weight: 700;
}

.builder-header h2 {
  margin: 10px 0 6px;
  font-size: 21px;
}

.builder-header p,
.add-block p {
  color: #898a90;
  font-size: 12px;
  line-height: 1.6;
}

.block-count,
.block-index {
  color: #35c6d8;
  font-size: 11px;
  white-space: nowrap;
}

.builder-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.block-card,
.add-block,
.empty-blocks {
  padding: 22px;
  background: #18191c;
  border: 1px solid #303136;
  border-radius: 8px;
}

.block-card.dragging {
  opacity: 0.45;
  border-color: #35c6d8;
}

.block-toolbar {
  padding-bottom: 16px;
  margin-bottom: 20px;
  border-bottom: 1px solid #303136;
}

.block-identity {
  justify-content: flex-start;
  min-width: 0;
}

.drag-handle {
  color: #35c6d8;
  font-size: 21px;
  cursor: grab;
}

.block-identity strong {
  font-size: 12px;
}

.block-actions {
  flex-shrink: 0;
}

.block-actions button {
  width: 36px;
  height: 36px;
  border: 1px solid #3a3b40;
  border-radius: 5px;
  background: transparent;
  color: #bfc0c3;
  font-size: 17px;
  cursor: pointer;
}

.block-actions button:hover:not(:disabled) {
  border-color: #35c6d8;
  color: #35c6d8;
}

.block-actions button:disabled {
  opacity: 0.3;
  cursor: default;
}

.block-actions button.delete {
  color: #ff8585;
}

.block-fields {
  display: flex;
  flex-direction: column;
  gap: 11px;
}

.block-fields label {
  margin-top: 8px;
  color: #c6c7ca;
  font-size: 11px;
  font-weight: 600;
}

.block-fields input:not([type="file"]),
.block-fields textarea,
.block-fields select {
  width: 100%;
  box-sizing: border-box;
  padding: 13px;
  background: #202125;
  border: 1px solid #38393f;
  border-radius: 5px;
  color: white;
  font-size: 12px;
  outline: none;
}

.block-fields input:focus,
.block-fields textarea:focus,
.block-fields select:focus {
  border-color: #35c6d8;
}

.block-fields textarea {
  resize: vertical;
  line-height: 1.8;
}

.block-fields small {
  color: #898a90;
  font-size: 10px;
  line-height: 1.6;
}

.image-preview-container {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 10px;
}

.image-preview {
  display: block;
  max-width: 100%;
  max-height: 300px;
  object-fit: contain;
  border-radius: 6px;
}

.remove-image {
  padding: 8px 12px;
  border: 1px solid #603b40;
  border-radius: 5px;
  background: transparent;
  color: #ff8585;
  font-size: 10px;
  cursor: pointer;
}

.image-grid {
  display: grid;
  grid-template-columns: repeat(
    auto-fill,
    minmax(150px, 1fr)
  );
  gap: 14px;
  margin-top: 12px;
}

.gallery-thumb {
  position: relative;
  min-width: 0;
}

.gallery-thumb img {
  width: 100%;
  height: 120px;
  object-fit: cover;
  border-radius: 5px;
}

.gallery-thumb input {
  margin-top: 7px;
}

.remove-gallery-image {
  position: absolute;
  top: 5px;
  right: 5px;
  width: 25px;
  height: 25px;
  border: none;
  border-radius: 50%;
  background: #151619;
  color: #ff8585;
  font-size: 18px;
  cursor: pointer;
}

.empty-blocks {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 11px;
  padding: 40px 20px;
  text-align: center;
  border-style: dashed;
  color: #929397;
}

.empty-icon {
  color: #35c6d8;
  font-size: 34px;
}

.empty-blocks strong {
  color: #eeeeef;
  font-size: 13px;
}

.empty-blocks p {
  font-size: 11px;
}

.add-block {
  border-style: dashed;
  border-color: #41434a;
}

.add-block h3 {
  font-size: 14px;
  margin-bottom: 7px;
}

.block-types {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 11px;
  margin-top: 22px;
}

.block-types button {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 9px;
  min-height: 60px;
  padding: 12px;
  background: #202125;
  border: 1px solid #35363b;
  border-radius: 6px;
  color: #c9cace;
  font-size: 11px;
  cursor: pointer;
  transition: 0.2s;
}

.block-types button:hover {
  border-color: #35c6d8;
  color: #35c6d8;
  background: #203439;
}

.block-types button span {
  color: #35c6d8;
  font-size: 17px;
  font-weight: bold;
}

.upload-status {
  margin-top: 12px;
  color: #35c6d8;
  font-size: 11px;
}

.error-message {
  padding: 13px;
  background: #422527;
  border-radius: 5px;
  color: #ffaaaa;
  font-size: 11px;
}

.builder-footer {
  flex-wrap: wrap;
  color: #777981;
  font-size: 10px;
  line-height: 1.6;
}

@media (max-width: 650px) {
  .block-types {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .block-card,
  .add-block {
    padding: 15px;
  }

  .block-toolbar {
    align-items: flex-start;
  }

  .block-actions {
    gap: 5px;
  }

  .block-actions button {
    width: 30px;
    height: 30px;
  }
}
</style>
