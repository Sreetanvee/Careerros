import 'dotenv/config';
import express from 'express';
import path from 'path';
import {fileURLToPath} from 'url';
import {
  GeminiServiceError,
  GENERATED_VIDEOS_DIR,
  isGeminiConfigured,
  runCareerAgentChat,
  runCareerMentorChat,
  runDiscoverRecommendations,
  runGenerateRealityScenario,
  runGenerateStoryMusic,
  runGenerateStoryScript,
  runGenerateStoryVideoClip,
  runGenerateStoryVoice,
  runRealityLabFeedback,
  runRoadmapGeneration,
  runWeeklyActionPlan,
} from './server/geminiService.ts';
import type {ChatTurn, StudentContextPayload} from './server/geminiService.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function validateStudentContext(input: unknown): StudentContextPayload {
  if (!isRecord(input) || typeof input.studentName !== 'string' || !input.studentName.trim()) {
    throw new GeminiServiceError(
      'A valid studentName in studentContext is required.',
      400,
      'INVALID_INPUT',
      false,
    );
  }
  return input as unknown as StudentContextPayload;
}

function validateHistory(input: unknown): ChatTurn[] {
  if (!Array.isArray(input)) return [];
  return input
    .filter(
      (item): item is ChatTurn =>
        isRecord(item) &&
        (item.role === 'user' || item.role === 'assistant') &&
        typeof item.content === 'string',
    )
    .slice(-10);
}

function handleRouteError(res: express.Response, error: unknown): void {
  if (error instanceof GeminiServiceError) {
    res.status(error.status).json({
      error: error.message,
      code: error.code,
      retryable: error.retryable,
    });
    return;
  }
  res.status(500).json({
    error: 'Unexpected server error while processing your request.',
    code: 'INTERNAL_ERROR',
    retryable: true,
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({limit: '128kb'}));
  app.use('/generated-videos', express.static(GENERATED_VIDEOS_DIR));

  app.get('/api/ai/health', (_req, res) => {
    res.json({
      ok: true,
      configured: isGeminiConfigured(),
      model: 'gemini-4-hydrogen',
    });
  });

  app.post('/api/ai/agent', async (req, res) => {
    try {
      const body = isRecord(req.body) ? req.body : {};
      const studentContext = validateStudentContext(body.studentContext);
      const message =
        typeof body.message === 'string' ? body.message.trim() : '';
      if (!message) {
        throw new GeminiServiceError(
          'Please enter a question or goal for NextPath Guide.',
          400,
          'INVALID_INPUT',
          false,
        );
      }
      const history = validateHistory(body.history);
      const result = await runCareerAgentChat({
        studentContext,
        message,
        history,
      });
      res.json(result);
    } catch (error) {
      handleRouteError(res, error);
    }
  });

  app.post('/api/ai/discover-recommend', async (req, res) => {
    try {
      const body = isRecord(req.body) ? req.body : {};
      const studentContext = validateStudentContext(body.studentContext);
      const assessmentAnswers = isRecord(body.assessmentAnswers)
        ? Object.fromEntries(
            Object.entries(body.assessmentAnswers)
              .filter(([, v]) => typeof v === 'string')
              .map(([k, v]) => [k.slice(0, 60), (v as string).slice(0, 240)]),
          )
        : {};
      const availableCareers = Array.isArray(body.availableCareers)
        ? body.availableCareers
            .filter(
              (c): c is {id: string; title: string; summary: string} =>
                isRecord(c) &&
                typeof c.id === 'string' &&
                typeof c.title === 'string' &&
                typeof c.summary === 'string',
            )
            .slice(0, 12)
        : [];

      if (availableCareers.length === 0) {
        throw new GeminiServiceError(
          'Available career list is required for recommendations.',
          400,
          'INVALID_INPUT',
          false,
        );
      }

      const result = await runDiscoverRecommendations({
        studentContext,
        assessmentAnswers,
        availableCareers,
      });
      res.json(result);
    } catch (error) {
      handleRouteError(res, error);
    }
  });

  app.post('/api/ai/roadmap', async (req, res) => {
    try {
      const body = isRecord(req.body) ? req.body : {};
      const studentContext = validateStudentContext(body.studentContext);
      const targetCareerTitle =
        typeof body.targetCareerTitle === 'string'
          ? body.targetCareerTitle.trim().slice(0, 100)
          : '';
      const targetCareerDescription =
        typeof body.targetCareerDescription === 'string'
          ? body.targetCareerDescription.trim().slice(0, 500)
          : '';
      const timeframe =
        typeof body.timeframe === 'string' && body.timeframe.trim()
          ? body.timeframe.trim().slice(0, 60)
          : 'Next 6 to 12 months';

      if (!targetCareerTitle) {
        throw new GeminiServiceError(
          'Select a target career before generating a roadmap.',
          400,
          'INVALID_INPUT',
          false,
        );
      }

      const result = await runRoadmapGeneration({
        studentContext,
        targetCareerTitle,
        targetCareerDescription,
        timeframe,
      });
      res.json(result);
    } catch (error) {
      handleRouteError(res, error);
    }
  });

  app.post('/api/ai/weekly-plan', async (req, res) => {
    try {
      const body = isRecord(req.body) ? req.body : {};
      const studentContext = validateStudentContext(body.studentContext);
      const focusNote =
        typeof body.focusNote === 'string' ? body.focusNote.trim() : undefined;

      const result = await runWeeklyActionPlan({
        studentContext,
        focusNote,
      });
      res.json(result);
    } catch (error) {
      handleRouteError(res, error);
    }
  });

  app.post('/api/ai/mentor', async (req, res) => {
    try {
      const body = isRecord(req.body) ? req.body : {};
      const studentContext = validateStudentContext(body.studentContext);
      const mentorName =
        typeof body.mentorName === 'string'
          ? body.mentorName.trim().slice(0, 60)
          : '';
      const mentorRole =
        typeof body.mentorRole === 'string'
          ? body.mentorRole.trim().slice(0, 120)
          : '';
      const careerTitle =
        typeof body.careerTitle === 'string'
          ? body.careerTitle.trim().slice(0, 100)
          : '';
      const mentorPersona =
        typeof body.mentorPersona === 'string'
          ? body.mentorPersona.trim().slice(0, 500)
          : '';
      const message =
        typeof body.message === 'string' ? body.message.trim() : '';

      if (!mentorName || !careerTitle || !message) {
        throw new GeminiServiceError(
          'Mentor details and a student message are required.',
          400,
          'INVALID_INPUT',
          false,
        );
      }

      const history = validateHistory(body.history);
      const result = await runCareerMentorChat({
        studentContext,
        mentorName,
        mentorRole,
        careerTitle,
        mentorPersona,
        message,
        history,
      });
      res.json(result);
    } catch (error) {
      handleRouteError(res, error);
    }
  });

  app.post('/api/ai/reality-feedback', async (req, res) => {
    try {
      const body = isRecord(req.body) ? req.body : {};
      const studentContext = validateStudentContext(body.studentContext);
      const scenarioTitle =
        typeof body.scenarioTitle === 'string'
          ? body.scenarioTitle.trim().slice(0, 120)
          : '';
      const careerTitle =
        typeof body.careerTitle === 'string'
          ? body.careerTitle.trim().slice(0, 100)
          : '';
      const decisions = Array.isArray(body.decisions)
        ? body.decisions
            .filter(
              (
                d,
              ): d is {
                stage: string;
                choiceTitle: string;
                tradeoff?: string;
                outcome: string;
              } =>
                isRecord(d) &&
                typeof d.stage === 'string' &&
                typeof d.choiceTitle === 'string' &&
                typeof d.outcome === 'string',
            )
            .map((d) => ({
              stage: d.stage.slice(0, 120),
              choiceTitle: d.choiceTitle.slice(0, 140),
              tradeoff:
                typeof d.tradeoff === 'string'
                  ? d.tradeoff.slice(0, 260)
                  : undefined,
              outcome: d.outcome.slice(0, 320),
            }))
            .slice(0, 6)
        : [];

      if (!scenarioTitle || !careerTitle || decisions.length === 0) {
        throw new GeminiServiceError(
          'Completed simulation decisions are required for feedback.',
          400,
          'INVALID_INPUT',
          false,
        );
      }

      const result = await runRealityLabFeedback({
        studentContext,
        scenarioTitle,
        careerTitle,
        decisions,
      });
      res.json(result);
    } catch (error) {
      handleRouteError(res, error);
    }
  });

  app.post('/api/ai/reality-generate', async (req, res) => {
    try {
      const body = isRecord(req.body) ? req.body : {};
      const studentContext = validateStudentContext(body.studentContext);
      const careerId =
        typeof body.careerId === 'string'
          ? body.careerId.trim().slice(0, 60)
          : '';
      const careerTitle =
        typeof body.careerTitle === 'string'
          ? body.careerTitle.trim().slice(0, 100)
          : '';
      const rawDifficulty =
        typeof body.difficulty === 'string' ? body.difficulty.trim() : '';
      const difficulty: 'Foundation' | 'Intermediate' | 'Advanced' =
        rawDifficulty === 'Foundation' ||
        rawDifficulty === 'Intermediate' ||
        rawDifficulty === 'Advanced'
          ? rawDifficulty
          : 'Intermediate';
      const skillFocus =
        typeof body.skillFocus === 'string'
          ? body.skillFocus.trim().slice(0, 120)
          : undefined;

      if (!careerId || !careerTitle) {
        throw new GeminiServiceError(
          'Choose a career before generating a new workplace scenario.',
          400,
          'INVALID_INPUT',
          false,
        );
      }

      const result = await runGenerateRealityScenario({
        studentContext,
        careerId,
        careerTitle,
        difficulty,
        skillFocus,
      });
      res.json(result);
    } catch (error) {
      handleRouteError(res, error);
    }
  });

  app.post('/api/ai/story-script', async (req, res) => {
    try {
      const body = isRecord(req.body) ? req.body : {};
      const studentContext = validateStudentContext(body.studentContext);
      const careerId =
        typeof body.careerId === 'string'
          ? body.careerId.trim().slice(0, 60)
          : '';
      const careerTitle =
        typeof body.careerTitle === 'string'
          ? body.careerTitle.trim().slice(0, 100)
          : '';
      const mentorName =
        typeof body.mentorName === 'string'
          ? body.mentorName.trim().slice(0, 60)
          : '';
      const mentorRole =
        typeof body.mentorRole === 'string'
          ? body.mentorRole.trim().slice(0, 120)
          : '';
      const mentorGreeting =
        typeof body.mentorGreeting === 'string'
          ? body.mentorGreeting.trim().slice(0, 260)
          : '';
      const protagonistDescription =
        typeof body.protagonistDescription === 'string' &&
        body.protagonistDescription.trim()
          ? body.protagonistDescription.trim().slice(0, 600)
          : 'Stylized blocky 3D student avatar with visibly square cube head, expressive eyes and mouth (no nose), 3D layered hair mesh, rectangular torso, block arms and block legs';
      const mentorAppearance =
        typeof body.mentorAppearance === 'string' &&
        body.mentorAppearance.trim()
          ? body.mentorAppearance.trim().slice(0, 600)
          : undefined;

      if (!careerId || !careerTitle || !mentorName) {
        throw new GeminiServiceError(
          'Career and mentor details are required to generate an episode script.',
          400,
          'INVALID_INPUT',
          false,
        );
      }

      const result = await runGenerateStoryScript({
        studentContext,
        careerId,
        careerTitle,
        mentorName,
        mentorRole,
        mentorGreeting,
        protagonistDescription,
        mentorAppearance,
      });
      res.json(result);
    } catch (error) {
      handleRouteError(res, error);
    }
  });

  app.post('/api/ai/story-video-clip', async (req, res) => {
    try {
      const body = isRecord(req.body) ? req.body : {};
      const careerId =
        typeof body.careerId === 'string'
          ? body.careerId.trim().slice(0, 60)
          : '';
      const sceneNumber =
        typeof body.sceneNumber === 'number' &&
        Number.isInteger(body.sceneNumber) &&
        body.sceneNumber >= 1 &&
        body.sceneNumber <= 12
          ? body.sceneNumber
          : 0;
      const veoClipPrompt =
        typeof body.veoClipPrompt === 'string'
          ? body.veoClipPrompt.trim().slice(0, 1400)
          : '';
      const protagonistDescription =
        typeof body.protagonistDescription === 'string'
          ? body.protagonistDescription.trim().slice(0, 600)
          : '';
      const mentorAppearance =
        typeof body.mentorAppearance === 'string'
          ? body.mentorAppearance.trim().slice(0, 600)
          : undefined;
      const dialogueSummary =
        typeof body.dialogueSummary === 'string'
          ? body.dialogueSummary.trim().slice(0, 500)
          : undefined;
      const narration =
        typeof body.narration === 'string'
          ? body.narration.trim().slice(0, 400)
          : undefined;
      const sfxCue =
        typeof body.sfxCue === 'string'
          ? body.sfxCue.trim().slice(0, 200)
          : undefined;
      const musicCue =
        typeof body.musicCue === 'string'
          ? body.musicCue.trim().slice(0, 200)
          : undefined;
      const studentRefImage =
        typeof body.studentRefImage === 'string'
          ? body.studentRefImage.trim().slice(0, 160)
          : undefined;
      const mentorRefImage =
        typeof body.mentorRefImage === 'string'
          ? body.mentorRefImage.trim().slice(0, 160)
          : undefined;
      const durationSeconds =
        typeof body.durationSeconds === 'number' ? body.durationSeconds : 15;

      if (!careerId || !sceneNumber || !veoClipPrompt) {
        throw new GeminiServiceError(
          'Career ID, scene number, and Veo clip prompt are required to render an animated clip.',
          400,
          'INVALID_INPUT',
          false,
        );
      }

      const result = await runGenerateStoryVideoClip({
        careerId,
        sceneNumber,
        veoClipPrompt,
        protagonistDescription,
        mentorAppearance,
        dialogueSummary,
        narration,
        sfxCue,
        musicCue,
        studentRefImage,
        mentorRefImage,
        durationSeconds,
      });
      res.json(result);
    } catch (error) {
      handleRouteError(res, error);
    }
  });

  app.post('/api/ai/story-music', async (req, res) => {
    try {
      const body = isRecord(req.body) ? req.body : {};
      const careerTitle =
        typeof body.careerTitle === 'string'
          ? body.careerTitle.trim().slice(0, 100)
          : '';
      const moodCue =
        typeof body.moodCue === 'string'
          ? body.moodCue.trim().slice(0, 300)
          : 'Upbeat playful studio synth rhythm';

      if (!careerTitle) {
        throw new GeminiServiceError(
          'Career title is required to generate background music.',
          400,
          'INVALID_INPUT',
          false,
        );
      }

      const result = await runGenerateStoryMusic({careerTitle, moodCue});
      res.json(result);
    } catch (error) {
      handleRouteError(res, error);
    }
  });

  app.post('/api/ai/story-voice', async (req, res) => {
    try {
      const body = isRecord(req.body) ? req.body : {};
      const studentName =
        typeof body.studentName === 'string'
          ? body.studentName.trim().slice(0, 80)
          : '';
      const mentorName =
        typeof body.mentorName === 'string'
          ? body.mentorName.trim().slice(0, 60)
          : '';
      const studentVoiceName =
        typeof body.studentVoiceName === 'string'
          ? body.studentVoiceName.trim().slice(0, 30)
          : 'Zephyr';
      const mentorVoiceName =
        typeof body.mentorVoiceName === 'string'
          ? body.mentorVoiceName.trim().slice(0, 30)
          : 'Puck';
      const dialogueLines = Array.isArray(body.dialogueLines)
        ? body.dialogueLines
            .filter(
              (
                line,
              ): line is {
                speaker: 'student' | 'mentor';
                text: string;
                emotion?: string;
              } =>
                isRecord(line) &&
                (line.speaker === 'student' || line.speaker === 'mentor') &&
                typeof line.text === 'string' &&
                line.text.trim().length > 0,
            )
            .map((line) => ({
              speaker: line.speaker,
              text: line.text.trim().slice(0, 220),
              emotion:
                typeof line.emotion === 'string'
                  ? line.emotion.trim().slice(0, 40)
                  : undefined,
            }))
            .slice(0, 12)
        : [];

      if (!studentName || !mentorName || dialogueLines.length === 0) {
        throw new GeminiServiceError(
          'Student name, mentor name, and dialogue lines are required to generate voice audio.',
          400,
          'INVALID_INPUT',
          false,
        );
      }

      const result = await runGenerateStoryVoice({
        studentName,
        mentorName,
        studentVoiceName,
        mentorVoiceName,
        dialogueLines,
      });
      res.json(result);
    } catch (error) {
      handleRouteError(res, error);
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`NextPath server running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
