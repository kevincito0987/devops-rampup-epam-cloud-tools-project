export interface LandingNavItem {
  id: 'features' | 'architecture' | 'flow';
  label: string;
}

export interface LandingFeatureItem {
  id: string;
  tag: string;
  title: string;
  description: string;
}

export interface LandingFlowStep {
  step: string;
  title: string;
  summary: string;
  routeHint: string;
}

export interface FeaturedMoviePreview {
  id: number;
  title: string;
  year: number;
  genre: string;
  rating: string;
  viewsLabel: string;
  synopsis: string;
}

export const LANDING_NAV_ITEMS: LandingNavItem[] = [
  { id: 'features', label: 'Capacidades' },
  { id: 'architecture', label: 'Arquitectura CVVM' },
  { id: 'flow', label: 'Flujo de Vistas' },
];

export const LANDING_FEATURES: LandingFeatureItem[] = [
  {
    id: 'catalog-netflix',
    tag: 'Catálogo & Rankings',
    title: 'Dashboard estilo streaming',
    description:
      'Explora películas más vistas, mejor calificadas y colecciones curadas con filtrado y búsqueda ágil.',
  },
  {
    id: 'reviews-comments',
    tag: 'Comunidad & Crítica',
    title: 'Vista dedicada por película',
    description:
      'Consulta ficha técnica, promedio de estrellas, reseñas analíticas y comentarios en cada título.',
  },
  {
    id: 'publications-feed',
    tag: 'Editorial & Roles',
    title: 'Sección de publicaciones',
    description:
      'Accede a artículos, análisis y novedades de la plataforma con control de acceso por rol.',
  },
];

export const LANDING_FLOW_STEPS: LandingFlowStep[] = [
  {
    step: '01',
    title: 'Landing & Acceso',
    summary: 'Punto de entrada con identidad visual EPAM | CinemaPulse y acceso rápido a Login o Register.',
    routeHint: '/ · /login · /register',
  },
  {
    step: '02',
    title: 'Dashboard & Publicaciones',
    summary: 'Carruseles tipo Netflix de películas más vistas y vista dedicada a publicaciones.',
    routeHint: '/dashboard · /publications',
  },
  {
    step: '03',
    title: 'Detalle, Estrellas & Comentarios',
    summary: 'Vista individual de cada película con calificación por estrellas, reseñas y comentarios.',
    routeHint: '/movies/:id',
  },
];

export const FEATURED_MOVIE_PREVIEW: FeaturedMoviePreview = {
  id: 1,
  title: 'The Architecture of Light',
  year: 2026,
  genre: 'Sci-Fi · Drama Analítico',
  rating: '4.8 / 5.0',
  viewsLabel: '128.4K vistas · Tendencia #1',
  synopsis:
    'Un equipo de ingenieros y críticos analiza cómo las decisiones de diseño moldean sistemas complejos y narrativas visuales.',
};