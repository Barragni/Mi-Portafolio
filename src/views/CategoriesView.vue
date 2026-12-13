
<template>
  <main class="categories-page">

    <header class="page-header">
      <div>
        <span class="eyebrow">ORGANIZACIÓN DE CONTENIDO</span>
        <h1>Categorías</h1>
        <p>Organiza tus proyectos mediante categorías personalizadas.</p>
      </div>

      <button class="primary-button" @click="openCreate">
        + Nueva categoría
      </button>
    </header>

    <section v-if="showForm" class="form-card">
      <h2>{{ editingId ? 'Editar categoría' : 'Nueva categoría' }}</h2>

      <form @submit.prevent="saveCategory">
        <label>Nombre</label>
        <input
          v-model="form.name"
          placeholder="Ej. Diseño gráfico"
          maxlength="60"
          required
        />

        <label>Descripción</label>
        <textarea
          v-model="form.description"
          placeholder="Describe esta categoría..."
          rows="3"
        ></textarea>

        <p v-if="formError" class="error">{{ formError }}</p>

        <div class="form-actions">
          <button type="button" class="cancel-button" @click="closeForm">
            Cancelar
          </button>

          <button type="submit" class="primary-button" :disabled="saving">
            {{ saving ? 'Guardando...' : 'Guardar categoría' }}
          </button>
        </div>
      </form>
    </section>

    <section class="categories-card">

      <div class="card-heading">
        <div>
          <h2>Mis categorías</h2>
          <p>Listado de categorías disponibles.</p>
        </div>

        <span class="counter">{{ categories.length }} categorías</span>
      </div>

      <div v-if="loading" class="empty-state">
        Cargando categorías...
      </div>

      <div v-else-if="loadError" class="empty-state error">
        {{ loadError }}
        <button class="cancel-button" @click="loadCategories">
          Reintentar
        </button>
      </div>

      <div v-else-if="categories.length === 0" class="empty-state">
        <div class="empty-icon">▦</div>
        <h3>Aún no tienes categorías</h3>
        <p>Crea tu primera categoría para organizar tus trabajos.</p>
        <button class="primary-button" @click="openCreate">
          Crear primera categoría
        </button>
      </div>

      <div v-else class="category-list">
        <article
          v-for="category in categories"
          :key="category.id"
          class="category-item"
        >
          <div class="category-icon">▦</div>

          <div class="category-info">
            <strong>{{ category.name }}</strong>
            <span>{{ category.description || 'Sin descripción' }}</span>
            <small>{{ category.slug }}</small>
          </div>

          <div class="category-actions">
            <button @click="openEdit(category)" class="edit-button">
              Editar
            </button>

            <button
              @click="deleteCategory(category)"
              class="delete-button"
              :disabled="busyId === category.id"
            >
              Eliminar
            </button>
          </div>
        </article>
      </div>

    </section>

    <p v-if="feedback" class="feedback">{{ feedback }}</p>

  </main>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { supabase } from '../lib/supabase'

const router = useRouter()
const ADMIN_UID = '1ca7cbcb-f56c-4dce-8afa-2fdb87811ca5'

const categories = ref([])
const loading = ref(true)
const saving = ref(false)
const showForm = ref(false)
const editingId = ref(null)
const busyId = ref(null)

const loadError = ref('')
const formError = ref('')
const feedback = ref('')

const form = reactive({
  name: '',
  description: ''
})

function makeSlug(value) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

async function checkAdmin() {
  const { data: { user }, error } = await supabase.auth.getUser()

  if (error || !user || user.id !== ADMIN_UID) {
    await supabase.auth.signOut()
    await router.replace('/login')
    return false
  }

  return true
}

async function loadCategories() {
  loading.value = true
  loadError.value = ''

  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .order('name', { ascending: true })

  if (error) {
    loadError.value = 'No fue posible cargar las categorías.'
  } else {
    categories.value = data || []
  }

  loading.value = false
}

function openCreate() {
  editingId.value = null
  form.name = ''
  form.description = ''
  formError.value = ''
  showForm.value = true
}

function openEdit(category) {
  editingId.value = category.id
  form.name = category.name
  form.description = category.description || ''
  formError.value = ''
  showForm.value = true
}

function closeForm() {
  showForm.value = false
  editingId.value = null
  formError.value = ''
}

async function saveCategory() {
  formError.value = ''
  feedback.value = ''

  if (!form.name.trim()) {
    formError.value = 'El nombre es obligatorio.'
    return
  }

  if (!await checkAdmin()) return

  saving.value = true

  const slug = makeSlug(form.name)

  if (!slug) {
    formError.value = 'Introduce un nombre válido.'
    saving.value = false
    return
  }

  const { data: existing, error: lookupError } = await supabase
    .from('categories')
    .select('id')
    .eq('slug', slug)
    .maybeSingle()

  if (lookupError) {
    formError.value = 'No se pudo comprobar el nombre de la categoría.'
    saving.value = false
    return
  }

  if (existing && existing.id !== editingId.value) {
    formError.value = 'Ya existe una categoría con ese nombre.'
    saving.value = false
    return
  }

  const categoryData = {
    name: form.name.trim(),
    slug,
    description: form.description.trim() || null
  }

  const result = editingId.value
    ? await supabase
        .from('categories')
        .update(categoryData)
        .eq('id', editingId.value)
    : await supabase
        .from('categories')
        .insert(categoryData)

  saving.value = false

  if (result.error) {
    formError.value = 'No fue posible guardar la categoría.'
    return
  }

  feedback.value = editingId.value
    ? 'Categoría actualizada correctamente.'
    : 'Categoría creada correctamente.'

  closeForm()
  await loadCategories()
}

async function deleteCategory(category) {
  const confirmed = window.confirm(
    `¿Eliminar la categoría "${category.name}"? Los proyectos que ya la utilizan conservarán su texto de categoría.`
  )

  if (!confirmed) return

  if (!await checkAdmin()) return

  busyId.value = category.id

  const { error } = await supabase
    .from('categories')
    .delete()
    .eq('id', category.id)

  busyId.value = null

  if (error) {
    feedback.value = 'No fue posible eliminar la categoría.'
    return
  }

  categories.value = categories.value.filter(
    item => item.id !== category.id
  )

  feedback.value = 'Categoría eliminada correctamente.'
}

onMounted(async () => {
  if (!await checkAdmin()) return
  await loadCategories()
})
</script>

<style scoped>
.categories-page {
  max-width: 1150px;
  margin: auto;
  padding: 42px;
  color: #f1f2f3;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
  margin-bottom: 30px;
}

.eyebrow {
  color: #35c6d8;
  font-size: 10px;
  letter-spacing: 2px;
  font-weight: bold;
}

.page-header h1 {
  margin: 13px 0 8px;
  font-size: 29px;
}

.page-header p,
.card-heading p {
  color: #898a90;
  font-size: 12px;
}

.primary-button {
  padding: 13px 18px;
  background: #35c6d8;
  border: none;
  border-radius: 6px;
  color: #11191b;
  font-size: 11px;
  font-weight: bold;
  cursor: pointer;
}

.primary-button:hover {
  background: #83e5ed;
}

.primary-button:disabled {
  opacity: .6;
  cursor: wait;
}

.form-card,
.categories-card {
  padding: 27px;
  margin-bottom: 20px;
  background: #18191c;
  border: 1px solid #292a2e;
  border-radius: 9px;
}

.form-card h2,
.card-heading h2 {
  font-size: 15px;
  margin-bottom: 8px;
}

.form-card form {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-top: 22px;
}

.form-card label {
  color: #d4d5d8;
  font-size: 11px;
  font-weight: 600;
}

.form-card input,
.form-card textarea {
  width: 100%;
  box-sizing: border-box;
  padding: 13px;
  background: #202125;
  border: 1px solid #35363b;
  border-radius: 6px;
  color: white;
  outline: none;
  font-size: 12px;
}

.form-card input:focus,
.form-card textarea:focus {
  border-color: #35c6d8;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 10px;
}

.cancel-button {
  padding: 12px 16px;
  border: 1px solid #35363b;
  border-radius: 6px;
  background: transparent;
  color: #aaa;
  font-size: 11px;
  cursor: pointer;
}

.card-heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 15px;
  margin-bottom: 25px;
}

.counter {
  color: #35c6d8;
  font-size: 10px;
}

.category-list {
  display: flex;
  flex-direction: column;
}

.category-item {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 18px 0;
  border-bottom: 1px solid #292a2e;
}

.category-icon,
.empty-icon {
  width: 42px;
  height: 42px;
  display: grid;
  place-items: center;
  border-radius: 8px;
  background: #203b40;
  color: #35c6d8;
}

.category-info {
  display: flex;
  flex-direction: column;
  flex: 1;
  gap: 5px;
}

.category-info strong {
  font-size: 12px;
}

.category-info span,
.category-info small {
  color: #85868b;
  font-size: 10px;
}

.category-actions {
  display: flex;
  gap: 8px;
}

.edit-button,
.delete-button {
  padding: 8px 11px;
  background: transparent;
  border-radius: 5px;
  font-size: 10px;
  cursor: pointer;
}

.edit-button {
  border: 1px solid #35c6d8;
  color: #35c6d8;
}

.delete-button {
  border: 1px solid #704044;
  color: #ff8585;
}

.delete-button:disabled {
  opacity: .5;
}

.empty-state {
  min-height: 230px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: 13px;
  text-align: center;
  color: #929397;
  font-size: 12px;
}

.empty-state h3 {
  color: #f1f2f3;
}

.error {
  color: #ff8585;
}

.feedback {
  margin-top: 15px;
  color: #35c6d8;
  font-size: 12px;
}

@media(max-width: 650px) {
  .categories-page {
    padding: 25px 17px;
  }

  .page-header {
    align-items: flex-start;
    flex-direction: column;
  }

  .category-item {
    flex-wrap: wrap;
  }

  .category-actions {
    width: 100%;
    padding-left: 58px;
  }
}
</style>
