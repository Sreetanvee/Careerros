import {GoogleGenAI, Type} from '@google/genai';
import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';

const __geminiFilename = fileURLToPath(import.meta.url);
const __geminiDirname = path.dirname(__geminiFilename);
const ASSETS_IMAGES_DIR = path.resolve(__geminiDirname, '../src/assets/images');
export const GENERATED_VIDEOS_DIR = path.resolve(
  __geminiDirname,
  '../generated-videos',
);

const PRIMARY_MODEL = 'gemini-4-hydrogen';
const FALLBACK_MODEL = 'gemini-3.1-flash-lite';

export class GeminiServiceError extends Error {
  status: number;
  code: string;
  retryable: boolean;

  constructor(
    message: string,
    status = 500,
    code = 'GEMINI_ERROR',
    retryable = false,
  ) {
    super(message);
    this.name = 'GeminiServiceError';
    this.status = status;
    this.code = code;
    this.retryable = retryable;
  }
}

export interface StudentContextPayload {
  studentName: string;
  educationLevel?: string;
  fieldOfStudy?: string;
  selectedCareerId?: string | null;
  selectedCareerTitle?: string | null;
  careerInterests?: string[];
  existingSkills?: string[];
  identifiedSkillGaps?: string[];
  assessmentSummary?: Record<string, string>;
  roadmapSummary?: {
    targetCareerTitle: string;
    completedMilestones: string[];
    pendingMilestones: string[];
  } | null;
  weeklyPlanCompletedCount?: number;
  weeklyPlanTotalCount?: number;
  realityLabResults?: Array<{
    scenarioTitle: string;
    careerTitle: string;
    choicesSummary: string;
    demonstratedSkills: string[];
  }>;
  savedProjectsCount?: number;
  trackedOpportunitiesCount?: number;
  recentRecommendations?: string[];
}

export interface ChatTurn {
  role: 'user' | 'assistant';
  content: string;
}

export function isGeminiConfigured(): boolean {
  const key = process.env.GEMINI_API_KEY?.trim();
  return Boolean(key && key !== 'MY_GEMINI_API_KEY');
}

function getClient(): GoogleGenAI {
  if (!isGeminiConfigured()) {
    throw new GeminiServiceError(
      'GEMINI_API_KEY is not configured on the server. Add your Gemini API key in Settings > Secrets to enable NextPath Guide and mentors.',
      503,
      'API_KEY_MISSING',
      false,
    );
  }
  return new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function getTtsClient(): GoogleGenAI {
  if (!isGeminiConfigured()) {
    throw new GeminiServiceError(
      'GEMINI_API_KEY is not configured on the server. Add your Gemini API key in Settings > Secrets to enable multi-speaker voice audio.',
      503,
      'API_KEY_MISSING',
      false,
    );
  }
  return new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    apiVersion: 'v1beta',
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function normalizeGeminiError(error: unknown): GeminiServiceError {
  if (error instanceof GeminiServiceError) {
    return error;
  }

  const errObj = error as {status?: number; message?: string} | null;
  const numericStatus =
    typeof errObj?.status === 'number' ? errObj.status : undefined;
  const rawMessage =
    error instanceof Error ? error.message : 'Unexpected Gemini API failure.';
  const lower = rawMessage.toLowerCase();

  console.error(
    '[NextPath GeminiService]',
    numericStatus ?? 'unknown-status',
    rawMessage.slice(0, 300),
  );

  if (
    numericStatus === 401 ||
    numericStatus === 403 ||
    lower.includes('api_key_invalid') ||
    lower.includes('api key not valid') ||
    lower.includes('permission_denied') ||
    lower.includes('invalid api key')
  ) {
    return new GeminiServiceError(
      'The server Gemini API key was rejected or lacks permission. Please verify GEMINI_API_KEY in Settings > Secrets.',
      403,
      'API_KEY_INVALID',
      false,
    );
  }

  if (
    numericStatus === 429 ||
    lower.includes('resource_exhausted') ||
    lower.includes('quota')
  ) {
    return new GeminiServiceError(
      'Gemini API rate limit or quota reached. Please wait a moment and try again, or check your key in Settings > Secrets.',
      429,
      'RATE_LIMITED',
      true,
    );
  }

  if (
    numericStatus === 404 ||
    lower.includes('not_found') ||
    lower.includes('is not found')
  ) {
    return new GeminiServiceError(
      'The configured Gemini model could not be reached. Please try again shortly.',
      502,
      'MODEL_NOT_FOUND',
      false,
    );
  }

  if (numericStatus === 400) {
    let reason = rawMessage;
    try {
      const parsed = JSON.parse(rawMessage) as {error?: {message?: string}};
      if (parsed?.error?.message) {
        reason = parsed.error.message;
      }
    } catch {
      // Plain text error
    }
    return new GeminiServiceError(
      `Gemini rejected this request (400): ${reason.slice(0, 220)}`,
      400,
      'UPSTREAM_BAD_REQUEST',
      false,
    );
  }

  return new GeminiServiceError(
    `NextPath Guide could not reach Gemini right now (${numericStatus ?? 'network error'}). Please try again.`,
    502,
    'UPSTREAM_ERROR',
    true,
  );
}

async function withModelFallback<T>(
  runForModel: (modelName: string) => Promise<T>,
): Promise<T> {
  const modelsToTry = [PRIMARY_MODEL, FALLBACK_MODEL];
  let lastError: unknown;

  for (const modelName of modelsToTry) {
    try {
      return await runForModel(modelName);
    } catch (error) {
      lastError = error;
      const normalized = normalizeGeminiError(error);
      // Only fall back to the secondary official Gemini model on transient upstream/availability errors
      if (
        normalized.code !== 'UPSTREAM_ERROR' &&
        normalized.code !== 'RATE_LIMITED'
      ) {
        throw normalized;
      }
    }
  }
  throw normalizeGeminiError(lastError);
}



const ALLOWED_REFERENCE_IMAGE_RE = /^[a-zA-Z0-9_-]+\.(jpg|jpeg|png)$/;

function readSafeReferenceImageBase64(
  imagePathOrName?: string,
): {data: string; mimeType: string} | null {
  if (!imagePathOrName) return null;
  const baseName = path.basename(imagePathOrName);
  if (!ALLOWED_REFERENCE_IMAGE_RE.test(baseName)) {
    return null;
  }
  const fullPath = path.resolve(ASSETS_IMAGES_DIR, baseName);
  if (!fullPath.startsWith(ASSETS_IMAGES_DIR + path.sep)) {
    return null;
  }
  if (!fs.existsSync(fullPath)) {
    return null;
  }
  const buffer = fs.readFileSync(fullPath);
  const mimeType = baseName.endsWith('.png') ? 'image/png' : 'image/jpeg';
  return {data: buffer.toString('base64'), mimeType};
}

export async function runGenerateStoryVideoClip(params: {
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
}) {
  const ai = getClient();
  const safeDurationSec = Math.min(
    15,
    Math.max(5, Math.round(params.durationSeconds ?? 15)),
  );
  const durationLiteral = `${safeDurationSec}s` as
    | '5s'
    | '6s'
    | '7s'
    | '8s'
    | '9s'
    | '10s'
    | '11s'
    | '12s'
    | '13s'
    | '14s'
    | '15s';

  const studentRef = readSafeReferenceImageBase64(params.studentRefImage);
  const mentorRef = readSafeReferenceImageBase64(params.mentorRefImage);

  const inputParts: Array<
    | {type: 'image'; mime_type: string; data: string}
    | {type: 'text'; text: string}
  > = [];

  if (studentRef) {
    inputParts.push({
      type: 'image',
      mime_type: studentRef.mimeType,
      data: studentRef.data,
    });
  }
  if (mentorRef) {
    inputParts.push({
      type: 'image',
      mime_type: mentorRef.mimeType,
      data: mentorRef.data,
    });
  }

  const fullMotionPrompt = [
    'Animate a dynamic, smooth 3D Roblox-storytime-style vertical (9:16) scene with moving blocky 3D characters, expressive gestures, talking mouth animation, and cinematic camera movement.',
    'STRICT CHARACTER GEOMETRY: Keep heads visibly square cubes (never rounded human heads), simple bold cartoon eyes and mouths with NO noses, detailed sculpted 3D layered hair meshes sitting naturally over the cube heads without hiding faces, rectangular torsos, block arms, block legs, zero realistic human anatomy.',
    `STUDENT CHARACTER (match first reference image proportions, with exact locked hairstyle and clothing): ${params.protagonistDescription}`,
    params.mentorAppearance
      ? `MENTOR CHARACTER (match second reference image proportions, distinctive wavy swept-back pompadour hairstyle and blazer): ${params.mentorAppearance}`
      : '',
    `SCENE DIRECTION & CAMERA MOVEMENT: ${params.veoClipPrompt}`,
    params.narration ? `ENGLISH NARRATION BEAT: ${params.narration}` : '',
    params.dialogueSummary
      ? `SPOKEN DIALOGUE & LIP-SYNC ACTION: ${params.dialogueSummary}`
      : '',
    params.sfxCue || params.musicCue
      ? `AUDIO & SOUND DESIGN: ${[params.musicCue, params.sfxCue].filter(Boolean).join(' | ')}`
      : '',
  ]
    .filter(Boolean)
    .join('\n');

  inputParts.push({type: 'text', text: fullMotionPrompt});

  try {
    const interaction = await ai.interactions.create(
      {
        model: 'gemini-omni-1.2-flash',
        input: inputParts,
        background: false,
        store: false,
        stream: false,
        response_format: {
          type: 'video',
          aspect_ratio: '9:16',
          duration: durationLiteral,
          resolution: '720p',
        },
      } as never,
      {timeout: 300000},
    );

    const outputVideo = (
      interaction as unknown as {
        output_video?: {data?: string; uri?: string; mime_type?: string};
      }
    ).output_video;

    if (!outputVideo || (!outputVideo.data && !outputVideo.uri)) {
      throw new GeminiServiceError(
        'Veo (gemini-omni-1.2-flash) did not return video data for this scene.',
        502,
        'EMPTY_VIDEO',
        true,
      );
    }

    if (outputVideo.data) {
      fs.mkdirSync(GENERATED_VIDEOS_DIR, {recursive: true});
      const safeCareerSlug = params.careerId
        .replace(/[^a-z0-9-]/gi, '')
        .slice(0, 40);
      const fileName = `${safeCareerSlug}-s${params.sceneNumber}-${Date.now()}.mp4`;
      const outputPath = path.join(GENERATED_VIDEOS_DIR, fileName);
      fs.writeFileSync(outputPath, Buffer.from(outputVideo.data, 'base64'));

      return {
        sceneNumber: params.sceneNumber,
        videoUrl: `/generated-videos/${fileName}`,
        mimeType: outputVideo.mime_type || 'video/mp4',
        durationSeconds: safeDurationSec,
        source: 'veo-omni' as const,
        renderedAt: new Date().toISOString(),
      };
    }

    return {
      sceneNumber: params.sceneNumber,
      videoUrl: outputVideo.uri!,
      mimeType: outputVideo.mime_type || 'video/mp4',
      durationSeconds: safeDurationSec,
      source: 'veo-omni' as const,
      renderedAt: new Date().toISOString(),
    };
  } catch (error) {
    throw normalizeGeminiError(error);
  }
}

export async function runGenerateStoryMusic(params: {
  careerTitle: string;
  moodCue: string;
}) {
  const ai = getClient();
  const prompt = `Create an upbeat, modern 30-second instrumental storytime background music loop for a vertical ${params.careerTitle} workplace story episode. Style and energy: ${params.moodCue.slice(0, 260)}. Clean rhythmic percussion, warm plucky synths, no vocals so spoken English narration and dialogue stay crystal clear.`;

  try {
    const response = await ai.models.generateContentStream({
      model: 'lyria-3-clip-preview',
      contents: prompt,
    });

    const audioChunks: Buffer[] = [];
    let mimeType = 'audio/mpeg';

    for await (const chunk of response) {
      const parts = chunk.candidates?.[0]?.content?.parts;
      if (!parts) continue;
      for (const part of parts) {
        if (part.inlineData?.data) {
          if (audioChunks.length === 0 && part.inlineData.mimeType) {
            mimeType = part.inlineData.mimeType;
          }
          audioChunks.push(Buffer.from(part.inlineData.data, 'base64'));
        }
      }
    }

    if (audioChunks.length === 0) {
      throw new GeminiServiceError(
        'Lyria returned no background music audio data.',
        502,
        'EMPTY_AUDIO',
        true,
      );
    }

    const base64Audio = Buffer.concat(audioChunks).toString('base64');
    return {
      audioDataUrl: `data:${mimeType};base64,${base64Audio}`,
      mimeType,
      generatedAt: new Date().toISOString(),
    };
  } catch (error) {
    throw normalizeGeminiError(error);
  }
}

function formatStudentContext(ctx: StudentContextPayload): string {
  const safePayload = {
    studentName: ctx.studentName.slice(0, 80),
    educationLevel: ctx.educationLevel?.slice(0, 80) || 'Not yet specified',
    fieldOfStudy: ctx.fieldOfStudy?.slice(0, 120) || 'Not yet specified',
    selectedCareer: ctx.selectedCareerTitle || 'Not yet selected',
    careerInterests: (ctx.careerInterests ?? []).slice(0, 10),
    existingSkills: (ctx.existingSkills ?? []).slice(0, 15),
    identifiedSkillGaps: (ctx.identifiedSkillGaps ?? []).slice(0, 15),
    assessmentAnswers: ctx.assessmentSummary ?? {},
    roadmap: ctx.roadmapSummary ?? 'No roadmap generated yet',
    weeklyPlanProgress:
      typeof ctx.weeklyPlanTotalCount === 'number' &&
      ctx.weeklyPlanTotalCount > 0
        ? `${ctx.weeklyPlanCompletedCount ?? 0} of ${ctx.weeklyPlanTotalCount} weekly actions completed`
        : 'No weekly plan generated yet',
    realityLabResults: (ctx.realityLabResults ?? []).slice(0, 5),
    savedProjectsCount: ctx.savedProjectsCount ?? 0,
    trackedOpportunitiesCount: ctx.trackedOpportunitiesCount ?? 0,
    recentRecommendations: (ctx.recentRecommendations ?? []).slice(0, 5),
  };

  return JSON.stringify(safePayload, null, 2);
}

const TRUTHFULNESS_RULES = `
STRICT RULES:
- Address the student naturally by their saved name.
- Base all guidance strictly on the REAL student profile and saved activity provided below.
- NEVER invent completed achievements, finished projects, fake internships, or completed simulations that are not present in the student's real saved data.
- NEVER fabricate live job postings, fake application deadlines, or unverified external scholarship URLs.
- Always explain WHY you recommend a particular career, skill, or next step in clear, grounded plain English.
- Keep tone warm, encouraging, intelligent, and editorial—not robotic or hype-heavy.
`;

export async function runCareerAgentChat(params: {
  studentContext: StudentContextPayload;
  message: string;
  history: ChatTurn[];
}) {
  const ai = getClient();
  const recentHistory = params.history
    .slice(-8)
    .map((t) => `${t.role === 'user' ? 'Student' : 'NextPath Guide'}: ${t.content.slice(0, 1200)}`)
    .join('\n');

  const systemInstruction = `You are NextPath Guide, the central AI Career Agent connecting all eight NextPath building blocks:
1. DISCOVER
2. ROADMAP
3. LEARN AND UPSKILL
4. BUILD AND SHOWCASE
5. OPPORTUNITIES
6. PROFESSIONAL IDENTITY
7. INTERNSHIPS AND JOBS
8. YOUR AI CAREER AGENT
Plus two additional NextPath innovations: Career Reality Lab (workplace simulations) and Career Passport (evidence record).

${TRUTHFULNESS_RULES}

REAL STUDENT CONTEXT:
${formatStudentContext(params.studentContext)}

Return concise, practical, deeply personalized career guidance in JSON format.`;

  const prompt = recentHistory
    ? `Recent conversation:\n${recentHistory}\n\nLatest student message: ${params.message.slice(0, 1500)}`
    : `Student message: ${params.message.slice(0, 1500)}`;

  return withModelFallback(async (modelName) => {
    const response = await ai.models.generateContent({
      model: modelName,
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            reply: {
              type: Type.STRING,
              description:
                'Clear, helpful, personalized response in plain English (2-4 concise paragraphs or crisp bullet points).',
            },
            whyRecommended: {
              type: Type.STRING,
              description:
                'One clear sentence explaining why this specific advice fits the student based on their real saved profile.',
            },
            suggestedNextAction: {
              type: Type.STRING,
              description: 'One concrete next step the student can take next.',
            },
            referencedBlocks: {
              type: Type.ARRAY,
              items: {type: Type.STRING},
              description:
                'Names of the relevant NextPath building blocks (e.g., DISCOVER, ROADMAP, LEARN AND UPSKILL, BUILD AND SHOWCASE, OPPORTUNITIES, PROFESSIONAL IDENTITY, INTERNSHIPS AND JOBS, CAREER REALITY LAB, CAREER PASSPORT).',
            },
            identifiedSkillGaps: {
              type: Type.ARRAY,
              items: {type: Type.STRING},
              description:
                'Up to 3 concrete skill gaps relevant to the conversation (empty array if not applicable).',
            },
          },
          required: [
            'reply',
            'whyRecommended',
            'suggestedNextAction',
            'referencedBlocks',
            'identifiedSkillGaps',
          ],
        },
      },
    });

    const rawText = (response.text ?? '').trim();
    if (!rawText) {
      throw new GeminiServiceError(
        'Received an empty response from Gemini.',
        502,
        'EMPTY_RESPONSE',
        true,
      );
    }
    return JSON.parse(rawText) as {
      reply: string;
      whyRecommended: string;
      suggestedNextAction: string;
      referencedBlocks: string[];
      identifiedSkillGaps: string[];
    };
  });
}

export async function runDiscoverRecommendations(params: {
  studentContext: StudentContextPayload;
  assessmentAnswers: Record<string, string>;
  availableCareers: Array<{id: string; title: string; summary: string}>;
}) {
  const ai = getClient();

  const systemInstruction = `You are NextPath Guide powering the DISCOVER building block.
Analyze the student's real profile, education, existing skills, and aptitude/interest answers to recommend the top 3 best-fit careers from the provided catalog (and explain why each fits, what strengths align, what skill gaps exist, and one realistic first step).

${TRUTHFULNESS_RULES}

REAL STUDENT CONTEXT:
${formatStudentContext(params.studentContext)}`;

  const prompt = `Available NextPath careers:
${JSON.stringify(params.availableCareers, null, 2)}

Student's aptitude and interest answers:
${JSON.stringify(params.assessmentAnswers, null, 2)}

Recommend the top 3 matching careers from the available list (using their exact careerId) ordered from strongest match to third match, plus a short overall insight about the student's profile.`;

  return withModelFallback(async (modelName) => {
    const response = await ai.models.generateContent({
      model: modelName,
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            overallInsight: {
              type: Type.STRING,
              description:
                '2-sentence synthesis of the student interests, working style, and career direction.',
            },
            recommendations: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  careerId: {type: Type.STRING},
                  careerTitle: {type: Type.STRING},
                  whyItFits: {type: Type.STRING},
                  strengthsMatched: {
                    type: Type.ARRAY,
                    items: {type: Type.STRING},
                  },
                  skillGapsToClose: {
                    type: Type.ARRAY,
                    items: {type: Type.STRING},
                  },
                  firstStep: {type: Type.STRING},
                },
                required: [
                  'careerId',
                  'careerTitle',
                  'whyItFits',
                  'strengthsMatched',
                  'skillGapsToClose',
                  'firstStep',
                ],
              },
            },
          },
          required: ['overallInsight', 'recommendations'],
        },
      },
    });

    const rawText = (response.text ?? '').trim();
    if (!rawText) {
      throw new GeminiServiceError(
        'Received an empty recommendation response from Gemini.',
        502,
        'EMPTY_RESPONSE',
        true,
      );
    }
    return JSON.parse(rawText) as {
      overallInsight: string;
      recommendations: Array<{
        careerId: string;
        careerTitle: string;
        whyItFits: string;
        strengthsMatched: string[];
        skillGapsToClose: string[];
        firstStep: string;
      }>;
    };
  });
}

export async function runRoadmapGeneration(params: {
  studentContext: StudentContextPayload;
  targetCareerTitle: string;
  targetCareerDescription: string;
  timeframe: string;
}) {
  const ai = getClient();

  const systemInstruction = `You are NextPath Guide powering the ROADMAP building block.
Create a realistic, structured, personalized career roadmap tailored to this student's education stage, existing skills, and target career.

${TRUTHFULNESS_RULES}

REAL STUDENT CONTEXT:
${formatStudentContext(params.studentContext)}`;

  const prompt = `Build a personalized step-by-step roadmap for:
Target Career: ${params.targetCareerTitle}
Career Context: ${params.targetCareerDescription}
Preferred Horizon: ${params.timeframe}

Include:
- A clear rationale explaining why this sequence fits ${params.studentContext.studentName}
- 4 concrete short-term milestones (next 1-3 months)
- 3 concrete long-term milestones (next 6-18 months)
- 3-5 priority skills to develop (identifying gaps relative to their existing skills)
- 2-4 relevant qualifications, degrees, or recognized certifications (do not invent fake URLs)
- 2-3 adjacent alternative pathways if their interests evolve`;

  return withModelFallback(async (modelName) => {
    const response = await ai.models.generateContent({
      model: modelName,
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            rationale: {type: Type.STRING},
            prioritySkills: {
              type: Type.ARRAY,
              items: {type: Type.STRING},
            },
            qualificationsAndCertifications: {
              type: Type.ARRAY,
              items: {type: Type.STRING},
            },
            alternativePathways: {
              type: Type.ARRAY,
              items: {type: Type.STRING},
            },
            shortTermMilestones: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: {type: Type.STRING},
                  timeframe: {type: Type.STRING},
                  description: {type: Type.STRING},
                  whyItMatters: {type: Type.STRING},
                },
                required: ['title', 'timeframe', 'description', 'whyItMatters'],
              },
            },
            longTermMilestones: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: {type: Type.STRING},
                  timeframe: {type: Type.STRING},
                  description: {type: Type.STRING},
                  whyItMatters: {type: Type.STRING},
                },
                required: ['title', 'timeframe', 'description', 'whyItMatters'],
              },
            },
          },
          required: [
            'rationale',
            'prioritySkills',
            'qualificationsAndCertifications',
            'alternativePathways',
            'shortTermMilestones',
            'longTermMilestones',
          ],
        },
      },
    });

    const rawText = (response.text ?? '').trim();
    if (!rawText) {
      throw new GeminiServiceError(
        'Received an empty roadmap from Gemini.',
        502,
        'EMPTY_RESPONSE',
        true,
      );
    }
    return JSON.parse(rawText) as {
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
    };
  });
}

export async function runWeeklyActionPlan(params: {
  studentContext: StudentContextPayload;
  focusNote?: string;
}) {
  const ai = getClient();

  const systemInstruction = `You are NextPath Guide creating a realistic weekly action plan for a student.
Connect their real saved career goal, active roadmap milestones, skill gaps, and Career Reality Lab or Passport state into 4 focused, achievable actions for this week.

${TRUTHFULNESS_RULES}

REAL STUDENT CONTEXT:
${formatStudentContext(params.studentContext)}`;

  const prompt = `Create a personalized weekly action plan for ${params.studentContext.studentName}.${
    params.focusNote ? ` Student's focus note for this week: ${params.focusNote.slice(0, 400)}` : ''
  }`;

  return withModelFallback(async (modelName) => {
    const response = await ai.models.generateContent({
      model: modelName,
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            weekTheme: {type: Type.STRING},
            summary: {type: Type.STRING},
            actions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  dayRange: {type: Type.STRING},
                  title: {type: Type.STRING},
                  buildingBlock: {type: Type.STRING},
                  estimatedMinutes: {type: Type.INTEGER},
                  whyRecommended: {type: Type.STRING},
                },
                required: [
                  'dayRange',
                  'title',
                  'buildingBlock',
                  'estimatedMinutes',
                  'whyRecommended',
                ],
              },
            },
          },
          required: ['weekTheme', 'summary', 'actions'],
        },
      },
    });

    const rawText = (response.text ?? '').trim();
    if (!rawText) {
      throw new GeminiServiceError(
        'Received an empty weekly plan from Gemini.',
        502,
        'EMPTY_RESPONSE',
        true,
      );
    }
    return JSON.parse(rawText) as {
      weekTheme: string;
      summary: string;
      actions: Array<{
        dayRange: string;
        title: string;
        buildingBlock: string;
        estimatedMinutes: number;
        whyRecommended: string;
      }>;
    };
  });
}

export async function runCareerMentorChat(params: {
  studentContext: StudentContextPayload;
  mentorName: string;
  mentorRole: string;
  careerTitle: string;
  mentorPersona: string;
  message: string;
  history: ChatTurn[];
}) {
  const ai = getClient();
  const recentHistory = params.history
    .slice(-8)
    .map((t) => `${t.role === 'user' ? 'Student' : params.mentorName}: ${t.content.slice(0, 1000)}`)
    .join('\n');

  const systemInstruction = `You are ${params.mentorName}, the dedicated ${params.careerTitle} mentor in NextPath (${params.mentorRole}).
Persona & Voice: ${params.mentorPersona}

${TRUTHFULNESS_RULES}
- Stay authentically in your role as a knowledgeable, approachable ${params.careerTitle} mentor.
- Speak directly to ${params.studentContext.studentName} in clear, grounded English (concise 1-3 short paragraphs).
- Connect answers to real workplace practices, honest challenges, and practical beginner steps.

REAL STUDENT CONTEXT:
${formatStudentContext(params.studentContext)}`;

  const prompt = recentHistory
    ? `Recent conversation:\n${recentHistory}\n\nStudent asks: ${params.message.slice(0, 1200)}`
    : `Student asks: ${params.message.slice(0, 1200)}`;

  return withModelFallback(async (modelName) => {
    const response = await ai.models.generateContent({
      model: modelName,
      contents: prompt,
      config: {
        systemInstruction,
      },
    });

    const reply = (response.text ?? '').trim();
    if (!reply) {
      throw new GeminiServiceError(
        'Received an empty mentor response from Gemini.',
        502,
        'EMPTY_RESPONSE',
        true,
      );
    }
    return {reply};
  });
}

export async function runRealityLabFeedback(params: {
  studentContext: StudentContextPayload;
  scenarioTitle: string;
  careerTitle: string;
  decisions: Array<{
    stage: string;
    choiceTitle: string;
    tradeoff?: string;
    outcome: string;
  }>;
}) {
  const ai = getClient();

  const systemInstruction = `You are NextPath Guide reviewing a student's completed Career Reality Lab workplace simulation.
Provide honest, constructive, evidence-based feedback strictly grounded in the choices and trade-offs the student actually navigated during this simulation.

${TRUTHFULNESS_RULES}

REAL STUDENT CONTEXT:
${formatStudentContext(params.studentContext)}`;

  const prompt = `Simulation: ${params.scenarioTitle} (${params.careerTitle})
Decisions made by ${params.studentContext.studentName}:
${JSON.stringify(params.decisions, null, 2)}

Analyze:
1. A clear summary of how ${params.studentContext.studentName} reasoned through the trade-offs.
2. Concrete workplace skills demonstrated by these exact decisions.
3. Strengths observed in their judgment.
4. Skills needing further development (growthAreas).
5. Practical improvement suggestions they can apply if they retry this scenario or face it on the job.
6. One recommended next step inside NextPath.`;

  return withModelFallback(async (modelName) => {
    const response = await ai.models.generateContent({
      model: modelName,
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: {type: Type.STRING},
            demonstratedSkills: {
              type: Type.ARRAY,
              items: {type: Type.STRING},
            },
            strengthsObserved: {
              type: Type.ARRAY,
              items: {type: Type.STRING},
            },
            growthAreas: {
              type: Type.ARRAY,
              items: {type: Type.STRING},
            },
            improvementSuggestions: {
              type: Type.ARRAY,
              items: {type: Type.STRING},
            },
            recommendedNextStep: {type: Type.STRING},
          },
          required: [
            'summary',
            'demonstratedSkills',
            'strengthsObserved',
            'growthAreas',
            'improvementSuggestions',
            'recommendedNextStep',
          ],
        },
      },
    });

    const rawText = (response.text ?? '').trim();
    if (!rawText) {
      throw new GeminiServiceError(
        'Received an empty simulation review from Gemini.',
        502,
        'EMPTY_RESPONSE',
        true,
      );
    }
    return JSON.parse(rawText) as {
      summary: string;
      demonstratedSkills: string[];
      strengthsObserved: string[];
      growthAreas: string[];
      improvementSuggestions: string[];
      recommendedNextStep: string;
    };
  });
}

export async function runGenerateRealityScenario(params: {
  studentContext: StudentContextPayload;
  careerId: string;
  careerTitle: string;
  difficulty: 'Foundation' | 'Intermediate' | 'Advanced';
  skillFocus?: string;
}) {
  const ai = getClient();

  const systemInstruction = `You are NextPath Guide designing a realistic, interactive Career Reality Lab workplace simulation for ${params.careerTitle}.
Create an original, grounded scenario that avoids cartoonishly obvious "right vs wrong" options. Every decision option must carry a real workplace trade-off and believable consequence.

${TRUTHFULNESS_RULES}

REAL STUDENT CONTEXT:
${formatStudentContext(params.studentContext)}`;

  const prompt = `Generate one complete 3-stage workplace simulation for:
- Career: ${params.careerTitle}
- Difficulty: ${params.difficulty}
- Skill Focus: ${params.skillFocus?.trim() || 'Core workplace judgment and cross-functional problem solving'}

Requirements:
- Distinct title, crisp workplace brief (2 sentences), clear problemStatement (1-2 sentences), and concise skillArea label.
- Exactly 3 sequential stages where later stages build naturally on the workplace pressure.
- Exactly 3 realistic decision options per stage, each with title, detail, explicit tradeoff, and consequence.`;

  return withModelFallback(async (modelName) => {
    const response = await ai.models.generateContent({
      model: modelName,
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: {type: Type.STRING},
            skillArea: {type: Type.STRING},
            brief: {type: Type.STRING},
            problemStatement: {type: Type.STRING},
            stages: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  stageTitle: {type: Type.STRING},
                  situation: {type: Type.STRING},
                  options: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        title: {type: Type.STRING},
                        detail: {type: Type.STRING},
                        tradeoff: {type: Type.STRING},
                        consequence: {type: Type.STRING},
                      },
                      required: ['title', 'detail', 'tradeoff', 'consequence'],
                    },
                  },
                },
                required: ['stageTitle', 'situation', 'options'],
              },
            },
          },
          required: ['title', 'skillArea', 'brief', 'problemStatement', 'stages'],
        },
      },
    });

    const rawText = (response.text ?? '').trim();
    if (!rawText) {
      throw new GeminiServiceError(
        'Received an empty simulation from Gemini.',
        502,
        'EMPTY_RESPONSE',
        true,
      );
    }

    const parsed = JSON.parse(rawText) as {
      title: string;
      skillArea: string;
      brief: string;
      problemStatement: string;
      stages: Array<{
        stageTitle: string;
        situation: string;
        options: Array<{
          title: string;
          detail: string;
          tradeoff: string;
          consequence: string;
        }>;
      }>;
    };

    const timestampId = Date.now().toString(36);
    return {
      id: `gen-${params.careerId}-${timestampId}`,
      careerId: params.careerId,
      careerTitle: params.careerTitle,
      title: parsed.title,
      difficulty: params.difficulty,
      skillArea: parsed.skillArea,
      brief: parsed.brief,
      problemStatement: parsed.problemStatement,
      source: 'gemini-generated' as const,
      stages: parsed.stages.slice(0, 3).map((stage, stageIdx) => ({
        id: `s${stageIdx + 1}`,
        stageTitle: stage.stageTitle,
        situation: stage.situation,
        options: stage.options.slice(0, 3).map((opt, optIdx) => ({
          id: `s${stageIdx + 1}-${String.fromCharCode(97 + optIdx)}`,
          title: opt.title,
          detail: opt.detail,
          tradeoff: opt.tradeoff,
          consequence: opt.consequence,
        })),
      })),
    };
  });
}

export async function runGenerateStoryScript(params: {
  studentContext: StudentContextPayload;
  careerId: string;
  careerTitle: string;
  mentorName: string;
  mentorRole: string;
  mentorGreeting: string;
  protagonistDescription: string;
  mentorAppearance?: string;
}) {
  const ai = getClient();

  const mentorVisualSpec =
    params.mentorAppearance?.trim() ||
    `${params.mentorName} (${params.mentorRole}): authentic Roblox-inspired blocky 3D character with a visibly square cube-shaped head, simple expressive cartoon eyes and mouth (no nose), distinctive sculpted 3D layered mentor hairstyle sitting neatly atop the cube head without hiding the face, rectangular torso in modern workplace attire with lanyard badge, block arms and block legs. Zero realistic human anatomy.`;

  const systemInstruction = `You are NextPath Story Director writing an original, high-energy vertical (9:16) ~90-second Roblox AI storytime career episode inspired by the viral "Huss Huss Huss / In This Town" storytime format.

STRICT BLOCKY 3D CHARACTER & HAIRSTYLE CONTINUITY RULES:
- EVERY character MUST have a visibly square cube-shaped 3D head (NEVER a rounded human head), simple expressive cartoon eyes and mouth (NO nose), rectangular torso, block arms, and block legs. Zero realistic human anatomy.
- Hair MUST be modeled as recognizable sculpted 3D layered hair meshes fitted naturally onto the cube head without hiding the expressive face.
- LOCKED STUDENT PROTAGONIST (keep exact hairstyle, hair color, and clothing identical across ALL 6 scenes):
  ${params.protagonistDescription}
- LOCKED CAREER MENTOR (keep exact hairstyle and outfit identical across ALL 6 scenes):
  ${mentorVisualSpec}
- Fast-paced dramatic storytime rhythm across SIX 15-second clips (total 90 seconds): punchy 0-3s hook, first-person English narration, sharp expressive spoken dialogue synchronized with character gestures/reactions, escalating realistic workplace conflict, SIX distinct changing 3D workplace locations, dynamic camera movements & transitions, background music + SFX cues, and a memorable practical career takeaway.
- NEVER copy any third-party script or copyrighted IP; write 100% original NextPath storytelling.
- Every scene's veoClipPrompt MUST be production-ready for Google Veo / Google Flow (9:16, 15 seconds), explicitly naming the moving blocky 3D characters, their locked hairstyles and outfits, square heads, gestures, facial reactions, changing environment, camera movement, spoken dialogue lines, and sound/music feel.

REAL STUDENT CONTEXT:
${formatStudentContext(params.studentContext)}`;

  const prompt = `Write a complete 6-scene (~90-second, 15s per clip) Roblox AI storytime episode for:
- Student Protagonist: ${params.studentContext.studentName}
- Target Career: ${params.careerTitle}
- Career Mentor: ${params.mentorName} (${params.mentorRole})
- Signature Mentor Greeting to weave naturally into Scene 1 or Scene 2: "${params.mentorGreeting}"

Structure ALL 6 scenes cleanly across 90 seconds (15 seconds each):
- Scene 1 (0–15s): Viral opening hook + stepping into the workplace world (dynamic camera reveal)
- Scene 2 (15–30s): Mentor ${params.mentorName} introduces the high-stakes mission & first workplace alert hits
- Scene 3 (30–45s): Moving to a second location — discovering the deeper root cause or unexpected twist
- Scene 4 (45–60s): Heated cross-functional clash / tough trade-off room with dramatic blocky character reactions
- Scene 5 (60–75s): Decisive execution sprint — visible teamwork, gestures, and live turning point
- Scene 6 (75–90s): Resolution reveal, visible impact celebration, and memorable career takeaway for ${params.studentContext.studentName}.

For each scene, provide dialogue entries using ONLY speaker labels "${params.studentContext.studentName}" or "${params.mentorName}" so our multi-speaker voice engine can voice every line accurately.`;

  return withModelFallback(async (modelName) => {
    const response = await ai.models.generateContent({
      model: modelName,
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            episodeTitle: {type: Type.STRING},
            openingHook: {type: Type.STRING},
            protagonistProfile: {type: Type.STRING},
            moralTakeaway: {type: Type.STRING},
            scenes: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  sceneNumber: {type: Type.INTEGER},
                  sceneTitle: {type: Type.STRING},
                  environment: {type: Type.STRING},
                  narration: {type: Type.STRING},
                  dialogue: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        speaker: {type: Type.STRING},
                        line: {type: Type.STRING},
                        emotion: {type: Type.STRING},
                      },
                      required: ['speaker', 'line', 'emotion'],
                    },
                  },
                  characterActions: {type: Type.STRING},
                  cameraDirection: {type: Type.STRING},
                  audioAndMusicCue: {type: Type.STRING},
                  sfxCue: {type: Type.STRING},
                  subtitleText: {type: Type.STRING},
                  startSeconds: {type: Type.INTEGER},
                  endSeconds: {type: Type.INTEGER},
                  veoClipPrompt: {type: Type.STRING},
                },
                required: [
                  'sceneNumber',
                  'sceneTitle',
                  'environment',
                  'narration',
                  'dialogue',
                  'characterActions',
                  'cameraDirection',
                  'audioAndMusicCue',
                  'sfxCue',
                  'subtitleText',
                  'startSeconds',
                  'endSeconds',
                  'veoClipPrompt',
                ],
              },
            },
          },
          required: [
            'episodeTitle',
            'openingHook',
            'protagonistProfile',
            'moralTakeaway',
            'scenes',
          ],
        },
      },
    });

    const rawText = (response.text ?? '').trim();
    if (!rawText) {
      throw new GeminiServiceError(
        'Received an empty story script from Gemini.',
        502,
        'EMPTY_RESPONSE',
        true,
      );
    }

    const parsed = JSON.parse(rawText) as {
      episodeTitle: string;
      openingHook: string;
      protagonistProfile: string;
      moralTakeaway: string;
      scenes: Array<{
        sceneNumber: number;
        sceneTitle: string;
        environment: string;
        narration: string;
        dialogue: Array<{speaker: string; line: string; emotion: string}>;
        characterActions: string;
        cameraDirection: string;
        audioAndMusicCue: string;
        sfxCue: string;
        subtitleText: string;
        startSeconds: number;
        endSeconds: number;
        veoClipPrompt: string;
      }>;
    };

    return {
      careerId: params.careerId,
      careerTitle: params.careerTitle,
      mentorName: params.mentorName,
      episodeTitle: parsed.episodeTitle,
      openingHook: parsed.openingHook,
      protagonistProfile: parsed.protagonistProfile,
      moralTakeaway: parsed.moralTakeaway,
      generatedAt: new Date().toISOString(),
      scenes: parsed.scenes.slice(0, 6).map((scene, idx) => ({
        ...scene,
        sceneNumber: idx + 1,
        startSeconds: idx * 15,
        endSeconds: (idx + 1) * 15,
      })),
    };
  });
}

const VALID_TTS_VOICES = ['Puck', 'Charon', 'Kore', 'Fenrir', 'Zephyr'] as const;
type TtsVoiceName = (typeof VALID_TTS_VOICES)[number];

function sanitizeVoiceName(input: string, fallback: TtsVoiceName): TtsVoiceName {
  return (VALID_TTS_VOICES as readonly string[]).includes(input)
    ? (input as TtsVoiceName)
    : fallback;
}

function ensurePlayableWavBase64(
  base64Data: string,
  mimeType: string,
): {base64Wav: string; mimeType: string} {
  const rawBuffer = Buffer.from(base64Data, 'base64');
  // Check for RIFF header (WAV) — unary gemini-3.8-flash-tts normally returns full audio/wav
  const isRiffWav =
    rawBuffer.length >= 12 &&
    rawBuffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    rawBuffer.subarray(8, 12).toString('ascii') === 'WAVE';

  if (isRiffWav || mimeType.toLowerCase().includes('wav')) {
    return {base64Wav: base64Data, mimeType: 'audio/wav'};
  }

  // If raw 24kHz 16-bit mono PCM (audio/L16 or similar), prepend standard 44-byte WAV header
  const sampleRate = 24000;
  const numChannels = 1;
  const bitsPerSample = 16;
  const byteRate = (sampleRate * numChannels * bitsPerSample) / 8;
  const blockAlign = (numChannels * bitsPerSample) / 8;
  const dataSize = rawBuffer.length;
  const header = Buffer.alloc(44);
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + dataSize, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(numChannels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);
  header.write('data', 36);
  header.writeUInt32LE(dataSize, 40);

  const combined = Buffer.concat([header, rawBuffer]);
  return {base64Wav: combined.toString('base64'), mimeType: 'audio/wav'};
}

export async function runGenerateStoryVoice(params: {
  studentName: string;
  mentorName: string;
  studentVoiceName: string;
  mentorVoiceName: string;
  dialogueLines: Array<{
    speaker: 'student' | 'mentor';
    text: string;
    emotion?: string;
  }>;
}) {
  const ai = getTtsClient();

  const studentVoice = sanitizeVoiceName(params.studentVoiceName, 'Zephyr');
  let mentorVoice = sanitizeVoiceName(params.mentorVoiceName, 'Puck');
  if (mentorVoice === studentVoice) {
    mentorVoice = studentVoice === 'Puck' ? 'Charon' : 'Puck';
  }

  // Build structured parts with speechMetadata matching gemini-3.8-flash-tts multi-speaker API
  const structuredParts = params.dialogueLines
    .filter((l) => l.text.trim().length > 0)
    .slice(0, 10)
    .map((l) => {
      const isMentor = l.speaker === 'mentor';
      const speakerLabel = isMentor ? 'Mentor' : 'Student';
      const cleanText = l.text.replace(/\s+/g, ' ').trim().slice(0, 210);
      const style = isMentor
        ? `Warm, confident career mentor (${l.emotion || 'encouraging'})`
        : `Expressive, energetic student storyteller (${l.emotion || 'curious'})`;
      return {
        text: `${speakerLabel}: ${cleanText}`,
        speechMetadata: {
          speaker: speakerLabel,
          style,
        },
      };
    });

  if (structuredParts.length === 0) {
    throw new GeminiServiceError(
      'At least one script line is required to synthesize voice audio.',
      400,
      'INVALID_INPUT',
      false,
    );
  }

  // Ensure both Student and Mentor speakers exist when using multiSpeakerVoiceConfig
  const hasStudent = structuredParts.some(
    (p) => p.speechMetadata.speaker === 'Student',
  );
  const hasMentor = structuredParts.some(
    (p) => p.speechMetadata.speaker === 'Mentor',
  );
  if (!hasStudent) {
    structuredParts.unshift({
      text: `Student: Let's see what happens next in this career story.`,
      speechMetadata: {
        speaker: 'Student',
        style: 'Expressive, energetic student storyteller',
      },
    });
  }
  if (!hasMentor) {
    structuredParts.push({
      text: `Mentor: Every real career decision comes down to understanding trade-offs.`,
      speechMetadata: {
        speaker: 'Mentor',
        style: 'Warm, confident career mentor',
      },
    });
  }

  const plainDialogueText = structuredParts.map((p) => p.text).join('\n');

  const attempts: Array<{
    label: string;
    run: () => ReturnType<typeof ai.models.generateContent>;
  }> = [
    {
      label: 'flash-tts-multispeaker-structured',
      run: () =>
        ai.models.generateContent({
          model: 'gemini-3.8-flash-tts',
          contents: [{role: 'user', parts: structuredParts}],
          config: {
            responseModalities: ['AUDIO'],
            speechConfig: {
              multiSpeakerVoiceConfig: {
                speakerVoiceConfigs: [
                  {
                    speaker: 'Student',
                    voiceConfig: {
                      prebuiltVoiceConfig: {voiceName: studentVoice},
                    },
                  },
                  {
                    speaker: 'Mentor',
                    voiceConfig: {
                      prebuiltVoiceConfig: {voiceName: mentorVoice},
                    },
                  },
                ],
              },
            },
          },
        }),
    },
    {
      label: 'flash-tts-multispeaker-plain',
      run: () =>
        ai.models.generateContent({
          model: 'gemini-3.8-flash-tts',
          contents: [{role: 'user', parts: [{text: plainDialogueText}]}],
          config: {
            responseModalities: ['AUDIO'],
            speechConfig: {
              multiSpeakerVoiceConfig: {
                speakerVoiceConfigs: [
                  {
                    speaker: 'Student',
                    voiceConfig: {
                      prebuiltVoiceConfig: {voiceName: studentVoice},
                    },
                  },
                  {
                    speaker: 'Mentor',
                    voiceConfig: {
                      prebuiltVoiceConfig: {voiceName: mentorVoice},
                    },
                  },
                ],
              },
            },
          },
        }),
    },
    {
      label: 'flash-lite-tts-single',
      run: () =>
        ai.models.generateContent({
          model: 'gemini-3.8-flash-lite-tts',
          contents: [
            {
              role: 'user',
              parts: [
                {
                  text: plainDialogueText.replace(/^(Student|Mentor):\s*/gm, ''),
                },
              ],
            },
          ],
          config: {
            responseModalities: ['AUDIO'],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: {voiceName: mentorVoice},
              },
            },
          },
        }),
    },
  ];

  let lastError: unknown;
  for (const attempt of attempts) {
    try {
      const response = await attempt.run();
      const parts = response.candidates?.[0]?.content?.parts ?? [];
      const audioPart = parts.find((p) => p.inlineData?.data);
      const rawData = audioPart?.inlineData?.data;
      const rawMime = audioPart?.inlineData?.mimeType ?? 'audio/wav';

      if (!rawData) {
        throw new GeminiServiceError(
          'Gemini TTS returned no audio data for this script.',
          502,
          'EMPTY_AUDIO',
          true,
        );
      }

      const {base64Wav, mimeType} = ensurePlayableWavBase64(rawData, rawMime);

      return {
        audioDataUrl: `data:${mimeType};base64,${base64Wav}`,
        mimeType,
        studentVoice:
          attempt.label === 'flash-lite-tts-single'
            ? mentorVoice
            : studentVoice,
        mentorVoice,
        generatedAt: new Date().toISOString(),
      };
    } catch (error) {
      lastError = error;
      const errMsg = error instanceof Error ? error.message : String(error);
      console.error(
        `[NextPath TTS attempt ${attempt.label} failed]`,
        errMsg.slice(0, 260),
      );
      const normalized = normalizeGeminiError(error);
      if (normalized.code === 'API_KEY_INVALID') {
        throw normalized;
      }
    }
  }

  throw normalizeGeminiError(lastError);
}

