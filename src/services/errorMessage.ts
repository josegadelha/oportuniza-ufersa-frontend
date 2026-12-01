import { HttpError } from './http/client'

export function getServiceErrorMessage(error: unknown, fallback: string) {
  if (error instanceof HttpError) {
    return error.message
  }

  if (error instanceof Error) {
    // Check for network errors from fetch
    if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
      return 'Não foi possível conectar ao servidor. Verifique sua conexão e tente novamente.'
    }
    return error.message
  }

  return fallback
}
