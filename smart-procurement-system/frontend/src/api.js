import axios from 'axios'

export const TOKEN_KEY = 'procura_token'
export const USER_KEY = 'procura_user'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8080/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 5000,
})

api.interceptors.request.use(config => {
  const token = localStorage.getItem(TOKEN_KEY)
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

const createResourceApi = resource => ({
  list: () => api.get(`/${resource}`).then(r => r.data),
  get: id => api.get(`/${resource}/${id}`).then(r => r.data),
  create: payload => api.post(`/${resource}`, payload).then(r => r.data),
  update: (id, payload) => api.put(`/${resource}/${id}`, payload).then(r => r.data),
  remove: id => api.delete(`/${resource}/${id}`),
})

export const authApi = {
  login: payload => api.post('/auth/login', payload).then(r => r.data),
  signup: payload => api.post('/auth/signup', payload).then(r => r.data),
  me: () => api.get('/auth/me').then(r => r.data),
  roles: () => api.get('/auth/roles').then(r => r.data),
}

export const ordersApi = createResourceApi('purchase-orders')
export const suppliersApi = createResourceApi('suppliers')
export const requisitionsApi = createResourceApi('requisitions')
export const usersApi = createResourceApi('users')

export default api
