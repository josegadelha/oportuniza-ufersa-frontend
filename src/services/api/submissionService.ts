import type { SubmissionService } from '../submissionService'
import * as client from '../http/client'
import type { SubmissionResponse, SubmissionVersionResponse } from '../../types/domain'

export const submissionService: SubmissionService = {
  async list(signal?: AbortSignal) {
    return client.get<SubmissionResponse[]>('/submissions', signal)
  },

  async listByDeliverable(deliverableId, signal?: AbortSignal) {
    return client.get<SubmissionResponse[]>(`/deliverables/${deliverableId}/submissions`, signal)
  },

  async versions(submissionId, signal?: AbortSignal) {
    return client.get<SubmissionVersionResponse[]>(`/submissions/${submissionId}/versions`, signal)
  },

  async submit(deliverableId, filePath, signal?: AbortSignal) {
    return client.post<SubmissionResponse>(
      `/deliverables/${deliverableId}/submissions`,
      { filePath },
      signal,
    )
  },

  async review(submissionId, status, feedback, signal?: AbortSignal) {
    return client.patch<SubmissionResponse>(
      `/submissions/${submissionId}/review`,
      { status, feedback: feedback?.trim() || null },
      signal,
    )
  },
}
