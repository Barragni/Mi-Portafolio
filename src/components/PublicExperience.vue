<template>
  <Teleport v-if="isPublic && controlsTarget" :to="controlsTarget">
    <button
      type="button"
      class="px-motion-toggle"
      :disabled="reducedMotion"
      :aria-label="motionLabel"
      :aria-pressed="paused || reducedMotion"
      :title="motionLabel"
      @click="toggleMotion"
    >
      <span aria-hidden="true">
        {{ motionEnabled ? '\u2161' : '\u25b6' }}
      </span>

      <span class="px-motion-label">
        {{ motionLabel }}
      </span>
    </button>
  </Teleport>

  <Teleport to="body">
    <template v-if="isPublic">
      <!-- PROGRESO DE LECTURA -->
      <div
        v-if="isProject"
        class="px-progress"
        aria-hidden="true"
      >
        <span
          :style="{
            transform: `scaleX(${progress})`
          }"
        ></span>
      </div>

      <!-- VISOR DE IMÁGENES -->
      <dialog
        ref="viewer"
        class="px-viewer"
        :aria-label="ui.viewer"
        @close="releaseViewer"
        @click="backdropClick"
        @keydown="viewerKeydown"
      >
        <div class="px-viewer-panel">
          <header class="px-viewer-header">
            <span aria-live="polite">
              {{ imageIndex + 1 }} / {{ images.length }}
            </span>

            <button
              type="button"
              autofocus
              @click="closeViewer"
            >
              {{ ui.close }}
              <span aria-hidden="true">&times;</span>
            </button>
          </header>

          <figure
            v-if="currentImage"
            class="px-viewer-figure"
          >
            <img
              :key="currentImage.src"
              :src="currentImage.src"
              :alt="currentImage.alt"
              decoding="async"
            />

            <figcaption>
              {{ currentImage.caption }}
            </figcaption>
          </figure>

          <footer
            v-if="images.length > 1"
            class="px-viewer-footer"
          >
            <button
              type="button"
              :disabled="imageIndex === 0"
              @click="stepImage(-1)"
            >
              <span aria-hidden="true">&#8592;</span>
              {{ ui.previous }}
            </button>

            <button
              type="button"
              :disabled="imageIndex === images.length - 1"
              @click="stepImage(1)"
            >
              {{ ui.next }}
              <span aria-hidden="true">&#8594;</span>
            </button>
          </footer>
        </div>
      </dialog>
    </template>
  </Teleport>
</template>

<script setup>
import {
  computed,
  nextTick,
  onMounted,
  onBeforeUnmount,
  ref,
  shallowRef,
  watch
} from 'vue'

import { useRoute } from 'vue-router'

import '../assets/public-experience.css'

// ==================================================
// RUTAS PÚBLICAS
// ==================================================

const route = useRoute()

const publicNames = new Set([
  'home-es',
  'home-en',
  'project-detail-es',
  'project-detail-en'
])

const isPublic = computed(() =>
  publicNames.has(route.name) &&
  !route.matched.some(record => record.meta?.requiresAuth)
)

const isProject = computed(() =>
  isPublic.value &&
  String(route.name).startsWith('project-detail-')
)

const isEnglish = computed(() =>
  String(route.name).endsWith('-en')
)

// ==================================================
// ESTADO
// ==================================================

const paused = ref(false)
const reducedMotion = ref(false)

const motionEnabled = computed(() =>
  !paused.value && !reducedMotion.value
)

const progress = ref(0)

const viewer = ref(null)
const controlsTarget = shallowRef(null)

const images = ref([])
const imageIndex = ref(0)

const currentImage = computed(() =>
  images.value[imageIndex.value] || null
)

// ==================================================
// TEXTOS DEL NUEVO SISTEMA
// ==================================================

const ui = computed(() =>
  isEnglish.value
    ? {
        viewer: 'Enlarged project image',
        close: 'Close',
        previous: 'Previous',
        next: 'Next',
        enlarge: 'Enlarge image',
        pause: 'Pause effects',
        resume: 'Enable effects',
        reduced: 'Reduced motion'
      }
    : {
        viewer: 'Imagen ampliada del proyecto',
        close: 'Cerrar',
        previous: 'Anterior',
        next: 'Siguiente',
        enlarge: 'Ampliar imagen',
        pause: 'Pausar efectos',
        resume: 'Activar efectos',
        reduced: 'Movimiento reducido'
      }
)

const motionLabel = computed(() =>
  reducedMotion.value
    ? ui.value.reduced
    : motionEnabled.value
      ? ui.value.pause
      : ui.value.resume
)

// ==================================================
// ELEMENTOS QUE RECIBEN INTERACCIONES
// ==================================================

const revealSelector = [
  '.section-header',
  '.technologies-heading',
  '.technology-list',
  '.project-card',
  '.about-content',
  '.career-header',
  '.career-row',
  '.contact-heading',
  '.contact-card',
  '.description-section',
  '.project-information',
  '.content-block',
  '.gallery-section > .gallery',
  '.video-section',
  '.detail-contact'
].join(',')

const surfaceSelector = [
  '.hero',
  '.project-hero',
  '.project-image',
  '.hero-decoration',
  '.hero-cover',
  '.contact-card',
  '.external-link-block'
].join(',')

const imageSelector = [
  '.hero-cover img',
  '.dynamic-content-section .image-layout img',
  '.dynamic-content-section .text-image-media img',
  '.dynamic-content-section .gallery img',
  '.gallery-section .gallery img'
].join(',')

// ==================================================
// REFERENCIAS INTERNAS
// ==================================================

let root = null

let domObserver = null
let revealObserver = null
let ambientObserver = null
let resizeObserver = null

let scanFrame = 0
let scrollFrame = 0
let pointerFrame = 0

let mounted = false
let generation = 0

let seen = new WeakSet()
let observed = new Set()

const animations = new Map()
const surfaces = new Set()
const ambientTargets = new Set()
const imageAttributes = new Map()

let activeSurface = null
let pointer = null

let reducedQuery = null
let fineQuery = null

let restoreFocus = null
let scrollLock = null

// ==================================================
// PREFERENCIA DE MOVIMIENTO
// ==================================================

function toggleMotion() {
  paused.value = !paused.value

  try {
    localStorage.setItem(
      'portfolio-motion-paused',
      String(paused.value)
    )
  } catch {
    // Funciona aunque el navegador bloquee el almacenamiento.
  }
}

// ==================================================
// ENTRADA DE ELEMENTOS
// ==================================================

function playEntrance(element) {
  if (!root?.contains(element) || seen.has(element)) {
    return
  }

  seen.add(element)
  element.setAttribute('data-px-seen', '')

  if (
    !motionEnabled.value ||
    document.hidden ||
    !element.animate
  ) {
    return
  }

  /*
    El contenido nunca empieza oculto esperando al observador.

    La animación es breve y no conserva estilos al finalizar.
    Si no puede ejecutarse, se mantiene la presentación original.
  */

  try {
    const animation = element.animate(
      [
        {
          opacity: 0.72,
          translate: '0 14px'
        },
        {
          opacity: 1,
          translate: '0 0'
        }
      ],
      {
        duration: 460,
        easing: 'cubic-bezier(.2,.65,.3,1)',
        fill: 'none'
      }
    )

    animations.set(element, animation)

    const forget = () => {
      if (animations.get(element) === animation) {
        animations.delete(element)
      }
    }

    animation.onfinish = forget
    animation.oncancel = forget

  } catch {
    // Sin soporte de animaciones, el contenido sigue visible.
  }
}

function cancelEntrances() {
  animations.forEach(animation => animation.cancel())
  animations.clear()
}

function setMotionState() {
  if (!root) return

  root.setAttribute(
    'data-px-motion',
    motionEnabled.value ? 'on' : 'off'
  )

  root.setAttribute(
    'data-px-tab',
    document.hidden ? 'hidden' : 'visible'
  )

  if (!motionEnabled.value || document.hidden) {
    cancelEntrances()
    resetPointer()

    root.style.removeProperty('--px-scroll-shift')
  }
}

// ==================================================
// DETECTAR EL CONTENIDO PÚBLICO
// ==================================================

function scan() {
  scanFrame = 0

  if (!mounted || !isPublic.value) return

  const selector = isProject.value
    ? 'main.detail-page'
    : 'main.portfolio'

  const candidate = document.querySelector(
    `#app ${selector}`
  )

  if (candidate !== root) {
    releaseRoot()
    root = candidate

    if (root) {
      attachRoot()
    }
  }

  if (!root) return

  // Liberar referencias a elementos retirados por Vue.
  for (const element of observed) {
    if (!root.contains(element)) {
      revealObserver?.unobserve(element)
      observed.delete(element)
    }
  }

  for (const element of surfaces) {
    if (!root.contains(element)) {
      surfaces.delete(element)
    }
  }

  for (const [image, previous] of imageAttributes) {
    if (!root.contains(image)) {
      restoreAttributes(image, previous)
      imageAttributes.delete(image)
    }
  }

  // Superficies que reaccionan al cursor.
  root.querySelectorAll(surfaceSelector).forEach(element => {
    element.setAttribute('data-px-surface', '')
    surfaces.add(element)
  })

  // Detener el ambiente cuando la presentación sale de pantalla.
  root
    .querySelectorAll('.hero, .project-hero')
    .forEach(element => {
      if (!ambientTargets.has(element)) {
        ambientTargets.add(element)
        ambientObserver?.observe(element)
      }
    })

  // Entrada de secciones y bloques.
  root.querySelectorAll(revealSelector).forEach(element => {
    if (observed.has(element) || seen.has(element)) {
      return
    }

    observed.add(element)

    if (revealObserver) {
      revealObserver.observe(element)
    } else {
      playEntrance(element)
    }
  })

  // Imágenes ampliables, solo dentro de proyectos públicos.
  if (
    isProject.value &&
    typeof viewer.value?.showModal === 'function'
  ) {
    root.querySelectorAll(imageSelector).forEach(image => {
      // No interceptar enlaces o botones existentes.
      if (image.closest('a, button, [data-no-lightbox]')) {
        return
      }

      if (!imageAttributes.has(image)) {
        if (
          image.hasAttribute('role') ||
          image.hasAttribute('tabindex')
        ) {
          return
        }

        imageAttributes.set(image, {
          role: image.getAttribute('role'),
          tabindex: image.getAttribute('tabindex'),
          'aria-label': image.getAttribute('aria-label'),
          'aria-haspopup': image.getAttribute('aria-haspopup')
        })

        image.setAttribute('role', 'button')
        image.setAttribute('tabindex', '0')
        image.setAttribute('aria-haspopup', 'dialog')
        image.setAttribute('data-px-zoom', '')
      }

      image.setAttribute(
        'aria-label',
        `${ui.value.enlarge}: ${image.alt || ui.value.viewer}`
      )
    })
  }

  scheduleScroll()
}

function queueScan() {
  if (!scanFrame && mounted && isPublic.value) {
    scanFrame = requestAnimationFrame(scan)
  }
}

// ==================================================
// CONECTAR OBSERVADORES Y EVENTOS
// ==================================================

function attachRoot() {
  root.setAttribute('data-px-public', '')

  controlsTarget.value = root.querySelector('.nav-actions')

  setMotionState()

  if ('IntersectionObserver' in window) {
    ambientObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        entry.target.setAttribute(
          'data-px-ambient',
          entry.isIntersecting ? 'on' : 'off'
        )
      })
    })

    revealObserver = new IntersectionObserver(
      entries => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue

          playEntrance(entry.target)
          revealObserver?.unobserve(entry.target)
          observed.delete(entry.target)
        }
      },
      {
        threshold: 0,
        rootMargin: '0px 0px -24px 0px'
      }
    )
  }

  if ('ResizeObserver' in window) {
    resizeObserver = new ResizeObserver(scheduleScroll)
    resizeObserver.observe(root)
  }

  root.addEventListener(
    'pointermove',
    pointerMove,
    { passive: true }
  )

  root.addEventListener('pointerleave', resetPointer)
  root.addEventListener('click', imageClick)
  root.addEventListener('keydown', imageKeydown)
  root.addEventListener('focusin', focusEntered)
  root.addEventListener('load', scheduleScroll, true)
}

// ==================================================
// INTERACCIÓN CON EL CURSOR
// ==================================================

function clearSurface(element) {
  if (!element) return

  const properties = [
    '--px-x',
    '--px-y',
    '--px-rx',
    '--px-ry',
    '--px-hot'
  ]

  properties.forEach(property => {
    element.style.removeProperty(property)
  })
}

function resetPointer() {
  cancelAnimationFrame(pointerFrame)

  pointerFrame = 0

  clearSurface(activeSurface)

  activeSurface = null
  pointer = null
}

function pointerMove(event) {
  if (
    !motionEnabled.value ||
    !fineQuery?.matches ||
    event.pointerType === 'touch'
  ) {
    return
  }

  const element = event.target instanceof Element
    ? event.target.closest('[data-px-surface]')
    : null

  if (!element || !root?.contains(element)) {
    resetPointer()
    return
  }

  if (element !== activeSurface) {
    clearSurface(activeSurface)
    activeSurface = element
  }

  pointer = {
    x: event.clientX,
    y: event.clientY
  }

  if (pointerFrame) return

  pointerFrame = requestAnimationFrame(() => {
    pointerFrame = 0

    if (
      !activeSurface ||
      !pointer ||
      !motionEnabled.value
    ) {
      return
    }

    const rect = activeSurface.getBoundingClientRect()

    if (!rect.width || !rect.height) return

    const x = Math.max(
      0,
      Math.min(1, (pointer.x - rect.left) / rect.width)
    )

    const y = Math.max(
      0,
      Math.min(1, (pointer.y - rect.top) / rect.height)
    )

    activeSurface.style.setProperty(
      '--px-x',
      `${x * 100}%`
    )

    activeSurface.style.setProperty(
      '--px-y',
      `${y * 100}%`
    )

    activeSurface.style.setProperty(
      '--px-rx',
      `${(0.5 - y) * 4}deg`
    )

    activeSurface.style.setProperty(
      '--px-ry',
      `${(x - 0.5) * 5}deg`
    )

    activeSurface.style.setProperty('--px-hot', '1')
  })
}

// ==================================================
// DESPLAZAMIENTO Y PROGRESO
// ==================================================

function scheduleScroll() {
  if (!scrollFrame && mounted && isPublic.value) {
    scrollFrame = requestAnimationFrame(updateScroll)
  }
}

function updateScroll() {
  scrollFrame = 0

  if (!root) return

  root.setAttribute(
    'data-px-scrolled',
    window.scrollY > 16 ? 'yes' : 'no'
  )

  const top =
    root.getBoundingClientRect().top + window.scrollY

  const shift =
    motionEnabled.value && fineQuery?.matches
      ? Math.min(
          12,
          Math.max(0, window.scrollY - top) * 0.035
        )
      : 0

  root.style.setProperty(
    '--px-scroll-shift',
    `${shift}px`
  )

  const distance =
    root.scrollHeight - window.innerHeight

  progress.value = distance > 0
    ? Math.max(
        0,
        Math.min(1, (window.scrollY - top) / distance)
      )
    : 0
}

function focusEntered(event) {
  // El teclado no debe esperar a que termine una animación.
  for (const [element, animation] of animations) {
    if (element.contains(event.target)) {
      animation.cancel()
    }
  }
}

// ==================================================
// ABRIR IMÁGENES
// ==================================================

function imageClick(event) {
  if (
    event.defaultPrevented ||
    event.button !== 0 ||
    event.ctrlKey ||
    event.metaKey ||
    event.altKey ||
    event.shiftKey
  ) {
    return
  }

  const image = event.target instanceof Element
    ? event.target.closest('img[data-px-zoom]')
    : null

  if (image) {
    openViewer(image)
  }
}

function imageKeydown(event) {
  if (
    event.defaultPrevented ||
    !['Enter', ' '].includes(event.key)
  ) {
    return
  }

  if (
    !(event.target instanceof Element) ||
    !event.target.matches('img[data-px-zoom]')
  ) {
    return
  }

  event.preventDefault()
  openViewer(event.target)
}

async function openViewer(image) {
  if (
    !root ||
    !imageAttributes.has(image) ||
    viewer.value?.open
  ) {
    return
  }

  const token = generation

  const candidates = Array.from(
    root.querySelectorAll('img[data-px-zoom]')
  )

  const list = candidates.map(element => ({
    src: element.currentSrc || element.src,

    alt: element.alt || '',

    caption:
      element
        .closest('figure')
        ?.querySelector('figcaption')
        ?.textContent
        ?.trim() ||
      element.alt ||
      ''
  }))

  const index = candidates.indexOf(image)

  if (index < 0 || !list[index].src) return

  images.value = list
  imageIndex.value = index
  restoreFocus = image

  await nextTick()

  if (
    !mounted ||
    token !== generation ||
    !isPublic.value ||
    !viewer.value
  ) {
    return
  }

  try {
    viewer.value.showModal()

    const html = document.documentElement

    scrollLock = {
      overflow: html.style.overflow,
      gutter: html.style.scrollbarGutter
    }

    html.style.scrollbarGutter = 'stable'
    html.style.overflow = 'hidden'

    resetPointer()

  } catch {
    releaseViewer()
  }
}

function stepImage(direction) {
  imageIndex.value = Math.max(
    0,
    Math.min(
      images.value.length - 1,
      imageIndex.value + direction
    )
  )
}

function viewerKeydown(event) {
  if (
    event.key === 'ArrowLeft' ||
    event.key === 'ArrowRight'
  ) {
    event.preventDefault()

    stepImage(
      event.key === 'ArrowLeft' ? -1 : 1
    )
  }

  // Escape y el confinamiento del foco los gestiona el diálogo.
}

function backdropClick(event) {
  if (event.target !== viewer.value) return

  const rect = viewer.value.getBoundingClientRect()

  if (
    event.clientX < rect.left ||
    event.clientX > rect.right ||
    event.clientY < rect.top ||
    event.clientY > rect.bottom
  ) {
    closeViewer()
  }
}

function releaseViewer() {
  if (viewer.value?.open) return

  if (scrollLock) {
    document.documentElement.style.overflow =
      scrollLock.overflow

    document.documentElement.style.scrollbarGutter =
      scrollLock.gutter

    scrollLock = null
  }

  if (restoreFocus?.isConnected) {
    restoreFocus.focus({
      preventScroll: true
    })
  }

  restoreFocus = null

  images.value = []
  imageIndex.value = 0

  scheduleScroll()
}

function closeViewer() {
  if (viewer.value?.open) {
    viewer.value.close()
  }

  releaseViewer()
}

// ==================================================
// RESTAURAR EL DOM AL SALIR
// ==================================================

function restoreAttributes(element, previous) {
  for (const [name, value] of Object.entries(previous)) {
    if (value === null) {
      element.removeAttribute(name)
    } else {
      element.setAttribute(name, value)
    }
  }

  element.removeAttribute('data-px-zoom')
}

function releaseRoot() {
  controlsTarget.value = null

  resetPointer()
  cancelEntrances()

  revealObserver?.disconnect()
  ambientObserver?.disconnect()
  resizeObserver?.disconnect()

  revealObserver = null
  ambientObserver = null
  resizeObserver = null

  ambientTargets.forEach(element => {
    element.removeAttribute('data-px-ambient')
  })

  ambientTargets.clear()

  observed.clear()
  seen = new WeakSet()

  surfaces.forEach(element => {
    clearSurface(element)
    element.removeAttribute('data-px-surface')
  })

  surfaces.clear()

  imageAttributes.forEach((previous, image) => {
    restoreAttributes(image, previous)
  })

  imageAttributes.clear()

  if (root) {
    root.style.removeProperty('--px-scroll-shift')

    root.removeEventListener('pointermove', pointerMove)
    root.removeEventListener('pointerleave', resetPointer)
    root.removeEventListener('click', imageClick)
    root.removeEventListener('keydown', imageKeydown)
    root.removeEventListener('focusin', focusEntered)
    root.removeEventListener('load', scheduleScroll, true)

    root
      .querySelectorAll('[data-px-seen]')
      .forEach(element => {
        element.removeAttribute('data-px-seen')
      })

    const attributes = [
      'data-px-public',
      'data-px-motion',
      'data-px-tab',
      'data-px-scrolled'
    ]

    attributes.forEach(name => {
      root.removeAttribute(name)
    })
  }

  root = null
}

// ==================================================
// CONECTAR CADA PÁGINA
// ==================================================

async function connectPage() {
  const token = ++generation

  domObserver?.disconnect()
  domObserver = null

  closeViewer()
  releaseRoot()

  cancelAnimationFrame(scanFrame)
  cancelAnimationFrame(scrollFrame)

  scanFrame = 0
  scrollFrame = 0
  progress.value = 0

  await nextTick()

  if (
    !mounted ||
    token !== generation ||
    !isPublic.value
  ) {
    return
  }

  const app = document.getElementById('app')

  if (!app) return

  if ('MutationObserver' in window) {
    /*
      Detecta los proyectos y bloques que llegan después
      de consultar Supabase.

      No observa nuestros cambios de atributos o estilos,
      evitando un ciclo de actualizaciones.
    */

    domObserver = new MutationObserver(queueScan)

    domObserver.observe(app, {
      childList: true,
      subtree: true
    })
  }

  scan()
}

function mediaChanged() {
  reducedMotion.value = Boolean(reducedQuery?.matches)
  resetPointer()
}

// ==================================================
// CAMBIOS DE RUTA Y PREFERENCIAS
// ==================================================

watch(
  () =>
    `${String(route.name)}:${String(route.params.slug || '')}`,

  () => {
    if (mounted) {
      connectPage()
    }
  },

  {
    flush: 'post'
  }
)

watch(motionEnabled, setMotionState)

// ==================================================
// INICIALIZACIÓN
// ==================================================

onMounted(() => {
  mounted = true

  try {
    paused.value =
      localStorage.getItem('portfolio-motion-paused') === 'true'
  } catch {
    // Sin persistencia; no afecta al contenido.
  }

  if (window.matchMedia) {
    reducedQuery = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    )

    fineQuery = window.matchMedia(
      '(hover: hover) and (pointer: fine)'
    )

    reducedQuery.addEventListener?.(
      'change',
      mediaChanged
    )

    fineQuery.addEventListener?.(
      'change',
      mediaChanged
    )

    mediaChanged()
  }

  window.addEventListener(
    'scroll',
    scheduleScroll,
    { passive: true }
  )

  window.addEventListener(
    'resize',
    scheduleScroll,
    { passive: true }
  )

  document.addEventListener(
    'visibilitychange',
    setMotionState
  )

  connectPage()
})

// ==================================================
// LIMPIEZA
// ==================================================

onBeforeUnmount(() => {
  mounted = false
  generation++

  domObserver?.disconnect()

  closeViewer()
  releaseRoot()

  cancelAnimationFrame(scanFrame)
  cancelAnimationFrame(scrollFrame)

  reducedQuery?.removeEventListener?.(
    'change',
    mediaChanged
  )

  fineQuery?.removeEventListener?.(
    'change',
    mediaChanged
  )

  window.removeEventListener('scroll', scheduleScroll)
  window.removeEventListener('resize', scheduleScroll)

  document.removeEventListener(
    'visibilitychange',
    setMotionState
  )
})
</script>