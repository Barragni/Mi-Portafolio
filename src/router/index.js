
import {
  createRouter,
  createWebHistory
} from 'vue-router'

import { supabase } from '../lib/supabase'
import i18n from '../i18n'

// ==================================================
// COMPONENTES PÚBLICOS COMPARTIDOS
// ==================================================

const HomeView = () =>
  import('../views/HomeView.vue')

const ProjectDetailView = () =>
  import('../views/ProjectDetailView.vue')

// ==================================================
// RUTAS
// ==================================================

const routes = [

  // ----------------------------------------------
  // REDIRECCIÓN PRINCIPAL
  // ----------------------------------------------

  {
    path: '/',
    redirect: '/es'
  },

  // ----------------------------------------------
  // PORTAFOLIO EN ESPAÑOL
  // ----------------------------------------------

  {
    path: '/es',
    name: 'home-es',
    component: HomeView,
    meta: {
      locale: 'es',
      public: true
    }
  },

  {
    path: '/es/proyectos/:slug',
    name: 'project-detail-es',
    component: ProjectDetailView,
    meta: {
      locale: 'es',
      public: true
    }
  },

  // ----------------------------------------------
  // PORTAFOLIO EN INGLÉS
  // ----------------------------------------------

  {
    path: '/en',
    name: 'home-en',
    component: HomeView,
    meta: {
      locale: 'en',
      public: true
    }
  },

  {
    path: '/en/projects/:slug',
    name: 'project-detail-en',
    component: ProjectDetailView,
    meta: {
      locale: 'en',
      public: true
    }
  },

  // ----------------------------------------------
  // COMPATIBILIDAD CON ENLACES ANTIGUOS
  // ----------------------------------------------

  {
    path: '/proyectos/:slug',
    name: 'project-detail',
    redirect: to => ({
      name: 'project-detail-es',
      params: {
        slug: to.params.slug
      }
    })
  },

  // ----------------------------------------------
  // AUTENTICACIÓN
  // ----------------------------------------------

  {
    path: '/login',
    name: 'login',
    component: () =>
      import('../views/LoginView.vue')
  },

  {
    path: '/reset-password',
    name: 'reset-password',
    component: () =>
      import('../views/ResetPasswordView.vue')
  },

  // ----------------------------------------------
  // ADMINISTRACIÓN
  // ----------------------------------------------

  {
    path: '/admin',

    component: () =>
      import('../components/AdminLayout.vue'),

    meta: {
      requiresAuth: true
    },

    children: [

      {
        path: '',
        name: 'dashboard',
        component: () =>
          import('../views/DashboardView.vue')
      },

      {
        path: 'projects',
        name: 'projects',
        component: () =>
          import('../views/ProjectsView.vue')
      },

      {
        path: 'projects/new',
        name: 'new-project',
        component: () =>
          import('../views/NewProjectView.vue')
      },

      {
        path: 'projects/:id/edit',
        name: 'edit-project',
        component: () =>
          import('../views/EditProjectView.vue')
      },

      {
        path: 'profile',
        name: 'profile',
        component: () =>
          import('../views/ProfileView.vue')
      },

      {
        path: 'categories',
        name: 'categories',
        component: () =>
          import('../views/CategoriesView.vue')
      },

      {
        path: 'multimedia',
        name: 'multimedia',
        component: () =>
          import('../views/MultimediaView.vue')
      }

    ]
  },

  // ----------------------------------------------
  // RUTA NO ENCONTRADA
  // ----------------------------------------------

  {
    path: '/:pathMatch(.*)*',
    redirect: '/es'
  }

]

// ==================================================
// CREAR ROUTER
// ==================================================

const router = createRouter({

  history: createWebHistory(
    import.meta.env.BASE_URL
  ),

  routes,

  // ----------------------------------------------
  // CONTROL GLOBAL DEL DESPLAZAMIENTO
  // ----------------------------------------------

  scrollBehavior(to, from, savedPosition) {

    // Al navegar a una sección concreta.
    if (to.hash) {
      return {
        el: to.hash,
        top: 20,
        behavior: 'smooth'
      }
    }

    // Al cambiar entre español e inglés.
    const previousLocale = from.meta.locale
    const nextLocale = to.meta.locale

    if (
      previousLocale &&
      nextLocale &&
      previousLocale !== nextLocale
    ) {
      return {
        top: 0,
        left: 0
      }
    }

    // Al utilizar atrás o adelante.
    if (savedPosition) {
      return savedPosition
    }

    // Navegación normal.
    return {
      top: 0,
      left: 0
    }
  }

})

// ==================================================
// SINCRONIZACIÓN GLOBAL DE IDIOMA
// ==================================================

router.beforeEach(async (to) => {

  // ----------------------------------------------
  // ACTUALIZAR IDIOMA
  // ----------------------------------------------

  const locale = to.matched
    .map(record => record.meta.locale)
    .find(Boolean)

  if (locale && ['es', 'en'].includes(locale)) {

    i18n.global.locale.value = locale

    document.documentElement.lang = locale

  }

  // ----------------------------------------------
  // PROTECCIÓN ADMINISTRATIVA
  // ----------------------------------------------

  if (
    to.matched.some(record =>
      record.meta.requiresAuth
    )
  ) {

    const {
      data: { session },
      error
    } = await supabase.auth.getSession()

    if (error || !session) {
      return {
        name: 'login'
      }
    }
  }

  // ----------------------------------------------
  // EVITAR LOGIN CON SESIÓN ACTIVA
  // ----------------------------------------------

  if (to.name === 'login') {

    const {
      data: { session }
    } = await supabase.auth.getSession()

    if (session) {
      return {
        name: 'dashboard'
      }
    }
  }

})

// ==================================================
// EXPORTAR ROUTER
// ==================================================

export default router
