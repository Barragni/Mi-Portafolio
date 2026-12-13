
import { createRouter, createWebHistory } from 'vue-router'
import { supabase } from '../lib/supabase'

const routes = [
  {
    path: '/',
    name: 'home',
    component: () => import('../views/HomeView.vue')
  },
  {
    path: '/proyectos/:slug',
    name: 'project-detail',
    component: () => import('../views/ProjectDetailView.vue')
  },
  {
    path: '/login',
    name: 'login',
    component: () => import('../views/LoginView.vue')
  },
  {
    path: '/reset-password',
    name: 'reset-password',
    component: () => import('../views/ResetPasswordView.vue')
  },
  {
    path: '/admin',
    component: () => import('../components/AdminLayout.vue'),
    meta: { requiresAuth: true },
    children: [
      {
        path: '',
        name: 'dashboard',
        component: () => import('../views/DashboardView.vue')
      },
      {
        path: 'projects',
        name: 'projects',
        component: () => import('../views/ProjectsView.vue')
      },
      {
        path: 'projects/new',
        name: 'new-project',
        component: () => import('../views/NewProjectView.vue')
      },
      {
        path: 'projects/:id/edit',
        name: 'edit-project',
        component: () => import('../views/EditProjectView.vue')
      },
      {
        path: 'profile',
        name: 'profile',
        component: () => import('../views/ProfileView.vue')
      },
      {
        path: 'categories',
        name: 'categories',
        component: () => import('../views/CategoriesView.vue')
      },
      {
        path: 'multimedia',
        name: 'multimedia',
        component: () => import('../views/MultimediaView.vue')
      }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes
})

router.beforeEach(async (to) => {
  const { data: { session }, error } =
    await supabase.auth.getSession()

  if (to.matched.some(record => record.meta.requiresAuth)) {
    if (error || !session) {
      return { name: 'login' }
    }
  }

  if (to.name === 'login' && session) {
    return { name: 'dashboard' }
  }
})

export default router
