import * as client from '../http/client'
import type {
  ProfessorProfileDetails,
  ProfessorProfileUpdate,
  StudentProfileDetails,
  StudentProfileUpdate,
  UserProfileDetails,
  ProjectProposalInviteCandidate,
  UserRole,
} from '../../types/domain'
import type { UserService } from '../userService'
import { readAuthSession } from '../sessionStorage'

export const userService: UserService = {
  supportsExtendedProfileFields: true,

  async listInviteCandidates(signal?: AbortSignal): Promise<ProjectProposalInviteCandidate[]> {
    const data = await client.get<UserProfileDetails[]>('/users', signal)
    return data.map(({ role, profile }) => ({
      userId: String(profile.id),
      name: profile.name,
      role: role === 'STUDENT' ? 'student' : 'professor',
    }))
  },

  async getCurrentProfile(role: UserRole, signal?: AbortSignal): Promise<UserProfileDetails> {
    if (role === 'STUDENT') {
      const profile = await client.get<StudentProfileDetails['profile']>('/students', signal)
      const extras = await client.get<StudentProfileDetails['extras']>('/students/profile-extras', signal)
      return { role, profile, extras }
    }

    const profile = await client.get<ProfessorProfileDetails['profile']>('/professors', signal)
    const extras = await client.get<ProfessorProfileDetails['extras']>('/professors/profile-extras', signal)
    return { role, profile, extras }
  },

  async getProfileById(profileId: number, signal?: AbortSignal): Promise<UserProfileDetails> {
    const session = readAuthSession()
    if (!session) {
      throw new Error('Sessão não autenticada.')
    }

    // If viewing own profile, fetch current profile
    if (session.user.profile.id === profileId) {
      if (session.user.role === 'STUDENT') {
        const profile = await client.get<StudentProfileDetails['profile']>('/students', signal)
        const extras = await client.get<StudentProfileDetails['extras']>('/students/profile-extras', signal)
        return { role: 'STUDENT', profile, extras }
      }

      const profile = await client.get<ProfessorProfileDetails['profile']>('/professors', signal)
      const extras = await client.get<ProfessorProfileDetails['extras']>('/professors/profile-extras', signal)
      return { role: 'PROFESSOR', profile, extras }
    }

    // Try to fetch as student profile
    try {
      const response = await client.get<{ profile: StudentProfileDetails['profile']; extras: StudentProfileDetails['extras'] }>(
        `/profiles/students/${profileId}`,
        signal
      )
      return { role: 'STUDENT', profile: response.profile, extras: response.extras }
    } catch {
      // If not found as student, try professor
      try {
        const response = await client.get<{ profile: ProfessorProfileDetails['profile']; extras: ProfessorProfileDetails['extras'] }>(
          `/profiles/professors/${profileId}`,
          signal
        )
        return { role: 'PROFESSOR', profile: response.profile, extras: response.extras }
      } catch {
        throw new Error('Perfil não encontrado.')
      }
    }
  },

  async patchStudent(input: StudentProfileUpdate, signal?: AbortSignal): Promise<StudentProfileDetails> {
    const {
      email,
      lattesUrl,
      description,
      course,
      currentPeriod,
      ira,
      receiveNotifications,
    } = input.profile
    const profile = await client.patch<StudentProfileDetails['profile']>('/students', {
      email,
      lattesUrl,
      description,
      course,
      currentPeriod,
      ira,
      receiveNotifications,
    }, signal)
    
    const extras = await client.patch<StudentProfileDetails['extras']>('/students/profile-extras', {
      skills: input.extras.skills,
      interests: input.extras.interests,
    }, signal)
    
    return { role: 'STUDENT', profile, extras }
  },

  async patchProfessor(input: ProfessorProfileUpdate, signal?: AbortSignal): Promise<ProfessorProfileDetails> {
    const { email, lattesUrl, description, department } = input.profile
    const profile = await client.patch<ProfessorProfileDetails['profile']>('/professors', {
      email,
      lattesUrl,
      description,
      department,
    }, signal)
    
    const extras = await client.patch<ProfessorProfileDetails['extras']>('/professors/profile-extras', {
      researchAreas: input.extras.researchAreas,
      researchLines: input.extras.researchLines,
    }, signal)
    
    return { role: 'PROFESSOR', profile, extras }
  },
}
