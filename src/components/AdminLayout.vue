
<template>
  <div class="admin-layout">

    <aside class="sidebar" :class="{ 'sidebar-open': menuOpen }">
      <RouterLink to="/admin" class="brand">
        <span class="brand-mark">J.</span>
        <span class="brand-name">PORTFOLIO</span>
      </RouterLink>

      <div class="sidebar-section">
        <span class="section-label">GENERAL</span>

        <RouterLink to="/admin" class="nav-item" exact-active-class="active">
          <span class="nav-icon">◫</span>
          Dashboard
        </RouterLink>

        <RouterLink to="/admin/projects" class="nav-item">
          <span class="nav-icon">▤</span>
          Proyectos
        </RouterLink>

        <RouterLink to="/admin/categories" class="nav-item">
          <span class="nav-icon">▦</span>
          Categorías
        </RouterLink>
      </div>

      <div class="sidebar-section">
        <span class="section-label">CONTENIDO</span>

        <RouterLink to="/admin/multimedia" class="nav-item">
          <span class="nav-icon">▧</span>
          Multimedia
        </RouterLink>

        <RouterLink to="/admin/profile" class="nav-item">
          <span class="nav-icon">◎</span>
          Mi perfil
        </RouterLink>
      </div>

      <div class="sidebar-bottom">
        <div class="admin-profile">
          <div class="avatar">J.</div>
          <div class="profile-info">
            <strong>Administrador</strong>
            <span>Cuenta principal</span>
          </div>
        </div>

        <button class="logout-button" @click="logout">
          <span>↪</span>
          Cerrar sesión
        </button>
      </div>
    </aside>

    <main class="main-content">
      <header class="topbar">
        <button class="menu-toggle" @click="menuOpen = !menuOpen">
          ☰
        </button>

        <div class="breadcrumb">
          <span>Administración</span>
          <span class="separator">/</span>
          <strong>{{ currentPage }}</strong>
        </div>

        <div class="connection">
          <span class="status-dot"></span>
          Conectado
        </div>
      </header>

      <div class="page-content">
        <RouterView />
      </div>
    </main>

    <div
      v-if="menuOpen"
      class="sidebar-overlay"
      @click="menuOpen = false"
    ></div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { supabase } from '../lib/supabase'

const route = useRoute()
const router = useRouter()
const menuOpen = ref(false)

const currentPage = computed(() => {
  const names = {
    dashboard: 'Dashboard',
    projects: 'Proyectos',
    'new-project': 'Nuevo proyecto',
    'edit-project': 'Editar proyecto',
    profile: 'Mi perfil',
    categories: 'Categorías',
    multimedia: 'Multimedia'
  }

  return names[route.name] || 'Administración'
})

async function logout() {
  const { error } = await supabase.auth.signOut()

  if (error) {
    alert('No se pudo cerrar la sesión.')
    return
  }

  await router.replace('/login')
}
</script>

<style scoped>
.admin-layout {
  min-height: 100vh;
  background: #111214;
  color: #f1f2f3;
  font-family: Arial, sans-serif;
}

.sidebar {
  width: 250px;
  height: 100vh;
  position: fixed;
  top: 0;
  left: 0;
  display: flex;
  flex-direction: column;
  background: #18191c;
  border-right: 1px solid #292a2e;
  z-index: 20;
}

.brand {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 27px 24px;
  border-bottom: 1px solid #292a2e;
  text-decoration: none;
}

.brand-mark {
  width: 37px;
  height: 37px;
  display: grid;
  place-items: center;
  background: #35c6d8;
  color: #11191b;
  border-radius: 8px;
  font-weight: 800;
  font-size: 19px;
}

.brand-name {
  font-size: 11px;
  letter-spacing: 3px;
  font-weight: 700;
  color: #b8b9bd;
}

.sidebar-section {
  padding: 30px 15px 5px;
}

.section-label {
  display: block;
  padding: 0 12px 15px;
  font-size: 9px;
  letter-spacing: 2px;
  color: #717279;
  font-weight: 700;
}

.nav-item {
  width: 100%;
  min-height: 43px;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 0 12px;
  margin-bottom: 5px;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: #a5a6ab;
  text-align: left;
  text-decoration: none;
  font-size: 12px;
  transition: .2s;
}

.nav-item:hover,
.nav-item.router-link-active {
  background: #203439;
  color: #49d2e1;
}

.nav-icon {
  width: 20px;
  text-align: center;
  font-size: 18px;
}

.sidebar-bottom {
  margin-top: auto;
  padding: 18px 17px;
  border-top: 1px solid #292a2e;
}

.admin-profile {
  display: flex;
  align-items: center;
  gap: 11px;
  margin-bottom: 20px;
}

.avatar {
  width: 35px;
  height: 35px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: #25434a;
  color: #51d2df;
  font-weight: bold;
}

.profile-info {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.profile-info strong {
  font-size: 11px;
}

.profile-info span {
  color: #777981;
  font-size: 10px;
}

.logout-button {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  padding: 12px;
  border: 1px solid #35363b;
  border-radius: 6px;
  background: transparent;
  color: #a5a6ab;
  font-size: 11px;
  cursor: pointer;
}

.logout-button:hover {
  border-color: #35c6d8;
  color: #35c6d8;
}

.main-content {
  min-height: 100vh;
  margin-left: 250px;
}

.topbar {
  height: 73px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 38px;
  border-bottom: 1px solid #292a2e;
  background: #151619;
}

.breadcrumb {
  display: flex;
  align-items: center;
  gap: 12px;
  color: #85868b;
  font-size: 12px;
}

.breadcrumb strong {
  color: #eeeeef;
}

.separator {
  color: #505158;
}

.connection {
  display: flex;
  align-items: center;
  gap: 9px;
  color: #a4a5aa;
  font-size: 11px;
}

.status-dot {
  width: 7px;
  height: 7px;
  background: #35c6d8;
  border-radius: 50%;
}

.page-content {
  min-height: calc(100vh - 73px);
}

.menu-toggle,
.sidebar-overlay {
  display: none;
}

@media(max-width: 650px) {
  .sidebar {
    transform: translateX(-100%);
    transition: transform .25s ease;
  }

  .sidebar.sidebar-open {
    transform: translateX(0);
  }

  .main-content {
    margin-left: 0;
  }

  .topbar {
    padding: 0 18px;
  }

  .menu-toggle {
    display: block;
    background: transparent;
    border: none;
    color: #35c6d8;
    font-size: 21px;
    cursor: pointer;
  }

  .sidebar-overlay {
    display: block;
    position: fixed;
    inset: 0;
    background: #0009;
    z-index: 15;
  }
}
</style>
