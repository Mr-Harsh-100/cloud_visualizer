import axios, { type AxiosRequestConfig, type AxiosResponse, type AxiosError } from 'axios';

const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3000';

// Create a configured Axios instance
export const axiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 15_000,
  headers: {
    'Content-Type': 'application/json',
  },
  // You can set default validateStatus or other configs here
  validateStatus: (status) => status >= 200 && status < 300,
});

// Optional: Add request interceptor for auth tokens
axiosInstance.interceptors.request.use(
  (config) => {
    // const token = localStorage.getItem('token');
    // if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

// Optional: Add response interceptor for global error handling
axiosInstance.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    console.error('API Error:', error.response?.status, error.message);
    return Promise.reject(error);
  }
);

// ─── Wrapper Functions ────────────────────────────────────────────────────────

/**
 * Standard GET request wrapper
 */
export async function axiosGet<T>(
  url: string,
  config?: AxiosRequestConfig
): Promise<AxiosResponse<T>> {
  return axiosInstance.get<T>(url, config);
}

/**
 * Standard POST request wrapper
 */
export async function axiosPost<T, D = unknown>(
  url: string,
  data?: D,
  config?: AxiosRequestConfig
): Promise<AxiosResponse<T>> {
  return axiosInstance.post<T>(url, data, config);
}

/**
 * Standard PUT request wrapper
 */
export async function axiosPut<T, D = unknown>(
  url: string,
  data?: D,
  config?: AxiosRequestConfig
): Promise<AxiosResponse<T>> {
  return axiosInstance.put<T>(url, data, config);
}

/**
 * Standard PATCH request wrapper
 */
export async function axiosPatch<T, D = unknown>(
  url: string,
  data?: D,
  config?: AxiosRequestConfig
): Promise<AxiosResponse<T>> {
  return axiosInstance.patch<T>(url, data, config);
}

/**
 * Standard DELETE request wrapper
 */
export async function axiosDelete<T>(
  url: string,
  config?: AxiosRequestConfig
): Promise<AxiosResponse<T>> {
  return axiosInstance.delete<T>(url, config);
}
