<template>
  <section class="content-preview">
    <div v-if="showHeader" class="preview-heading">
      <span class="preview-eyebrow">VISTA PREVIA</span>
      <h3>{{ title }}</h3>
      <p>{{ description }}</p>
    </div>

    <ProjectContentRenderer :model-value="modelValue" />

    <p v-if="!hasContent" class="preview-empty">
      Todavía no hay contenido para mostrar. Agrega un bloque para comenzar.
    </p>
  </section>
</template>

<script setup>
import { computed } from 'vue'
import ProjectContentRenderer from './ProjectContentRenderer.vue'

const props = defineProps({
  modelValue: {
    type: Object,
    default: () => ({ version: 2, blocks: [] })
  },
  title: {
    type: String,
    default: 'Presentación del proyecto'
  },
  description: {
    type: String,
    default: 'Así se verá el contenido publicado.'
  },
  showHeader: {
    type: Boolean,
    default: true
  }
})

const hasContent = computed(() =>
  Array.isArray(props.modelValue?.blocks) &&
  props.modelValue.blocks.length > 0
)
</script>

<style scoped>
.content-preview {
  min-width: 0;
  padding: clamp(24px, 4vw, 48px);
  border: 1px solid #292d34;
  border-radius: 18px;
  background:
    radial-gradient(ellipse at 12% 0%, rgba(53,198,216,.07), transparent 38%),
    #111316;
  color: #f1f2f3;
}

.preview-heading {
  max-width: 760px;
  margin: 0 auto clamp(42px, 6vw, 72px);
  padding-bottom: 24px;
  border-bottom: 1px solid #292d34;
}

.preview-eyebrow {
  color: #48c8d7;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 2.2px;
}

.preview-heading h3 {
  margin: 12px 0 8px;
  font-size: clamp(21px, 2.4vw, 28px);
  line-height: 1.2;
  letter-spacing: -.5px;
}

.preview-heading p,
.preview-empty {
  color: #969ba4;
  font-size: 13px;
  line-height: 1.7;
}

.preview-empty {
  margin: 28px 0 0;
  padding: 40px 18px;
  border: 1px dashed #353a43;
  border-radius: 12px;
  text-align: center;
}

@media (max-width: 640px) {
  .content-preview {
    padding: 18px;
    border-radius: 13px;
  }
}
</style>