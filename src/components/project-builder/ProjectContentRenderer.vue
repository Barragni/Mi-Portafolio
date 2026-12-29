
<template>
  <article v-if="visibleBlocks.length" class="content-renderer">
    <section
      v-for="block in visibleBlocks"
      :key="block.id"
      class="content-block"
      :class="`block-${block.type}`"
    >
      <!-- ENLACES SUPERIORES -->
      <div
        v-if="block.data.linkPosition === 'top' && validLinks(block.data.links).length"
        class="block-links block-links-top"
      >
        <a
          v-for="link in validLinks(block.data.links)"
          :key="link.id"
          :href="safeLink(link.url)"
          target="_blank"
          rel="noopener noreferrer"
        >
          {{ link.label }} <span>↗</span>
        </a>
      </div>

      <!-- TEXTO -->
      <template v-if="block.type === 'text'">
        <h2 v-if="enabled(block, 'heading') && text(block.data.heading)">
          {{ block.data.heading }}
        </h2>

        <h3 v-if="enabled(block, 'subtitle') && text(block.data.subtitle)">
          {{ block.data.subtitle }}
        </h3>

        <p
          v-for="(paragraph, index) in (enabled(block, 'body') ? paragraphs(block.data.body) : [])"
          :key="index"
        >
          {{ paragraph }}
        </p>
      </template>

      <!-- IMAGEN -->
      <template v-else-if="block.type === 'image'">
        <figure v-if="enabled(block, 'url') && text(block.data.url)" class="image-layout">
          <img
            :src="block.data.url"
            :alt="block.data.alt || block.data.caption || ''"
            loading="lazy"
          />

          <figcaption v-if="enabled(block, 'caption') && text(block.data.caption)">
            {{ block.data.caption }}
          </figcaption>
        </figure>
      </template>

      <!-- GALERÍA -->
      <template v-else-if="block.type === 'gallery'">
        <div class="gallery" :class="`gallery-${block.data.layout || 'grid'}`">
          <figure
            v-for="image in (enabled(block, 'images') ? galleryImages(block.data.images) : [])"
            :key="image.id || image.url"
          >
            <img
              :src="image.url"
              :alt="image.alt || image.caption || ''"
              loading="lazy"
            />

            <figcaption v-if="text(image.caption)">
              {{ image.caption }}
            </figcaption>
          </figure>
        </div>
      </template>

      <!-- VIDEO -->
      <template v-else-if="block.type === 'video'">
        <h2 v-if="enabled(block, 'heading') && text(block.data.heading)" class="video-title">
          {{ block.data.heading }}
        </h2>

        <div class="video-wrapper">
          <iframe
            v-if="enabled(block, 'url') && videoSource(block.data.url)?.type === 'embed'"
            :src="videoSource(block.data.url).url"
            :title="block.data.heading || 'Video del proyecto'"
            loading="lazy"
            allowfullscreen
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          ></iframe>

          <video
            v-else-if="enabled(block, 'url') && videoSource(block.data.url)"
            :src="block.data.url"
            controls
            playsinline
            preload="metadata"
          ></video>
        </div>

        <p v-if="enabled(block, 'caption') && text(block.data.caption)" class="video-caption">
          {{ block.data.caption }}
        </p>
      </template>

      <!-- TEXTO + IMAGEN -->
      <template v-else-if="block.type === 'text_image'">
        <div
          class="text-image-layout"
          :class="`position-${block.data.position || 'left'}`"
          :style="textImageStyle(block)"
        >
          <h2
            v-if="enabled(block, 'heading') && text(block.data.heading)"
            class="text-image-heading"
          >
            {{ block.data.heading }}
          </h2>

          <div class="text-image-body">
            <figure
              v-if="enabled(block, 'url') && text(block.data.url)"
              class="text-image-media"
            >
              <img
                :src="block.data.url"
                :alt="block.data.alt || block.data.caption || ''"
                :style="{ objectFit: block.data.imageFit === 'cover' ? 'cover' : 'contain' }"
                loading="lazy"
              />

              <figcaption v-if="enabled(block, 'caption') && text(block.data.caption)">
                {{ block.data.caption }}
              </figcaption>
            </figure>

            <div
              v-if="enabled(block, 'body') && paragraphs(block.data.body).length"
              class="text-image-content"
            >
              <p
                v-for="(paragraph, index) in paragraphs(block.data.body)"
                :key="index"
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
          <span class="quote-mark">“</span>

          <p v-if="enabled(block, 'text') && text(block.data.text)">
            {{ block.data.text }}
          </p>

          <cite v-if="enabled(block, 'author') && text(block.data.author)">
            {{ block.data.author }}
          </cite>
        </blockquote>
      </template>

      <!-- CAMPOS PERSONALIZADOS -->
      <div
        v-if="hasCustomFields(block)"
        class="custom-fields-rendered"
      >
        <div
          v-for="field in block.data.customFields.filter(item => text(item.label) && text(item.value))"
          :key="field.id"
          class="custom-field-rendered"
        >
          <h3>{{ field.label }}</h3>
          <p>{{ field.value }}</p>
        </div>
      </div>

      <!-- ENLACES INFERIORES -->
      <div
        v-if="block.data.linkPosition !== 'top' && validLinks(block.data.links).length"
        class="block-links"
      >
        <a
          v-for="link in validLinks(block.data.links)"
          :key="link.id"
          :href="safeLink(link.url)"
          target="_blank"
          rel="noopener noreferrer"
        >
          {{ link.label }} <span>↗</span>
        </a>
      </div>
    </section>
  </article>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  modelValue: {
    type: Object,
    default: () => ({
      version: 1,
      blocks: []
    })
  }
})

function enabled(block, key) {
  return block?.data?.enabledFields?.[key] !== false
}

function textImageStyle(block) {
  const width = ['40', '50', '60'].includes(String(block.data.imageWidth))
    ? `${block.data.imageWidth}%`
    : '50%'

  return { '--media-width': width }
}

function text(value) {
  return typeof value === 'string' && value.trim().length > 0
}

function paragraphs(value) {
  return String(value ?? '')
    .split(/\n+/)
    .map(item => item.trim())
    .filter(Boolean)
}

function galleryImages(images) {
  if (!Array.isArray(images)) return []
  return images.filter(image => image && text(image.url))
}

function safeLink(value) {
  if (!text(value)) return null

  try {
    const url = new URL(value)

    return ['http:', 'https:'].includes(url.protocol)
      ? url.href
      : null
  } catch {
    return null
  }
}

function validLinks(links) {
  if (!Array.isArray(links)) return []

  return links.filter(link =>
    text(link?.label) && safeLink(link?.url)
  )
}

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

    if (['youtube.com', 'www.youtube.com'].includes(url.hostname)) {
      const id = url.searchParams.get('v')

      if (id) {
        return {
          type: 'embed',
          url: `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}`
        }
      }

      if (url.pathname.startsWith('/embed/')) {
        const embedId = url.pathname.split('/').filter(Boolean)[1]

        return embedId
          ? {
              type: 'embed',
              url: `https://www.youtube-nocookie.com/embed/${encodeURIComponent(embedId)}`
            }
          : null
      }

      return null
    }

    if (['vimeo.com', 'www.vimeo.com'].includes(url.hostname)) {
      const id = url.pathname.split('/').filter(Boolean)[0]

      return /^\d+$/.test(id)
        ? {
            type: 'embed',
            url: `https://player.vimeo.com/video/${id}`
          }
        : null
    }

    if (/\.(mp4|webm|ogg)$/i.test(url.pathname)) {
      return { type: 'file', url: value }
    }

    return null
  } catch {
    return null
  }
}

function hasCustomFields(block) {
  return Array.isArray(block?.data?.customFields) &&
    block.data.customFields.some(field =>
      text(field?.label) && text(field?.value)
    )
}

function hasContent(block) {
  const data = block.data

  switch (block.type) {
    case 'text':
      return (
        (enabled(block, 'heading') && text(data.heading)) ||
        (enabled(block, 'subtitle') && text(data.subtitle)) ||
        (enabled(block, 'body') && paragraphs(data.body).length > 0)
      )

    case 'image':
      return enabled(block, 'url') && text(data.url)

    case 'gallery':
      return enabled(block, 'images') && galleryImages(data.images).length > 0

    case 'video':
      return enabled(block, 'url') && Boolean(videoSource(data.url))

    case 'text_image':
      return (
        (enabled(block, 'url') && text(data.url)) ||
        (enabled(block, 'heading') && text(data.heading)) ||
        (enabled(block, 'body') && paragraphs(data.body).length > 0)
      )

    case 'quote':
      return enabled(block, 'text') && text(data.text)

    case 'links':
      return validLinks(data.links).length > 0

    default:
      return false
  }
}

const visibleBlocks = computed(() => {
  const blocks = props.modelValue?.blocks
  if (!Array.isArray(blocks)) return []

  const allowed = [
    'text',
    'image',
    'gallery',
    'video',
    'text_image',
    'quote',
    'links'
  ]

  return blocks.filter(block =>
    block &&
    block.id &&
    allowed.includes(block.type) &&
    block.data &&
    (
      hasContent(block) ||
      validLinks(block.data.links).length > 0 ||
      hasCustomFields(block)
    )
  )
})
</script>

<style scoped>
.content-renderer {
  display: flex;
  flex-direction: column;
  width: 100%;
  max-width: 100%;
}

.content-block {
  width: 100%;
  min-width: 0;
  box-sizing: border-box;
  margin: 48px 0;
}

/* TITULOS CENTRADOS */

.block-text h2,
.text-image-heading,
.video-title {
  display: block;
  width: 100%;
  max-width: 900px;
  margin: 0 auto 28px;
  color: #f5f6f7;
  font-size: clamp(28px, 3.3vw, 40px);
  font-weight: 750;
  line-height: 1.2;
  letter-spacing: -1.25px;
  text-align: center;
}

/* SUBTITULOS CENTRADOS */

.block-text h3 {
  width: 100%;
  margin: 0 auto 20px;
  color: #35c6d8;
  font-size: 18px;
  font-weight: 500;
  text-align: center;
}

/* TEXTO JUSTIFICADO */

.block-text p,
.text-image-content p,
.custom-field-rendered p {
  margin: 0 0 17px;
  color: #b8bbc2;
  font-size: clamp(15px, 1.15vw, 17px);
  line-height: 1.85;
  text-align: justify;
  text-justify: inter-word;
  white-space: pre-line;
  overflow-wrap: anywhere;
}

.block-text p:last-child,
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
  object-position: center;
  border-radius: 8px;
}

/* GALERIA */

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

/* TEXTO + IMAGEN */

.text-image-layout {
  display: flex;
  flex-direction: column;
  width: 100%;
}

.text-image-heading {
  margin-bottom: 28px;
}

.text-image-body {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 38px;
  width: 100%;
  min-width: 0;
}

/* IMAGEN ARRIBA */

.position-top .text-image-body {
  flex-direction: column;
  align-items: center;
  gap: 22px;
}

/* IMAGEN ABAJO */

.position-bottom .text-image-body {
  flex-direction: column-reverse;
  align-items: center;
  gap: 22px;
}

/* IMAGEN IZQUIERDA */

.position-left .text-image-body {
  flex-direction: row;
}

/* IMAGEN DERECHA */

.position-right .text-image-body {
  flex-direction: row-reverse;
}

.text-image-media {
  flex: 0 1 var(--media-width, 50%);
  min-width: 0;
  max-width: 100%;
  margin: 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-self: center;
}

.text-image-media img {
  display: block;
  width: 100%;
  height: auto;
  max-height: min(72vh, 760px);
  object-fit: contain;
  object-position: center;
  border-radius: 8px;
}

.text-image-content {
  flex: 1 1 0;
  min-width: 0;
  align-self: center;
}

.text-image-content p {
  text-align: justify;
}

/* PIES DE IMAGEN */

figcaption {
  margin-top: 11px;
  color: #85868b;
  font-size: 11px;
  line-height: 1.7;
  text-align: center;
}

/* VIDEO */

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
  text-align: justify;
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
  text-align: justify;
}

.quote-block cite {
  display: block;
  margin-top: 20px;
  color: #35c6d8;
  font-size: 12px;
  font-style: normal;
}

/* CAMPOS PERSONALIZADOS */

.custom-fields-rendered {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 220px), 1fr));
  gap: 16px;
  margin-top: 24px;
}

.custom-field-rendered {
  min-width: 0;
  padding: 18px;
  border: 1px solid #303136;
  border-radius: 8px;
  background: rgba(255,255,255,.025);
}

.custom-field-rendered h3 {
  margin: 0 0 8px;
  color: #35c6d8;
  font-size: 12px;
  text-align: center;
}

.custom-field-rendered p {
  margin: 0;
  font-size: 14px;
  line-height: 1.75;
}

/* ENLACES */

.block-links {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 12px;
  margin-top: 22px;
}

.block-links-top {
  margin: 0 0 22px;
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

/* RESPONSIVE */

@media (max-width: 750px) {
  .content-block {
    margin: 34px 0;
  }

  .block-text h2,
  .text-image-heading,
  .video-title {
    font-size: 27px;
    margin-bottom: 22px;
  }

  .block-text p,
  .text-image-content p {
    font-size: 14px;
  }

  .position-left .text-image-body,
  .position-right .text-image-body {
    flex-direction: column;
    align-items: center;
    gap: 20px;
  }

  .text-image-media {
    width: 100%;
    max-width: 100%;
    flex-basis: auto;
  }

  .text-image-media img {
    max-height: 65vh;
  }

  .text-image-content {
    width: 100%;
  }

  .gallery-three {
    grid-template-columns: repeat(2, minmax(0, 1fr));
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
