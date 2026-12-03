import type {StudentState} from '../types/careerOS.ts';

export const STUDENT_NAME_STORAGE_KEY = 'careeros_student_name';
const STUDENT_STATE_STORAGE_KEY = 'careeros_student_state_v1';

export function createEmptyStudentState(studentName = ''): StudentState {
  return {
    studentName,
    profileGender: 'unspecified',
    avatarChoice: 'female-lead',
    avatarCustomization: {
      hairstyle: 'long-straight',
      hairColor: 'espresso-dark',
      outfit: 'sage-studio-jacket',
    },
    educationLevel: '',
    fieldOfStudy: '',
    selectedCareerId: null,
    careerInterests: [],
    existingSkills: [],
    identifiedSkillGaps: [],
    assessmentAnswers: {},
    discoverOverallInsight: '',
    discoverRecommendations: [],
    roadmap: null,
    weeklyPlan: null,
    agentMessages: [],
    mentorChats: {},
    realityLabRuns: [],
    customRealityScenarios: [],
    generatedEpisodes: {},
    savedProjects: [],
    trackedOpportunities: [],
  };
}

export function loadStudentState(): StudentState {
  let legacyName = '';
  try {
    legacyName =
      window.localStorage.getItem(STUDENT_NAME_STORAGE_KEY)?.trim() ?? '';
  } catch {
    legacyName = '';
  }

  try {
    const raw = window.localStorage.getItem(STUDENT_STATE_STORAGE_KEY);
    if (!raw) {
      return createEmptyStudentState(legacyName);
    }
    const parsed = JSON.parse(raw) as Partial<StudentState>;
    const resolvedName =
      (typeof parsed.studentName === 'string' && parsed.studentName.trim()) ||
      legacyName;

    return {
      ...createEmptyStudentState(resolvedName),
      ...parsed,
      studentName: resolvedName,
      profileGender:
        parsed.profileGender === 'female' ||
        parsed.profileGender === 'male' ||
        parsed.profileGender === 'unspecified'
          ? parsed.profileGender
          : 'unspecified',
      avatarChoice:
        parsed.avatarChoice === 'female-lead' ||
        parsed.avatarChoice === 'male-lead' ||
        parsed.avatarChoice === 'neutral-studio'
          ? parsed.avatarChoice
          : 'female-lead',
      avatarCustomization:
        parsed.avatarCustomization &&
        typeof parsed.avatarCustomization === 'object' &&
        typeof parsed.avatarCustomization.hairstyle === 'string' &&
        typeof parsed.avatarCustomization.hairColor === 'string' &&
        typeof parsed.avatarCustomization.outfit === 'string'
          ? parsed.avatarCustomization
          : {
              hairstyle:
                parsed.profileGender === 'male' ||
                parsed.avatarChoice === 'male-lead'
                  ? 'short-textured'
                  : 'long-straight',
              hairColor:
                parsed.profileGender === 'male' ||
                parsed.avatarChoice === 'male-lead'
                  ? 'warm-chestnut'
                  : 'espresso-dark',
              outfit:
                parsed.profileGender === 'male' ||
                parsed.avatarChoice === 'male-lead'
                  ? 'terracotta-bomber'
                  : 'sage-studio-jacket',
            },
      careerInterests: Array.isArray(parsed.careerInterests)
        ? parsed.careerInterests
        : [],
      existingSkills: Array.isArray(parsed.existingSkills)
        ? parsed.existingSkills
        : [],
      identifiedSkillGaps: Array.isArray(parsed.identifiedSkillGaps)
        ? parsed.identifiedSkillGaps
        : [],
      assessmentAnswers:
        parsed.assessmentAnswers && typeof parsed.assessmentAnswers === 'object'
          ? parsed.assessmentAnswers
          : {},
      discoverRecommendations: Array.isArray(parsed.discoverRecommendations)
        ? parsed.discoverRecommendations
        : [],
      agentMessages: Array.isArray(parsed.agentMessages)
        ? parsed.agentMessages
        : [],
      mentorChats:
        parsed.mentorChats && typeof parsed.mentorChats === 'object'
          ? parsed.mentorChats
          : {},
      realityLabRuns: Array.isArray(parsed.realityLabRuns)
        ? parsed.realityLabRuns
        : [],
      customRealityScenarios: Array.isArray(parsed.customRealityScenarios)
        ? parsed.customRealityScenarios
        : [],
      generatedEpisodes:
        parsed.generatedEpisodes && typeof parsed.generatedEpisodes === 'object'
          ? parsed.generatedEpisodes
          : {},
      savedProjects: Array.isArray(parsed.savedProjects)
        ? parsed.savedProjects
        : [],
      trackedOpportunities: Array.isArray(parsed.trackedOpportunities)
        ? parsed.trackedOpportunities
        : [],
    };
  } catch {
    return createEmptyStudentState(legacyName);
  }
}

export function persistStudentState(state: StudentState): void {
  try {
    if (state.studentName.trim()) {
      window.localStorage.setItem(
        STUDENT_NAME_STORAGE_KEY,
        state.studentName.trim(),
      );
    } else {
      window.localStorage.removeItem(STUDENT_NAME_STORAGE_KEY);
    }
    window.localStorage.setItem(
      STUDENT_STATE_STORAGE_KEY,
      JSON.stringify(state),
    );
  } catch {
    // Ignore storage errors in restricted environments.
  }
}

export function clearStudentSession(): void {
  try {
    window.localStorage.removeItem(STUDENT_NAME_STORAGE_KEY);
    window.localStorage.removeItem(STUDENT_STATE_STORAGE_KEY);
  } catch {
    // Ignore storage errors in restricted environments.
  }
}
