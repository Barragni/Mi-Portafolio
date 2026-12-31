
<template>
  <section class="builder">
    <header class="builder-header">
      <div>
        <span class="eyebrow">EDITOR EDITORIAL</span>
        <h2>Contenido del proyecto</h2>
        <p>Organiza y personaliza las secciones de tu proyecto.</p>
      </div>
      <span>{{ blocks.length }} bloques</span>
    </header>

    <!-- BLOQUES EXISTENTES -->
    <article
      v-for="(block, index) in blocks"
      :key="block.id"
      class="block-card"
    >
      <header class="toolbar">
        <strong>
          {{ String(index + 1).padStart(2, '0') }}
          · {{ labels[block.type] }}
        </strong>

        <div class="actions">
          <button type="button" :disabled="index === 0" @click="move(index, -1)">↑</button>
          <button type="button" :disabled="index === blocks.length - 1" @click="move(index, 1)">↓</button>
          <button type="button" @click="duplicate(index)">▢</button>
          <button type="button" class="danger" @click="remove(index)">×</button>
        </div>
      </header>

      <!-- BLOQUE DE ENLACE -->
      <template v-if="block.type === 'link'">
        <div class="link-block-editor">
          <div class="link-block-intro">
            <span class="link-block-icon">↗</span>
            <div>
              <strong>Bloque de enlace externo</strong>
              <p>Presenta un recurso, prototipo o página externa.</p>
            </div>
          </div>

          <div class="field">
            <label>Título</label>
            <input
              v-model="block.data.heading"
              maxlength="160"
              placeholder="Ej. Explora el prototipo interactivo"
            />
          </div>

          <div class="field">
            <label>Descripción</label>
            <textarea
              v-model="block.data.description"
              rows="4"
              placeholder="Explica qué encontrará el visitante al abrir este enlace..."
            ></textarea>
          </div>

          <div class="field">
            <label>Dirección URL</label>
            <input
              v-model="block.data.url"
              type="url"
              placeholder="https://..."
            />
          </div>

          <div class="link-preview">
            <span class="preview-label">VISTA PREVIA</span>
            <h3>{{ block.data.heading || 'Título del enlace' }}</h3>
            <p>{{ block.data.description || 'Aquí aparecerá la descripción del recurso.' }}</p>
            <span class="preview-button">Ver enlace ↗</span>
          </div>
        </div>
      </template>

      <!-- RESTO DE BLOQUES -->
      <template v-else>
        <div class="fields">
          <div class="optional-heading">
            <strong>Contenido del bloque</strong>
            <span>Activa solamente los elementos que necesites.</span>
          </div>

          <div
            v-for="field in fieldsFor(block)"
            :key="field.key"
            class="field-toggle"
          >
            <label class="toggle">
              <input
                type="checkbox"
                :checked="fieldEnabled(block, field.key)"
                @change="toggleField(block, field.key, $event.target.checked)"
              />
              <span>{{ field.label }}</span>
            </label>

            <template v-if="fieldEnabled(block, field.key)">
              <input
                v-if="field.kind === 'input'"
                v-model="block.data[field.key]"
                :placeholder="field.placeholder || field.label"
              />

              <textarea
                v-else-if="field.kind === 'textarea'"
                v-model="block.data[field.key]"
                rows="4"
                :placeholder="field.placeholder || field.label"
              ></textarea>

              <template v-else-if="field.kind === 'image'">
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  @change="uploadImage($event, block, field.key)"
                />

                <img
                  v-if="block.data[field.key]"
                  :src="block.data[field.key]"
                  class="preview-image"
                />
              </template>

              <template v-else-if="field.kind === 'video'">
                <div class="video-tabs">
                  <button
                    type="button"
                    :class="{ active: videoModes[block.id] !== 'upload' }"
                    @click="videoModes[block.id] = 'link'"
                  >
                    Insertar enlace
                  </button>

                  <button
                    type="button"
                    :class="{ active: videoModes[block.id] === 'upload' }"
                    @click="videoModes[block.id] = 'upload'"
                  >
                    Subir archivo
                  </button>
                </div>

                <input
                  v-if="videoModes[block.id] !== 'upload'"
                  v-model="block.data.url"
                  type="url"
                  placeholder="https://youtube.com/..."
                />

                <input
                  v-else
                  type="file"
                  accept="video/mp4,video/webm"
                  @change="uploadVideo($event, block)"
                />
              </template>

              <template v-else-if="field.kind === 'gallery'">
                <select v-model="block.data.layout">
                  <option value="grid">Cuadrícula</option>
                  <option value="two">Dos columnas</option>
                  <option value="three">Tres columnas</option>
                  <option value="stack">Vertical</option>
                </select>

                <input
                  type="file"
                  multiple
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  @change="uploadGallery($event, block)"
                />

                <div class="gallery-edit">
                  <div
                    v-for="(image, imageIndex) in block.data.images"
                    :key="image.id"
                    class="gallery-item"
                  >
                    <img :src="image.url" />
                    <input v-model="image.caption" placeholder="Pie de foto" />
                    <button
                      type="button"
                      class="danger"
                      @click="block.data.images.splice(imageIndex, 1)"
                    >
                      Eliminar imagen
                    </button>
                  </div>
                </div>
              </template>
            </template>
          </div>
        </div>

        <!-- ALINEACIONES -->
        <section class="settings alignment-settings">
          <div class="alignment-title">Alineación del contenido</div>

          <div class="alignment-row">
            <span>Títulos</span>
            <div class="alignment-options">
              <button
                v-for="option in alignmentOptions"
                :key="`title-${option.value}`"
                type="button"
                :class="{ active: block.data.alignments.title === option.value }"
                :title="option.label"
                @click="block.data.alignments.title = option.value"
              >
                {{ option.icon }}
              </button>
            </div>
          </div>

          <div class="alignment-row">
            <span>Texto y descripciones</span>
            <div class="alignment-options">
              <button
                v-for="option in alignmentOptions"
                :key="`body-${option.value}`"
                type="button"
                :class="{ active: block.data.alignments.body === option.value }"
                :title="option.label"
                @click="block.data.alignments.body = option.value"
              >
                {{ option.icon }}
              </button>
            </div>
          </div>
        </section>

        <!-- IMÁGENES -->
        <section
          v-if="['image', 'text_image'].includes(block.type)"
          class="settings image-settings"
        >
          <div class="image-settings-heading">
            <strong>Diseño de la imagen</strong>
            <span>Personaliza su tamaño, posición y separación.</span>
          </div>

          <template v-if="block.type === 'text_image'">
            <label>Posición de la imagen</label>

            <div class="position-options">
              <button
                v-for="option in positionOptions"
                :key="option.value"
                type="button"
                :class="{ active: block.data.position === option.value }"
                @click="setImagePosition(block, option.value)"
              >
                <div class="position-diagram" :class="`diagram-${option.value}`">
                  <span class="diagram-image"></span>
                  <span class="diagram-text">
                    <i></i><i></i><i></i><i></i>
                  </span>
                </div>
                {{ option.label }}
              </button>
            </div>
          </template>

          <div class="range-heading">
            <label>Ancho de la imagen</label>
            <div class="number-control">
              <input
                type="number"
                min="10"
                :max="maxImageWidth(block)"
                :value="block.data.imageWidth"
                @change="setImageWidth(block, $event.target.value)"
              />
              <span>%</span>
            </div>
          </div>

          <input
            class="range-input"
            type="range"
            min="10"
            :max="maxImageWidth(block)"
            step="1"
            :value="block.data.imageWidth"
            @input="setImageWidth(block, $event.target.value)"
          />

          <div class="range-labels">
            <span>10%</span>
            <span>{{ maxImageWidth(block) }}%</span>
          </div>

          <div class="preset-options">
            <button
              v-for="width in widthPresets(block)"
              :key="width"
              type="button"
              :class="{ active: Number(block.data.imageWidth) === width }"
              @click="setImageWidth(block, width)"
            >
              {{ width }}%
            </button>
          </div>

          <template v-if="!isHorizontal(block)">
            <label>Alineación de la imagen</label>
            <div class="preset-options">
              <button
                v-for="option in imageAlignmentOptions"
                :key="option.value"
                type="button"
                :class="{ active: block.data.imageAlignment === option.value }"
                @click="block.data.imageAlignment = option.value"
              >
                {{ option.label }}
              </button>
            </div>
          </template>

          <template v-if="block.type === 'text_image'">
            <div class="range-heading">
              <label>Separación entre imagen y texto</label>
              <div class="number-control">
                <input
                  type="number"
                  min="0"
                  max="100"
                  :value="block.data.imageGap"
                  @change="setImageGap(block, $event.target.value)"
                />
                <span>px</span>
              </div>
            </div>

            <input
              class="range-input"
              type="range"
              min="0"
              max="100"
              :value="block.data.imageGap"
              @input="setImageGap(block, $event.target.value)"
            />
          </template>

          <label>Ajuste de la imagen</label>
          <select v-model="block.data.imageFit">
            <option value="contain">Mostrar imagen completa</option>
            <option value="cover">Rellenar el espacio</option>
          </select>

          <div class="layout-preview">
            <span class="preview-label">VISTA PREVIA</span>

            <div
              v-if="block.type === 'text_image' && block.data.heading"
              class="layout-preview-title"
              :style="{ textAlign: block.data.alignments.title }"
            >
              {{ block.data.heading }}
            </div>

            <div
              class="layout-preview-body"
              :class="[
                `preview-position-${block.data.position}`,
                { 'preview-single-image': block.type === 'image' }
              ]"
              :style="previewLayoutStyle(block)"
            >
              <div class="layout-preview-image" :style="previewImageStyle(block)">
                <img
                  v-if="block.data.url"
                  :src="block.data.url"
                  :style="{ objectFit: block.data.imageFit }"
                />
                <div v-else class="image-placeholder">
                  <span>▧</span>
                  <small>{{ block.data.imageWidth }}%</small>
                </div>
              </div>

              <div
                v-if="block.type === 'text_image'"
                class="layout-preview-text"
                :style="previewTextStyle(block)"
              >
                <p
                  v-if="block.data.body"
                  :style="{ textAlign: block.data.alignments.body }"
                >
                  {{ block.data.body }}
                </p>
                <div v-else class="text-placeholder">
                  <i v-for="line in 6" :key="line"></i>
                </div>
              </div>
            </div>
          </div>
        </section>
      </template>

      <!-- ESTILO GENERAL DE TODOS LOS BLOQUES -->
      <section class="settings">
        <details>
          <summary>Diseño y espaciado del bloque</summary>

          <div class="field">
            <label>Ancho del bloque</label>
            <select v-model="block.data.style.width">
              <option value="full">Completo</option>
              <option value="wide">Amplio</option>
              <option value="normal">Normal</option>
              <option value="narrow">Estrecho</option>
            </select>
          </div>

          <div class="field-grid">
            <div class="field">
              <label>Espaciado superior</label>
              <select v-model="block.data.style.spacingTop">
                <option value="none">Sin espacio</option>
                <option value="small">Pequeño</option>
                <option value="normal">Normal</option>
                <option value="large">Grande</option>
                <option value="extra">Extra grande</option>
              </select>
            </div>

            <div class="field">
              <label>Espaciado inferior</label>
              <select v-model="block.data.style.spacingBottom">
                <option value="none">Sin espacio</option>
                <option value="small">Pequeño</option>
                <option value="normal">Normal</option>
                <option value="large">Grande</option>
                <option value="extra">Extra grande</option>
              </select>
            </div>
          </div>

          <div class="field">
            <label>Fondo</label>
            <select v-model="block.data.style.background">
              <option value="transparent">Transparente</option>
              <option value="dark">Oscuro</option>
              <option value="soft">Suave</option>
              <option value="accent">Acentuado</option>
            </select>
          </div>
        </details>
      </section>
    </article>

    <!-- AGREGAR BLOQUES -->
    <section class="add-block">
      <h3>Agregar contenido</h3>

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

    <p v-if="error" class="error-message">{{ error }}</p>
  </section>
</template>

<script setup>
import { ref, reactive, watch } from 'vue'
import { supabase } from '../../lib/supabase'

const props = defineProps({
  modelValue: {
    type: Object,
    default: () => ({ version: 2, blocks: [] })
  },
  projectId: {
    type: String,
    default: null
  }
})

const emit = defineEmits(['update:modelValue'])

const alignmentOptions = [
  { value: 'left', label: 'Izquierda', icon: '☰' },
  { value: 'center', label: 'Centrado', icon: '≡' },
  { value: 'right', label: 'Derecha', icon: '☷' },
  { value: 'justify', label: 'Justificado', icon: '▤' }
]

const positionOptions = [
  { value: 'top', label: 'Arriba' },
  { value: 'bottom', label: 'Abajo' },
  { value: 'left', label: 'Izquierda' },
  { value: 'right', label: 'Derecha' }
]

const imageAlignmentOptions = [
  { value: 'left', label: 'Izquierda' },
  { value: 'center', label: 'Centro' },
  { value: 'right', label: 'Derecha' }
]

const defaultAlignments = {
  title: 'center',
  body: 'justify'
}

const labels = {
  text: 'Texto',
  image: 'Imagen',
  gallery: 'Galería',
  video: 'Video',
  text_image: 'Texto + imagen',
  quote: 'Cita',
  link: 'Enlace externo'
}

const blockTypes = [
  { id: 'text', label: 'Texto', icon: 'T' },
  { id: 'image', label: 'Imagen', icon: '▧' },
  { id: 'gallery', label: 'Galería', icon: '▦' },
  { id: 'video', label: 'Video', icon: '▶' },
  { id: 'text_image', label: 'Texto + imagen', icon: '◫' },
  { id: 'quote', label: 'Cita', icon: '“' },
  { id: 'link', label: 'Enlace', icon: '↗' }
]

const fieldDefinitions = {
  text: [
    { key: 'heading', label: 'Título', kind: 'input' },
    { key: 'subtitle', label: 'Subtítulo', kind: 'input' },
    { key: 'body', label: 'Descripción', kind: 'textarea' }
  ],
  image: [
    { key: 'url', label: 'Imagen', kind: 'image' },
    { key: 'caption', label: 'Pie de imagen', kind: 'input' },
    { key: 'alt', label: 'Texto alternativo', kind: 'input' }
  ],
  gallery: [
    { key: 'images', label: 'Galería', kind: 'gallery' }
  ],
  video: [
    { key: 'heading', label: 'Título del video', kind: 'input' },
    { key: 'url', label: 'Video', kind: 'video' },
    { key: 'caption', label: 'Descripción', kind: 'textarea' }
  ],
  text_image: [
    { key: 'heading', label: 'Título', kind: 'input' },
    { key: 'body', label: 'Descripción', kind: 'textarea' },
    { key: 'url', label: 'Imagen', kind: 'image' },
    { key: 'caption', label: 'Pie de imagen', kind: 'input' },
    { key: 'alt', label: 'Texto alternativo', kind: 'input' }
  ],
  quote: [
    { key: 'text', label: 'Frase', kind: 'textarea' },
    { key: 'author', label: 'Autor', kind: 'input' }
  ],
  link: []
}

// ==================================================
// IMÁGENES
// ==================================================

function clampNumber(value, min, max, fallback) {
  if (value === '' || value == null) return fallback

  const number = Number(value)
  if (!Number.isFinite(number)) return fallback

  return Math.min(max, Math.max(min, Math.round(number)))
}

function isHorizontal(block) {
  return block.type === 'text_image' &&
    ['left', 'right'].includes(block.data.position)
}

function maxImageWidth(block) {
  return isHorizontal(block) ? 80 : 100
}

function setImageWidth(block, value) {
  block.data.imageWidth = String(
    clampNumber(
      value,
      10,
      maxImageWidth(block),
      Number(block.data.imageWidth) || 50
    )
  )
}

function setImagePosition(block, position) {
  if (!['top', 'bottom', 'left', 'right'].includes(position)) return

  block.data.position = position
  setImageWidth(block, block.data.imageWidth)
}

function setImageGap(block, value) {
  block.data.imageGap = clampNumber(value, 0, 100, 22)
}

function widthPresets(block) {
  return isHorizontal(block)
    ? [25, 40, 50, 60, 75, 80]
    : [25, 50, 75, 100]
}

function previewLayoutStyle(block) {
  return { gap: `${Math.min(Number(block.data.imageGap), 50)}px` }
}

function previewImageStyle(block) {
  const width = Number(block.data.imageWidth)

  if (isHorizontal(block)) {
    return { flex: `${width} 1 0%`, minWidth: '0' }
  }

  return {
    width: `${width}%`,
    alignSelf: block.data.imageAlignment === 'left'
      ? 'flex-start'
      : block.data.imageAlignment === 'right'
        ? 'flex-end'
        : 'center'
  }
}

function previewTextStyle(block) {
  return isHorizontal(block)
    ? { flex: `${100 - Number(block.data.imageWidth)} 1 0%`, minWidth: '0' }
    : { width: '100%' }
}

// ==================================================
// NORMALIZACIÓN
// ==================================================

function normalize(value) {
  const source = value && typeof value === 'object' ? value : {}

  return {
    version: 2,
    blocks: Array.isArray(source.blocks)
      ? source.blocks.map(block => {
          const data = block.data || {}

          return {
            ...block,
            data: {
              ...data,

              alignments: {
                ...defaultAlignments,
                ...(data.alignments || {})
              },

              style: {
                width: 'full',
                background: 'transparent',
                spacingTop: 'normal',
                spacingBottom: 'normal',
                ...(data.style || {})
              },

              ...(
                ['image', 'text_image'].includes(block.type)
                  ? normalizeImageSettings(block.type, data)
                  : {}
              ),

              ...(block.type === 'link' ? {
                heading: data.heading || '',
                description: data.description || '',
                url: data.url || ''
              } : {})
            }
          }
        })
      : []
  }
}

function normalizeImageSettings(type, data) {
  const position = type === 'image'
    ? 'top'
    : ['top', 'bottom', 'left', 'right'].includes(data.position)
      ? data.position
      : 'left'

  const horizontal = type === 'text_image' &&
    ['left', 'right'].includes(position)

  return {
    position,
    imageWidth: String(
      clampNumber(data.imageWidth, 10, horizontal ? 80 : 100, type === 'image' ? 100 : 50)
    ),
    imageAlignment: ['left', 'center', 'right'].includes(data.imageAlignment)
      ? data.imageAlignment
      : 'center',
    imageGap: clampNumber(data.imageGap, 0, 100, horizontal ? 38 : 22),
    imageFit: data.imageFit === 'cover' ? 'cover' : 'contain'
  }
}

// ==================================================
// ESTADO
// ==================================================

const blocks = ref(normalize(props.modelValue).blocks)
const videoModes = reactive({})
const error = ref('')

let lastEmitted = JSON.stringify({
  version: 2,
  blocks: blocks.value
})

function fieldsFor(block) {
  return fieldDefinitions[block.type] || []
}

function fieldEnabled(block, key) {
  return block.data.enabledFields?.[key] !== false
}

function toggleField(block, key, enabled) {
  if (!block.data.enabledFields) {
    block.data.enabledFields = {}
  }

  block.data.enabledFields[key] = enabled
}

// ==================================================
// CREAR BLOQUES
// ==================================================

function makeBlock(type) {
  const initial = {
    text: { heading: '', subtitle: '', body: '' },
    image: { url: '', caption: '', alt: '', position: 'top', imageWidth: '100', imageAlignment: 'center', imageGap: 22, imageFit: 'contain' },
    gallery: { layout: 'grid', images: [] },
    video: { heading: '', url: '', caption: '' },
    text_image: { heading: '', body: '', url: '', caption: '', alt: '', position: 'left', imageWidth: '50', imageAlignment: 'center', imageGap: 38, imageFit: 'contain' },
    quote: { text: '', author: '' },
    link: {
      heading: '',
      description: '',
      url: ''
    }
  }

  const block = {
    id: crypto.randomUUID(),
    type,
    data: {
      ...JSON.parse(JSON.stringify(initial[type])),
      alignments: { ...defaultAlignments },
      style: {
        width: 'full',
        background: 'transparent',
        spacingTop: 'normal',
        spacingBottom: 'normal'
      },
      enabledFields: {}
    }
  }

  if (type === 'video') videoModes[block.id] = 'link'

  return block
}

function addBlock(type) {
  if (labels[type]) blocks.value.push(makeBlock(type))
}

function remove(index) {
  if (confirm('¿Eliminar este bloque?')) {
    blocks.value.splice(index, 1)
  }
}

function duplicate(index) {
  const copy = JSON.parse(JSON.stringify(blocks.value[index]))

  copy.id = crypto.randomUUID()

  if (copy.type === 'gallery') {
    copy.data.images = (copy.data.images || []).map(image => ({
      ...image,
      id: crypto.randomUUID()
    }))
  }

  blocks.value.splice(index + 1, 0, copy)
}

function move(index, direction) {
  const target = index + direction

  if (target < 0 || target >= blocks.value.length) return

  const updated = [...blocks.value]
  const [item] = updated.splice(index, 1)

  updated.splice(target, 0, item)
  blocks.value = updated
}

// ==================================================
// SUBIR ARCHIVOS
// ==================================================

async function uploadFile(file, folder, types, limit) {
  if (!file || !types.includes(file.type)) {
    throw new Error('Formato de archivo no permitido.')
  }

  if (file.size > limit) {
    throw new Error('El archivo supera el límite permitido.')
  }

  const extension = file.name.split('.').pop().toLowerCase()
  const path = `content-blocks/${props.projectId || 'drafts'}/${folder}/${crypto.randomUUID()}.${extension}`

  const { error: uploadError } = await supabase.storage
    .from('project-images')
    .upload(path, file, { contentType: file.type })

  if (uploadError) throw uploadError

  return supabase.storage
    .from('project-images')
    .getPublicUrl(path).data.publicUrl
}

async function uploadImage(event, block, key) {
  const file = event.target.files?.[0]
  if (!file) return

  try {
    block.data[key] = await uploadFile(
      file,
      'images',
      ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
      10 * 1024 * 1024
    )
    error.value = ''
  } catch (err) {
    error.value = err.message
  } finally {
    event.target.value = ''
  }
}

async function uploadGallery(event, block) {
  const files = Array.from(event.target.files || [])

  if (block.data.images.length + files.length > 30) {
    error.value = 'Máximo 30 imágenes por galería.'
    event.target.value = ''
    return
  }

  try {
    for (const file of files) {
      const url = await uploadFile(
        file,
        'gallery',
        ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
        10 * 1024 * 1024
      )

      block.data.images.push({
        id: crypto.randomUUID(),
        url,
        caption: '',
        alt: ''
      })
    }

    error.value = ''
  } catch (err) {
    error.value = err.message
  } finally {
    event.target.value = ''
  }
}

async function uploadVideo(event, block) {
  const file = event.target.files?.[0]
  if (!file) return

  try {
    block.data.url = await uploadFile(
      file,
      'videos',
      ['video/mp4', 'video/webm'],
      100 * 1024 * 1024
    )
    error.value = ''
  } catch (err) {
    error.value = err.message
  } finally {
    event.target.value = ''
  }
}

// ==================================================
// SINCRONIZACIÓN
// ==================================================

watch(
  blocks,
  value => {
    const payload = {
      version: 2,
      blocks: JSON.parse(JSON.stringify(value))
    }

    const serialized = JSON.stringify(payload)
    if (serialized === lastEmitted) return

    lastEmitted = serialized
    emit('update:modelValue', payload)
  },
  { deep: true }
)

watch(
  () => props.modelValue,
  value => {
    const normalized = normalize(value)
    const serialized = JSON.stringify(normalized)

    if (serialized === lastEmitted) return

    lastEmitted = serialized
    blocks.value = normalized.blocks
  },
  { deep: true }
)
</script>

<style scoped>
.builder {
  display: flex;
  flex-direction: column;
  gap: 22px;
  color: #f1f2f3;
  min-width: 0;
}

.builder-header,
.toolbar,
.actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
}

.builder-header {
  padding: 0 2px 8px;
}

.builder-header > span {
  padding: 7px 11px;
  border: 1px solid #343a43;
  border-radius: 999px;
  color: #aeb5bf;
  background: #1a1e24;
  font-size: 11px;
}

.eyebrow {
  color: #35c6d8;
  font-size: 10px;
  letter-spacing: 2px;
}

.builder-header h2 {
  margin: 9px 0;
  font-size: 21px;
}

.builder-header p,
.optional-heading span,
.settings-help {
  color: #929397;
  font-size: 12px;
}

.block-card,
.add-block {
  padding: clamp(18px, 2.4vw, 28px);
  border: 1px solid #303640;
  border-radius: 15px;
  background: #171a1f;
}

.toolbar {
  padding-bottom: 17px;
  margin-bottom: 22px;
  border-bottom: 1px solid #303640;
}

.actions button,
.block-types button,
.video-tabs button {
  padding: 10px 13px;
  border: 1px solid #35363b;
  border-radius: 9px;
  background: #222730;
  color: #dce2e9;
  cursor: pointer;
  min-width: 38px;
  min-height: 38px;
}

.actions button:hover:not(:disabled),
.block-types button:hover,
.video-tabs button:hover {
  border-color: #43bfd0;
  background: #25343a;
}

.actions button:disabled {
  opacity: .3;
}

.danger {
  color: #ff8585 !important;
}

.fields {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.optional-heading {
  display: flex;
  flex-direction: column;
  gap: 5px;
  margin-bottom: 5px;
}

.optional-heading strong {
  font-size: 15px;
}

.field-toggle {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 14px 16px;
  border: 1px solid #2d333c;
  border-radius: 11px;
  background: rgba(255,255,255,.018);
}

/* CORRECCIÓN: controles directos dentro de field-toggle */
.field-toggle > input:not([type="checkbox"]):not([type="file"]):not([type="range"]),
.field-toggle > textarea,
.field-toggle > select {
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
  padding: 12px;
  border: 1px solid #38393f;
  border-radius: 8px;
  background: #202125;
  color: #f1f2f3;
  font: inherit;
  font-size: 13px;
  outline: none;
  box-shadow: none;
}

.field-toggle > textarea {
  min-height: 110px;
  resize: vertical;
  line-height: 1.7;
}

.field-toggle > input:not([type="checkbox"]):not([type="file"]):not([type="range"]):focus,
.field-toggle > textarea:focus,
.field-toggle > select:focus {
  border-color: #35c6d8;
}

.field-toggle > input::placeholder,
.field-toggle > textarea::placeholder {
  color: #777981;
  opacity: 1;
}

.field,
.link-block-editor .field {
  display: flex;
  flex-direction: column;
  gap: 9px;
  margin-bottom: 20px;
  min-width: 0;
}

.field label {
  color: #bfc0c4;
  font-size: 12px;
  font-weight: 600;
}

.field input:not([type="checkbox"]):not([type="file"]):not([type="range"]),
.field textarea,
.field select,
.link-block-editor input:not([type="checkbox"]):not([type="file"]):not([type="range"]),
.link-block-editor textarea {
  width: 100%;
  box-sizing: border-box;
  padding: 12px;
  border: 1px solid #38393f;
  border-radius: 8px;
  background: #202125;
  color: #f1f2f3;
  font: inherit;
  font-size: 13px;
}

.field textarea,
.link-block-editor textarea {
  resize: vertical;
  line-height: 1.7;
}

.field input::placeholder,
.field textarea::placeholder,
.link-block-editor input::placeholder,
.link-block-editor textarea::placeholder {
  color: #777981;
  opacity: 1;
}

.field input:focus,
.field textarea:focus,
.field select:focus,
.link-block-editor input:focus,
.link-block-editor textarea:focus {
  border-color: #35c6d8;
  outline: none;
}

.toggle {
  display: flex;
  align-items: center;
  gap: 10px;
  color: #d8dde4;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}

.toggle input {
  accent-color: #35c6d8;
}

.preview-image {
  display: block;
  max-width: 100%;
  max-height: 250px;
  object-fit: contain;
  border-radius: 6px;
}

.video-tabs {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}

.video-tabs .active {
  border-color: #35c6d8;
  color: #35c6d8;
}

.gallery-edit {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
  gap: 12px;
}

.gallery-item {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.gallery-item img {
  width: 100%;
  height: 110px;
  object-fit: cover;
  border-radius: 5px;
}

/* ENLACE */

.link-block-editor {
  padding: 20px;
  border: 1px solid #303d45;
  border-radius: 12px;
  background: #1a1e23;
}

.link-block-intro {
  display: flex;
  align-items: center;
  gap: 13px;
  margin-bottom: 25px;
}

.link-block-icon {
  display: grid;
  place-items: center;
  width: 42px;
  height: 42px;
  border-radius: 9px;
  background: #203b40;
  color: #35c6d8;
  font-size: 22px;
}

.link-block-intro strong {
  font-size: 14px;
}

.link-block-intro p {
  margin-top: 5px;
  color: #929397;
  font-size: 11px;
  line-height: 1.6;
}

.link-preview {
  margin-top: 24px;
  padding: 24px;
  border: 1px solid #353b45;
  border-radius: 10px;
  background: #111214;
}

.preview-label {
  display: block;
  margin-bottom: 16px;
  color: #35c6d8;
  font-size: 9px;
  letter-spacing: 2px;
}

.link-preview h3 {
  font-size: 21px;
  line-height: 1.4;
}

.link-preview p {
  margin-top: 10px;
  color: #a4a5aa;
  font-size: 12px;
  line-height: 1.8;
}

.preview-button {
  display: inline-flex;
  margin-top: 20px;
  padding: 12px 16px;
  border-radius: 6px;
  background: #35c6d8;
  color: #11191b;
  font-size: 11px;
  font-weight: bold;
}

/* ALINEACIÓN */

.settings {
  margin-top: 18px;
  padding: 16px 17px;
  border: 1px solid #303640;
  border-radius: 11px;
  background: rgba(255,255,255,.015);
}

.settings summary {
  color: #35c6d8;
  font-size: 13px;
  font-weight: 650;
  cursor: pointer;
}

.alignment-settings {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.alignment-title {
  color: #35c6d8;
  font-size: 13px;
  font-weight: 650;
}

.alignment-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  color: #c9d0d8;
  font-size: 12px;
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
  display: grid;
  place-items: center;
  width: 36px;
  height: 34px;
  border: 1px solid transparent;
  border-radius: 6px;
  background: transparent;
  color: #aeb6c1;
  cursor: pointer;
}

.alignment-options button.active {
  border-color: #35c6d8;
  background: #203b40;
  color: #6de0eb;
}

/* IMÁGENES */

.image-settings {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.image-settings-heading {
  display: flex;
  flex-direction: column;
  gap: 7px;
  padding-bottom: 14px;
  border-bottom: 1px solid #303640;
}

.image-settings-heading strong {
  color: #35c6d8;
  font-size: 14px;
}

.image-settings-heading span {
  color: #929397;
  font-size: 12px;
}

.image-settings label {
  color: #bfc0c4;
  font-size: 12px;
  font-weight: 600;
}

.position-options {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 8px;
}

.position-options button {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 9px;
  padding: 12px 6px;
  border: 1px solid #353b45;
  border-radius: 8px;
  background: #20252d;
  color: #bfc7d0;
  font-size: 11px;
  cursor: pointer;
}

.position-options button.active {
  border-color: #35c6d8;
  background: #203b40;
  color: #6de0eb;
}

.position-diagram {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  width: 54px;
  height: 40px;
}

.diagram-image {
  display: block;
  flex-shrink: 0;
  background: #35c6d855;
  border: 1px solid #35c6d8;
  border-radius: 2px;
}

.diagram-text {
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
}

.diagram-text i {
  display: block;
  height: 2px;
  width: 100%;
  background: #929ca9;
  border-radius: 2px;
}

.diagram-top,
.diagram-bottom {
  flex-direction: column;
}

.diagram-bottom {
  flex-direction: column-reverse;
}

.diagram-top .diagram-image,
.diagram-bottom .diagram-image {
  width: 42px;
  height: 16px;
}

.diagram-top .diagram-text,
.diagram-bottom .diagram-text {
  width: 42px;
}

.diagram-left,
.diagram-right {
  flex-direction: row;
}

.diagram-right {
  flex-direction: row-reverse;
}

.diagram-left .diagram-image,
.diagram-right .diagram-image {
  width: 23px;
  height: 31px;
}

.diagram-left .diagram-text,
.diagram-right .diagram-text {
  flex: 1;
}

.range-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.number-control {
  display: flex;
  align-items: center;
  gap: 6px;
  color: #35c6d8;
  font-size: 12px;
}

.number-control input[type="number"] {
  width: 70px;
  padding: 8px;
  text-align: center;
}

.range-input {
  width: 100%;
  height: 6px;
  margin: 8px 0;
  accent-color: #35c6d8;
  cursor: pointer;
}

.range-labels {
  display: flex;
  justify-content: space-between;
  color: #858d98;
  font-size: 10px;
}

.preset-options {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
}

.preset-options button {
  flex: 1;
  padding: 10px 12px;
  border: 1px solid #353b45;
  border-radius: 7px;
  background: #20252d;
  color: #bfc7d0;
  font-size: 11px;
  cursor: pointer;
}

.preset-options button.active {
  border-color: #35c6d8;
  background: #203b40;
  color: #6de0eb;
}

.layout-preview {
  min-width: 0;
  margin-top: 8px;
  padding: 18px;
  border: 1px solid #303640;
  border-radius: 9px;
  background: #111214;
}

.preview-label {
  display: block;
  margin-bottom: 18px;
  color: #7f8996;
  font-size: 9px;
  letter-spacing: 1.4px;
}

.layout-preview-title {
  margin-bottom: 16px;
  color: #f1f2f3;
  font-size: 16px;
  font-weight: 700;
  overflow-wrap: anywhere;
}

.layout-preview-body {
  display: flex;
  align-items: center;
  min-width: 0;
}

.preview-position-top,
.preview-single-image {
  flex-direction: column;
}

.preview-position-bottom {
  flex-direction: column-reverse;
}

.preview-position-left {
  flex-direction: row;
}

.preview-position-right {
  flex-direction: row-reverse;
}

.layout-preview-image {
  min-width: 0;
  max-width: 100%;
}

.layout-preview-image img {
  display: block;
  width: 100%;
  height: auto;
  border-radius: 5px;
}

.image-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 7px;
  min-height: 80px;
  aspect-ratio: 16 / 9;
  border: 1px dashed #35c6d877;
  border-radius: 5px;
  background: #203b40;
  color: #35c6d8;
}

.image-placeholder > span {
  font-size: 24px;
}

.layout-preview-text {
  min-width: 0;
}

.layout-preview-text p {
  margin: 0;
  color: #aeb6c1;
  font-size: 11px;
  line-height: 1.8;
  white-space: pre-line;
  overflow-wrap: anywhere;
}

.text-placeholder {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.text-placeholder i {
  display: block;
  width: 100%;
  height: 4px;
  border-radius: 2px;
  background: #646d79;
}

.text-placeholder i:last-child {
  width: 65%;
}

/* OTROS */

.add-block h3 {
  font-size: 15px;
}

.block-types {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 10px;
  margin-top: 18px;
}

.block-types button {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 7px;
  min-height: 75px;
  font-size: 11px;
}

.block-types button span {
  color: #35c6d8;
  font-size: 20px;
}

.error-message {
  padding: 12px;
  background: #422527;
  color: #ffaaaa;
  border-radius: 6px;
  font-size: 12px;
}

@media (max-width: 650px) {
  .block-types {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .block-card {
    padding: 14px;
  }

  .toolbar {
    align-items: flex-start;
    flex-direction: column;
  }

  .actions {
    width: 100%;
    justify-content: flex-start;
  }

  .field-toggle {
    padding: 12px;
  }

  .alignment-row {
    align-items: flex-start;
    flex-direction: column;
  }

  .alignment-options {
    width: 100%;
  }

  .alignment-options button {
    flex: 1;
  }

  .position-options {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .layout-preview {
    padding: 12px;
  }

  .settings {
    padding: 13px;
  }
}
</style>
