export type OfficialBlockId =
  | 'discover'
  | 'roadmap'
  | 'learn-and-upskill'
  | 'build-and-showcase'
  | 'opportunities'
  | 'professional-identity'
  | 'internships-and-jobs'
  | 'ai-career-agent';

export type InnovationId = 'career-reality-lab' | 'career-passport';

export type ActiveView = 'home' | OfficialBlockId | InnovationId;

export type StudentProfileGender = 'female' | 'male' | 'unspecified';
export type ProtagonistAvatarChoice =
  | 'female-lead'
  | 'male-lead'
  | 'neutral-studio';

export type AvatarHairstyleId =
  | 'long-straight'
  | 'ponytail'
  | 'shoulder-length'
  | 'braids'
  | 'buns'
  | 'short-textured'
  | 'side-parted'
  | 'spiky'
  | 'curly';

export type AvatarHairColorId =
  | 'espresso-dark'
  | 'warm-chestnut'
  | 'jet-black'
  | 'golden-blonde'
  | 'copper-auburn';

export type AvatarOutfitId =
  | 'sage-studio-jacket'
  | 'terracotta-bomber'
  | 'mustard-overshirt'
  | 'charcoal-blazer'
  | 'denim-hoodie';

export interface AvatarCustomization {
  hairstyle: AvatarHairstyleId;
  hairColor: AvatarHairColorId;
  outfit: AvatarOutfitId;
}

export type RealityDifficulty = 'Foundation' | 'Intermediate' | 'Advanced';

export interface OfficialBlockMeta {
  id: OfficialBlockId;
  number: string;
  officialName: string;
  shortNavLabel: string;
  purpose: string;
  status: 'active' | 'planned';
  accentColor: string;
}

export interface CareerMentor {
  name: string;
  roleTitle: string;
  voiceName: 'Puck' | 'Charon' | 'Kore' | 'Fenrir' | 'Zephyr';
  voiceStyle: string;
  greeting: string;
  persona: string;
  sampleQuestions: string[];
}

export interface StorySlideFrame {
  id: string;
  sceneNumber: number;
  environment: string;
  cameraNote: string;
  speaker: string;
  captionPreview: string;
  statusNote: string;
  conceptImage?: string;
  conceptImageAlt?: string;
}

export interface StoryEpisodeScene {
  sceneNumber: number;
  sceneTitle: string;
  environment: string;
  narration: string;
  dialogue: Array<{
    speaker: string;
    line: string;
    emotion: string;
  }>;
  characterActions: string;
  cameraDirection: string;
  audioAndMusicCue: string;
  sfxCue: string;
  subtitleText: string;
  startSeconds: number;
  endSeconds: number;
  veoClipPrompt: string;
}

export interface GeneratedStoryEpisode {
  careerId: string;
  careerTitle: string;
  mentorName: string;
  episodeTitle: string;
  openingHook: string;
  protagonistProfile: string;
  moralTakeaway: string;
  generatedAt: string;
  scenes: StoryEpisodeScene[];
}

export interface GeneratedVoiceTrack {
  audioDataUrl: string;
  mimeType: string;
  studentVoice: string;
  mentorVoice: string;
  generatedAt: string;
}

export interface RenderedVideoClip {
  sceneNumber: number;
  videoUrl: string;
  mimeType: string;
  durationSeconds: number;
  source: 'veo-omni' | 'imported-flow';
  renderedAt: string;
}

export interface GeneratedMusicTrack {
  audioDataUrl: string;
  mimeType: string;
  generatedAt: string;
}

export interface CareerProfile {
  id: string;
  title: string;
  stream: string;
  tagline: string;
  summary: string;
  mentor: CareerMentor;
  readGuide: {
    responsibilities: string[];
    typicalWorkday: Array<{time: string; activity: string}>;
    tools: string[];
    skills: string[];
    qualifications: string[];
    progression: string[];
    challenges: string[];
    beginnerSteps: string[];
  };
  watchSpec: {
    episodeTitle: string;
    aspectRatio: '9:16';
    visualStyle: string;
    protagonistRole: string;
    environments: string[];
    captionLanguage: string;
  };
  slides: StorySlideFrame[];
}

export interface AptitudeQuestion {
  id: string;
  prompt: string;
  options: Array<{value: string; label: string}>;
}

export interface DiscoverRecommendation {
  careerId: string;
  careerTitle: string;
  whyItFits: string;
  strengthsMatched: string[];
  skillGapsToClose: string[];
  firstStep: string;
}

export interface DiscoverRecommendationResult {
  overallInsight: string;
  recommendations: DiscoverRecommendation[];
}

export interface RoadmapMilestone {
  id: string;
  horizon: 'short-term' | 'long-term';
  title: string;
  timeframe: string;
  description: string;
  whyItMatters: string;
  completed: boolean;
  completedAt?: string;
}

export interface SavedRoadmap {
  careerId: string;
  careerTitle: string;
  timeframe: string;
  generatedAt: string;
  rationale: string;
  prioritySkills: string[];
  qualificationsAndCertifications: string[];
  alternativePathways: string[];
  milestones: RoadmapMilestone[];
}

export interface RoadmapGenerationResult {
  rationale: string;
  prioritySkills: string[];
  qualificationsAndCertifications: string[];
  alternativePathways: string[];
  shortTermMilestones: Array<{
    title: string;
    timeframe: string;
    description: string;
    whyItMatters: string;
  }>;
  longTermMilestones: Array<{
    title: string;
    timeframe: string;
    description: string;
    whyItMatters: string;
  }>;
}

export interface WeeklyActionItem {
  id: string;
  dayRange: string;
  title: string;
  buildingBlock: string;
  estimatedMinutes: number;
  whyRecommended: string;
  completed: boolean;
}

export interface SavedWeeklyPlan {
  generatedAt: string;
  weekTheme: string;
  summary: string;
  actions: WeeklyActionItem[];
}

export interface WeeklyActionPlanResult {
  weekTheme: string;
  summary: string;
  actions: Array<{
    dayRange: string;
    title: string;
    buildingBlock: string;
    estimatedMinutes: number;
    whyRecommended: string;
  }>;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
  whyRecommended?: string;
  suggestedNextAction?: string;
  referencedBlocks?: string[];
}

export interface AgentReplyResult {
  reply: string;
  whyRecommended: string;
  suggestedNextAction: string;
  referencedBlocks: string[];
  identifiedSkillGaps: string[];
}

export interface RealityDecisionOption {
  id: string;
  title: string;
  detail: string;
  tradeoff: string;
  consequence: string;
}

export interface RealityStage {
  id: string;
  stageTitle: string;
  situation: string;
  options: RealityDecisionOption[];
}

export interface RealityScenario {
  id: string;
  careerId: string;
  careerTitle: string;
  title: string;
  difficulty: RealityDifficulty;
  skillArea: string;
  brief: string;
  problemStatement: string;
  source?: 'library' | 'gemini-generated';
  stages: RealityStage[];
}

export interface RealityLabFeedbackResult {
  summary: string;
  demonstratedSkills: string[];
  strengthsObserved: string[];
  growthAreas: string[];
  improvementSuggestions: string[];
  recommendedNextStep: string;
}

export interface SavedRealityLabRun {
  id: string;
  scenarioId: string;
  scenarioTitle: string;
  careerId: string;
  careerTitle: string;
  difficulty: RealityDifficulty;
  skillArea: string;
  completedAt: string;
  decisions: Array<{
    stage: string;
    choiceTitle: string;
    tradeoff: string;
    outcome: string;
  }>;
  feedback?: RealityLabFeedbackResult;
}

export interface SavedProjectIdea {
  id: string;
  title: string;
  careerTitle: string;
  notes: string;
  createdAt: string;
}

export interface TrackedOpportunity {
  id: string;
  title: string;
  category: string;
  note: string;
  createdAt: string;
}

export interface StudentState {
  studentName: string;
  profileGender: StudentProfileGender;
  avatarChoice: ProtagonistAvatarChoice;
  avatarCustomization: AvatarCustomization;
  educationLevel: string;
  fieldOfStudy: string;
  selectedCareerId: string | null;
  careerInterests: string[];
  existingSkills: string[];
  identifiedSkillGaps: string[];
  assessmentAnswers: Record<string, string>;
  discoverOverallInsight: string;
  discoverRecommendations: DiscoverRecommendation[];
  roadmap: SavedRoadmap | null;
  weeklyPlan: SavedWeeklyPlan | null;
  agentMessages: ChatMessage[];
  mentorChats: Record<string, ChatMessage[]>;
  realityLabRuns: SavedRealityLabRun[];
  customRealityScenarios: RealityScenario[];
  generatedEpisodes: Record<string, GeneratedStoryEpisode>;
  savedProjects: SavedProjectIdea[];
  trackedOpportunities: TrackedOpportunity[];
}
