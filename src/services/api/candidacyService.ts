import * as client from '../http/client'
import type {
  CandidacyCreateRequest,
  CandidacyPatchRequest,
  CandidacyResponse,
  CandidacyUpdateRequest,
} from '../../types/domain'
import type { CandidacyService } from '../candidacyService'

export const candidacyService: CandidacyService = {
  async list(signal?: AbortSignal) {
    return client.get<CandidacyResponse[]>('/candidacies', signal)
  },

  async listByStudent(signal?: AbortSignal) {
    return client.get<CandidacyResponse[]>('/students/candidacies', signal)
  },

  async listByOpportunity(opportunityId: number, signal?: AbortSignal) {
    return client.get<CandidacyResponse[]>(`/opportunities/${opportunityId}/candidacies`, signal)
  },

  async getById(candidacyId: number, signal?: AbortSignal) {
    return client.get<CandidacyResponse>(`/candidacies/${candidacyId}`, signal)
  },

  async create(input: CandidacyCreateRequest, signal?: AbortSignal) {
    return client.post<CandidacyResponse>(
      `/opportunities/${input.opportunityId}/candidacies`,
      input,
      signal,
    )
  },

  async update(candidacyId: number, input: CandidacyUpdateRequest, signal?: AbortSignal) {
    return client.put<CandidacyResponse>(`/candidacies/${candidacyId}`, input, signal)
  },

  async patch(candidacyId: number, input: CandidacyPatchRequest, signal?: AbortSignal) {
    return client.patch<CandidacyResponse>(`/candidacies/${candidacyId}`, input, signal)
  },

  async remove(candidacyId: number, signal?: AbortSignal) {
    await client.del(`/candidacies/${candidacyId}`, signal)
  },
}
