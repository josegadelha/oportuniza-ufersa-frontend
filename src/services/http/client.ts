import { SESSION_KEY } from '../sessionStorage'

const API_URL = import.meta.env.VITE_API_URL

interface FetchOptions {
  method?: string
  headers?: Record<string, string>
  body?: string
  signal?: AbortSignal
}

interface ResponseErrorDetails {
  detail?: string
  message?: string
  title?: string
}

export class HttpError extends Error {
  public readonly status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = 'HttpError'
    this.status = status
  }
}

export const AUTH_SESSION_EXPIRED_EVENT = 'oportuniza:auth-session-expired'

function validateApiUrl(): void {
  if (!API_URL) {
    throw new Error('A variável VITE_API_URL não foi configurada.')
  }
}

function getAuthToken(): string | null {
  try {
    const sessionJson = sessionStorage.getItem(SESSION_KEY)
    if (!sessionJson) return null
    const session = JSON.parse(sessionJson)
    return session?.accessToken ?? null
  } catch {
    return null
  }
}

function getAuthHeaders(): Record<string, string> {
  const headers: Record<string, string> = {}
  const token = getAuthToken()
  if (token) {
    headers.Authorization = `Bearer ${token}`
  }
  return headers
}

function getResponseMessage(payload: unknown): string | null {
  if (typeof payload !== 'object' || payload === null) return null

  const details = payload as ResponseErrorDetails
  const messages = [details.detail, details.message, details.title].filter(
    (m): m is string => typeof m === 'string',
  )
  return messages[0] ?? null
}

async function handleResponse<T>(response: Response, endpoint: string): Promise<T> {
  if (!response.ok) {
    let errorMessage = `HTTP ${response.status}: ${response.statusText}`
    let responseData: unknown

    try {
      if (response.status === 204 || response.headers.get('content-length') === '0') {
        responseData = null
      } else {
        const contentType = response.headers.get('content-type')
        if (contentType?.includes('application/json')) {
          responseData = await response.json()
        } else {
          responseData = await response.text()
        }
      }

      const serverMessage = getResponseMessage(responseData)
      if (serverMessage) {
        errorMessage = serverMessage
      }
    } catch {
      // If we can't parse the response, use the default message
    }

    const error = new HttpError(errorMessage, response.status)

    // Auto-logout on 401 or 403
    if (
      endpoint !== '/auth/login'
      && (response.status === 401 || response.status === 403)
      && typeof window !== 'undefined'
    ) {
      sessionStorage.removeItem(SESSION_KEY)
      window.dispatchEvent(new Event(AUTH_SESSION_EXPIRED_EVENT))
    }

    throw error
  }

  // Handle 204 No Content or empty responses
  if (response.status === 204 || response.headers.get('content-length') === '0') {
    return null as T
  }

  const contentType = response.headers.get('content-type')
  if (!contentType?.includes('application/json')) {
    return (await response.text()) as T
  }

  return response.json() as Promise<T>
}

export async function fetchJson<T>(
  endpoint: string,
  options: FetchOptions = {},
): Promise<T> {
  validateApiUrl()

  const url = `${API_URL}${endpoint}`
  const headers: Record<string, string> = {
    ...getAuthHeaders(),
    ...options.headers,
  }

  // Set Content-Type only if body is a string (JSON)
  if (options.body && typeof options.body === 'string') {
    headers['Content-Type'] = 'application/json'
  }

  const fetchOptions: RequestInit = {
    method: options.method,
    headers,
    body: options.body,
    signal: options.signal,
  }

  const response = await fetch(url, fetchOptions)
  return handleResponse<T>(response, endpoint)
}

export async function get<T>(endpoint: string, signal?: AbortSignal): Promise<T> {
  return fetchJson<T>(endpoint, { method: 'GET', signal })
}

export async function post<T>(
  endpoint: string,
  data?: unknown,
  signal?: AbortSignal,
): Promise<T> {
  return fetchJson<T>(endpoint, {
    method: 'POST',
    body: data ? JSON.stringify(data) : undefined,
    signal,
  })
}

export async function put<T>(
  endpoint: string,
  data?: unknown,
  signal?: AbortSignal,
): Promise<T> {
  return fetchJson<T>(endpoint, {
    method: 'PUT',
    body: data ? JSON.stringify(data) : undefined,
    signal,
  })
}

export async function patch<T>(
  endpoint: string,
  data?: unknown,
  signal?: AbortSignal,
): Promise<T> {
  return fetchJson<T>(endpoint, {
    method: 'PATCH',
    body: data ? JSON.stringify(data) : undefined,
    signal,
  })
}

export async function del<T>(
  endpoint: string,
  signal?: AbortSignal,
): Promise<T> {
  return fetchJson<T>(endpoint, { method: 'DELETE', signal })
}
