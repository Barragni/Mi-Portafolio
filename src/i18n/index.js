
import { createI18n } from 'vue-i18n'

const messages = {
  es: {
    navigation: {
      home: 'Inicio',
      projects: 'Proyectos',
      about: 'Sobre mí',
      experience: 'Experiencia',
      contact: 'Contacto',
      administration: 'Administración'
    },

    hero: {
      eyebrow: 'PORTAFOLIO PROFESIONAL',
      explore: 'Explorar proyectos',
      contact: 'Contactar'
    },

    projects: {
      eyebrow: 'TRABAJO SELECCIONADO',
      title: 'Mis proyectos',
      description: 'Una selección de trabajos, ideas y experiencias.',
      featured: 'DESTACADO',
      view: 'Ver proyecto',
      empty: 'Los proyectos están en camino.',
      emptyDescription: 'Próximamente encontrarás aquí una selección de mis trabajos.'
    },

    about: {
      eyebrow: 'PERFIL PROFESIONAL',
      title: 'Sobre mí',
      skills: 'Conocimientos y habilidades',
      technologies: 'Herramientas y tecnologías'
    },

    experience: {
      eyebrow: 'TRAYECTORIA PROFESIONAL',
      title: 'Experiencia laboral',
      description: 'Mi recorrido profesional, responsabilidades y experiencias de trabajo.',
      present: 'Actualidad',
      remote: 'Remoto',
      hybrid: 'Híbrido',
      onsite: 'Presencial'
    },

    contact: {
      eyebrow: 'CONTACTO PROFESIONAL',
      title: 'Conectemos',
      description: 'Puedes encontrarme en las siguientes plataformas o comunicarte directamente conmigo.',
      email: 'CORREO ELECTRÓNICO',
      sendEmail: 'Enviar correo',
      platform: 'PLATAFORMA PROFESIONAL',
      visit: 'Visitar perfil'
    },

    projectDetail: {
      back: 'Volver a proyectos',
      about: 'SOBRE EL PROYECTO',
      process: 'Una mirada al proceso',
      role: 'MI PARTICIPACIÓN',
      year: 'AÑO',
      tools: 'HERRAMIENTAS',
      external: 'Ver proyecto externo',
      gallery: 'GALERÍA',
      galleryTitle: 'Detalles del proyecto',
      video: 'En movimiento',
      ending: 'FIN DEL PROYECTO',
      thanks: 'Gracias por explorar mi trabajo.',
      exploreMore: 'Explorar más proyectos',
      unavailable: 'Proyecto no disponible'
    },

    common: {
      loading: 'Cargando...',
      backToTop: 'Volver arriba',
      portfolio: 'PORTAFOLIO INDEPENDIENTE',
      footer: 'DISEÑADO Y DESARROLLADO CON CURIOSIDAD.'
    }
  },

  en: {
    navigation: {
      home: 'Home',
      projects: 'Projects',
      about: 'About me',
      experience: 'Experience',
      contact: 'Contact',
      administration: 'Admin panel'
    },

    hero: {
      eyebrow: 'PROFESSIONAL PORTFOLIO',
      explore: 'Explore projects',
      contact: 'Get in touch'
    },

    projects: {
      eyebrow: 'SELECTED WORK',
      title: 'My projects',
      description: 'A selection of projects, ideas and experiences.',
      featured: 'FEATURED',
      view: 'View project',
      empty: 'Projects are on their way.',
      emptyDescription: 'A selection of my work will be available here soon.'
    },

    about: {
      eyebrow: 'PROFESSIONAL PROFILE',
      title: 'About me',
      skills: 'SKILLS AND EXPERTISE',
      technologies: 'Tools and technologies'
    },

    experience: {
      eyebrow: 'PROFESSIONAL BACKGROUND',
      title: 'Work experience',
      description: 'My professional journey, responsibilities and work experience.',
      present: 'Present',
      remote: 'Remote',
      hybrid: 'Hybrid',
      onsite: 'On-site'
    },

    contact: {
      eyebrow: 'PROFESSIONAL CONTACT',
      title: "Let's connect",
      description: 'Find me on the following platforms or get in touch directly.',
      email: 'EMAIL ADDRESS',
      sendEmail: 'Send email',
      platform: 'PROFESSIONAL PLATFORM',
      visit: 'Visit profile'
    },

    projectDetail: {
      back: 'Back to projects',
      about: 'ABOUT THE PROJECT',
      process: 'An inside look at the process',
      role: 'MY CONTRIBUTION',
      year: 'YEAR',
      tools: 'TOOLS',
      external: 'View external project',
      gallery: 'GALLERY',
      galleryTitle: 'Project details',
      video: 'In motion',
      ending: 'END OF PROJECT',
      thanks: 'Thanks for exploring my work.',
      exploreMore: 'Explore more projects',
      unavailable: 'Project unavailable'
    },

    common: {
      loading: 'Loading...',
      backToTop: 'Back to top',
      portfolio: 'INDEPENDENT PORTFOLIO',
      footer: 'DESIGNED AND DEVELOPED WITH CURIOSITY.'
    }
  }
}

const i18n = createI18n({
  legacy: false,
  globalInjection: true,

  locale: 'es',
  fallbackLocale: 'es',

  messages,

  missingWarn: false,
  fallbackWarn: false
})

export default i18n
