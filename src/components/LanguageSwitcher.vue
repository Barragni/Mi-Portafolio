
<template>
  <div class="language-switcher">
    <button
      type="button"
      class="language-option"
      :class="{ active: currentLocale === 'es' }"
      :aria-pressed="currentLocale === 'es'"
      :disabled="changing"
      @click="changeLanguage('es')"
    >
      ES
    </button>

    <span class="language-divider"></span>

    <button
      type="button"
      class="language-option"
      :class="{ active: currentLocale === 'en' }"
      :aria-pressed="currentLocale === 'en'"
      :disabled="changing"
      @click="changeLanguage('en')"
    >
      EN
    </button>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()

const changing = ref(false)

const currentLocale = computed(() => {
  return route.path.startsWith('/en')
    ? 'en'
    : 'es'
})

async function changeLanguage(language) {
  if (changing.value) return

  if (!['es', 'en'].includes(language)) return

  if (currentLocale.value === language) return

  changing.value = true

  try {
    let destination

    const isHome = [
      'home-es',
      'home-en'
    ].includes(route.name)

    const isProject = [
      'project-detail-es',
      'project-detail-en'
    ].includes(route.name)

    if (isHome) {
      destination = {
        name: language === 'en' ? 'home-en' : 'home-es'
      }
    } else if (isProject) {
      destination = {
        name: language === 'en'
          ? 'project-detail-en'
          : 'project-detail-es',

        params: {
          slug: route.params.slug
        }
      }
    } else {
      destination = {
        name: language === 'en' ? 'home-en' : 'home-es'
      }
    }

    const result = await router.push(destination)

    if (result) {
      return
    }

  } catch (error) {
    console.error('Error cambiando idioma:', error)
  } finally {
    changing.value = false
  }
}
</script>

<style scoped>
.language-switcher {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 5px;
  background: #18191c;
  border: 1px solid #35363b;
  border-radius: 7px;
}

.language-option {
  min-width: 35px;
  height: 30px;
  padding: 0 8px;
  border: none;
  border-radius: 4px;
  background: transparent;
  color: #85868b;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 1px;
  cursor: pointer;
  transition: .2s;
}

.language-option:hover:not(:disabled) {
  color: #35c6d8;
}

.language-option.active {
  background: #203b40;
  color: #35c6d8;
}

.language-option:disabled {
  opacity: .5;
  cursor: wait;
}

.language-divider {
  width: 1px;
  height: 15px;
  background: #414248;
}
</style>
