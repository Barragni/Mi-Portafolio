
<template>
  <article
    v-if="visibleBlocks.length"
    class="content-renderer"
  >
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

      <!-- =====================================
           TEXTO
      ====================================== -->
      <template v-if="block.type === 'text'">

        <div class="text-content">

          <h2 v-if="field(block, 'heading')">
            {{ field(block, 'heading') }}
          </h2>

          <h3 v-if="field(block, 'subtitle')">
            {{ field(block, 'subtitle') }}
          </h3>

          <p
            v-for="(paragraph, index) in paragraphs(
              field(block, 'body')
            )"
            :key="index"
          >
            {{ paragraph }}
          </p>

        </div>
      </template>

      <!-- =====================================
           IMAGEN INDIVIDUAL
      ====================================== -->
      <template v-else-if="block.type === 'image'">

        <figure
          v-if="text(block.data.url)"
          class="image-layout"
        >
          <img
            :src="block.data.url"
            :alt="field(block, 'alt') || field(block, 'caption')"
            loading="lazy"
          />

          <figcaption v-if="field(block, 'caption')">
            {{ field(block, 'caption') }}
          </figcaption>
        </figure>

      </template>

      <!-- =====================================
           GALERÍA
      ====================================== -->
      <template v-else-if="block.type === 'gallery'">

        <div
          v-if="galleryImages(block.data.images).length"
          class="gallery"
          :class="`gallery-${block.data.layout || 'grid'}`"
        >

          <figure
            v-for="image in galleryImages(block.data.images)"
            :key="image.id || image.url"
          >
            <img
              :src="image.url"
              :alt="galleryField(block, image, 'alt') ||
                galleryField(block, image, 'caption')"
              loading="lazy"
            />

            <figcaption
              v-if="galleryField(block, image, 'caption')"
            >
              {{ galleryField(block, image, 'caption') }}
            </figcaption>
          </figure>

        </div>
      </template>

      <!-- =====================================
           VIDEO
      ====================================== -->
      <template v-else-if="block.type === 'video'">

        <div class="video-block">

          <h2
            v-if="field(block, 'heading')"
            class="video-title"
          >
            {{ field(block, 'heading') }}
          </h2>

          <div
            v-if="videoSource(block.data.url)"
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
              :src="block.data.url"
              controls
              playsinline
              preload="metadata"
            ></video>

          </div>

          <p
            v-if="field(block, 'caption')"
            class="video-caption"
          >
            {{ field(block, 'caption') }}
          </p>

        </div>
      </template>

      <!-- =====================================
           TEXTO + IMAGEN
      ====================================== -->
      <template v-else-if="block.type === 'text_image'">

        <div
          class="text-image-layout"
          :class="`position-${block.data.position || 'left'}`"
        >

          <!-- TÍTULO SIEMPRE ARRIBA -->
          <h2
            v-if="field(block, 'heading')"
            class="text-image-heading"
          >
            {{ field(block, 'heading') }}
          </h2>

          <!-- IMAGEN Y TEXTO -->
          <div class="text-image-body">

            <!-- IMAGEN -->
            <figure
              v-if="text(block.data.url)"
              class="text-image-media"
            >
              <img
                :src="block.data.url"
                :alt="field(block, 'caption')"
                loading="lazy"
              />

              <figcaption v-if="field(block, 'caption')">
                {{ field(block, 'caption') }}
              </figcaption>
            </figure>

            <!-- TEXTO -->
            <div
              v-if="paragraphs(field(block, 'body')).length"
              class="text-image-content"
            >
              <p
                v-for="(paragraph, index) in paragraphs(
                  field(block, 'body')
                )"
                :key="index"
              >
                {{ paragraph }}
              </p>
            </div>

          </div>

        </div>
      </template>

      <!-- =====================================
           CITA
      ====================================== -->
      <template v-else-if="block.type === 'quote'">

        <blockquote class="quote-block">

          <span class="quote-mark">“</span>

          <p v-if="field(block, 'text')">
            {{ field(block, 'text') }}
          </p>

          <cite v-if="field(block, 'author')">
            {{ field(block, 'author') }}
          </cite>

        </blockquote>
      </template>

      <!-- =====================================
           ENLACES
      ====================================== -->
      <div
        v-if="validLinks(block.data.links).length"
        class="block-links"
      >

        <a
          v-for="link in validLinks(block.data.links)"
          :key="link.id"
          :href="safeLink(link.url)"
          target="_blank"
          rel="noopener noreferrer"
        >
          {{ linkField(block, link) }}
          <span>↗</span>
        </a>

      </div>

    </section>
  </article>
</template>

<script setup>
import { computed } from 'vue'

// --------------------------------------------------
// PROPIEDADES
// --------------------------------------------------

const props = defineProps({
  modelValue: {
    type: Object,
    default: () => ({
      version: 1,
      blocks: []
    })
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

// --------------------------------------------------
// UTILIDADES
// --------------------------------------------------

function text(value) {
  return (
    typeof value === 'string' &&
    value.trim().length > 0
  )
}

function clean(value) {
  return String(value ?? '').trim()
}

function paragraphs(value) {
  return String(value ?? '')
    .split(/\n{2,}/)
    .map(item => item.trim())
    .filter(Boolean)
}

// --------------------------------------------------
// OBTENER TRADUCCIONES
// --------------------------------------------------

const isEnglish = computed(() => {
  return props.locale === 'en'
})

const englishTranslations = computed(() => {
  return props.translations?.en || {}
})

const translatedBlocks = computed(() => {
  return englishTranslations.value.blocks || {}
})

/*
  Busca la traducción por el ID del bloque.

  Ejemplo:
  translations.en.blocks["block-001"].heading
*/

function blockTranslation(block) {
  if (!block?.id || !isEnglish.value) {
    return {}
  }

  return translatedBlocks.value[block.id] || {}
}

/*
  Prioridad:
  1. Traducción inglesa guardada.
  2. Texto original en español.

  Nunca se muestra un campo vacío si existe
  su versión original.
*/

function field(block, key) {
  const translation = blockTranslation(block)

  const translatedValue = translation[key]

  if (text(translatedValue)) {
    return clean(translatedValue)
  }

  return clean(block?.data?.[key])
}

// --------------------------------------------------
// TRADUCCIONES DE GALERÍAS
// --------------------------------------------------

function galleryField(block, image, key) {
  const translation = blockTranslation(block)

  const imageTranslations =
    translation.images || {}

  const translatedImage =
    imageTranslations[image.id] || {}

  if (text(translatedImage[key])) {
    return clean(translatedImage[key])
  }

  return clean(image[key])
}

// --------------------------------------------------
// TRADUCCIONES DE ENLACES
// --------------------------------------------------

function linkField(block, link) {
  const translation = blockTranslation(block)

  const linkTranslations =
    translation.links || {}

  const translatedLink =
    linkTranslations[link.id] || {}

  if (text(translatedLink.label)) {
    return clean(translatedLink.label)
  }

  return clean(link.label)
}

// --------------------------------------------------
// VALIDACIÓN DE ENLACES
// --------------------------------------------------

function safeLink(value) {
  if (!text(value)) return null

  try {
    const url = new URL(value)

    if (!['http:', 'https:'].includes(url.protocol)) {
      return null
    }

    return url.href

  } catch {
    return null
  }
}

function validLinks(links) {
  if (!Array.isArray(links)) return []

  return links.filter(link => {
    return (
      link &&
      text(link.label) &&
      safeLink(link.url)
    )
  })
}

// --------------------------------------------------
// GALERÍAS
// --------------------------------------------------

function galleryImages(images) {
  if (!Array.isArray(images)) return []

  return images.filter(image => {
    return image && text(image.url)
  })
}

// --------------------------------------------------
// VIDEOS
// --------------------------------------------------

function videoSource(value) {
  if (!text(value)) return null

  try {
    const url = new URL(value)

    if (!['http:', 'https:'].includes(url.protocol)) {
      return null
    }

    // YOUTUBE SHORT URL
    if (
      url.hostname === 'youtu.be' ||
      url.hostname === 'www.youtu.be'
    ) {
      const id = url.pathname
        .split('/')
        .filter(Boolean)[0]

      return id
        ? {
            type: 'embed',
            url: `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}`
          }
        : null
    }

    // YOUTUBE
    if (
      url.hostname === 'youtube.com' ||
      url.hostname === 'www.youtube.com'
    ) {
      const id = url.searchParams.get('v')

      if (id) {
        return {
          type: 'embed',
          url: `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}`
        }
      }

      if (url.pathname.startsWith('/embed/')) {
        const embedId = url.pathname
          .split('/')
          .filter(Boolean)[1]

        return embedId
          ? {
              type: 'embed',
              url: `https://www.youtube-nocookie.com/embed/${encodeURIComponent(embedId)}`
            }
          : null
      }

      return null
    }

    // VIMEO
    if (
      url.hostname === 'vimeo.com' ||
      url.hostname === 'www.vimeo.com'
    ) {
      const id = url.pathname
        .split('/')
        .filter(Boolean)[0]

      return /^\d+$/.test(id)
        ? {
            type: 'embed',
            url: `https://player.vimeo.com/video/${id}`
          }
        : null
    }

    // ARCHIVOS
    if (/\.(mp4|webm|ogg)$/i.test(url.pathname)) {
      return {
        type: 'file',
        url: value
      }
    }

    return null

  } catch {
    return null
  }
}

// --------------------------------------------------
// CONTENIDO DE CADA BLOQUE
// --------------------------------------------------

function hasContent(block) {
  if (!block?.data) return false

  const data = block.data

  switch (block.type) {

    case 'text':
      return (
        field(block, 'heading') ||
        field(block, 'subtitle') ||
        paragraphs(field(block, 'body')).length > 0 ||
        validLinks(data.links).length > 0
      )

    case 'image':
      return (
        text(data.url) ||
        validLinks(data.links).length > 0
      )

    case 'gallery':
      return (
        galleryImages(data.images).length > 0 ||
        validLinks(data.links).length > 0
      )

    case 'video':
      return (
        Boolean(videoSource(data.url)) ||
        validLinks(data.links).length > 0
      )

    case 'text_image':
      return (
        text(data.url) ||
        field(block, 'heading') ||
        paragraphs(field(block, 'body')).length > 0 ||
        validLinks(data.links).length > 0
      )

    case 'quote':
      return (
        field(block, 'text') ||
        validLinks(data.links).length > 0
      )

    case 'links':
      return validLinks(data.links).length > 0

    default:
      return false
  }
}

// --------------------------------------------------
// BLOQUES VISIBLES
// --------------------------------------------------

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
    'links'
  ]

  return blocks.filter(block => {
    return (
      block &&
      block.id &&
      allowedTypes.includes(block.type) &&
      block.data &&
      typeof block.data === 'object' &&
      hasContent(block)
    )
  })
})

// --------------------------------------------------
// PERSONALIZACIÓN VISUAL
// --------------------------------------------------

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
  const style = block.data.style || {}

  const alignment = style.alignment || 'center'

  const hasBackground =
    style.background &&
    style.background !== 'transparent'

  return {
    maxWidth: widths[style.width] || '100%',

    marginLeft:
      alignment === 'left' ? '0' : 'auto',

    marginRight:
      alignment === 'right' ? '0' : 'auto',

    marginTop:
      spacing[style.spacingTop] || '48px',

    marginBottom:
      spacing[style.spacingBottom] || '48px',

    background:
      backgrounds[style.background] || 'transparent',

    textAlign: [
      'left',
      'center',
      'right'
    ].includes(style.textAlign)
      ? style.textAlign
      : 'left',

    padding: hasBackground ? '28px' : '0',

    borderRadius: hasBackground ? '9px' : '0'
  }
}
</script>

<style scoped>
.content-renderer {
  display: flex;
  flex-direction: column;
  width: 100%;
}

.content-block {
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
  overflow: hidden;
}

/* TEXTO */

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
  white-space: pre-line;
}

.text-content p:last-child,
.text-image-content p:last-child {
  margin-bottom: 0;
}

/* IMAGEN */

.image-layout {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin: 0;
}

.image-layout img {
  display: block;
  width: 100%;
  max-height: 900px;
  object-fit: contain;
  border-radius: 8px;
}

/* GALERÍAS */

.gallery {
  display: grid;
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

/* PIES DE IMAGEN */

figcaption {
  margin-top: 11px;
  color: #85868b;
  font-size: 11px;
  line-height: 1.7;
}

/* VIDEO */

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
  margin-top: 15px !important;
  color: #929397 !important;
  font-size: 13px !important;
  line-height: 1.8 !important;
}

/* TEXTO + IMAGEN */

.text-image-layout {
  display: flex;
  flex-direction: column;
  width: 100%;
}

.text-image-heading {
  width: 100%;
  margin-bottom: 22px;
}

.text-image-body {
  display: flex;
  align-items: stretch;
  gap: 28px;
  width: 100%;
  min-width: 0;
}

/* ARRIBA Y ABAJO */

.position-top .text-image-body,
.position-bottom .text-image-body {
  flex-direction: column;
  gap: 22px;
}

/* IZQUIERDA Y DERECHA */

.position-left .text-image-body,
.position-right .text-image-body {
  flex-direction: row;
  align-items: center;
  gap: 38px;
}

.position-right .text-image-body {
  flex-direction: row-reverse;
}

.text-image-media {
  flex: 1;
  min-width: 0;
  margin: 0;
}

.text-image-media img {
  display: block;
  width: 100%;
  height: auto;
  max-height: 850px;
  object-fit: contain;
  border-radius: 8px;
}

.text-image-content {
  flex: 1;
  min-width: 0;
}

/* CITAS */

.quote-block {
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
  color: #eee;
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

/* ENLACES */

.block-links {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 22px;
}

.block-links a {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  padding: 12px 17px;
  border: 1px solid #35c6d8;
  border-radius: 5px;
  color: #35c6d8;
  font-size: 12px;
  text-decoration: none;
  transition: .2s;
}

.block-links a:hover {
  background: #203b40;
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
    gap: 20px;
  }

  .text-image-media {
    width: 100%;
  }

  .gallery-three {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .background-dark,
  .background-soft,
  .background-accent {
    padding: 20px;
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
}
</style>
