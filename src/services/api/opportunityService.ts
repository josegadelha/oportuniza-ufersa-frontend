import * as client from '../http/client'
import type {
  OpportunityCreateRequest,
  OpportunityPatchRequest,
  OpportunityResponse,
  OpportunityUpdateRequest,
} from '../../types/domain'
import type { OpportunityService } from '../opportunityService'

export const opportunityService: OpportunityService = {
  async list(signal?: AbortSignal) {
    return client.get<OpportunityResponse[]>('/opportunities', signal)
  },

  async listByProfessor(signal?: AbortSignal) {
    return client.get<OpportunityResponse[]>('/professors/opportunities', signal)
  },

  async getById(opportunityId, signal?: AbortSignal) {
    return client.get<OpportunityResponse>(`/opportunities/${opportunityId}`, signal)
  },

  async create(input: OpportunityCreateRequest, signal?: AbortSignal) {
    return client.post<OpportunityResponse>('/professors/opportunities', input, signal)
  },

  async update(opportunityId: number, input: OpportunityUpdateRequest, signal?: AbortSignal) {
    return client.put<OpportunityResponse>(`/opportunities/${opportunityId}`, input, signal)
  },

  async patch(opportunityId: number, input: OpportunityPatchRequest, signal?: AbortSignal) {
    return client.patch<OpportunityResponse>(`/opportunities/${opportunityId}`, input, signal)
  },

  async remove(opportunityId: number, signal?: AbortSignal) {
    await client.del(`/opportunities/${opportunityId}`, signal)
  },
}
