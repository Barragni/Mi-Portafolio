
<template>
  <section class="content-preview">

    <!-- ENCABEZADO -->
    <header class="preview-topbar">
      <div>
        <span class="preview-eyebrow">
          {{ ui.preview }}
        </span>

        <h3>{{ title }}</h3>

        <p>{{ description }}</p>
      </div>

      <div class="preview-controls">

        <!-- IDIOMA -->
        <div class="language-controls">
          <button
            type="button"
            :class="{ active: previewLocale === 'es' }"
            @click="previewLocale = 'es'"
          >
            ES
          </button>

          <button
            type="button"
            :class="{ active: previewLocale === 'en' }"
            @click="previewLocale = 'en'"
          >
            EN
          </button>
        </div>

        <!-- DISPOSITIVO -->
        <div class="device-controls">
          <button
            type="button"
            :class="{ active: device === 'desktop' }"
            title="Vista de escritorio"
            @click="device = 'desktop'"
          >
            <span>▰</span>
          </button>

          <button
            type="button"
            :class="{ active: device === 'mobile' }"
            title="Vista móvil"
            @click="device = 'mobile'"
          >
            <span>▯</span>
          </button>
        </div>

      </div>
    </header>

    <!-- INFORMACIÓN GENERAL -->
    <div class="preview-project-header">

      <span class="project-eyebrow">
        {{ previewLocale === 'en'
          ? 'PROJECT PRESENTATION'
          : 'PRESENTACIÓN DEL PROYECTO'
        }}
      </span>

      <h2>
        {{ displayTitle }}
      </h2>

      <p v-if="displayDescription">
        {{ displayDescription }}
      </p>

      <div
        v-if="aboutDescription"
        class="preview-about"
        :class="`alignment-${aboutAlignment}`"
      >
        <p>
          {{ displayAboutDescription }}
        </p>
      </div>

    </div>

    <!-- SIMULACIÓN DEL DISPOSITIVO -->
    <div class="preview-stage">

      <div
        class="preview-device"
        :class="`device-${device}`"
      >

        <div class="device-label">
          {{ device === 'desktop' ? 'DESKTOP' : 'MOBILE' }}
        </div>

        <ProjectContentRenderer
          :model-value="modelValue"
          :locale="previewLocale"
          :translations="translations"
        />

        <div
          v-if="!hasContent"
          class="preview-empty"
        >
          {{ previewLocale === 'en'
            ? 'There is no content to display yet.'
            : 'Todavía no hay contenido para mostrar.'
          }}
        </div>

      </div>

    </div>

    <!-- INFORMACIÓN INFERIOR -->
    <footer class="preview-footer">
      <span>
        {{ previewLocale === 'en'
          ? 'Preview only · Changes are not saved automatically'
          : 'Solo vista previa · Los cambios no se guardan automáticamente'
        }}
      </span>

      <span>
        {{ previewLocale.toUpperCase() }}
        ·
        {{ device === 'desktop' ? 'DESKTOP' : 'MOBILE' }}
      </span>
    </footer>

  </section>
</template>

<script setup>
import {
  ref,
  computed,
  watch
} from 'vue'

import ProjectContentRenderer from './ProjectContentRenderer.vue'

// --------------------------------------------------
// PROPIEDADES
// --------------------------------------------------

const props = defineProps({
  modelValue: {
    type: Object,
    default: () => ({
      version: 2,
      blocks: []
    })
  },

  title: {
    type: String,
    default: 'Presentación del proyecto'
  },

  description: {
    type: String,
    default: 'Así se verá el contenido publicado.'
  },

  aboutDescription: {
    type: String,
    default: ''
  },

  aboutAlignment: {
    type: String,
    default: 'justify'
  },

  translations: {
    type: Object,
    default: () => ({})
  },

  locale: {
    type: String,
    default: 'es'
  },

  showHeader: {
    type: Boolean,
    default: true
  }
})

// --------------------------------------------------
// ESTADOS
// --------------------------------------------------

const previewLocale = ref(
  props.locale === 'en' ? 'en' : 'es'
)

const device = ref('desktop')

// --------------------------------------------------
// INTERFAZ
// --------------------------------------------------

const ui = computed(() => {
  if (previewLocale.value === 'en') {
    return {
      preview: 'LIVE PREVIEW'
    }
  }

  return {
    preview: 'VISTA PREVIA'
  }
})

// --------------------------------------------------
// TRADUCCIONES
// --------------------------------------------------

const englishTranslations = computed(() => {
  return props.translations?.en || {}
})

const displayTitle = computed(() => {
  if (previewLocale.value === 'en') {
    return (
      clean(englishTranslations.value.title) ||
      clean(props.title)
    )
  }

  return clean(props.title)
})

const displayDescription = computed(() => {
  if (previewLocale.value === 'en') {
    return (
      clean(englishTranslations.value.short_description) ||
      clean(englishTranslations.value.description) ||
      clean(props.description)
    )
  }

  return clean(props.description)
})

const displayAboutDescription = computed(() => {
  if (previewLocale.value === 'en') {
    return (
      clean(englishTranslations.value.description) ||
      clean(props.aboutDescription)
    )
  }

  return clean(props.aboutDescription)
})

// --------------------------------------------------
// CONTENIDO
// --------------------------------------------------

const hasContent = computed(() => {
  return (
    Array.isArray(props.modelValue?.blocks) &&
    props.modelValue.blocks.length > 0
  )
})

// --------------------------------------------------
// UTILIDADES
// --------------------------------------------------

function clean(value) {
  return String(value ?? '').trim()
}

// --------------------------------------------------
// SINCRONIZACIÓN DEL IDIOMA
// --------------------------------------------------

watch(
  () => props.locale,
  value => {
    if (value === 'es' || value === 'en') {
      previewLocale.value = value
    }
  }
)
</script>

<style scoped>
.content-preview {
  min-width: 0;
  padding: clamp(20px, 4vw, 40px);
  border: 1px solid #292d34;
  border-radius: 16px;

  background:
    radial-gradient(
      ellipse at 12% 0%,
      rgba(53, 198, 216, .07),
      transparent 38%
    ),
    #111316;

  color: #f1f2f3;
}

/* ENCABEZADO */

.preview-topbar {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  flex-wrap: wrap;
  gap: 20px;
  padding-bottom: 25px;
  border-bottom: 1px solid #292d34;
}

.preview-eyebrow {
  color: #48c8d7;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 2.2px;
}

.preview-topbar h3 {
  margin: 12px 0 8px;
  font-size: clamp(20px, 2.4vw, 27px);
  line-height: 1.2;
}

.preview-topbar p {
  color: #969ba4;
  font-size: 12px;
  line-height: 1.7;
}

/* CONTROLES */

.preview-controls {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.language-controls,
.device-controls {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 4px;
  background: #202329;
  border: 1px solid #353a43;
  border-radius: 7px;
}

.language-controls button,
.device-controls button {
  min-width: 34px;
  height: 32px;
  padding: 0 9px;
  border: none;
  border-radius: 5px;
  background: transparent;
  color: #929397;
  font-size: 10px;
  font-weight: 700;
  cursor: pointer;
  transition: .2s;
}

.device-controls button {
  font-size: 18px;
}

.language-controls button.active,
.device-controls button.active {
  background: #203b40;
  color: #48d3e0;
}

.language-controls button:hover,
.device-controls button:hover {
  color: #35c6d8;
}

/* INFORMACIÓN GENERAL */

.preview-project-header {
  max-width: 850px;
  margin: 0 auto;
  padding: 55px 20px 45px;
  text-align: center;
}

.project-eyebrow {
  color: #35c6d8;
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 2px;
}

.preview-project-header h2 {
  margin: 17px 0;
  font-size: clamp(28px, 4vw, 43px);
  line-height: 1.2;
  letter-spacing: -1.2px;
  overflow-wrap: anywhere;
}

.preview-project-header > p {
  color: #a1a5ad;
  font-size: 14px;
  line-height: 1.8;
}

.preview-about {
  margin-top: 25px;
}

.preview-about p {
  color: #929397;
  font-size: 13px;
  line-height: 1.9;
  white-space: pre-line;
}

.alignment-left {
  text-align: left;
}

.alignment-center {
  text-align: center;
}

.alignment-right {
  text-align: right;
}

.alignment-justify {
  text-align: justify;
}

/* ÁREA DE PREVISUALIZACIÓN */

.preview-stage {
  width: 100%;
  min-width: 0;
  display: flex;
  justify-content: center;
  padding: 25px 0;
  overflow-x: auto;
  background:
    linear-gradient(
      45deg,
      #181b20 25%,
      transparent 25%,
      transparent 75%,
      #181b20 75%
    ),
    linear-gradient(
      45deg,
      #181b20 25%,
      transparent 25%,
      transparent 75%,
      #181b20 75%
    );
  background-size: 20px 20px;
  background-position: 0 0, 10px 10px;
  border-radius: 10px;
}

/* DISPOSITIVO */

.preview-device {
  position: relative;
  box-sizing: border-box;
  min-width: 0;
  padding: 55px 35px 35px;
  background: #111214;
  color: #f1f2f3;
  border: 1px solid #343942;
  transition: width .25s;
}

.device-desktop {
  width: 100%;
  max-width: 1050px;
  min-height: 450px;
}

.device-mobile {
  width: 375px;
  max-width: 100%;
  min-height: 600px;
  padding: 48px 17px 25px;
  border: 7px solid #30343b;
  border-radius: 25px;
}

.device-label {
  position: absolute;
  top: 16px;
  left: 20px;
  color: #777d87;
  font-size: 8px;
  letter-spacing: 2px;
}

/* VACÍO */

.preview-empty {
  padding: 40px 15px;
  border: 1px dashed #353a43;
  border-radius: 10px;
  color: #969ba4;
  font-size: 12px;
  text-align: center;
}

/* PIE */

.preview-footer {
  display: flex;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  padding-top: 20px;
  color: #777d87;
  font-size: 9px;
  line-height: 1.6;
}

/* RESPONSIVE */

@media (max-width: 640px) {
  .content-preview {
    padding: 16px;
    border-radius: 12px;
  }

  .preview-topbar {
    flex-direction: column;
  }

  .preview-controls {
    width: 100%;
    justify-content: space-between;
  }

  .preview-project-header {
    padding: 38px 8px 30px;
  }

  .device-desktop {
    min-width: 650px;
  }

  .device-mobile {
    width: 320px;
    min-width: 0;
  }

  .preview-footer {
    flex-direction: column;
  }
}
</style>
