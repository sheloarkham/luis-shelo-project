export const seriesListConfig = {
  sectionId: 'series',
  catalog: 'series',
  title: 'Series',
  titleSx: { color: '#FFD700', fontWeight: 'bold', mb: 4, textAlign: 'center' },
  emptyLabel: 'series',
  allCompletedMessage: 'Ya viste todas las series',
  activeGroups: [
    { status: 'Viendo', label: 'Viendo', color: '#FFD700' },
    { status: 'Pendiente', label: 'Pendiente', color: '#FFD700' },
  ],
  menuItems: [
    { status: 'Viendo', label: 'Marcar como Viendo' },
    { status: 'Pendiente', label: 'Marcar como Pendiente' },
    { status: 'Completado', label: 'Marcar como Completado' },
  ],
  allowDelete: true,
  addLabel: 'Agregar serie',
  blankItem: { title: '', episodes: '', year: '', image: '', Estado: 'Pendiente' },
  fields: [
    { name: 'title', label: 'Título', required: true },
    { name: 'episodes', label: 'Episodios' },
    { name: 'year', label: 'Año' },
  ],
  cardStyle: 'series',
  titleColor: '#FFD700',
  menuButtonColor: '#FFD700',
  getCardBackground: (estado) => {
    switch (estado) {
      case 'Viendo':
        return 'linear-gradient(135deg, rgba(255, 0, 150, 0.2), rgba(0, 204, 255, 0.2))'
      case 'Pendiente':
        return 'linear-gradient(135deg, rgba(255, 215, 0, 0.2), rgba(255, 140, 0, 0.2))'
      case 'Completado':
        return 'linear-gradient(135deg, rgba(0, 255, 127, 0.2), rgba(0, 128, 255, 0.2))'
      default:
        return 'rgba(255, 255, 255, 0.05)'
    }
  },
  getChipSx: (estado) => ({
    mt: 0.75,
    height: 20,
    fontSize: '0.65rem',
    background:
      estado === 'Completado'
        ? 'linear-gradient(135deg, #00FF7F, #0080FF)'
        : estado === 'Viendo'
          ? 'linear-gradient(135deg, #FF0096, #00CCFF)'
          : 'linear-gradient(135deg, #FFD700, #FF8C00)',
    color: '#000',
    fontWeight: 'bold',
  }),
  getCardExtraSx: () => ({
    border: '1px solid rgba(255, 255, 255, 0.1)',
    '&:hover': {
      transform: 'translateY(-6px)',
      boxShadow: '0 12px 24px rgba(255, 215, 0, 0.35)',
    },
  }),
  getMetaLines: (item) => {
    const parts = [item.year, item.episodes ? `${item.episodes} episodios` : ''].filter(Boolean)
    return parts.length ? [parts.join(' • ')] : []
  },
}

export const gamesListConfig = {
  sectionId: 'games',
  catalog: 'games',
  title: 'Videojuegos',
  titleSx: { mb: 3, color: 'white', textShadow: '2px 2px 4px rgba(0,0,0,0.8)' },
  emptyLabel: 'juegos',
  allCompletedMessage: 'Ya completaste todos los juegos',
  activeGroups: [
    { status: 'Jugando', label: 'Jugando', color: '#a78bfa' },
    { status: 'Pendiente', label: 'Pendiente', color: '#fbbf24' },
  ],
  menuItems: [
    { status: 'Pendiente', label: 'Pendiente' },
    { status: 'Jugando', label: 'Jugando' },
    { status: 'Completado', label: 'Completado' },
  ],
  allowDelete: true,
  addLabel: 'Agregar juego',
  blankItem: {
    title: '',
    releaseYear: '',
    developer: '',
    duration: '',
    synopsis: '',
    image: '',
    Estado: 'Pendiente',
  },
  fields: [
    { name: 'title', label: 'Título', required: true },
    { name: 'developer', label: 'Desarrollador' },
    { name: 'releaseYear', label: 'Año' },
    { name: 'duration', label: 'Horas' },
    { name: 'synopsis', label: 'Sinopsis', multiline: true },
  ],
  cardStyle: 'solid',
  getCardBackground: (estado) => {
    switch (estado) {
      case 'Jugando':
        return 'linear-gradient(135deg, #a78bfa 0%, #7c3aed 100%)'
      case 'Pendiente':
        return 'linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%)'
      case 'Completado':
        return 'linear-gradient(135deg, #10b981 0%, #059669 100%)'
      default:
        return 'rgba(255, 255, 255, 0.9)'
    }
  },
  getMetaLines: (item) => {
    const line = [item.releaseYear, item.developer].filter(Boolean).join(' • ')
    const hours = item.duration ? `${item.duration} horas` : ''
    return [line, hours].filter(Boolean)
  },
}

export const booksListConfig = {
  sectionId: 'books',
  catalog: 'books',
  title: 'Libros',
  titleSx: { mb: 3, color: 'white', textShadow: '2px 2px 4px rgba(0,0,0,0.8)' },
  emptyLabel: 'libros',
  allCompletedMessage: 'Ya leíste todos los libros',
  activeGroups: [
    { status: 'Leyendo', label: 'Leyendo', color: '#60a5fa' },
    { status: 'Pendiente', label: 'Pendiente', color: '#fb923c' },
  ],
  menuItems: [
    { status: 'Pendiente', label: 'Pendiente' },
    { status: 'Leyendo', label: 'Leyendo' },
    { status: 'Leido', label: 'Leído' },
  ],
  allowDelete: true,
  addLabel: 'Agregar libro',
  blankItem: {
    title: '',
    author: '',
    releaseYear: '',
    pages: '',
    synopsis: '',
    image: '',
    Estado: 'Pendiente',
  },
  fields: [
    { name: 'title', label: 'Título', required: true },
    { name: 'author', label: 'Autor' },
    { name: 'releaseYear', label: 'Año' },
    { name: 'pages', label: 'Páginas' },
    { name: 'synopsis', label: 'Sinopsis', multiline: true },
  ],
  cardStyle: 'book',
  getCardBackground: (estado) => {
    switch (estado) {
      case 'Leyendo':
        return 'linear-gradient(135deg, #60a5fa 0%, #3b82f6 100%)'
      case 'Pendiente':
        return 'linear-gradient(135deg, #fb923c 0%, #f97316 100%)'
      case 'Leido':
        return 'linear-gradient(135deg, #34d399 0%, #10b981 100%)'
      default:
        return 'rgba(255, 255, 255, 0.9)'
    }
  },
  getMetaLines: (item) => {
    const details = [item.releaseYear, item.pages ? `${item.pages} pág.` : ''].filter(Boolean).join(' • ')
    return [item.author, details].filter(Boolean)
  },
}

export const animeListConfig = {
  sectionId: null,
  catalog: 'anime',
  title: 'Anime',
  titleSx: { mb: 3, fontWeight: 'bold', color: '#ff6b6b' },
  emptyLabel: 'animes',
  allCompletedMessage: 'Ya viste todo el anime',
  activeGroups: [
    { status: 'Viendo', label: 'Viendo', color: '#667eea' },
    { status: 'Pendiente', label: 'Pendiente', color: '#f5576c' },
  ],
  menuItems: [
    { status: 'Pendiente', label: 'Pendiente' },
    { status: 'Viendo', label: 'Viendo' },
    { status: 'Completado', label: 'Completado' },
  ],
  allowDelete: true,
  addLabel: 'Agregar anime',
  blankItem: {
    title: '',
    episodes: '',
    studio: '',
    year: '',
    image: '',
    Estado: 'Pendiente',
  },
  fields: [
    { name: 'title', label: 'Título', required: true },
    { name: 'studio', label: 'Estudio' },
    { name: 'year', label: 'Año' },
    { name: 'episodes', label: 'Episodios' },
  ],
  cardStyle: 'solid',
  getCardBackground: (estado) => {
    switch (estado) {
      case 'Viendo':
        return 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
      case 'Pendiente':
        return 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)'
      case 'Completado':
        return 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)'
      default:
        return 'rgba(255, 255, 255, 0.9)'
    }
  },
  getMetaLines: (item) => {
    const line = [item.studio, item.year].filter(Boolean).join(' • ')
    const episodes = item.episodes ? `${item.episodes} episodios` : ''
    return [line, episodes].filter(Boolean)
  },
}
