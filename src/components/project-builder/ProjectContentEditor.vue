<template>
  <section class="builder">
    <header class="builder-header">
      <div>
        <span class="eyebrow">EDITOR EDITORIAL</span>
        <h2>Presentación del proyecto</h2>
        <p>Organiza y personaliza cada sección.</p>
      </div>
      <span>{{ blocks.length }} bloques</span>
    </header>

    <article v-for="(block, index) in blocks" :key="block.id" class="block-card">
      <header class="toolbar">
        <strong>{{ String(index + 1).padStart(2, '0') }} · {{ labels[block.type] }}</strong>
        <div class="actions">
          <button type="button" :disabled="index === 0" @click="move(index, -1)">↑</button>
          <button type="button" :disabled="index === blocks.length - 1" @click="move(index, 1)">↓</button>
          <button type="button" @click="duplicate(index)">▢</button>
          <button type="button" class="danger" @click="remove(index)">×</button>
        </div>
      </header>

      <div class="fields">
        <div class="optional-heading">
          <strong>Contenido del bloque</strong>
          <span>Activa solamente los elementos que necesites.</span>
        </div>

        <div v-for="field in fieldsFor(block)" :key="field.key" class="field-toggle">
          <label class="toggle">
            <input type="checkbox" :checked="fieldEnabled(block, field.key)"
              @change="toggleField(block, field.key, $event.target.checked)" />
            <span>{{ field.label }}</span>
          </label>

          <template v-if="fieldEnabled(block, field.key)">
            <input v-if="field.kind === 'input'" v-model="block.data[field.key]"
              :placeholder="field.placeholder || field.label" />

            <textarea v-else-if="field.kind === 'textarea'" v-model="block.data[field.key]"
              rows="4" :placeholder="field.placeholder || field.label"></textarea>

            <template v-else-if="field.kind === 'image'">
              <input type="file" accept="image/jpeg,image/png,image/webp,image/gif"
                @change="uploadImage($event, block, field.key)" />
              <img v-if="block.data[field.key]" :src="block.data[field.key]" class="preview-image" />
            </template>

            <template v-else-if="field.kind === 'video'">
              <div class="video-tabs">
                <button type="button" :class="{ active: videoModes[block.id] !== 'upload' }"
                  @click="videoModes[block.id] = 'link'">Insertar enlace</button>
                <button type="button" :class="{ active: videoModes[block.id] === 'upload' }"
                  @click="videoModes[block.id] = 'upload'">Subir archivo</button>
              </div>
              <input v-if="videoModes[block.id] !== 'upload'" v-model="block.data.url"
                type="url" placeholder="https://youtube.com/..." />
              <input v-else type="file" accept="video/mp4,video/webm"
                @change="uploadVideo($event, block)" />
            </template>

            <template v-else-if="field.kind === 'gallery'">
              <select v-model="block.data.layout">
                <option value="grid">Cuadrícula</option>
                <option value="two">Dos columnas</option>
                <option value="three">Tres columnas</option>
                <option value="stack">Vertical</option>
              </select>
              <input type="file" multiple accept="image/jpeg,image/png,image/webp,image/gif"
                @change="uploadGallery($event, block)" />
              <div class="gallery-edit">
                <div v-for="(image, imageIndex) in block.data.images" :key="image.id" class="gallery-item">
                  <img :src="image.url" />
                  <input v-model="image.caption" placeholder="Pie de foto" />
                  <button type="button" class="danger"
                    @click="block.data.images.splice(imageIndex, 1)">Eliminar imagen</button>
                </div>
              </div>
            </template>
          </template>
        </div>
      </div>

      <section class="settings alignment-settings">
        <div class="alignment-title">Alineación del contenido</div>
        <div class="alignment-row">
          <span>Títulos</span>
          <div class="alignment-options">
            <button v-for="option in alignmentOptions" :key="`title-${option.value}`"
              type="button" :class="{ active: block.data.alignments.title === option.value }"
              :aria-pressed="block.data.alignments.title === option.value"
              :title="option.label" @click="block.data.alignments.title = option.value">
              {{ option.icon }}
            </button>
          </div>
        </div>
        <div class="alignment-row">
          <span>Texto y descripciones</span>
          <div class="alignment-options">
            <button v-for="option in alignmentOptions" :key="`body-${option.value}`"
              type="button" :class="{ active: block.data.alignments.body === option.value }"
              :aria-pressed="block.data.alignments.body === option.value"
              :title="option.label" @click="block.data.alignments.body = option.value">
              {{ option.icon }}
            </button>
          </div>
        </div>
        <small>Predeterminado: títulos centrados y texto justificado.</small>
      </section>

      <div v-if="block.type === 'text_image'" class="settings position-settings">
        <label>Posición de la imagen</label>
        <select v-model="block.data.position">
          <option value="top">Arriba del texto</option>
          <option value="bottom">Debajo del texto</option>
          <option value="left">A la izquierda del texto</option>
          <option value="right">A la derecha del texto</option>
        </select>
        <label>Ancho de la imagen</label>
        <select v-model="block.data.imageWidth">
          <option value="40">Compacta · 40%</option>
          <option value="50">Equilibrada · 50%</option>
          <option value="60">Amplia · 60%</option>
        </select>
        <label>Ajuste de la imagen</label>
        <select v-model="block.data.imageFit">
          <option value="contain">Mostrar imagen completa</option>
          <option value="cover">Rellenar el espacio</option>
        </select>
      </div>

      <details class="settings">
        <summary>Campos personalizados</summary>
        <p class="settings-help">Añade contenido propio a este bloque.</p>
        <div v-for="(customField, customIndex) in block.data.customFields"
          :key="customField.id" class="link-fields">
          <div class="custom-field-toolbar">
            <strong>Campo {{ customIndex + 1 }}</strong>
            <button type="button" class="danger"
              @click="block.data.customFields.splice(customIndex, 1)">Eliminar campo</button>
          </div>
          <label>Nombre del campo</label>
          <input v-model="customField.label" placeholder="Ej. Mi responsabilidad" />
          <label>Tipo de contenido</label>
          <select v-model="customField.kind">
            <option value="input">Texto corto</option>
            <option value="textarea">Texto largo</option>
          </select>
          <label>Contenido</label>
          <textarea v-if="customField.kind === 'textarea'" v-model="customField.value" rows="4"></textarea>
          <input v-else v-model="customField.value" />
        </div>
        <button type="button" class="add-button" @click="addCustomField(block)">
          + Añadir campo personalizado
        </button>
      </details>

      <details class="settings">
        <summary>Enlaces y botones</summary>
        <label class="link-placement-label">
          Ubicación de los enlaces
          <select v-model="block.data.linkPosition">
            <option value="bottom">Después del contenido</option>
            <option value="top">Antes del contenido</option>
          </select>
        </label>
        <div v-for="(link, linkIndex) in block.data.links" :key="link.id" class="link-fields">
          <label>Nombre del enlace</label>
          <input v-model="link.label" placeholder="Ej. Ver prototipo" />
          <label>Dirección URL</label>
          <input v-model="link.url" type="url" placeholder="https://..." />
          <button type="button" class="danger"
            @click="block.data.links.splice(linkIndex, 1)">Eliminar enlace</button>
        </div>
        <button type="button" class="add-button" @click="addLink(block)">+ Agregar otro enlace</button>
      </details>
    </article>

    <section class="add-block">
      <h3>Agregar contenido</h3>
      <div class="block-types">
        <button v-for="type in blockTypes" :key="type.id" type="button" @click="addBlock(type.id)">
          <span>{{ type.icon }}</span>{{ type.label }}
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
  modelValue: { type: Object, default: () => ({ version: 1, blocks: [] }) },
  projectId: { type: String, default: null }
})

const emit = defineEmits(['update:modelValue'])

const alignmentOptions = [
  { value: 'left', label: 'Izquierda', icon: '☰' },
  { value: 'center', label: 'Centro', icon: '≡' },
  { value: 'right', label: 'Derecha', icon: '☷' },
  { value: 'justify', label: 'Justificado', icon: '☰' }
]

const defaultAlignments = { title: 'center', body: 'justify' }

const labels = {
  text: 'Texto', image: 'Imagen', gallery: 'Galería',
  video: 'Video', text_image: 'Texto + imagen',
  quote: 'Cita', links: 'Enlaces'
}

const blockTypes = [
  { id: 'text', label: 'Texto', icon: 'T' },
  { id: 'image', label: 'Imagen', icon: '▧' },
  { id: 'gallery', label: 'Galería', icon: '▦' },
  { id: 'video', label: 'Video', icon: '▶' },
  { id: 'text_image', label: 'Texto + imagen', icon: '◫' },
  { id: 'quote', label: 'Cita', icon: '“' },
  { id: 'links', label: 'Enlaces', icon: '↗' }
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
  gallery: [{ key: 'images', label: 'Galería', kind: 'gallery' }],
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
  links: []
}

const defaults = { position: 'left', imageWidth: '50', imageFit: 'contain' }

function normalize(value) {
  const source = value && typeof value === 'object' ? value : {}
  return {
    version: 2,
    blocks: Array.isArray(source.blocks) ? source.blocks.map(block => ({
      ...block,
      data: {
        ...(block.data || {}),
        alignments: {
          ...defaultAlignments,
          ...(block.data?.alignments || {})
        },
        links: Array.isArray(block.data?.links) ? block.data.links : [],
        customFields: Array.isArray(block.data?.customFields) ? block.data.customFields : [],
        linkPosition: block.data?.linkPosition === 'top' ? 'top' : 'bottom',
        ...(block.type === 'text_image' ? {
          ...defaults,
          position: block.data?.position || 'left',
          imageWidth: ['40', '50', '60'].includes(String(block.data?.imageWidth))
            ? String(block.data.imageWidth) : '50',
          imageFit: block.data?.imageFit === 'cover' ? 'cover' : 'contain'
        } : {})
      }
    })) : []
  }
}

const blocks = ref(normalize(props.modelValue).blocks)
const videoModes = reactive({})
const error = ref('')

let lastEmitted = JSON.stringify({ version: 2, blocks: blocks.value })

function fieldsFor(block) {
  return fieldDefinitions[block.type] || []
}

function fieldEnabled(block, key) {
  return block.data.enabledFields?.[key] !== false
}

function toggleField(block, key, enabled) {
  if (!block.data.enabledFields) block.data.enabledFields = {}
  block.data.enabledFields[key] = enabled
}

function makeBlock(type) {
  const initial = {
    text: { heading: '', subtitle: '', body: '' },
    image: { url: '', caption: '', alt: '' },
    gallery: { layout: 'grid', images: [] },
    video: { heading: '', url: '', caption: '' },
    text_image: { heading: '', body: '', url: '', caption: '', alt: '', ...defaults },
    quote: { text: '', author: '' },
    links: {}
  }

  const block = {
    id: crypto.randomUUID(),
    type,
    data: {
      ...JSON.parse(JSON.stringify(initial[type])),
      alignments: { ...defaultAlignments },
      links: [],
      customFields: [],
      linkPosition: 'bottom',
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
  if (confirm('¿Eliminar este bloque?')) blocks.value.splice(index, 1)
}

function duplicate(index) {
  const copy = JSON.parse(JSON.stringify(blocks.value[index]))
  copy.id = crypto.randomUUID()
  copy.data.links = (copy.data.links || []).map(link => ({ ...link, id: crypto.randomUUID() }))
  copy.data.customFields = (copy.data.customFields || []).map(field => ({ ...field, id: crypto.randomUUID() }))
  if (copy.type === 'gallery') {
    copy.data.images = (copy.data.images || []).map(image => ({ ...image, id: crypto.randomUUID() }))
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

function addCustomField(block) {
  block.data.customFields.push({ id: crypto.randomUUID(), label: '', kind: 'input', value: '' })
}

function addLink(block) {
  block.data.links.push({ id: crypto.randomUUID(), label: '', url: '' })
}

async function uploadFile(file, folder, types, limit) {
  if (!file || !types.includes(file.type)) throw new Error('Formato de archivo no permitido.')
  if (file.size > limit) throw new Error('El archivo supera el límite permitido.')

  const extension = file.name.split('.').pop().toLowerCase()
  const path = ['content-blocks', props.projectId || 'drafts', folder,
    `${crypto.randomUUID()}.${extension}`].join('/')

  const { error: uploadError } = await supabase.storage.from('project-images')
    .upload(path, file, { contentType: file.type })
  if (uploadError) throw uploadError

  return supabase.storage.from('project-images').getPublicUrl(path).data.publicUrl
}

async function uploadImage(event, block, key) {
  const file = event.target.files?.[0]
  if (!file) return
  try {
    block.data[key] = await uploadFile(file, 'images',
      ['image/jpeg', 'image/png', 'image/webp', 'image/gif'], 10 * 1024 * 1024)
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
      const url = await uploadFile(file, 'gallery',
        ['image/jpeg', 'image/png', 'image/webp', 'image/gif'], 10 * 1024 * 1024)
      block.data.images.push({ id: crypto.randomUUID(), url, caption: '', alt: '' })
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
    block.data.url = await uploadFile(file, 'videos',
      ['video/mp4', 'video/webm'], 100 * 1024 * 1024)
    error.value = ''
  } catch (err) {
    error.value = err.message
  } finally {
    event.target.value = ''
  }
}

watch(blocks, value => {
  const payload = { version: 2, blocks: JSON.parse(JSON.stringify(value)) }
  const serialized = JSON.stringify(payload)
  if (serialized === lastEmitted) return
  lastEmitted = serialized
  emit('update:modelValue', payload)
}, { deep: true })

watch(() => props.modelValue, value => {
  const normalized = normalize(value)
  const serialized = JSON.stringify(normalized)
  if (serialized === lastEmitted) return
  lastEmitted = serialized
  blocks.value = normalized.blocks
}, { deep: true })
</script>

<style scoped>
.builder { display:flex; flex-direction:column; gap:22px; color:#f1f2f3; min-width:0; }
.builder-header,.toolbar,.actions { display:flex; justify-content:space-between; align-items:center; gap:12px; }
.builder-header { padding:0 2px 8px; }
.builder-header>span { padding:7px 11px; border:1px solid #343a43; border-radius:999px; color:#aeb5bf; background:#1a1e24; font-size:11px; }
.eyebrow { color:#35c6d8; font-size:10px; letter-spacing:2px; }
.builder-header h2 { margin:9px 0; font-size:21px; }
.builder-header p,.optional-heading span,.settings-help { color:#929397; font-size:12px; }
.block-card,.add-block { padding:clamp(18px,2.4vw,28px); border:1px solid #303640; border-radius:15px; background:#171a1f; box-shadow:0 12px 32px rgba(0,0,0,.14); }
.toolbar { padding-bottom:17px; margin-bottom:22px; border-bottom:1px solid #303640; }
.actions button,.block-types button,.video-tabs button { padding:10px 13px; border:1px solid #35363b; border-radius:9px; background:#222730; color:#dce2e9; cursor:pointer; min-width:38px; min-height:38px; }
.actions button:hover:not(:disabled),.block-types button:hover,.video-tabs button:hover { border-color:#43bfd0; background:#25343a; }
.actions button:disabled { opacity:.3; }
.danger { color:#ff8585!important; }
.fields { display:flex; flex-direction:column; gap:15px; }
.optional-heading { display:flex; flex-direction:column; gap:5px; margin-bottom:5px; }
.optional-heading strong { font-size:15px; }
.field-toggle { display:flex; flex-direction:column; gap:12px; padding:14px 16px; border:1px solid #2d333c; border-radius:11px; background:rgba(255,255,255,.018); }
.toggle { display:flex; gap:10px; align-items:center; color:#d8dde4; font-size:13px; font-weight:600; cursor:pointer; }
.toggle input { appearance:none; position:relative; width:38px; height:22px; flex:0 0 38px; margin:0; border:1px solid #4a515c; border-radius:999px; background:#303640; cursor:pointer; }
.toggle input::after { content:''; position:absolute; top:2px; left:2px; width:16px; height:16px; border-radius:50%; background:#aeb6c1; transition:.2s ease; }
.toggle input:checked { border-color:#35b9ca; background:#1b5962; }
.toggle input:checked::after { left:18px; background:#e9fcff; }
input:not([type="checkbox"]):not([type="file"]),textarea,select { box-sizing:border-box; width:100%; min-width:0; padding:12px; border:1px solid #38393f; border-radius:8px; background:#202125; color:white; font:inherit; font-size:13px; }
textarea { resize:vertical; line-height:1.7; }
.preview-image { display:block; max-width:100%; max-height:250px; object-fit:contain; border-radius:6px; }
.video-tabs,.settings-grid { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:10px; }
.video-tabs .active { border-color:#35c6d8; color:#35c6d8; }
.gallery-edit { display:grid; grid-template-columns:repeat(auto-fill,minmax(140px,1fr)); gap:12px; }
.gallery-item { display:flex; flex-direction:column; gap:8px; }
.gallery-item img { width:100%; height:110px; object-fit:cover; border-radius:5px; }
.settings { margin-top:18px; padding:16px 17px; border:1px solid #303640; border-radius:11px; background:rgba(255,255,255,.015); }
.settings summary { color:#35c6d8; font-size:13px; font-weight:650; cursor:pointer; }
.settings-help { margin:12px 0; line-height:1.6; }
.alignment-settings { display:flex; flex-direction:column; gap:14px; }
.alignment-title { color:#35c6d8; font-size:13px; font-weight:650; }
.alignment-row { display:flex; align-items:center; justify-content:space-between; gap:16px; color:#c9d0d8; font-size:12px; }
.alignment-options { display:flex; gap:5px; padding:4px; border:1px solid #353b45; border-radius:9px; background:#20252d; }
.alignment-options button { width:36px; height:34px; border:1px solid transparent; border-radius:6px; background:transparent; color:#aeb6c1; font-size:17px; cursor:pointer; }
.alignment-options button.active { border-color:#35c6d8; background:#203b40; color:#6de0eb; }
.alignment-settings small { color:#858d98; font-size:11px; line-height:1.5; }
.position-settings { display:flex; flex-direction:column; gap:10px; }
.position-settings label,.link-fields label { color:#bfc0c4; font-size:12px; font-weight:600; }
.link-fields { display:flex; flex-direction:column; gap:9px; padding:15px 0; border-bottom:1px solid #35363b; }
.custom-field-toolbar { display:flex; align-items:center; justify-content:space-between; gap:12px; }
.link-placement-label { display:flex; flex-direction:column; gap:8px; margin:14px 0 4px; color:#bfc0c4; font-size:12px; }
.add-button { margin-top:12px; padding:12px 15px; border:1px solid #347f89; border-radius:9px; background:#1b3439; color:#70d5df; font-weight:650; cursor:pointer; }
.block-types { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:10px; margin-top:18px; }
.block-types button { min-height:55px; }
.error-message { padding:12px; background:#422527; color:#ffaaaa; border-radius:6px; font-size:12px; }
@media(max-width:650px) {
  .block-types { grid-template-columns:repeat(2,minmax(0,1fr)); }
  .block-card { padding:14px; }
  .toolbar { align-items:flex-start; flex-direction:column; }
  .actions { width:100%; justify-content:flex-start; }
  .field-toggle { padding:12px; }
  .alignment-row { align-items:flex-start; flex-direction:column; }
  .alignment-options { width:100%; }
  .alignment-options button { flex:1; }
}
</style>