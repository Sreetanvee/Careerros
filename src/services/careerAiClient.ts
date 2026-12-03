import type {
  AgentReplyResult,
  ChatMessage,
  DiscoverRecommendationResult,
  GeneratedMusicTrack,
  GeneratedStoryEpisode,
  GeneratedVoiceTrack,
  RealityDifficulty,
  RealityLabFeedbackResult,
  RealityScenario,
  RenderedVideoClip,
  RoadmapGenerationResult,
  StudentState,
  WeeklyActionPlanResult,
} from '../types/careerOS.ts';
import {getCareerById} from '../data/careers.ts';

export class CareerAiError extends Error {
  status: number;
  code: string;
  retryable: boolean;

  constructor(
    message: string,
    status = 500,
    code = 'REQUEST_FAILED',
    retryable = true,
  ) {
    super(message);
    this.name = 'CareerAiError';
    this.status = status;
    this.code = code;
    this.retryable = retryable;
  }
}

export function buildStudentContextPayload(state: StudentState) {
  const selectedCareer = state.selectedCareerId
    ? getCareerById(state.selectedCareerId)
    : undefined;

  const roadmapSummary = state.roadmap
    ? {
        targetCareerTitle: state.roadmap.careerTitle,
        completedMilestones: state.roadmap.milestones
          .filter((m) => m.completed)
          .map((m) => m.title),
        pendingMilestones: state.roadmap.milestones
          .filter((m) => !m.completed)
          .map((m) => m.title),
      }
    : null;

  return {
    studentName: state.studentName,
    educationLevel: state.educationLevel,
    fieldOfStudy: state.fieldOfStudy,
    selectedCareerId: state.selectedCareerId,
    selectedCareerTitle: selectedCareer?.title ?? null,
    careerInterests: state.careerInterests,
    existingSkills: state.existingSkills,
    identifiedSkillGaps: state.identifiedSkillGaps,
    assessmentSummary: state.assessmentAnswers,
    roadmapSummary,
    weeklyPlanCompletedCount: state.weeklyPlan
      ? state.weeklyPlan.actions.filter((a) => a.completed).length
      : 0,
    weeklyPlanTotalCount: state.weeklyPlan
      ? state.weeklyPlan.actions.length
      : 0,
    realityLabResults: state.realityLabRuns.map((run) => ({
      scenarioTitle: run.scenarioTitle,
      careerTitle: run.careerTitle,
      choicesSummary: run.decisions.map((d) => d.choiceTitle).join(' -> '),
      demonstratedSkills: run.feedback?.demonstratedSkills ?? [],
    })),
    savedProjectsCount: state.savedProjects.length,
    trackedOpportunitiesCount: state.trackedOpportunities.length,
    recentRecommendations: state.discoverRecommendations.map(
      (r) => `${r.careerTitle}: ${r.whyItFits}`,
    ),
  };
}

async function postJson<T>(url: string, payload: unknown): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify(payload),
    });
  } catch {
    throw new CareerAiError(
      'Unable to reach the NextPath server. Check your connection and try again.',
      0,
      'NETWORK_ERROR',
      true,
    );
  }

  let data: Record<string, unknown> = {};
  try {
    data = (await response.json()) as Record<string, unknown>;
  } catch {
    // Non-JSON error body
  }

  if (!response.ok) {
    throw new CareerAiError(
      typeof data.error === 'string'
        ? data.error
        : `Request failed with status ${response.status}.`,
      response.status,
      typeof data.code === 'string' ? data.code : 'HTTP_ERROR',
      typeof data.retryable === 'boolean'
        ? data.retryable
        : response.status >= 500 || response.status === 429,
    );
  }

  return data as T;
}

export async function checkAiHealth(): Promise<{
  ok: boolean;
  configured: boolean;
  model: string;
}> {
  const response = await fetch('/api/ai/health');
  if (!response.ok) {
    throw new CareerAiError(
      'Unable to verify Gemini server status.',
      response.status,
      'HEALTH_CHECK_FAILED',
      true,
    );
  }
  return (await response.json()) as {
    ok: boolean;
    configured: boolean;
    model: string;
  };
}

export async function askCareerAgent(params: {
  state: StudentState;
  message: string;
  history: ChatMessage[];
}): Promise<AgentReplyResult> {
  return postJson<AgentReplyResult>('/api/ai/agent', {
    studentContext: buildStudentContextPayload(params.state),
    message: params.message,
    history: params.history.map((m) => ({role: m.role, content: m.content})),
  });
}

export async function requestDiscoverRecommendations(params: {
  state: StudentState;
  assessmentAnswers: Record<string, string>;
  availableCareers: Array<{id: string; title: string; summary: string}>;
}): Promise<DiscoverRecommendationResult> {
  return postJson<DiscoverRecommendationResult>('/api/ai/discover-recommend', {
    studentContext: buildStudentContextPayload(params.state),
    assessmentAnswers: params.assessmentAnswers,
    availableCareers: params.availableCareers,
  });
}

export async function requestCareerRoadmap(params: {
  state: StudentState;
  targetCareerTitle: string;
  targetCareerDescription: string;
  timeframe: string;
}): Promise<RoadmapGenerationResult> {
  return postJson<RoadmapGenerationResult>('/api/ai/roadmap', {
    studentContext: buildStudentContextPayload(params.state),
    targetCareerTitle: params.targetCareerTitle,
    targetCareerDescription: params.targetCareerDescription,
    timeframe: params.timeframe,
  });
}

export async function requestWeeklyActionPlan(params: {
  state: StudentState;
  focusNote?: string;
}): Promise<WeeklyActionPlanResult> {
  return postJson<WeeklyActionPlanResult>('/api/ai/weekly-plan', {
    studentContext: buildStudentContextPayload(params.state),
    focusNote: params.focusNote,
  });
}

export async function askCareerMentor(params: {
  state: StudentState;
  mentorName: string;
  mentorRole: string;
  careerTitle: string;
  mentorPersona: string;
  message: string;
  history: ChatMessage[];
}): Promise<{reply: string}> {
  return postJson<{reply: string}>('/api/ai/mentor', {
    studentContext: buildStudentContextPayload(params.state),
    mentorName: params.mentorName,
    mentorRole: params.mentorRole,
    careerTitle: params.careerTitle,
    mentorPersona: params.mentorPersona,
    message: params.message,
    history: params.history.map((m) => ({role: m.role, content: m.content})),
  });
}

export async function requestRealityLabFeedback(params: {
  state: StudentState;
  scenarioTitle: string;
  careerTitle: string;
  decisions: Array<{
    stage: string;
    choiceTitle: string;
    tradeoff?: string;
    outcome: string;
  }>;
}): Promise<RealityLabFeedbackResult> {
  return postJson<RealityLabFeedbackResult>('/api/ai/reality-feedback', {
    studentContext: buildStudentContextPayload(params.state),
    scenarioTitle: params.scenarioTitle,
    careerTitle: params.careerTitle,
    decisions: params.decisions,
  });
}

export async function requestGenerateRealityScenario(params: {
  state: StudentState;
  careerId: string;
  careerTitle: string;
  difficulty: RealityDifficulty;
  skillFocus?: string;
}): Promise<RealityScenario> {
  return postJson<RealityScenario>('/api/ai/reality-generate', {
    studentContext: buildStudentContextPayload(params.state),
    careerId: params.careerId,
    careerTitle: params.careerTitle,
    difficulty: params.difficulty,
    skillFocus: params.skillFocus,
  });
}

export async function requestGenerateStoryScript(params: {
  state: StudentState;
  careerId: string;
  careerTitle: string;
  mentorName: string;
  mentorRole: string;
  mentorGreeting: string;
  protagonistDescription: string;
  mentorAppearance?: string;
}): Promise<GeneratedStoryEpisode> {
  return postJson<GeneratedStoryEpisode>('/api/ai/story-script', {
    studentContext: buildStudentContextPayload(params.state),
    careerId: params.careerId,
    careerTitle: params.careerTitle,
    mentorName: params.mentorName,
    mentorRole: params.mentorRole,
    mentorGreeting: params.mentorGreeting,
    protagonistDescription: params.protagonistDescription,
    mentorAppearance: params.mentorAppearance,
  });
}

export async function requestGenerateStoryVoice(params: {
  studentName: string;
  mentorName: string;
  studentVoiceName: string;
  mentorVoiceName: string;
  dialogueLines: Array<{
    speaker: 'student' | 'mentor';
    text: string;
    emotion?: string;
  }>;
}): Promise<GeneratedVoiceTrack> {
  return postJson<GeneratedVoiceTrack>('/api/ai/story-voice', params);
}

export async function requestGenerateStoryVideoClip(params: {
  careerId: string;
  sceneNumber: number;
  veoClipPrompt: string;
  protagonistDescription: string;
  mentorAppearance?: string;
  dialogueSummary?: string;
  narration?: string;
  sfxCue?: string;
  musicCue?: string;
  studentRefImage?: string;
  mentorRefImage?: string;
  durationSeconds?: number;
}): Promise<RenderedVideoClip> {
  return postJson<RenderedVideoClip>('/api/ai/story-video-clip', params);
}

export async function requestGenerateStoryMusic(params: {
  careerTitle: string;
  moodCue: string;
}): Promise<GeneratedMusicTrack> {
  return postJson<GeneratedMusicTrack>('/api/ai/story-music', params);
}
