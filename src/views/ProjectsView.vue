
<template>
  <main class="projects-page">

    <header class="page-header">
      <div>
        <span class="eyebrow">GESTIÓN DE CONTENIDO</span>
        <h1>Mis proyectos</h1>
        <p>Administra todos los trabajos de tu portafolio.</p>
      </div>

      <button class="new-button" @click="router.push('/admin/projects/new')">
        + Nuevo proyecto
      </button>
    </header>

    <section class="toolbar">
      <input
        v-model="search"
        type="search"
        placeholder="Buscar proyectos..."
      />

      <select v-model="filter">
        <option value="all">Todos los proyectos</option>
        <option value="published">Publicados</option>
        <option value="draft">Borradores</option>
      </select>
    </section>

    <section class="projects-container">

      <div v-if="loading" class="message">
        Cargando proyectos...
      </div>

      <div v-else-if="error" class="message error">
        {{ error }}
        <button @click="loadProjects">Reintentar</button>
      </div>

      <div v-else-if="filteredProjects.length === 0" class="empty">
        <div class="empty-icon">▤</div>
        <h2>No hay proyectos todavía</h2>
        <p>Cuando agregues tus primeros trabajos, aparecerán aquí.</p>
        <button class="new-button" @click="router.push('/admin/projects/new')">
          + Crear primer proyecto
        </button>
      </div>

      <div v-else class="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>PROYECTO</th>
              <th>CATEGORÍA</th>
              <th>ESTADO</th>
              <th>FECHA</th>
              <th>ACCIONES</th>
            </tr>
          </thead>

          <tbody>
            <tr v-for="project in filteredProjects" :key="project.id">
              <td class="title-cell">
                <strong>{{ project.title }}</strong>
                <small>{{ project.slug }}</small>
              </td>

              <td>{{ project.category || 'Sin categoría' }}</td>

              <td>
                <span
                  class="status"
                  :class="project.is_published ? 'published' : 'draft'"
                >
                  {{ project.is_published ? 'Publicado' : 'Borrador' }}
                </span>
              </td>

              <td>{{ formatDate(project.created_at) }}</td>

              <td>
                <div class="actions">
                  <button
                    class="action-button edit"
                    @click="editProject(project.id)"
                  >
                    Editar
                  </button>

                  <button
                    class="action-button publish"
                    :disabled="busyId === project.id"
                    @click="togglePublication(project)"
                  >
                    {{ project.is_published ? 'Despublicar' : 'Publicar' }}
                  </button>

                  <button
                    class="action-button delete"
                    :disabled="busyId === project.id"
                    @click="deleteProject(project)"
                  >
                    Eliminar
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

    </section>

    <p v-if="feedback" class="feedback">{{ feedback }}</p>

    <footer class="footer">
      <span>MI PORTAFOLIO</span>
      <span>{{ filteredProjects.length }} resultados</span>
    </footer>

  </main>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { supabase } from '../lib/supabase'

const router = useRouter()

const ADMIN_UID = '1ca7cbcb-f56c-4dce-8afa-2fdb87811ca5'

const projects = ref([])
const loading = ref(true)
const error = ref('')
const feedback = ref('')
const search = ref('')
const filter = ref('all')
const busyId = ref(null)

const filteredProjects = computed(() => {
  return projects.value.filter(project => {
    const query = search.value.toLowerCase()

    const matchesSearch =
      project.title.toLowerCase().includes(query) ||
      (project.category || '').toLowerCase().includes(query)

    const matchesFilter =
      filter.value === 'all' ||
      (filter.value === 'published' && project.is_published) ||
      (filter.value === 'draft' && !project.is_published)

    return matchesSearch && matchesFilter
  })
})

function formatDate(date) {
  return new Date(date).toLocaleDateString('es-CO')
}

async function checkAdmin() {
  const { data: { user }, error: authError } =
    await supabase.auth.getUser()

  if (authError || !user || user.id !== ADMIN_UID) {
    await supabase.auth.signOut()
    await router.replace('/login')
    return false
  }

  return true
}

async function loadProjects() {
  loading.value = true
  error.value = ''

  if (!await checkAdmin()) return

  const { data, error: queryError } = await supabase
    .from('projects')
    .select('*')
    .order('created_at', { ascending: false })

  if (queryError) {
    error.value = 'No fue posible cargar los proyectos.'
    loading.value = false
    return
  }

  projects.value = data || []
  loading.value = false
}

function editProject(id) {
  router.push(`/admin/projects/${id}/edit`)
}

async function togglePublication(project) {
  if (!await checkAdmin()) return

  busyId.value = project.id
  feedback.value = ''

  const newStatus = !project.is_published

  const { error: updateError } = await supabase
    .from('projects')
    .update({
      is_published: newStatus,
      updated_at: new Date().toISOString()
    })
    .eq('id', project.id)

  busyId.value = null

  if (updateError) {
    feedback.value = 'No fue posible cambiar el estado del proyecto.'
    return
  }

  project.is_published = newStatus

  feedback.value = newStatus
    ? 'Proyecto publicado correctamente.'
    : 'Proyecto devuelto a borradores.'
}

function getStoragePath(url) {
  const marker = '/project-images/'
  const index = url.indexOf(marker)

  if (index === -1) return null

  return url.slice(index + marker.length).split('?')[0]
}

async function deleteProject(project) {
  const confirmed = window.confirm(
    `¿Seguro que deseas eliminar "${project.title}"? Esta acción no se puede deshacer.`
  )

  if (!confirmed) return

  if (!await checkAdmin()) return

  busyId.value = project.id
  feedback.value = ''

  // Primero eliminamos el registro de la base de datos.
  const { error: deleteError } = await supabase
    .from('projects')
    .delete()
    .eq('id', project.id)

  if (deleteError) {
    busyId.value = null
    feedback.value = 'No se pudo eliminar el proyecto.'
    return
  }

  projects.value = projects.value.filter(
    item => item.id !== project.id
  )

  // Después retiramos sus archivos de Storage.
  const urls = [
    project.cover_image_url,
    ...(project.gallery_urls || [])
  ].filter(Boolean)

  const paths = urls.map(getStoragePath).filter(Boolean)

  if (paths.length) {
    const { error: storageError } = await supabase.storage
      .from('project-images')
      .remove(paths)

    if (storageError) {
      feedback.value = 'Proyecto eliminado, pero algunos archivos multimedia quedaron almacenados.'
    } else {
      feedback.value = 'Proyecto y archivos eliminados correctamente.'
    }
  } else {
    feedback.value = 'Proyecto eliminado correctamente.'
  }

  busyId.value = null
}

onMounted(loadProjects)
</script>

<style scoped>
.projects-page {
  min-height: calc(100vh - 73px);
  padding: 42px;
  color: #f1f2f3;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
  margin-bottom: 35px;
}

.eyebrow {
  color: #35c6d8;
  font-size: 10px;
  letter-spacing: 2px;
  font-weight: bold;
}

h1 {
  font-size: 29px;
  margin: 13px 0 8px;
}

.page-header p {
  color: #898a90;
  font-size: 12px;
}

.new-button {
  padding: 13px 19px;
  background: #35c6d8;
  border: none;
  border-radius: 6px;
  color: #11191b;
  font-size: 12px;
  font-weight: bold;
  cursor: pointer;
}

.new-button:hover {
  background: #83e5ed;
}

.toolbar {
  display: flex;
  gap: 14px;
  margin-bottom: 22px;
}

.toolbar input,
.toolbar select {
  padding: 13px;
  background: #18191c;
  border: 1px solid #303136;
  border-radius: 6px;
  color: #eeeeef;
  font-size: 12px;
}

.toolbar input {
  flex: 1;
}

.projects-container {
  background: #18191c;
  border: 1px solid #292a2e;
  border-radius: 9px;
  min-height: 380px;
}

.message,
.empty {
  min-height: 380px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 14px;
  text-align: center;
  color: #929397;
  font-size: 12px;
}

.empty h2 {
  color: #f1f2f3;
  font-size: 16px;
}

.empty p {
  max-width: 320px;
  line-height: 1.7;
}

.empty-icon {
  width: 48px;
  height: 48px;
  display: grid;
  place-items: center;
  border-radius: 10px;
  background: #203b40;
  color: #35c6d8;
  font-size: 22px;
}

.table-wrapper {
  overflow-x: auto;
}

table {
  width: 100%;
  border-collapse: collapse;
  text-align: left;
  font-size: 12px;
}

th {
  padding: 18px;
  color: #777981;
  font-size: 9px;
  letter-spacing: 1px;
  border-bottom: 1px solid #303136;
}

td {
  padding: 18px;
  color: #a5a6ab;
  border-bottom: 1px solid #292a2e;
}

.title-cell strong,
.title-cell small {
  display: block;
}

.title-cell strong {
  color: #eeeeef;
}

.title-cell small {
  margin-top: 5px;
  color: #777981;
}

.status {
  padding: 6px 10px;
  border-radius: 20px;
  font-size: 10px;
}

.published {
  background: #203c31;
  color: #64ce9b;
}

.draft {
  background: #413425;
  color: #e7a85c;
}

.actions {
  display: flex;
  gap: 7px;
  flex-wrap: wrap;
}

.action-button {
  padding: 8px 10px;
  border-radius: 5px;
  background: transparent;
  font-size: 10px;
  cursor: pointer;
}

.action-button:disabled {
  opacity: 0.5;
  cursor: wait;
}

.edit {
  color: #35c6d8;
  border: 1px solid #35c6d8;
}

.publish {
  color: #64ce9b;
  border: 1px solid #37694f;
}

.delete {
  color: #ff8585;
  border: 1px solid #704044;
}

.feedback {
  margin-top: 15px;
  color: #35c6d8;
  font-size: 12px;
}

.footer {
  display: flex;
  justify-content: space-between;
  margin-top: 35px;
  padding-top: 18px;
  border-top: 1px solid #292a2e;
  color: #777981;
  font-size: 9px;
  letter-spacing: 1px;
}

@media (max-width: 900px) {
  .projects-page {
    padding: 25px;
  }
}

@media (max-width: 650px) {
  .projects-page {
    padding: 20px 17px;
  }

  .page-header {
    align-items: flex-start;
    flex-direction: column;
  }

  .toolbar {
    flex-direction: column;
  }
}
</style>
