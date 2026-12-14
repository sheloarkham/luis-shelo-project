const nightCard = 'linear-gradient(165deg, rgba(26, 22, 18, 0.94), rgba(8, 8, 10, 0.92))'
const brass = '#d4b483'
const stone = '#c8bfb2'

const statusChip = (estado, activeStatus) => ({
  mt: 0.75,
  height: 20,
  fontSize: '0.65rem',
  bgcolor: 'rgba(0, 0, 0, 0.55)',
  color: estado === activeStatus ? brass : stone,
  border: '1px solid rgba(212, 180, 131, 0.4)',
  fontWeight: 'bold',
})

export const seriesListConfig = {
  sectionId: 'series',
  catalog: 'series',
  title: 'Series',
  titleSx: { color: brass, fontWeight: 'bold', mb: 4, textAlign: 'center' },
  emptyLabel: 'series',
  allCompletedMessage: 'Ya viste todas las series',
  activeGroups: [
    { status: 'Viendo', label: 'Viendo', color: brass },
    { status: 'Pendiente', label: 'Pendiente', color: stone },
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
  titleColor: brass,
  menuButtonColor: brass,
  getCardBackground: () => nightCard,
  getChipSx: (estado) => statusChip(estado, 'Viendo'),
  getCardExtraSx: (item) => ({
    border: `1px solid ${item.Estado === 'Viendo' ? 'rgba(212, 180, 131, 0.55)' : 'rgba(212, 180, 131, 0.22)'}`,
    '&:hover': {
      transform: 'translateY(-6px)',
      boxShadow: '0 16px 32px rgba(0, 0, 0, 0.5)',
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
  titleSx: { mb: 3, color: brass, textShadow: '0 2px 12px rgba(0,0,0,0.8)' },
  emptyLabel: 'juegos',
  allCompletedMessage: 'Ya completaste todos los juegos',
  activeGroups: [
    { status: 'Jugando', label: 'Jugando', color: brass },
    { status: 'Pendiente', label: 'Pendiente', color: stone },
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
  getCardBackground: () => nightCard,
  getChipSx: (estado) => statusChip(estado, 'Jugando'),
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
  titleSx: { mb: 3, color: brass, textShadow: '0 2px 12px rgba(0,0,0,0.8)' },
  emptyLabel: 'libros',
  allCompletedMessage: 'Ya leíste todos los libros',
  activeGroups: [
    { status: 'Leyendo', label: 'Leyendo', color: brass },
    { status: 'Pendiente', label: 'Pendiente', color: stone },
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
  getCardBackground: () => nightCard,
  getChipSx: (estado) => statusChip(estado, 'Leyendo'),
  getMetaLines: (item) => {
    const details = [item.releaseYear, item.pages ? `${item.pages} pág.` : ''].filter(Boolean).join(' • ')
    return [item.author, details].filter(Boolean)
  },
}

export const animeListConfig = {
  sectionId: null,
  catalog: 'anime',
  title: 'Anime',
  titleSx: { mb: 3, fontWeight: 'bold', color: brass },
  emptyLabel: 'animes',
  allCompletedMessage: 'Ya viste todo el anime',
  activeGroups: [
    { status: 'Viendo', label: 'Viendo', color: brass },
    { status: 'Pendiente', label: 'Pendiente', color: stone },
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
  getCardBackground: () => nightCard,
  getChipSx: (estado) => statusChip(estado, 'Viendo'),
  getMetaLines: (item) => {
    const line = [item.studio, item.year].filter(Boolean).join(' • ')
    const episodes = item.episodes ? `${item.episodes} episodios` : ''
    return [line, episodes].filter(Boolean)
  },
}
