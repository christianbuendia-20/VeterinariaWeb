import axios from 'axios';

// ============================================================
//  Instancia base de Axios
// ============================================================
const api = axios.create({
  baseURL: 'http://localhost:8080/api',
  headers: { 'Content-Type': 'application/json' },
});

// Interceptor: muestra errores en consola durante desarrollo
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('[API Error]', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

export default api;
