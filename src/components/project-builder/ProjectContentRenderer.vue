
<template>
  <article v-if="visibleBlocks.length" class="content-renderer">
    <section
      v-for="block in visibleBlocks"
      :key="block.id"
      class="content-block"
      :class="[
        `block-${block.type}`,
        `background-${block.data.style?.background || 'transparent'}`
      ]"
      :style="blockStyle(block)"
    >

      <!-- TEXTO -->
      <template v-if="block.type === 'text'">
        <div class="text-content">
          <h2 v-if="field(block, 'heading')" class="aligned-title">
            {{ field(block, 'heading') }}
          </h2>

          <h3 v-if="field(block, 'subtitle')" class="aligned-title">
            {{ field(block, 'subtitle') }}
          </h3>

          <p
            v-for="(paragraph, index) in paragraphs(field(block, 'body'))"
            :key="index"
            class="aligned-body"
          >
            {{ paragraph }}
          </p>
        </div>
      </template>

      <!-- IMAGEN -->
      <template v-else-if="block.type === 'image'">
        <div
          v-if="hasBlockImage(block)"
          class="single-image-container"
          :style="imageLayoutStyle(block)"
        >
          <figure class="image-layout" :class="`image-align-${imageAlignment(block)}`">
            <img
              :src="block.data.url"
              :alt="field(block, 'alt') || field(block, 'caption')"
              loading="lazy"
            />

            <figcaption v-if="field(block, 'caption')" class="aligned-body">
              {{ field(block, 'caption') }}
            </figcaption>
          </figure>
        </div>
      </template>

      <!-- GALERÍA -->
      <template v-else-if="block.type === 'gallery'">
        <div
          v-if="fieldEnabled(block, 'images') && galleryImages(block.data.images).length"
          class="gallery"
          :class="`gallery-${block.data.layout || 'grid'}`"
        >
          <figure
            v-for="(image, index) in galleryImages(block.data.images)"
            :key="image.id || index"
          >
            <img
              :src="image.url"
              :alt="galleryField(block, image, 'alt') || galleryField(block, image, 'caption')"
              loading="lazy"
            />

            <figcaption v-if="galleryField(block, image, 'caption')" class="aligned-body">
              {{ galleryField(block, image, 'caption') }}
            </figcaption>
          </figure>
        </div>
      </template>

      <!-- VIDEO -->
      <template v-else-if="block.type === 'video'">
        <div class="video-block">
          <h2 v-if="field(block, 'heading')" class="video-title aligned-title">
            {{ field(block, 'heading') }}
          </h2>

          <div
            v-if="fieldEnabled(block, 'url') && videoSource(block.data.url)"
            class="video-wrapper"
          >
            <iframe
              v-if="videoSource(block.data.url).type === 'embed'"
              :src="videoSource(block.data.url).url"
              :title="field(block, 'heading') || 'Project video'"
              loading="lazy"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowfullscreen
            ></iframe>

            <video
              v-else
              :src="videoSource(block.data.url).url"
              controls
              playsinline
              preload="metadata"
            ></video>
          </div>

          <p v-if="field(block, 'caption')" class="video-caption aligned-body">
            {{ field(block, 'caption') }}
          </p>
        </div>
      </template>

      <!-- TEXTO + IMAGEN -->
      <template v-else-if="block.type === 'text_image'">
        <div
          class="text-image-layout"
          :class="[
            `position-${imagePosition(block)}`,
            `image-align-${imageAlignment(block)}`,
            {
              'without-image': !hasBlockImage(block),
              'without-text': !field(block, 'body')
            }
          ]"
          :style="imageLayoutStyle(block)"
        >
          <h2 v-if="field(block, 'heading')" class="text-image-heading aligned-title">
            {{ field(block, 'heading') }}
          </h2>

          <div class="text-image-body">
            <figure v-if="hasBlockImage(block)" class="text-image-media">
              <img
                :src="block.data.url"
                :alt="field(block, 'alt') || field(block, 'caption')"
                loading="lazy"
              />

              <figcaption v-if="field(block, 'caption')" class="aligned-body">
                {{ field(block, 'caption') }}
              </figcaption>
            </figure>

            <div v-if="paragraphs(field(block, 'body')).length" class="text-image-content">
              <p
                v-for="(paragraph, index) in paragraphs(field(block, 'body'))"
                :key="index"
                class="aligned-body"
              >
                {{ paragraph }}
              </p>
            </div>
          </div>
        </div>
      </template>

      <!-- CITA -->
      <template v-else-if="block.type === 'quote'">
        <blockquote class="quote-block">
          <span v-if="field(block, 'text')" class="quote-mark">“</span>

          <p v-if="field(block, 'text')" class="aligned-body">
            {{ field(block, 'text') }}
          </p>

          <cite v-if="field(block, 'author')" class="aligned-title">
            {{ field(block, 'author') }}
          </cite>
        </blockquote>
      </template>

      <!-- BLOQUE DE ENLACE -->
      <template v-else-if="block.type === 'link'">
        <div class="external-link-block">
          <span class="external-link-eyebrow">
            {{ isEnglish ? 'EXTERNAL RESOURCE' : 'RECURSO EXTERNO' }}
          </span>

          <h2 v-if="field(block, 'heading')" class="external-link-title aligned-title">
            {{ field(block, 'heading') }}
          </h2>

          <p v-if="field(block, 'description')" class="external-link-description aligned-body">
            {{ field(block, 'description') }}
          </p>

          <a
            v-if="safeLink(field(block, 'url'))"
            :href="safeLink(field(block, 'url'))"
            class="external-link-button"
            target="_blank"
            rel="noopener noreferrer"
          >
            {{ isEnglish ? 'View link' : 'Ver enlace' }}
            <span>↗</span>
          </a>
        </div>
      </template>

    </section>
  </article>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  modelValue: {
    type: Object,
    default: () => ({ version: 2, blocks: [] })
  },
  locale: {
    type: String,
    default: 'es'
  },
  translations: {
    type: Object,
    default: () => ({})
  }
})

// ==================================================
// UTILIDADES
// ==================================================

function text(value) {
  return typeof value === 'string' && value.trim().length > 0
}

function clean(value) {
  return String(value ?? '').trim()
}

function safeObject(value) {
  return value && typeof value === 'object' && !Array.isArray(value)
    ? value
    : {}
}

function paragraphs(value) {
  return String(value ?? '')
    .replace(/\r\n?/g, '\n')
    .split(/\n[ \t]*\n+/)
    .map(item => item.trim())
    .filter(Boolean)
}

function clampNumber(value, min, max, fallback) {
  if (value === '' || value == null) return fallback

  const number = Number(value)
  if (!Number.isFinite(number)) return fallback

  return Math.min(max, Math.max(min, Math.round(number)))
}

// ==================================================
// IDIOMA
// ==================================================

const isEnglish = computed(() => props.locale === 'en')

const englishTranslations = computed(() =>
  safeObject(props.translations?.en)
)

const translatedBlocks = computed(() =>
  englishTranslations.value.blocks || {}
)

function findTranslation(collection, id) {
  if (!collection || !id) return {}

  if (Array.isArray(collection)) {
    return collection.find(item => item?.id === id) || {}
  }

  return safeObject(collection[id])
}

function blockTranslation(block) {
  if (!isEnglish.value || !block?.id) return {}

  return findTranslation(translatedBlocks.value, block.id)
}

// ==================================================
// CAMPOS
// ==================================================

function fieldEnabled(block, key) {
  return block?.data?.enabledFields?.[key] !== false
}

function field(block, key) {
  if (!fieldEnabled(block, key)) return ''

  const translation = blockTranslation(block)

  const translatedValue =
    translation[key] ??
    translation.data?.[key]

  if (text(translatedValue)) return clean(translatedValue)

  return clean(block?.data?.[key])
}

// ==================================================
// ENLACES EXTERNOS
// ==================================================

function safeLink(value) {
  if (!text(value)) return ''

  try {
    const url = new URL(value)

    return ['http:', 'https:'].includes(url.protocol)
      ? url.href
      : ''
  } catch {
    return ''
  }
}

// ==================================================
// GALERÍAS
// ==================================================

function galleryImages(images) {
  if (!Array.isArray(images)) return []

  return images.filter(image => image && text(image.url))
}

function galleryField(block, image, key) {
  const translation = blockTranslation(block)

  const imageTranslations =
    translation.images ||
    translation.data?.images ||
    {}

  const translatedImage = findTranslation(
    imageTranslations,
    image.id
  )

  if (text(translatedImage[key])) return clean(translatedImage[key])

  return clean(image[key])
}

// ==================================================
// VIDEOS
// ==================================================

function videoSource(value) {
  if (!text(value)) return null

  try {
    const url = new URL(value)

    if (!['http:', 'https:'].includes(url.protocol)) return null

    if (['youtu.be', 'www.youtu.be'].includes(url.hostname)) {
      const id = url.pathname.split('/').filter(Boolean)[0]

      return id
        ? {
            type: 'embed',
            url: `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}`
          }
        : null
    }

    if ([
      'youtube.com',
      'www.youtube.com',
      'm.youtube.com',
      'youtube-nocookie.com',
      'www.youtube-nocookie.com'
    ].includes(url.hostname)) {
      const parts = url.pathname.split('/').filter(Boolean)

      const id =
        url.searchParams.get('v') ||
        (['embed', 'shorts', 'live'].includes(parts[0]) ? parts[1] : '')

      return id
        ? {
            type: 'embed',
            url: `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}`
          }
        : null
    }

    if ([
      'vimeo.com',
      'www.vimeo.com',
      'player.vimeo.com'
    ].includes(url.hostname)) {
      const id = url.pathname.split('/').find(part => /^\d+$/.test(part))

      return id
        ? { type: 'embed', url: `https://player.vimeo.com/video/${id}` }
        : null
    }

    if (/\.(mp4|webm|ogg|m4v)$/i.test(url.pathname)) {
      return { type: 'file', url: url.href }
    }

    return null
  } catch {
    return null
  }
}

// ==================================================
// ALINEACIÓN
// ==================================================

const allowedAlignments = ['left', 'center', 'right', 'justify']

function normalizeAlignment(value, fallback) {
  const alignment = clean(value).toLowerCase()

  return allowedAlignments.includes(alignment)
    ? alignment
    : fallback
}

function titleAlignment(block) {
  return normalizeAlignment(
    block.data?.alignments?.title,
    normalizeAlignment(block.data?.style?.textAlign, 'center')
  )
}

function bodyAlignment(block) {
  return normalizeAlignment(
    block.data?.alignments?.body,
    normalizeAlignment(block.data?.style?.textAlign, 'justify')
  )
}

// ==================================================
// IMÁGENES
// ==================================================

function hasBlockImage(block) {
  return fieldEnabled(block, 'url') && text(block?.data?.url)
}

function imagePosition(block) {
  if (block.type === 'image') return 'top'

  const position = block?.data?.position

  return ['top', 'bottom', 'left', 'right'].includes(position)
    ? position
    : 'left'
}

function imageAlignment(block) {
  const alignment = block?.data?.imageAlignment

  return ['left', 'center', 'right'].includes(alignment)
    ? alignment
    : 'center'
}

function isHorizontal(block) {
  return block.type === 'text_image' &&
    ['left', 'right'].includes(imagePosition(block))
}

function imageWidth(block) {
  return clampNumber(
    block.data?.imageWidth,
    10,
    isHorizontal(block) ? 80 : 100,
    block.type === 'image' ? 100 : 50
  )
}

function imageGap(block) {
  return clampNumber(block.data?.imageGap, 0, 100, isHorizontal(block) ? 38 : 22)
}

function imageLayoutStyle(block) {
  const width = imageWidth(block)
  const gap = imageGap(block)

  return {
    '--image-ratio': String(width),
    '--text-ratio': String(100 - width),
    '--image-width': `${width}%`,
    '--image-gap': `${gap}px`,
    '--mobile-image-gap': `${Math.min(gap, 30)}px`,
    '--image-fit': block.data?.imageFit === 'cover' ? 'cover' : 'contain'
  }
}

// ==================================================
// VISIBILIDAD DE BLOQUES
// ==================================================

function hasContent(block) {
  if (!block?.data) return false

  switch (block.type) {
    case 'text':
      return Boolean(
        field(block, 'heading') ||
        field(block, 'subtitle') ||
        field(block, 'body')
      )

    case 'image':
      return hasBlockImage(block)

    case 'gallery':
      return fieldEnabled(block, 'images') &&
        galleryImages(block.data.images).length > 0

    case 'video':
      return Boolean(
        field(block, 'heading') ||
        field(block, 'caption') ||
        (fieldEnabled(block, 'url') && videoSource(block.data.url))
      )

    case 'text_image':
      return Boolean(
        hasBlockImage(block) ||
        field(block, 'heading') ||
        field(block, 'body')
      )

    case 'quote':
      return Boolean(field(block, 'text') || field(block, 'author'))

    case 'link':
      return Boolean(
        field(block, 'heading') &&
        field(block, 'description') &&
        safeLink(field(block, 'url'))
      )

    default:
      return false
  }
}

const visibleBlocks = computed(() => {
  const blocks = props.modelValue?.blocks

  if (!Array.isArray(blocks)) return []

  const allowedTypes = [
    'text',
    'image',
    'gallery',
    'video',
    'text_image',
    'quote',
    'link'
  ]

  return blocks.filter(block =>
    block &&
    block.id &&
    allowedTypes.includes(block.type) &&
    block.data &&
    typeof block.data === 'object' &&
    hasContent(block)
  )
})

// ==================================================
// ESTILOS GENERALES
// ==================================================

const widths = {
  full: '100%',
  wide: '1100px',
  normal: '850px',
  narrow: '650px'
}

const spacing = {
  none: '0px',
  small: '20px',
  normal: '48px',
  large: '85px',
  extra: '110px'
}

const backgrounds = {
  transparent: 'transparent',
  dark: '#18191c',
  soft: '#202125',
  accent: '#203b40'
}

function blockStyle(block) {
  const style = safeObject(block.data.style)

  const hasBackground =
    style.background &&
    style.background !== 'transparent'

  return {
    maxWidth: widths[style.width] || '100%',
    marginLeft: 'auto',
    marginRight: 'auto',
    marginTop: spacing[style.spacingTop] || '48px',
    marginBottom: spacing[style.spacingBottom] || '48px',
    background: backgrounds[style.background] || 'transparent',
    padding: hasBackground ? '28px' : '0',
    borderRadius: hasBackground ? '9px' : '0',
    '--title-align': titleAlignment(block),
    '--body-align': bodyAlignment(block)
  }
}
</script>

<style scoped>
.content-renderer {
  display: flex;
  flex-direction: column;
  width: 100%;
  min-width: 0;
}

.content-block {
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
  overflow: hidden;
}

/* ALINEACIÓN */

.content-block .aligned-title {
  display: block;
  width: 100%;
  min-width: 0;
  box-sizing: border-box;
  text-align: var(--title-align, center) !important;
  text-align-last: auto !important;
  overflow-wrap: anywhere;
}

.content-block .aligned-body {
  display: block;
  width: 100%;
  min-width: 0;
  box-sizing: border-box;
  text-align: var(--body-align, justify) !important;
  text-align-last: auto !important;
  text-justify: inter-word;
  white-space: pre-line;
  overflow-wrap: anywhere;
}

/* TEXTO */

.text-content {
  width: 100%;
  min-width: 0;
}

.text-content h2,
.text-image-heading {
  margin: 0 0 22px;
  color: #f1f2f3;
  font-size: clamp(25px, 4vw, 42px);
  line-height: 1.2;
  letter-spacing: -1px;
}

.text-content h3 {
  margin: 0 0 18px;
  color: #35c6d8;
  font-size: 18px;
  font-weight: 500;
}

.text-content p,
.text-image-content p {
  margin: 0 0 17px;
  color: #a4a5aa;
  font-size: 15px;
  line-height: 1.9;
}

.text-content p:last-child,
.text-image-content p:last-child {
  margin-bottom: 0;
}

/* IMAGEN */

.single-image-container {
  display: flex;
  flex-direction: column;
  width: 100%;
  min-width: 0;
}

.image-layout {
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: var(--image-width, 100%);
  max-width: 100%;
  min-width: 0;
  margin: 0;
}

.image-align-left {
  align-self: flex-start;
}

.image-align-center {
  align-self: center;
}

.image-align-right {
  align-self: flex-end;
}

.image-layout img,
.text-image-media img {
  display: block;
  width: 100%;
  max-width: 100%;
  height: auto;
  object-fit: var(--image-fit, contain);
  border-radius: 8px;
}

figcaption {
  margin-top: 11px;
  color: #85868b;
  font-size: 11px;
  line-height: 1.7;
}

/* GALERÍA */

.gallery {
  display: grid;
  width: 100%;
  min-width: 0;
  gap: 16px;
}

.gallery figure {
  min-width: 0;
  margin: 0;
}

.gallery img {
  display: block;
  width: 100%;
  max-height: 850px;
  object-fit: contain;
  border-radius: 7px;
}

.gallery-grid,
.gallery-two {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.gallery-three {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.gallery-stack {
  grid-template-columns: 1fr;
}

/* VIDEO */

.video-block {
  width: 100%;
  min-width: 0;
}

.video-title {
  margin: 0 0 20px;
  color: #f1f2f3;
  font-size: clamp(23px, 3.5vw, 36px);
  line-height: 1.3;
}

.video-wrapper {
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 9;
  overflow: hidden;
  background: #08090a;
  border-radius: 8px;
}

.video-wrapper iframe,
.video-wrapper video {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  border: 0;
  object-fit: contain;
}

.video-caption {
  margin-top: 15px;
  color: #929397;
  font-size: 13px;
  line-height: 1.8;
}

/* TEXTO + IMAGEN */

.text-image-layout {
  display: flex;
  flex-direction: column;
  width: 100%;
  min-width: 0;
}

.text-image-heading {
  width: 100%;
  margin-bottom: 22px;
}

.text-image-body {
  display: flex;
  align-items: center;
  gap: var(--image-gap, 22px);
  width: 100%;
  min-width: 0;
}

.text-image-media {
  box-sizing: border-box;
  min-width: 0;
  max-width: 100%;
  margin: 0;
}

.text-image-content {
  min-width: 0;
  max-width: 100%;
}

.position-top .text-image-body {
  flex-direction: column;
  align-items: stretch;
}

.position-top .text-image-media,
.position-bottom .text-image-media {
  width: var(--image-width, 50%);
  max-width: 100%;
  flex: none;
}

.position-top .text-image-content,
.position-bottom .text-image-content {
  width: 100%;
}

.position-bottom .text-image-body {
  flex-direction: column-reverse;
  align-items: stretch;
}

.position-top.image-align-left .text-image-media,
.position-bottom.image-align-left .text-image-media {
  align-self: flex-start;
}

.position-top.image-align-center .text-image-media,
.position-bottom.image-align-center .text-image-media {
  align-self: center;
}

.position-top.image-align-right .text-image-media,
.position-bottom.image-align-right .text-image-media {
  align-self: flex-end;
}

.position-left .text-image-body {
  flex-direction: row;
}

.position-right .text-image-body {
  flex-direction: row-reverse;
}

.position-left .text-image-media,
.position-right .text-image-media {
  flex: var(--image-ratio, 50) 1 0%;
  min-width: 0;
}

.position-left .text-image-content,
.position-right .text-image-content {
  flex: var(--text-ratio, 50) 1 0%;
  min-width: 0;
}

.without-image .text-image-content {
  width: 100%;
  flex: 1 1 100%;
}

/* CITA */

.quote-block {
  width: 100%;
  box-sizing: border-box;
  margin: 0;
  padding: 25px 30px;
  border-left: 3px solid #35c6d8;
}

.quote-mark {
  color: #35c6d8;
  font-size: 55px;
  line-height: .8;
}

.quote-block p {
  margin-top: 18px;
  color: #eeeeee;
  font-size: clamp(20px, 3vw, 32px);
  line-height: 1.55;
}

.quote-block cite {
  display: block;
  margin-top: 20px;
  color: #35c6d8;
  font-size: 12px;
  font-style: normal;
}

/* BLOQUE DE ENLACE */

.external-link-block {
  display: flex;
  flex-direction: column;
  width: 100%;
  min-width: 0;
  padding: clamp(22px, 4vw, 38px);
  border: 1px solid #303d45;
  border-radius: 12px;
  background: linear-gradient(145deg, #1b2025, #15171b);
}

.external-link-eyebrow {
  margin-bottom: 16px;
  color: #35c6d8;
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 2px;
}

.external-link-title {
  margin: 0 0 13px;
  color: #f1f2f3;
  font-size: clamp(23px, 3vw, 32px);
  line-height: 1.3;
}

.external-link-description {
  margin: 0;
  color: #a4a5aa;
  font-size: 14px;
  line-height: 1.9;
}

.external-link-button {
  display: inline-flex;
  align-items: center;
  justify-content: space-between;
  align-self: flex-start;
  gap: 25px;
  max-width: 100%;
  margin-top: 25px;
  padding: 14px 19px;
  border: 1px solid #35c6d8;
  border-radius: 6px;
  background: #35c6d8;
  color: #11191b;
  font-size: 12px;
  font-weight: 700;
  text-decoration: none;
  transition: .2s;
}

.external-link-button:hover {
  background: #83e5ed;
  border-color: #83e5ed;
  transform: translateY(-2px);
}

.external-link-button span {
  font-size: 16px;
}

/* FONDOS */

.background-dark {
  padding: 28px;
  border-radius: 9px;
  background: #18191c;
}

.background-soft {
  padding: 28px;
  border-radius: 9px;
  background: #202125;
}

.background-accent {
  padding: 28px;
  border-radius: 9px;
  background: #203b40;
}

/* RESPONSIVE */

@media (max-width: 750px) {
  .text-content h2,
  .text-image-heading {
    font-size: 27px;
  }

  .text-content p,
  .text-image-content p {
    font-size: 13px;
  }

  .position-left .text-image-body,
  .position-right .text-image-body {
    flex-direction: column;
    align-items: stretch;
    gap: var(--mobile-image-gap, 20px);
  }

  .position-left .text-image-media,
  .position-right .text-image-media,
  .position-left .text-image-content,
  .position-right .text-image-content {
    flex: none;
    width: 100%;
  }

  .position-top .text-image-media,
  .position-bottom .text-image-media {
    width: var(--image-width, 50%);
    max-width: 100%;
  }

  .gallery-three {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .content-block.background-dark,
  .content-block.background-soft,
  .content-block.background-accent {
    padding: 20px !important;
  }

  .external-link-block {
    padding: 22px;
  }
}

@media (max-width: 480px) {
  .gallery-grid,
  .gallery-two,
  .gallery-three {
    grid-template-columns: 1fr;
  }

  .quote-block {
    padding: 20px;
  }

  .external-link-button {
    width: 100%;
    box-sizing: border-box;
  }
}
</style>
