
<template>
  <div class="dashboard">

    <section class="welcome-section">
      <div>
        <span class="eyebrow">CENTRO DE CONTROL</span>
        <h1>Dashboard</h1>
        <p>Bienvenido de nuevo. Aquí tienes el resumen de tu portafolio.</p>
      </div>

      <div class="current-date">{{ currentDate }}</div>
    </section>

    <section class="stats-grid">
      <article class="stat-card">
        <div class="stat-top">
          <span>Total de proyectos</span>
          <span class="stat-icon cyan">▤</span>
        </div>
        <strong class="stat-number">{{ totalProjects }}</strong>
        <span class="stat-description">Trabajos registrados</span>
      </article>

      <article class="stat-card">
        <div class="stat-top">
          <span>Publicados</span>
          <span class="stat-icon green">↗</span>
        </div>
        <strong class="stat-number">{{ publishedProjects }}</strong>
        <span class="stat-description">Visibles en tu portafolio</span>
      </article>

      <article class="stat-card">
        <div class="stat-top">
          <span>Borradores</span>
          <span class="stat-icon orange">◷</span>
        </div>
        <strong class="stat-number">{{ draftProjects }}</strong>
        <span class="stat-description">Pendientes de publicación</span>
      </article>
    </section>

    <section class="projects-section">
      <div class="section-heading">
        <div>
          <h2>Proyectos recientes</h2>
          <p>Actividad de tu biblioteca de proyectos.</p>
        </div>

        <RouterLink to="/admin/projects" class="project-count">
          {{ totalProjects }} proyectos · Ver todos →
        </RouterLink>
      </div>

      <div v-if="loading" class="empty-state">
        <div class="loader"></div>
        <p>Cargando proyectos...</p>
      </div>

      <div v-else-if="loadError" class="empty-state">
        <p>{{ loadError }}</p>
        <button class="retry-button" @click="loadProjects">
          Reintentar
        </button>
      </div>

      <div v-else-if="projects.length === 0" class="empty-state">
        <div class="empty-icon">▤</div>
        <h3>Tu portafolio está esperando</h3>
        <p>Todavía no tienes proyectos registrados.</p>
        <RouterLink to="/admin/projects" class="retry-button">
          Administrar proyectos
        </RouterLink>
      </div>

      <div v-else class="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>PROYECTO</th>
              <th>CATEGORÍA</th>
              <th>ESTADO</th>
              <th>FECHA</th>
            </tr>
          </thead>

          <tbody>
            <tr v-for="project in projects" :key="project.id">
              <td class="project-title">{{ project.title }}</td>
              <td>{{ project.category || 'Sin categoría' }}</td>
              <td>
                <span
                  class="status-badge"
                  :class="project.is_published ? 'published' : 'draft'"
                >
                  {{ project.is_published ? 'Publicado' : 'Borrador' }}
                </span>
              </td>
              <td>{{ formatDate(project.created_at) }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <footer class="dashboard-footer">
      <span>MI PORTAFOLIO</span>
      <span>Panel administrativo · 2026</span>
    </footer>

  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { supabase } from '../lib/supabase'

const projects = ref([])
const loading = ref(true)
const loadError = ref('')

const totalProjects = computed(() => projects.value.length)

const publishedProjects = computed(() =>
  projects.value.filter(project => project.is_published).length
)

const draftProjects = computed(() =>
  projects.value.filter(project => !project.is_published).length
)

const currentDate = new Date().toLocaleDateString('es-CO', {
  day: 'numeric',
  month: 'long',
  year: 'numeric'
})

function formatDate(date) {
  return new Date(date).toLocaleDateString('es-CO')
}

async function loadProjects() {
  loading.value = true
  loadError.value = ''

  const { data, error } = await supabase
    .from('projects')
    .select('id, title, category, is_published, created_at')
    .order('created_at', { ascending: false })

  if (error) {
    loadError.value = 'No se pudieron cargar los proyectos.'
    loading.value = false
    return
  }

  projects.value = data || []
  loading.value = false
}

onMounted(loadProjects)
</script>

<style scoped>
.dashboard {
  max-width: 1450px;
  margin: auto;
  padding: 43px 38px;
  color: #f1f2f3;
  font-family: Arial, sans-serif;
}

.welcome-section {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  gap: 20px;
  margin-bottom: 35px;
}

.eyebrow {
  color: #35c6d8;
  font-size: 9px;
  letter-spacing: 2.5px;
  font-weight: 700;
}

.welcome-section h1 {
  margin: 13px 0 9px;
  font-size: 30px;
}

.welcome-section p {
  color: #898a90;
  font-size: 12px;
}

.current-date {
  color: #85868b;
  font-size: 11px;
  text-transform: capitalize;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 18px;
  margin-bottom: 35px;
}

.stat-card,
.projects-section {
  padding: 23px;
  background: #18191c;
  border: 1px solid #292a2e;
  border-radius: 9px;
}

.stat-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  color: #a2a3a8;
  font-size: 11px;
}

.stat-icon {
  width: 33px;
  height: 33px;
  display: grid;
  place-items: center;
  border-radius: 7px;
  font-size: 17px;
}

.cyan {
  background: #203b40;
  color: #35c6d8;
}

.green {
  background: #203c31;
  color: #64ce9b;
}

.orange {
  background: #413425;
  color: #e7a85c;
}

.stat-number {
  display: block;
  margin: 23px 0 8px;
  font-size: 32px;
}

.stat-description {
  color: #777981;
  font-size: 10px;
}

.section-heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 15px;
  margin-bottom: 28px;
}

.section-heading h2 {
  margin-bottom: 8px;
  font-size: 15px;
}

.section-heading p {
  color: #85868b;
  font-size: 11px;
}

.project-count {
  color: #35c6d8;
  font-size: 10px;
  text-decoration: none;
}

.project-count:hover {
  text-decoration: underline;
}

.empty-state {
  min-height: 235px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  text-align: center;
  gap: 12px;
  color: #929397;
  font-size: 11px;
}

.empty-state h3 {
  color: #f1f2f3;
  font-size: 14px;
}

.empty-icon {
  width: 48px;
  height: 48px;
  display: grid;
  place-items: center;
  border-radius: 12px;
  background: #203b40;
  color: #35c6d8;
  font-size: 22px;
}

.loader {
  width: 25px;
  height: 25px;
  border: 2px solid #35363b;
  border-top-color: #35c6d8;
  border-radius: 50%;
  animation: spin .8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.retry-button {
  padding: 10px 16px;
  background: #35c6d8;
  border: none;
  border-radius: 5px;
  color: #11191b;
  text-decoration: none;
  font-size: 11px;
  font-weight: bold;
  cursor: pointer;
}

.table-wrapper {
  overflow-x: auto;
}

table {
  width: 100%;
  border-collapse: collapse;
  text-align: left;
  font-size: 11px;
}

th,
td {
  padding: 17px 12px;
  border-bottom: 1px solid #292a2e;
}

th {
  color: #73757b;
  font-size: 9px;
  letter-spacing: 1px;
}

td {
  color: #a5a6ab;
}

.project-title {
  color: #eeeeef;
  font-weight: 600;
}

.status-badge {
  padding: 6px 10px;
  border-radius: 20px;
  font-size: 9px;
}

.status-badge.published {
  background: #203c31;
  color: #64ce9b;
}

.status-badge.draft {
  background: #413425;
  color: #e7a85c;
}

.dashboard-footer {
  display: flex;
  justify-content: space-between;
  margin-top: 55px;
  padding-top: 20px;
  border-top: 1px solid #292a2e;
  color: #66686e;
  font-size: 9px;
}

@media(max-width: 900px) {
  .stats-grid {
    grid-template-columns: 1fr;
  }

  .current-date {
    display: none;
  }
}

@media(max-width: 650px) {
  .dashboard {
    padding: 25px 17px;
  }

  .section-heading {
    align-items: flex-start;
    flex-direction: column;
  }
}
</style>
