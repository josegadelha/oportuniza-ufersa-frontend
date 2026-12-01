import * as client from '../http/client'
import { readAuthSession } from '../sessionStorage'
import type { ProposalInterestResponse, ProposalInterestStatus } from '../../types/domain'
import type { ProposalInterestService } from '../proposalInterestService'

export const proposalInterestService: ProposalInterestService = {
  async list(signal?: AbortSignal) {
    return client.get<ProposalInterestResponse[]>('/proposal-interests', signal)
  },

  async listByProposal(projectProposalId, signal?: AbortSignal) {
    return client.get<ProposalInterestResponse[]>(
      `/project-proposals/${projectProposalId}/interests`,
      signal,
    )
  },

  async createForProposal(projectProposalId, signal?: AbortSignal) {
    const session = readAuthSession()
    if (!session) throw new Error('Entre na plataforma para registrar interesse na proposta.')

    return client.post<ProposalInterestResponse>(
      `/project-proposals/${projectProposalId}/interests`,
      { userId: session.user.profile.id },
      signal,
    )
  },

  async updateStatus(interestId: number, status: ProposalInterestStatus, signal?: AbortSignal) {
    return client.patch<ProposalInterestResponse>(
      `/proposal-interests/${interestId}`,
      { status },
      signal,
    )
  },
}
