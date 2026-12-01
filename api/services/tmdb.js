import axios from 'axios'

const tmdb = axios.create({
  baseURL: process.env.TMDB_BASE_URL || 'https://api.themoviedb.org/3',
  timeout: Number(process.env.TMDB_TIMEOUT_MS || 5000),
  headers: { Accept: 'application/json' }
})


// cache movieille
const cache = new Map()

const genreTtl = Number(process.env.TMDB_GENRE_TTL_MS || 24 * 60 * 60 * 1000)
const popularTtl = Number(process.env.TMDB_POPULAR_TTL_MS || 5 * 60 * 1000)
const searchTtl = Number(process.env.TMDB_SEARCH_TTL_MS || 5 * 60 * 1000)
const movieTtl = Number(process.env.TMDB_MOVIE_TTL_MS || 24 * 60 * 60 * 1000)


const maxCacheEntries = Number(process.env.TMDB_CACHE_MAX_ENTRIES || 500)

// cache vuoto fix
const evict = () => {
  const now = Date.now()
  for (const [key, entry] of cache) {
    if (now >= entry.expires) cache.delete(key)
  }
  while (cache.size >= maxCacheEntries) cache.delete(cache.keys().next().value)
}

const cached = (key, ttl, load) => {
  const entry = cache.get(key)
  if (entry && Date.now() < entry.expires) return entry.promise

  evict()
  const promise = load()
  cache.set(key, { expires: Date.now() + ttl, promise })
  promise.catch(() => cache.delete(key))
  return promise
}

const language = () => process.env.TMDB_LANGUAGE || 'fi-FI'

const toMovie = (movie) => ({
  id: movie.id,
  title: movie.title,
  overview: movie.overview,
  posterPath: movie.poster_path,
  releaseDate: movie.release_date,
  voteAverage: movie.vote_average,
  genreIds: movie.genre_ids ?? movie.genres?.map((genre) => genre.id) ?? []
})

// youtube trailer ensin, teaser vara
const pickTrailer = (videos = []) => {
  const youtube = videos.filter((video) => video.site === 'YouTube')
  const best = (type) => youtube.find((video) => video.type === type && video.official)
    ?? youtube.find((video) => video.type === type)
  return (best('Trailer') ?? best('Teaser'))?.key ?? null
}

const toPreview = (movie) => ({
  ...toMovie(movie),
  tagline: movie.tagline,
  runtime: movie.runtime,
  genres: movie.genres?.map((genre) => genre.name) ?? [],
  backdropPath: movie.backdrop_path,
  backdrops: (movie.images?.backdrops ?? []).slice(0, 6).map((image) => image.file_path),
  trailerKey: pickTrailer(movie.videos?.results)
})

const serviceError = (error) => {
  if (error.status) return error

  const wrapped = new Error('Elokuvapalvelu ei ole käytettävissä :(')
  wrapped.status = error.response ? 502 : 504
  return wrapped
}

const requireApiKey = () => {
  if (!process.env.TMDB_KEY) {
    const error = new Error('TMDB_KEY puuttuu')
    error.status = 503
    throw error
  }
  return process.env.TMDB_KEY
}

const slug = (value) =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[\s_]+/g, '-')

const badRequest = (message) => {
  const error = new Error(message)
  error.status = 400
  return error
}

// genre jutut

const fetchGenres = async (apiKey, lang) => {
  const { data } = await tmdb.get('/genre/movie/list', {
    params: { api_key: apiKey, language: lang }
  })
  return Array.isArray(data?.genres) ? data.genres : []
}

const loadGenres = (apiKey) =>
  cached('genres', genreTtl, async () => {
    const lang = language()
    const [local, english] = await Promise.all([
      fetchGenres(apiKey, lang),
      lang === 'en-US' ? [] : fetchGenres(apiKey, 'en-US')
    ])

    const lookup = new Map()
    const list = local.map((genre) => {
      lookup.set(String(genre.id), genre.id)
      lookup.set(slug(genre.name), genre.id)
      return { id: genre.id, name: genre.name }
    })
    english.forEach((genre) => lookup.set(slug(genre.name), genre.id))
    return { list, lookup }
  })

const parseCategories = (categories) => {
  const values = Array.isArray(categories) ? categories : String(categories ?? '').split(',')
  const names = values.map((value) => String(value).trim()).filter(Boolean)
  if (!names.length) throw badRequest('Anna vähintään yksi kategoria')
  return names
}

const resolveGenreIds = async (apiKey, categories) => {
  const { lookup } = await loadGenres(apiKey)
  const ids = []
  const unknown = []

  parseCategories(categories).forEach((name) => {
    const id = lookup.get(slug(name))
    if (id === undefined) unknown.push(name)
    else if (!ids.includes(id)) ids.push(id)
  })

  if (unknown.length) throw badRequest(`Tuntematon kategoria: ${unknown.join(', ')}`)
  return ids
}

// tmdb palauttaa max 500 sivua
const maxPages = 500

const toPage = (data, page, limit) => ({
  results: (Array.isArray(data?.results) ? data.results : []).slice(0, limit).map(toMovie),
  page,
  totalPages: Math.min(Number(data?.total_pages) || 1, maxPages)
})

const fetchPopular = (apiKey, page) =>
  cached(`popular:${language()}:${page}`, popularTtl, async () => {
    const { data } = await tmdb.get('/movie/popular', {
      params: { api_key: apiKey, language: language(), page }
    })
    return data
  })

// tmdb järjestää hakutulokset osuvuuden mukaan
const fetchSearch = (apiKey, query, page) =>
  cached(`search:${language()}:${query.toLowerCase()}:${page}`, searchTtl, async () => {
    const { data } = await tmdb.get('/search/movie', {
      params: {
        api_key: apiKey,
        language: language(),
        query,
        page,
        include_adult: false
      }
    })
    return data
  })

// Elokuvien haku näyttelijän nimellä
const fetchPeople = (apiKey, query) =>
  cached(`people:${language()}:${query.toLowerCase()}`, searchTtl, async () => {
    const { data } = await tmdb.get('/search/person', {
      params: {
        api_key: apiKey,
        language: language(),
        query,
        page: 1,
        include_adult: false
      }
    })
    return data
  })

const fetchPersonMovies = (apiKey, personId) =>
  cached(`person-movies:${language()}:${personId}`, searchTtl, async () => {
    const { data } = await tmdb.get(`/person/${personId}/movie_credits`, {
      params: {
        api_key: apiKey,
        language: language()
      }
    })
    return data
  })

const fetchMovieDetails = (apiKey, tmdbId) =>
  cached(`movie:${language()}:${tmdbId}`, movieTtl, async () => {
    const { data } = await tmdb.get(`/movie/${tmdbId}`, {
      params: { api_key: apiKey, language: language() }
    })
    return data
  })

const fetchMoviePreview = (apiKey, tmdbId) =>
  cached(`movie-preview:${language()}:${tmdbId}`, movieTtl, async () => {
    const { data } = await tmdb.get(`/movie/${tmdbId}`, {
      params: {
        api_key: apiKey,
        language: language(),
        append_to_response: 'videos,images',
        include_video_language: 'fi,en',
        include_image_language: 'fi,en,null'
      }
    })
    return data
  })

// piilotetaan vähän äänestetyt ja julkaisemattomat elokuvat
const sortGuards = (sortBy) => {
  if (sortBy === 'vote_average.desc') return { 'vote_count.gte': 200 }
  if (sortBy === 'primary_release_date.desc') {
    return { 'primary_release_date.lte': new Date().toISOString().slice(0, 10) }
  }
  return {}
}

const fetchDiscover = (apiKey, { genreIds, match, sortBy, page }) => {
  const genres = genreIds.join(match === 'and' ? ',' : '|')

  return cached(`discover:${language()}:${genres}:${sortBy}:${page}`, popularTtl, async () => {
    const params = {
      api_key: apiKey,
      language: language(),
      page,
      sort_by: sortBy,
      ...sortGuards(sortBy)
    }
    if (genres) params.with_genres = genres

    const { data } = await tmdb.get('/discover/movie', { params })
    return data
  })
}

const getPopularMovies = async (limit = 20, page = 1) => {
  const apiKey = requireApiKey()

  try {
    const data = await fetchPopular(apiKey, page)
    return toPage(data, page, limit)
  } catch (error) {
    throw serviceError(error)
  }
}

const getMovieGenres = async () => {
  const apiKey = requireApiKey()

  try {
    const { list } = await loadGenres(apiKey)
    return list
  } catch (error) {
    throw serviceError(error)
  }
}

const getMovieDetails = async (tmdbId) => {
  const apiKey = requireApiKey()

  try {
    const data = await fetchMovieDetails(apiKey, tmdbId)
    return toMovie(data)
  } catch (error) {
    throw serviceError(error)
  }
}

const getMoviePreview = async (tmdbId) => {
  const apiKey = requireApiKey()

  try {
    const data = await fetchMoviePreview(apiKey, tmdbId)
    return toPreview(data)
  } catch (error) {
    throw serviceError(error)
  }
}

const discoverOptions = (options = {}) => ({
  limit: 20,
  match: 'or',
  sortBy: 'popularity.desc',
  page: 1,
  ...options
})

const getMoviesByCategories = async (categories, options = {}) => {
  const apiKey = requireApiKey()
  const { limit, match, sortBy, page } = discoverOptions(options)

  try {
    const genreIds = await resolveGenreIds(apiKey, categories)
    const data = await fetchDiscover(apiKey, { genreIds, match, sortBy, page })
    return toPage(data, page, limit)
  } catch (error) {
    throw serviceError(error)
  }
}

const getMoviesSorted = async (options = {}) => {
  const apiKey = requireApiKey()
  const { limit, sortBy, page } = discoverOptions(options)

  try {
    const data = await fetchDiscover(apiKey, { genreIds: [], match: 'or', sortBy, page })
    return toPage(data, page, limit)
  } catch (error) {
    throw serviceError(error)
  }
}

// hakupalkin ehdotukset
const getMovieSuggestions = async (query, options = {}) => {
  const apiKey = requireApiKey()
  const { limit } = discoverOptions(options)
  const term = String(query ?? '').trim()

  if (!term) throw badRequest('Anna hakusana')

  try {
    const data = await fetchSearch(apiKey, term, 1)
    return {
      results: (Array.isArray(data?.results) ? data.results : [])
        .slice(0, limit)
        .map(toMovie)
    }
  } catch (error) {
    throw serviceError(error)
  }
}

const getMoviesBySearch = async (query, options = {}) => {
  const apiKey = requireApiKey()
  const { limit, page } = discoverOptions(options)
  const term = String(query ?? '').trim()

  if (!term) throw badRequest('Anna hakusana')

  try {
    const [movieData, peopleData] = await Promise.all([
      fetchSearch(apiKey, term, 1),
      fetchPeople(apiKey, term)
    ])

    const actors = (peopleData.results || [])
      .filter(person => person.known_for_department === 'Acting')
      .slice(0, 5)

    const actorMovieData = await Promise.all(
      actors.map(actor => fetchPersonMovies(apiKey, actor.id))
    )

    const actorMovies = actorMovieData.flatMap(data =>
      data.cast || []
    )

    const allMovies = [
      ...(movieData.results || []),
      ...actorMovies
    ]

    const uniqueMovies = [
      ...new Map(
        allMovies.map(movie => [movie.id, movie])
      ).values()
    ]

    uniqueMovies.sort(
      (a, b) => (b.popularity || 0) - (a.popularity || 0)
    )

    const totalPages = Math.max(
      1,
      Math.min(Math.ceil(uniqueMovies.length / limit), maxPages)
    )

    const start = (page - 1) * limit

    return {
      results: uniqueMovies
        .slice(start, start + limit)
        .map(toMovie),
      page,
      totalPages
    }

  } catch (error) {
    throw serviceError(error)
  }
}

export {
  getPopularMovies,
  getMovieGenres,
  getMoviesByCategories,
  getMoviesSorted,
  getMoviesBySearch,
  getMovieSuggestions,
  getMovieDetails,
  getMoviePreview
}
