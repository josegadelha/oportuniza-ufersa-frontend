/**
 * Legacy API exports for backward compatibility
 * All implementations now use the native fetch client
 * @deprecated Export individual services instead
 */
import * as client from '../http/client'

export { HttpError } from '../http/client'

// Re-export the client functions as before
export const api = {
  get: client.get,
  post: client.post,
  put: client.put,
  patch: client.patch,
  delete: client.del,
}

