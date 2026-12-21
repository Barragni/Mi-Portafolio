
<template>
  <article class="content-renderer">

    <section
      v-for="block in validBlocks"
      :key="block.id"
      class="content-block"
      :class="`block-${block.type}`"
    >

      <!-- TEXTO -->
      <template v-if="block.type === 'text'">
        <div class="text-content">
          <h2 v-if="block.data.heading">
            {{ block.data.heading }}
          </h2>

          <h3 v-if="block.data.subtitle">
            {{ block.data.subtitle }}
          </h3>

          <p
            v-for="(paragraph, index) in paragraphs(block.data.body)"
            :key="index"
          >
            {{ paragraph }}
          </p>
        </div>
      </template>

      <!-- IMAGEN -->
      <template v-else-if="block.type === 'image'">
        <figure
          v-if="block.data.url"
          class="single-image"
          :class="`image-${block.data.width || 'full'}`"
        >
          <img
            :src="block.data.url"
            :alt="block.data.alt || block.data.caption || ''"
            loading="lazy"
          />

          <figcaption v-if="block.data.caption">
            {{ block.data.caption }}
          </figcaption>
        </figure>
      </template>

      <!-- GALERÍA -->
      <template v-else-if="block.type === 'gallery'">
        <div
          v-if="block.data.images?.length"
          class="gallery"
          :class="`gallery-${block.data.layout || 'grid'}`"
        >
          <figure
            v-for="image in block.data.images"
            :key="image.id || image.url"
          >
            <img
              :src="image.url"
              :alt="image.alt || image.caption || ''"
              loading="lazy"
            />

            <figcaption v-if="image.caption">
              {{ image.caption }}
            </figcaption>
          </figure>
        </div>
      </template>

      <!-- VIDEO CON TÍTULO -->
      <template v-else-if="block.type === 'video'">
        <div
          v-if="videoSource(block.data.url)"
          class="video-block"
        >
          <header
            v-if="block.data.heading"
            class="video-heading"
          >
            <h2>{{ block.data.heading }}</h2>
          </header>

          <div class="video-wrapper">
            <iframe
              v-if="videoSource(block.data.url).type === 'embed'"
              :src="videoSource(block.data.url).url"
              :title="block.data.heading || 'Video del proyecto'"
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

          <p
            v-if="block.data.caption"
            class="video-caption"
          >
            {{ block.data.caption }}
          </p>
        </div>
      </template>

      <!-- TEXTO + IMAGEN -->
      <template v-else-if="block.type === 'text_image'">
        <div
          class="text-image-layout"
          :class="`image-${block.data.position || 'left'}`"
        >
          <figure
            v-if="block.data.url"
            class="text-image-media"
          >
            <img
              :src="block.data.url"
              :alt="block.data.caption || ''"
              loading="lazy"
            />

            <figcaption v-if="block.data.caption">
              {{ block.data.caption }}
            </figcaption>
          </figure>

          <div class="text-image-content">
            <h2 v-if="block.data.heading">
              {{ block.data.heading }}
            </h2>

            <p
              v-for="(paragraph, index) in paragraphs(block.data.body)"
              :key="index"
            >
              {{ paragraph }}
            </p>
          </div>
        </div>
      </template>

      <!-- CITA -->
      <template v-else-if="block.type === 'quote'">
        <blockquote
          v-if="block.data.text"
          class="quote-block"
        >
          <span class="quote-mark">“</span>

          <p>{{ block.data.text }}</p>

          <cite v-if="block.data.author">
            {{ block.data.author }}
          </cite>
        </blockquote>
      </template>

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

const validBlocks = computed(() => {
  const blocks = props.modelValue?.blocks

  if (!Array.isArray(blocks)) {
    return []
  }

  const allowedTypes = [
    'text',
    'image',
    'gallery',
    'video',
    'text_image',
    'quote'
  ]

  return blocks.filter(block => {
    return (
      block &&
      block.id &&
      allowedTypes.includes(block.type) &&
      block.data &&
      typeof block.data === 'object'
    )
  })
})

function paragraphs(value) {
  return String(value ?? '')
    .split(/\n{2,}/)
    .map(paragraph => paragraph.trim())
    .filter(Boolean)
}

function videoSource(value) {
  if (!value) return null

  try {
    const url = new URL(value)

    // YOUTUBE
    if (
      url.hostname === 'youtu.be' ||
      url.hostname === 'www.youtu.be'
    ) {
      const id = url.pathname
        .split('/')
        .filter(Boolean)[0]

      if (!id) return null

      return {
        type: 'embed',
        url: `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}`
      }
    }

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

        if (!embedId) return null

        return {
          type: 'embed',
          url: `https://www.youtube-nocookie.com/embed/${encodeURIComponent(embedId)}`
        }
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

      if (!id || !/^\d+$/.test(id)) return null

      return {
        type: 'embed',
        url: `https://player.vimeo.com/video/${id}`
      }
    }

    // VIDEO DIRECTO
    if (/\.(mp4|webm|ogg)(\?.*)?$/i.test(url.pathname + url.search)) {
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
</script>

<style scoped>
.content-renderer {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 70px;
}

.content-block {
  width: 100%;
  min-width: 0;
}

/* TEXTO */

.text-content {
  max-width: 850px;
  margin: 0 auto;
}

.text-content h2,
.text-image-content h2 {
  margin-bottom: 20px;
  color: #f1f2f3;
  font-size: clamp(26px, 4vw, 40px);
  line-height: 1.2;
  letter-spacing: -1px;
}

.text-content h3 {
  margin-bottom: 20px;
  color: #35c6d8;
  font-size: 17px;
  font-weight: 500;
  line-height: 1.6;
}

.text-content p,
.text-image-content p {
  margin-bottom: 18px;
  color: #a4a5aa;
  font-size: 15px;
  line-height: 1.95;
  white-space: pre-line;
}

/* IMAGEN */

.single-image {
  margin: 0 auto;
}

.single-image img {
  display: block;
  width: 100%;
  max-height: 850px;
  object-fit: contain;
  border-radius: 7px;
}

.image-full {
  width: 100%;
}

.image-wide {
  width: 85%;
}

.image-normal {
  width: 65%;
}

figcaption {
  margin-top: 13px;
  color: #85868b;
  font-size: 11px;
  line-height: 1.7;
  text-align: center;
}

/* GALERÍA */

.gallery {
  display: grid;
  gap: 17px;
  align-items: start;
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
  grid-template-columns: minmax(0, 900px);
  justify-content: center;
}

.gallery-stack img {
  width: 100%;
}

/* VIDEO */

.video-block {
  width: 100%;
}

.video-heading {
  max-width: 900px;
  margin: 0 auto 22px;
}

.video-heading h2 {
  color: #f1f2f3;
  font-size: clamp(23px, 3.5vw, 34px);
  line-height: 1.3;
  letter-spacing: -1px;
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
  max-width: 850px;
  margin: 15px auto 0;
  color: #85868b;
  font-size: 12px;
  line-height: 1.8;
}

/* TEXTO + IMAGEN */

.text-image-layout {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  align-items: center;
  gap: 45px;
}

.text-image-layout.image-right .text-image-media {
  order: 2;
}

.text-image-layout.image-right .text-image-content {
  order: 1;
}

.text-image-media {
  min-width: 0;
  margin: 0;
}

.text-image-media img {
  display: block;
  width: 100%;
  height: auto;
  border-radius: 8px;
}

.text-image-content {
  min-width: 0;
}

/* CITAS */

.quote-block {
  position: relative;
  max-width: 850px;
  margin: 0 auto;
  padding: 38px;
  background: #18191c;
  border-left: 3px solid #35c6d8;
  border-radius: 0 8px 8px 0;
}

.quote-mark {
  color: #35c6d8;
  font-size: 65px;
  line-height: .8;
}

.quote-block p {
  margin-top: 20px;
  color: #eeeeef;
  font-size: clamp(20px, 3vw, 30px);
  line-height: 1.6;
  font-weight: 500;
}

.quote-block cite {
  display: block;
  margin-top: 22px;
  color: #35c6d8;
  font-size: 12px;
  font-style: normal;
}

/* RESPONSIVE */

@media (max-width: 750px) {
  .content-renderer {
    gap: 45px;
  }

  .text-content p,
  .text-image-content p {
    font-size: 13px;
  }

  .image-wide,
  .image-normal {
    width: 100%;
  }

  .gallery-three {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .text-image-layout {
    grid-template-columns: 1fr;
    gap: 25px;
  }

  .text-image-layout.image-right .text-image-media,
  .text-image-layout.image-right .text-image-content {
    order: initial;
  }

  .quote-block {
    padding: 25px;
  }
}

@media (max-width: 480px) {
  .gallery-grid,
  .gallery-two,
  .gallery-three {
    grid-template-columns: 1fr;
  }

  .quote-block p {
    font-size: 20px;
  }
}
</style>
