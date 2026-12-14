const fetchJson = async (url) => {
  const response = await fetch(url)
  if (!response.ok) throw new Error('No se pudo consultar la ficha')
  return response.json()
}

const stripHtml = (value) =>
  String(value || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim()

const lookupAnime = async (title) => {
  const response = await fetch('https://graphql.anilist.co', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      query: `query ($search: String) {
        Media(search: $search, type: ANIME) {
          title { romaji english }
          startDate { year }
          studios(isMain: true) { nodes { name } }
          averageScore
          episodes
          description
          coverImage { extraLarge large }
        }
      }`,
      variables: { search: title },
    }),
  })
  if (!response.ok) throw new Error('No se pudo consultar la ficha')

  const anime = (await response.json()).data?.Media
  if (!anime) return null

  return {
    title: anime.title?.english || anime.title?.romaji || title,
    image: anime.coverImage?.extraLarge || anime.coverImage?.large || '',
    year: anime.startDate?.year || '',
    creator: (anime.studios?.nodes || []).map((studio) => studio.name).join(', '),
    score: anime.averageScore ? `${(anime.averageScore / 10).toFixed(1)}/10` : '',
    extra: anime.episodes ? `${anime.episodes} episodios` : '',
    synopsis: stripHtml(anime.description).slice(0, 700),
    source: 'AniList',
  }
}

const lookupSeries = async (title) => {
  const shows = await fetchJson(
    `https://api.tvmaze.com/search/shows?q=${encodeURIComponent(title)}`
  )
  const show = shows[0]?.show
  if (!show) return null

  return {
    title: show.name,
    image: show.image?.original || show.image?.medium || '',
    year: show.premiered ? show.premiered.slice(0, 4) : '',
    creator: show.network?.name || show.webChannel?.name || '',
    score: show.rating?.average ? `${show.rating.average}/10` : '',
    extra: (show.genres || []).slice(0, 3).join(', '),
    synopsis: stripHtml(show.summary),
    source: 'TVMaze',
  }
}

const lookupBook = async (title) => {
  const data = await fetchJson(
    `https://openlibrary.org/search.json?title=${encodeURIComponent(title)}&limit=1`
  )
  const doc = data.docs?.[0]
  if (!doc) return null

  let synopsis = ''
  if (doc.key) {
    try {
      const work = await fetchJson(`https://openlibrary.org${doc.key}.json`)
      synopsis = typeof work.description === 'string' ? work.description : work.description?.value || ''
    } catch {
      synopsis = ''
    }
  }

  return {
    title: doc.title,
    image: doc.cover_i ? `https://covers.openlibrary.org/b/id/${doc.cover_i}-L.jpg` : '',
    year: doc.first_publish_year || '',
    creator: (doc.author_name || []).slice(0, 2).join(', '),
    score: '',
    extra: doc.number_of_pages_median ? `${doc.number_of_pages_median} pág.` : '',
    synopsis: synopsis.slice(0, 700),
    source: 'Open Library',
  }
}

export async function lookupCatalog(kind, title) {
  if (kind === 'anime') return lookupAnime(title)
  if (kind === 'series') return lookupSeries(title)
  if (kind === 'books') return lookupBook(title)
  return null
}
