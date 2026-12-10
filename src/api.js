import axios from 'axios'

const parseError = (data) => {
  if (typeof data.error === 'string') return data.error
  return data.error?.message || 'Pyyntö epäonnistui'
}

const client = axios.create({
  baseURL: '/api',
  timeout: 15000,
  withCredentials: true,
  // csrf token evästeestä
  xsrfCookieName: 'csrf_token',
  xsrfHeaderName: 'X-CSRF-Token',
  headers: { Accept: 'application/json' }
})

client.interceptors.response.use(
  (response) => response,
  (error) => {
    const wrapped = new Error(parseError(error.response?.data || {}))
    wrapped.status = error.response?.status
    return Promise.reject(wrapped)
  }
)

export async function api(path, options = {}) {
  const { body, ...config } = options
  const response = await client.request({ ...config, url: path, data: body })
  return response.data
}
