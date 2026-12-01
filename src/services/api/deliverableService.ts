import type { DeliverableService } from '../deliverableService'
import * as client from '../http/client'
import type { DeliverableCreateRequest, DeliverablePatchRequest, DeliverableResponse } from '../../types/domain'

export const deliverableService: DeliverableService = {
  async list(signal?: AbortSignal) {
    return client.get<DeliverableResponse[]>('/deliverables', signal)
  },

  async listByProject(projectId, signal?: AbortSignal) {
    return client.get<DeliverableResponse[]>(`/projects/${projectId}/deliverables`, signal)
  },

  async createForProject(projectId, input: DeliverableCreateRequest, signal?: AbortSignal) {
    return client.post<DeliverableResponse>(`/projects/${projectId}/deliverables`, input, signal)
  },

  async patch(deliverableId, input: DeliverablePatchRequest, signal?: AbortSignal) {
    return client.patch<DeliverableResponse>(`/deliverables/${deliverableId}`, input, signal)
  },
}
