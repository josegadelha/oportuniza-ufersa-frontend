import * as client from '../http/client'
import type { ProjectResponse } from '../../types/domain'
import type { ProjectService } from '../projectService'

export const projectService: ProjectService = {
  async list(signal?: AbortSignal) {
    return client.get<ProjectResponse[]>('/projects', signal)
  },
}
