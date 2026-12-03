import React, {useEffect, useMemo, useRef, useState} from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Compass,
  Copy,
  Film,
  Layers,
  Loader2,
  Maximize2,
  MessageSquare,
  Minimize2,
  RefreshCw,
  Send,
  Sparkles,
  User,
  Volume2,
} from 'lucide-react';
import {
  APTITUDE_QUESTIONS,
  CAREER_PROFILES,
  getCareerById,
} from '../data/careers.ts';
import {
  askCareerMentor,
  CareerAiError,
  requestDiscoverRecommendations,
  requestGenerateStoryScript,
  requestGenerateStoryVoice,
} from '../services/careerAiClient.ts';
import type {
  ActiveView,
  CareerProfile,
  ChatMessage,
  DiscoverRecommendationResult,
  GeneratedStoryEpisode,
  GeneratedVoiceTrack,
  ProtagonistAvatarChoice,
  StorySlideFrame,
  StudentProfileGender,
  StudentState,
} from '../types/careerOS.ts';

interface DiscoverViewProps {
  state: StudentState;
  onUpdateState: (updater: (prev: StudentState) => StudentState) => void;
  onNavigate: (view: ActiveView) => void;
}

type DiscoverTab = 'explore' | 'assessment';
type CareerMode = 'read' | 'watch' | 'slides';

function getProtagonistConfig(
  studentName: string,
  profileGender: StudentProfileGender,
  avatarChoice: ProtagonistAvatarChoice,
  mentorVoice: CareerProfile['mentor']['voiceName'],
): {
  label: string;
  description: string;
  studentVoiceName: 'Puck' | 'Charon' | 'Kore' | 'Fenrir' | 'Zephyr';
} {
  const resolved: ProtagonistAvatarChoice =
    profileGender === 'female'
      ? 'female-lead'
      : profileGender === 'male'
        ? 'male-lead'
        : avatarChoice;

  if (resolved === 'female-lead') {
    return {
      label: 'Female-presenting Roblox-style lead',
      description: `Stylized blocky 3D Roblox-inspired female-presenting student lead (${studentName}) with square head, expressive cartoon eyes and mouth (no nose), sleek dark shoulder-length hair, muted sage studio jacket over cream knit top, lanyard badge, and sneakers`,
      studentVoiceName: mentorVoice === 'Kore' ? 'Zephyr' : 'Kore',
    };
  }

  if (resolved === 'male-lead') {
    return {
      label: 'Male-presenting Roblox-style lead',
      description: `Stylized blocky 3D Roblox-inspired male-presenting student lead (${studentName}) with square head, expressive cartoon eyes and mouth (no nose), textured short dark hair, terracotta studio jacket over cream crewneck, lanyard badge, and sneakers`,
      studentVoiceName: mentorVoice === 'Charon' ? 'Puck' : 'Charon',
    };
  }

  return {
    label: 'Creative neutral Roblox-style lead',
    description: `Stylized blocky 3D Roblox-inspired creative student lead (${studentName}) with square head, expressive cartoon eyes and mouth (no nose), layered modern hair, warm mustard overshirt over ivory tee, lanyard badge, and sneakers`,
    studentVoiceName: mentorVoice === 'Zephyr' ? 'Fenrir' : 'Zephyr',
  };
}

function buildVoiceDialogueLines(
  episode: GeneratedStoryEpisode,
  mentorName: string,
): Array<{speaker: 'student' | 'mentor'; text: string; emotion?: string}> {
  const lines: Array<{
    speaker: 'student' | 'mentor';
    text: string;
    emotion?: string;
  }> = [];

  if (episode.openingHook.trim()) {
    lines.push({
      speaker: 'student',
      text: episode.openingHook.trim(),
      emotion: 'hooked',
    });
  }

  for (const scene of episode.scenes) {
    if (scene.narration.trim() && lines.length < 9) {
      lines.push({
        speaker: 'student',
        text: scene.narration.trim(),
        emotion: 'storytelling',
      });
    }
    const mentorLine = scene.dialogue.find((d) =>
      d.speaker.toLowerCase().includes(mentorName.toLowerCase()),
    );
    const studentLine = scene.dialogue.find(
      (d) => !d.speaker.toLowerCase().includes(mentorName.toLowerCase()),
    );
    if (mentorLine && lines.length < 10) {
      lines.push({
        speaker: 'mentor',
        text: mentorLine.line.trim(),
        emotion: mentorLine.emotion,
      });
    } else if (studentLine && lines.length < 10) {
      lines.push({
        speaker: 'student',
        text: studentLine.line.trim(),
        emotion: studentLine.emotion,
      });
    }
  }

  return lines.slice(0, 10);
}

export function DiscoverView({
  state,
  onUpdateState,
  onNavigate,
}: DiscoverViewProps) {
  const [activeTab, setActiveTab] = useState<DiscoverTab>('explore');
  const [viewedCareerId, setViewedCareerId] = useState<string>(
    state.selectedCareerId ?? CAREER_PROFILES[0].id,
  );
  const [careerMode, setCareerMode] = useState<CareerMode>('read');
  const [slideIndex, setSlideIndex] = useState(0);
  const [slideFullscreen, setSlideFullscreen] = useState(false);

  // Storytime Auto-Script & Multi-Speaker Voice State (audio kept in memory to protect localStorage quota)
  const [scriptLoading, setScriptLoading] = useState(false);
  const [scriptError, setScriptError] = useState<string | null>(null);
  const [voiceTracksByCareer, setVoiceTracksByCareer] = useState<
    Record<string, GeneratedVoiceTrack>
  >({});
  const [voiceLoading, setVoiceLoading] = useState(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [audioCurrentTime, setAudioCurrentTime] = useState(0);
  const [audioDuration, setAudioDuration] = useState(0);
  const [expandedVeoScene, setExpandedVeoScene] = useState<number | null>(null);
  const [copiedScene, setCopiedScene] = useState<number | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Mentor chat state
  const [mentorInput, setMentorInput] = useState('');
  const [mentorLoading, setMentorLoading] = useState(false);
  const [mentorError, setMentorError] = useState<string | null>(null);
  const [lastMentorPrompt, setLastMentorPrompt] = useState<string | null>(null);

  // Assessment & recommendation state
  const [educationInput, setEducationInput] = useState(state.educationLevel);
  const [fieldInput, setFieldInput] = useState(state.fieldOfStudy);
  const [skillDraft, setSkillDraft] = useState('');
  const [recLoading, setRecLoading] = useState(false);
  const [recError, setRecError] = useState<string | null>(null);

  const career = getCareerById(viewedCareerId) ?? CAREER_PROFILES[0];
  const mentorMessages = state.mentorChats[career.id] ?? [];
  const generatedEpisode = state.generatedEpisodes[career.id] ?? null;
  const voiceTrack = voiceTracksByCareer[career.id] ?? null;

  const protagonist = useMemo(
    () =>
      getProtagonistConfig(
        state.studentName,
        state.profileGender,
        state.avatarChoice,
        career.mentor.voiceName,
      ),
    [
      state.studentName,
      state.profileGender,
      state.avatarChoice,
      career.mentor.voiceName,
    ],
  );

  // Synchronize Slides dynamically with the generated Gemini script when available
  const syncedSlides = useMemo<StorySlideFrame[]>(() => {
    if (!generatedEpisode || generatedEpisode.scenes.length === 0) {
      return career.slides;
    }
    return generatedEpisode.scenes.map((scene, idx) => {
      const baseSlide = career.slides[idx] ?? career.slides[0];
      return {
        id: `${career.id}-gen-s${scene.sceneNumber}`,
        sceneNumber: scene.sceneNumber,
        environment: `${scene.sceneTitle} · ${scene.environment}`,
        cameraNote: scene.cameraDirection,
        speaker:
          scene.dialogue[0]?.speaker ??
          `${state.studentName} & ${career.mentor.name}`,
        captionPreview: scene.subtitleText || scene.narration,
        statusNote: `Synced from your Gemini storytime script (${scene.startSeconds}s–${scene.endSeconds}s). SFX: ${scene.sfxCue}`,
        conceptImage: baseSlide?.conceptImage,
        conceptImageAlt: baseSlide?.conceptImageAlt,
      };
    });
  }, [generatedEpisode, career, state.studentName]);

  const totalSlides = syncedSlides.length;
  const activeSlide = syncedSlides[Math.min(slideIndex, totalSlides - 1)];

  // Compute live synchronized scene index while WAV voice track is playing
  const activeAudioSceneIndex = useMemo(() => {
    const count = generatedEpisode
      ? generatedEpisode.scenes.length
      : career.slides.length;
    if (count <= 1) return 0;
    if (audioDuration > 0 && audioCurrentTime > 0) {
      const ratio = Math.min(0.999, audioCurrentTime / audioDuration);
      return Math.min(count - 1, Math.floor(ratio * count));
    }
    return 0;
  }, [generatedEpisode, career.slides.length, audioCurrentTime, audioDuration]);

  const activeWatchPreviewSlide =
    syncedSlides[Math.min(activeAudioSceneIndex, syncedSlides.length - 1)] ??
    syncedSlides[0];

  const activeSubtitleLine = useMemo(() => {
    if (generatedEpisode && generatedEpisode.scenes[activeAudioSceneIndex]) {
      return generatedEpisode.scenes[activeAudioSceneIndex].subtitleText;
    }
    return activeWatchPreviewSlide?.captionPreview ?? career.mentor.greeting;
  }, [
    generatedEpisode,
    activeAudioSceneIndex,
    activeWatchPreviewSlide,
    career.mentor.greeting,
  ]);

  useEffect(() => {
    setSlideIndex(0);
    setSlideFullscreen(false);
    setMentorError(null);
    setScriptError(null);
    setVoiceError(null);
    setAudioCurrentTime(0);
    setAudioDuration(0);
    setExpandedVeoScene(null);
  }, [career.id]);

  useEffect(() => {
    if (!slideFullscreen) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSlideFullscreen(false);
      if (event.key === 'ArrowRight') {
        setSlideIndex((prev) => Math.min(prev + 1, totalSlides - 1));
      }
      if (event.key === 'ArrowLeft') {
        setSlideIndex((prev) => Math.max(prev - 1, 0));
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [slideFullscreen, totalSlides]);

  const handleSetTargetCareer = (careerId: string) => {
    const picked = getCareerById(careerId);
    if (!picked) return;
    onUpdateState((prev) => ({
      ...prev,
      selectedCareerId: picked.id,
      careerInterests: prev.careerInterests.includes(picked.title)
        ? prev.careerInterests
        : [...prev.careerInterests, picked.title],
    }));
  };

  const handleSetProfileGender = (gender: StudentProfileGender) => {
    onUpdateState((prev) => ({
      ...prev,
      profileGender: gender,
      avatarChoice:
        gender === 'female'
          ? 'female-lead'
          : gender === 'male'
            ? 'male-lead'
            : prev.avatarChoice,
    }));
  };

  const handleSetAvatarChoice = (choice: ProtagonistAvatarChoice) => {
    onUpdateState((prev) => ({
      ...prev,
      avatarChoice: choice,
    }));
  };

  const handleGenerateEpisodeScript = async () => {
    if (scriptLoading) return;
    setScriptLoading(true);
    setScriptError(null);
    setVoiceError(null);

    try {
      const episode = await requestGenerateStoryScript({
        state,
        careerId: career.id,
        careerTitle: career.title,
        mentorName: career.mentor.name,
        mentorRole: career.mentor.roleTitle,
        mentorGreeting: career.mentor.greeting,
        protagonistDescription: protagonist.description,
      });

      onUpdateState((prev) => ({
        ...prev,
        generatedEpisodes: {
          ...prev.generatedEpisodes,
          [career.id]: episode,
        },
      }));
      // Clear stale voice track for this career so audio matches new script
      setVoiceTracksByCareer((prev) => {
        const next = {...prev};
        delete next[career.id];
        return next;
      });
      setSlideIndex(0);
    } catch (error) {
      setScriptError(
        error instanceof CareerAiError
          ? error.message
          : 'Could not generate the Roblox storytime script with Gemini right now.',
      );
    } finally {
      setScriptLoading(false);
    }
  };

  const handleGenerateVoiceTrack = async () => {
    if (voiceLoading) return;
    setVoiceLoading(true);
    setVoiceError(null);

    const dialogueLines = generatedEpisode
      ? buildVoiceDialogueLines(generatedEpisode, career.mentor.name)
      : career.slides.map((slide, idx) => ({
          speaker: (idx % 2 === 0 ? 'mentor' : 'student') as
            | 'student'
            | 'mentor',
          text: slide.captionPreview,
        }));

    try {
      const track = await requestGenerateStoryVoice({
        studentName: state.studentName,
        mentorName: career.mentor.name,
        studentVoiceName: protagonist.studentVoiceName,
        mentorVoiceName: career.mentor.voiceName,
        dialogueLines,
      });

      setVoiceTracksByCareer((prev) => ({
        ...prev,
        [career.id]: track,
      }));
      setAudioCurrentTime(0);
    } catch (error) {
      setVoiceError(
        error instanceof CareerAiError
          ? error.message
          : 'Could not synthesize multi-speaker voice audio right now.',
      );
    } finally {
      setVoiceLoading(false);
    }
  };

  const handleCopyVeoPrompt = async (sceneNumber: number, promptText: string) => {
    try {
      await navigator.clipboard.writeText(promptText);
      setCopiedScene(sceneNumber);
      window.setTimeout(() => setCopiedScene(null), 1800);
    } catch {
      // Clipboard unavailable in restricted context
    }
  };

  const handleSendMentorMessage = async (textOverride?: string) => {
    const trimmed = (textOverride ?? mentorInput).trim();
    if (!trimmed || mentorLoading) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: trimmed,
      createdAt: new Date().toISOString(),
    };

    const existingHistory = state.mentorChats[career.id] ?? [];
    setMentorInput('');
    setMentorError(null);
    setLastMentorPrompt(trimmed);
    setMentorLoading(true);

    const isRetrySameLast =
      existingHistory.length > 0 &&
      existingHistory[existingHistory.length - 1].role === 'user' &&
      existingHistory[existingHistory.length - 1].content === trimmed;

    const nextHistory = isRetrySameLast
      ? existingHistory
      : [...existingHistory, userMsg];

    if (!isRetrySameLast) {
      onUpdateState((prev) => ({
        ...prev,
        mentorChats: {
          ...prev.mentorChats,
          [career.id]: nextHistory,
        },
      }));
    }

    try {
      const result = await askCareerMentor({
        state,
        mentorName: career.mentor.name,
        mentorRole: career.mentor.roleTitle,
        careerTitle: career.title,
        mentorPersona: career.mentor.persona,
        message: trimmed,
        history: existingHistory,
      });

      const assistantMsg: ChatMessage = {
        id: `mentor-${Date.now()}`,
        role: 'assistant',
        content: result.reply,
        createdAt: new Date().toISOString(),
      };

      onUpdateState((prev) => ({
        ...prev,
        mentorChats: {
          ...prev.mentorChats,
          [career.id]: [...nextHistory, assistantMsg],
        },
      }));
      setLastMentorPrompt(null);
    } catch (error) {
      setMentorError(
        error instanceof CareerAiError
          ? error.message
          : 'Could not reach your career mentor right now.',
      );
    } finally {
      setMentorLoading(false);
    }
  };

  const handleAddSkill = () => {
    const cleaned = skillDraft.trim();
    if (!cleaned) return;
    onUpdateState((prev) => ({
      ...prev,
      existingSkills: prev.existingSkills.includes(cleaned)
        ? prev.existingSkills
        : [...prev.existingSkills, cleaned],
    }));
    setSkillDraft('');
  };

  const handleRemoveSkill = (skill: string) => {
    onUpdateState((prev) => ({
      ...prev,
      existingSkills: prev.existingSkills.filter((item) => item !== skill),
    }));
  };

  const handleAnswerChange = (questionId: string, value: string) => {
    onUpdateState((prev) => ({
      ...prev,
      assessmentAnswers: {
        ...prev.assessmentAnswers,
        [questionId]: value,
      },
    }));
  };

  const handleRunRecommendations = async () => {
    if (recLoading) return;
    setRecError(null);
    setRecLoading(true);

    const updatedState: StudentState = {
      ...state,
      educationLevel: educationInput.trim(),
      fieldOfStudy: fieldInput.trim(),
    };

    onUpdateState((prev) => ({
      ...prev,
      educationLevel: educationInput.trim(),
      fieldOfStudy: fieldInput.trim(),
    }));

    try {
      const result: DiscoverRecommendationResult =
        await requestDiscoverRecommendations({
          state: updatedState,
          assessmentAnswers: updatedState.assessmentAnswers,
          availableCareers: CAREER_PROFILES.map((c) => ({
            id: c.id,
            title: c.title,
            summary: c.summary,
          })),
        });

      const collectedGaps = Array.from(
        new Set(result.recommendations.flatMap((r) => r.skillGapsToClose)),
      ).slice(0, 8);

      onUpdateState((prev) => ({
        ...prev,
        educationLevel: educationInput.trim(),
        fieldOfStudy: fieldInput.trim(),
        discoverOverallInsight: result.overallInsight,
        discoverRecommendations: result.recommendations,
        identifiedSkillGaps: collectedGaps,
      }));
    } catch (error) {
      setRecError(
        error instanceof CareerAiError
          ? error.message
          : 'Unable to generate career recommendations right now.',
      );
    } finally {
      setRecLoading(false);
    }
  };

  const answeredCount = Object.keys(state.assessmentAnswers).length;
  const isTargetCareer = state.selectedCareerId === career.id;

  return (
    <div className="mx-auto w-full max-w-6xl px-5 py-7 sm:px-8 lg:py-9">
      {/* Top Bar Back & Journey Indicator */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E4DCCE] pb-5">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-md border border-[#DDD3C3] bg-[#FBF9F4] px-3.5 py-2 text-sm font-medium text-[#292724] transition-colors duration-150 hover:border-[#C66D52] hover:text-[#A9543B] whitespace-nowrap cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Back to Home</span>
          </button>
          <span className="text-xs text-[#736C62]">
            <span className="font-mono text-[#A9543B]">01</span> DISCOVER · 8
            careers · Read, Watch, Slides &amp; Mentors
          </span>
        </div>

        {/* Mode Segmented Control */}
        <div
          role="tablist"
          aria-label="Discover sections"
          className="inline-flex rounded-md border border-[#E4DCCE] bg-[#F1ECE2] p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'explore'}
            onClick={() => setActiveTab('explore')}
            className={`min-h-[36px] rounded px-4 py-1.5 text-xs font-medium transition-colors duration-150 whitespace-nowrap cursor-pointer ${
              activeTab === 'explore'
                ? 'bg-[#FBF9F4] text-[#292724] shadow-[0_1px_2px_rgba(41,39,36,0.08)]'
                : 'text-[#5C564E] hover:text-[#292724]'
            }`}
          >
            Career Library &amp; Mentors
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'assessment'}
            onClick={() => setActiveTab('assessment')}
            className={`min-h-[36px] rounded px-4 py-1.5 text-xs font-medium transition-colors duration-150 whitespace-nowrap cursor-pointer ${
              activeTab === 'assessment'
                ? 'bg-[#FBF9F4] text-[#292724] shadow-[0_1px_2px_rgba(41,39,36,0.08)]'
                : 'text-[#5C564E] hover:text-[#292724]'
            }`}
          >
            Aptitude &amp; AI Match
          </button>
        </div>
      </div>

      {/* Header */}
      <header className="mt-6 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#A9543B]">
            Building Block 01 · DISCOVER
          </p>
          <h1
            className="mt-2 font-display text-3xl font-medium tracking-[-0.02em] text-[#292724] sm:text-4xl"
            style={{textWrap: 'balance'}}
          >
            Explore what careers actually look like, {state.studentName}.
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#5C564E] sm:text-base">
            Investigate all eight careers through Read, Roblox-storytime Watch
            scripts with real multi-speaker voice audio, synced Slides, and
            dedicated mentors like Joanzo.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            if (!state.selectedCareerId) {
              handleSetTargetCareer(career.id);
            }
            onNavigate('roadmap');
          }}
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md bg-[#292724] px-5 py-2.5 text-sm font-medium text-[#F8F5EF] transition-colors duration-150 hover:bg-[#3E3A35] whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span>Next: Build Roadmap</span>
          <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
        </button>
      </header>

      {activeTab === 'explore' ? (
        <div className="mt-8 space-y-8">
          {/* 8-Career Selector Bar */}
          <div className="flex flex-wrap items-center gap-2 border-b border-[#E4DCCE] pb-4">
            {CAREER_PROFILES.map((item) => {
              const selected = item.id === career.id;
              const isGoal = state.selectedCareerId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setViewedCareerId(item.id)}
                  className={`min-h-[38px] rounded-md border px-3 py-1.5 text-xs sm:text-sm transition-colors duration-150 whitespace-nowrap cursor-pointer ${
                    selected
                      ? 'border-[#C66D52] bg-[#F4E9E2] font-semibold text-[#292724]'
                      : 'border-[#E4DCCE] bg-[#FBF9F4] font-medium text-[#5C564E] hover:border-[#C66D52]/60 hover:text-[#292724]'
                  }`}
                >
                  <span>{item.title}</span>
                  {isGoal && (
                    <span className="ml-1.5 text-xs text-[#A9543B]">· Goal</span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Career Overview & Mode Switcher */}
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Main Career Exploration Column */}
            <section className="space-y-6 lg:col-span-8">
              <div className="rounded-lg border border-[#E4DCCE] bg-[#FBF9F4] p-6 sm:p-7">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="text-xs text-[#736C62]">{career.stream}</p>
                    <h2 className="mt-1 font-display text-2xl font-medium text-[#292724] sm:text-3xl">
                      {career.title}
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-[#5C564E]">
                      {career.summary}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleSetTargetCareer(career.id)}
                    className={`inline-flex min-h-[40px] items-center gap-2 rounded-md border px-4 py-2 text-xs font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                      isTargetCareer
                        ? 'border-[#87977C] bg-[#ECF1E8] text-[#3F4E36]'
                        : 'border-[#C66D52] bg-[#F8F5EF] text-[#A9543B] hover:bg-[#F4E9E2]'
                    }`}
                  >
                    {isTargetCareer ? (
                      <>
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Active Target Career</span>
                      </>
                    ) : (
                      <>
                        <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Set as Target Career</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Equal Exploration Mode Selector: READ / WATCH / SLIDES */}
                <div
                  role="tablist"
                  aria-label="Career exploration modes"
                  className="mt-6 grid grid-cols-3 gap-2 border-t border-[#ECE4D6] pt-5"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={careerMode === 'read'}
                    onClick={() => setCareerMode('read')}
                    className={`flex min-h-[44px] items-center justify-center gap-2 rounded-md border px-3 py-2 text-sm font-medium transition-colors duration-150 cursor-pointer ${
                      careerMode === 'read'
                        ? 'border-[#292724] bg-[#292724] text-[#F8F5EF]'
                        : 'border-[#E4DCCE] bg-[#F8F5EF] text-[#292724] hover:border-[#C66D52]'
                    }`}
                  >
                    <BookOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Read</span>
                  </button>

                  <button
                    type="button"
                    role="tab"
                    aria-selected={careerMode === 'watch'}
                    onClick={() => setCareerMode('watch')}
                    className={`flex min-h-[44px] items-center justify-center gap-2 rounded-md border px-3 py-2 text-sm font-medium transition-colors duration-150 cursor-pointer ${
                      careerMode === 'watch'
                        ? 'border-[#292724] bg-[#292724] text-[#F8F5EF]'
                        : 'border-[#E4DCCE] bg-[#F8F5EF] text-[#292724] hover:border-[#C66D52]'
                    }`}
                  >
                    <Film className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Watch</span>
                  </button>

                  <button
                    type="button"
                    role="tab"
                    aria-selected={careerMode === 'slides'}
                    onClick={() => setCareerMode('slides')}
                    className={`flex min-h-[44px] items-center justify-center gap-2 rounded-md border px-3 py-2 text-sm font-medium transition-colors duration-150 cursor-pointer ${
                      careerMode === 'slides'
                        ? 'border-[#292724] bg-[#292724] text-[#F8F5EF]'
                        : 'border-[#E4DCCE] bg-[#F8F5EF] text-[#292724] hover:border-[#C66D52]'
                    }`}
                  >
                    <Layers className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Slides</span>
                  </button>
                </div>
              </div>

              {/* MODE 1: READ */}
              {careerMode === 'read' && (
                <article className="rounded-lg border border-[#E4DCCE] bg-[#FBF9F4] p-6 sm:p-8 space-y-7">
                  <div>
                    <h3 className="font-display text-xl font-medium text-[#292724]">
                      What you actually do
                    </h3>
                    <ul className="mt-3 divide-y divide-[#EFE8DC]">
                      {career.readGuide.responsibilities.map((item, idx) => (
                        <li
                          key={item}
                          className="flex items-baseline gap-3.5 py-2.5 first:pt-0 text-sm leading-relaxed text-[#4B4640]"
                        >
                          <span className="font-mono text-xs text-[#A9543B] tabular-nums shrink-0">
                            0{idx + 1}
                          </span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="border-t border-[#ECE4D6] pt-6">
                    <h3 className="font-display text-xl font-medium text-[#292724]">
                      A typical workday
                    </h3>
                    <ol className="mt-3 divide-y divide-[#EFE8DC]">
                      {career.readGuide.typicalWorkday.map((slot) => (
                        <li
                          key={slot.time}
                          className="grid grid-cols-1 gap-1 py-2.5 sm:grid-cols-12 sm:gap-4"
                        >
                          <span className="font-mono text-xs font-medium text-[#55644B] tabular-nums sm:col-span-2">
                            {slot.time}
                          </span>
                          <span className="text-sm leading-relaxed text-[#4B4640] sm:col-span-10">
                            {slot.activity}
                          </span>
                        </li>
                      ))}
                    </ol>
                  </div>

                  <div className="grid grid-cols-1 gap-6 border-t border-[#ECE4D6] pt-6 sm:grid-cols-2">
                    <div>
                      <h4 className="font-display text-lg font-medium text-[#292724]">
                        Core skills
                      </h4>
                      <ul className="mt-2.5 space-y-1.5 text-sm text-[#4B4640]">
                        {career.readGuide.skills.map((skill) => (
                          <li key={skill}>· {skill}</li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <h4 className="font-display text-lg font-medium text-[#292724]">
                        Everyday tools
                      </h4>
                      <ul className="mt-2.5 space-y-1.5 text-sm text-[#4B4640]">
                        {career.readGuide.tools.map((tool) => (
                          <li key={tool}>· {tool}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-6 border-t border-[#ECE4D6] pt-6 sm:grid-cols-2">
                    <div>
                      <h4 className="font-display text-lg font-medium text-[#292724]">
                        Qualifications &amp; entry paths
                      </h4>
                      <ul className="mt-2.5 space-y-2 text-sm leading-relaxed text-[#4B4640]">
                        {career.readGuide.qualifications.map((q) => (
                          <li key={q}>· {q}</li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <h4 className="font-display text-lg font-medium text-[#292724]">
                        Career progression
                      </h4>
                      <ol className="mt-2.5 space-y-1.5 text-sm text-[#4B4640]">
                        {career.readGuide.progression.map((level, idx) => (
                          <li key={level} className="flex gap-2.5">
                            <span className="font-mono text-xs text-[#736C62] tabular-nums">
                              {idx + 1}.
                            </span>
                            <span>{level}</span>
                          </li>
                        ))}
                      </ol>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-6 border-t border-[#ECE4D6] pt-6 sm:grid-cols-2">
                    <div>
                      <h4 className="font-display text-lg font-medium text-[#292724]">
                        Honest challenges
                      </h4>
                      <ul className="mt-2.5 space-y-2 text-sm leading-relaxed text-[#4B4640]">
                        {career.readGuide.challenges.map((c) => (
                          <li key={c}>· {c}</li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <h4 className="font-display text-lg font-medium text-[#292724]">
                        Beginner steps to try now
                      </h4>
                      <ul className="mt-2.5 space-y-2 text-sm leading-relaxed text-[#4B4640]">
                        {career.readGuide.beginnerSteps.map((step) => (
                          <li key={step}>· {step}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </article>
              )}

              {/* MODE 2: WATCH (Roblox AI Storytime Auto-Script + Real Multi-Speaker TTS Voice + Honest Video Status) */}
              {careerMode === 'watch' && (
                <div className="space-y-6">
                  {/* Protagonist Profile & Avatar Selector (Strictly for Watch & Slides) */}
                  <div className="rounded-lg border border-[#E4DCCE] bg-[#FBF9F4] p-5 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#A9543B]">
                        <User className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>
                          Personalized Student Protagonist · {state.studentName}
                        </span>
                      </p>
                      <span className="text-xs text-[#736C62]">
                        Voice: {protagonist.studentVoiceName} · Mentor:{' '}
                        {career.mentor.name} ({career.mentor.voiceName})
                      </span>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <span className="block text-[11px] font-medium text-[#736C62]">
                          Student profile setting
                        </span>
                        <div className="mt-1.5 grid grid-cols-3 gap-1.5">
                          {(
                            [
                              {value: 'female', label: 'Female'},
                              {value: 'male', label: 'Male'},
                              {value: 'unspecified', label: 'Unspecified'},
                            ] as Array<{
                              value: StudentProfileGender;
                              label: string;
                            }>
                          ).map((opt) => (
                            <button
                              key={opt.value}
                              type="button"
                              onClick={() => handleSetProfileGender(opt.value)}
                              className={`min-h-[34px] rounded border px-2 py-1 text-xs font-medium cursor-pointer ${
                                state.profileGender === opt.value
                                  ? 'border-[#C66D52] bg-[#F4E9E2] text-[#292724]'
                                  : 'border-[#E4DCCE] bg-[#F8F5EF] text-[#5C564E] hover:border-[#C66D52]/60'
                              }`}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {state.profileGender === 'unspecified' ? (
                        <div>
                          <span className="block text-[11px] font-medium text-[#736C62]">
                            Choose your 3D storytime avatar
                          </span>
                          <div className="mt-1.5 grid grid-cols-3 gap-1.5">
                            {(
                              [
                                {value: 'female-lead', label: 'Female lead'},
                                {value: 'male-lead', label: 'Male lead'},
                                {value: 'neutral-studio', label: 'Neutral'},
                              ] as Array<{
                                value: ProtagonistAvatarChoice;
                                label: string;
                              }>
                            ).map((av) => (
                              <button
                                key={av.value}
                                type="button"
                                onClick={() => handleSetAvatarChoice(av.value)}
                                className={`min-h-[34px] rounded border px-2 py-1 text-xs font-medium cursor-pointer ${
                                  state.avatarChoice === av.value
                                    ? 'border-[#292724] bg-[#292724] text-[#F8F5EF]'
                                    : 'border-[#E4DCCE] bg-[#F8F5EF] text-[#5C564E] hover:border-[#C66D52]/60'
                                }`}
                              >
                                {av.label}
                              </button>
                            ))}
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-end">
                          <p className="text-xs leading-relaxed text-[#5C564E]">
                            Active character:{' '}
                            <strong className="text-[#292724]">
                              {protagonist.label}
                            </strong>
                            . Maintained consistently across scenes, dialogue,
                            and matching slides.
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Main Watch Episode Stage + Actions */}
                  <div className="rounded-lg border border-[#E4DCCE] bg-[#FBF9F4] p-6 sm:p-7">
                    <div className="grid grid-cols-1 gap-7 md:grid-cols-12 items-start">
                      {/* Left: 9:16 Vertical Preview Stage (Honest Storyboard + Live Audio Subtitle Sync) */}
                      <div className="md:col-span-5">
                        <div className="mx-auto max-w-[270px] overflow-hidden rounded-lg border border-[#DDD3C3] bg-[#211F1C] text-[#F8F5EF]">
                          <div className="flex items-center justify-between border-b border-[#F8F5EF]/10 px-3.5 py-2 text-[10px] font-mono text-[#D7B66D]">
                            <span>9:16 STORYTIME</span>
                            <span>
                              {voiceTrack
                                ? `SCENE 0${activeAudioSceneIndex + 1} · AUDIO`
                                : 'STORYBOARD PREVIEW'}
                            </span>
                          </div>

                          <div className="relative aspect-[9/14] w-full bg-[#292724]">
                            {activeWatchPreviewSlide?.conceptImage ? (
                              <img
                                src={activeWatchPreviewSlide.conceptImage}
                                alt={
                                  activeWatchPreviewSlide.conceptImageAlt ??
                                  `${career.title} Roblox-storytime storyboard preview`
                                }
                                referrerPolicy="no-referrer"
                                className="h-full w-full object-cover object-top"
                              />
                            ) : (
                              <div className="flex h-full flex-col items-center justify-center p-5 text-center space-y-3">
                                <Film
                                  className="h-8 w-8 text-[#D7B66D]"
                                  aria-hidden="true"
                                />
                                <p className="font-display text-base font-medium text-[#FAF7F2]">
                                  {generatedEpisode?.episodeTitle ??
                                    career.watchSpec.episodeTitle}
                                </p>
                                <p className="text-[11px] leading-relaxed text-[#CFC7BA]">
                                  {generatedEpisode
                                    ? `Scene 0${activeAudioSceneIndex + 1}: ${generatedEpisode.scenes[activeAudioSceneIndex]?.environment ?? ''}`
                                    : 'Generate the Gemini storytime script and multi-speaker voice audio to preview this episode.'}
                                </p>
                              </div>
                            )}

                            {/* Synchronized Yellow/White English Subtitle Caption Bar */}
                            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#141311]/95 via-[#141311]/80 to-transparent px-3.5 pt-8 pb-3.5">
                              <p className="text-center text-xs font-semibold leading-snug text-[#F7DC79]">
                                &ldquo;{activeSubtitleLine}&rdquo;
                              </p>
                            </div>
                          </div>

                          <div className="border-t border-[#F8F5EF]/10 bg-[#1A1815] px-3 py-2 text-center text-[10px] text-[#CFC7BA]">
                            Storyboard + real voice preview · Animated MP4
                            requires Veo/Flow
                          </div>
                        </div>
                      </div>

                      {/* Right: Controls, Multi-Speaker Audio Player & Honest Production Status */}
                      <div className="md:col-span-7 space-y-5">
                        <div>
                          <p className="text-xs font-semibold tracking-[0.12em] uppercase text-[#A9543B]">
                            Watch Mode · Viral Roblox AI Storytime Engine
                          </p>
                          <h3 className="mt-1 font-display text-2xl font-medium text-[#292724]">
                            {generatedEpisode?.episodeTitle ??
                              career.watchSpec.episodeTitle}
                          </h3>
                          <p className="mt-2 text-sm leading-relaxed text-[#5C564E]">
                            Gemini automatically writes an original, fast-paced
                            4-scene career story starring{' '}
                            <strong className="text-[#292724]">
                              {state.studentName}
                            </strong>{' '}
                            and{' '}
                            <strong className="text-[#292724]">
                              {career.mentor.name}
                            </strong>
                            —complete with opening hook, narration, expressive
                            dialogue, camera cuts, SFX cues, and Veo clip
                            prompts—then voices it using real two-speaker Gemini
                            TTS audio.
                          </p>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex flex-wrap gap-2.5">
                          <button
                            type="button"
                            onClick={handleGenerateEpisodeScript}
                            disabled={scriptLoading}
                            className="inline-flex min-h-[42px] items-center gap-2 rounded-md bg-[#292724] px-4 py-2 text-xs font-medium text-[#F8F5EF] hover:bg-[#3E3A35] disabled:opacity-50 cursor-pointer"
                          >
                            {scriptLoading ? (
                              <>
                                <Loader2
                                  className="h-3.5 w-3.5 animate-spin"
                                  aria-hidden="true"
                                />
                                <span>Writing Script with Gemini…</span>
                              </>
                            ) : (
                              <>
                                <Sparkles
                                  className="h-3.5 w-3.5"
                                  aria-hidden="true"
                                />
                                <span>
                                  {generatedEpisode
                                    ? 'Regenerate Storytime Script'
                                    : 'Generate Storytime Script (Gemini)'}
                                </span>
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={handleGenerateVoiceTrack}
                            disabled={voiceLoading}
                            className="inline-flex min-h-[42px] items-center gap-2 rounded-md border border-[#C66D52] bg-[#F4E9E2] px-4 py-2 text-xs font-semibold text-[#8E3F29] hover:bg-[#EEDCD1] disabled:opacity-50 cursor-pointer"
                          >
                            {voiceLoading ? (
                              <>
                                <Loader2
                                  className="h-3.5 w-3.5 animate-spin"
                                  aria-hidden="true"
                                />
                                <span>Synthesizing 2-Speaker Voice…</span>
                              </>
                            ) : (
                              <>
                                <Volume2
                                  className="h-3.5 w-3.5"
                                  aria-hidden="true"
                                />
                                <span>
                                  {voiceTrack
                                    ? 'Regenerate Multi-Speaker Voice'
                                    : 'Generate Multi-Speaker Voice Audio'}
                                </span>
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => setCareerMode('slides')}
                            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-md border border-[#DDD3C3] bg-[#F8F5EF] px-3.5 py-2 text-xs font-medium text-[#292724] hover:border-[#C66D52] cursor-pointer"
                          >
                            <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Open Synced Slides</span>
                          </button>
                        </div>

                        {scriptError && (
                          <div
                            role="alert"
                            className="flex items-start gap-2 rounded-md border border-[#D49B8C] bg-[#FBF4F1] p-3.5 text-xs text-[#8A3222]"
                          >
                            <AlertCircle
                              className="mt-0.5 h-4 w-4 shrink-0"
                              aria-hidden="true"
                            />
                            <span>{scriptError}</span>
                          </div>
                        )}

                        {voiceError && (
                          <div
                            role="alert"
                            className="flex items-start gap-2 rounded-md border border-[#D49B8C] bg-[#FBF4F1] p-3.5 text-xs text-[#8A3222]"
                          >
                            <AlertCircle
                              className="mt-0.5 h-4 w-4 shrink-0"
                              aria-hidden="true"
                            />
                            <span>{voiceError}</span>
                          </div>
                        )}

                        {/* Real Playable Multi-Speaker WAV Audio Player */}
                        {voiceTrack && (
                          <div className="rounded-md border border-[#D5DFCD] bg-[#EEF3EA] p-4 space-y-2.5">
                            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                              <span className="font-semibold text-[#3F4E36]">
                                Real Multi-Speaker Voice Audio Ready (Gemini TTS
                                · WAV)
                              </span>
                              <span className="font-mono text-[11px] text-[#55644B]">
                                {state.studentName}: {voiceTrack.studentVoice} ·{' '}
                                {career.mentor.name}: {voiceTrack.mentorVoice}
                              </span>
                            </div>
                            <audio
                              ref={audioRef}
                              controls
                              src={voiceTrack.audioDataUrl}
                              onTimeUpdate={(e) =>
                                setAudioCurrentTime(e.currentTarget.currentTime)
                              }
                              onLoadedMetadata={(e) =>
                                setAudioDuration(e.currentTarget.duration || 0)
                              }
                              className="w-full"
                            />
                            <p className="text-[11px] text-[#4C5C43]">
                              Press play to hear distinct Student &amp; Mentor
                              voices while the 9:16 storyboard preview and
                              English subtitles sync automatically.
                            </p>
                          </div>
                        )}

                        {/* Honest Production Capability Boundary */}
                        <div className="rounded-md border border-[#E4DCCE] bg-[#F8F5EF] p-4 text-xs leading-relaxed text-[#5C564E] space-y-1.5">
                          <p className="font-semibold text-[#292724]">
                            Transparent Production Status
                          </p>
                          <p>
                            <strong className="text-[#3F4E36]">
                              Generated directly here:
                            </strong>{' '}
                            Gemini Roblox-storytime scripts, real two-speaker
                            spoken WAV audio, synchronized English subtitles,
                            and matching illustrated Slides.
                          </p>
                          <p>
                            <strong className="text-[#A9543B]">
                              Requires paid Veo / Flow / Lyria workflow:
                            </strong>{' '}
                            Full animated 9:16 MP4 video rendering and
                            background music tracks (0 animated MP4 files
                            rendered yet). Use the per-scene Veo prompts below
                            to render finished clips in Google Flow or Veo.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Generated Full 4-Scene Roblox Storytime Script Breakdown */}
                  {generatedEpisode && (
                    <div className="rounded-lg border border-[#E4DCCE] bg-[#FBF9F4] p-6 sm:p-7 space-y-6">
                      <div className="border-b border-[#ECE4D6] pb-4 space-y-2">
                        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#55644B]">
                          Generated Gemini Episode Script · Synced to Slides
                        </p>
                        <h4 className="font-display text-2xl font-medium text-[#292724]">
                          {generatedEpisode.episodeTitle}
                        </h4>
                        <p className="rounded-md border border-[#E3D5CA] bg-[#F4EAE3] px-4 py-3 text-sm font-medium text-[#292724]">
                          <span className="mr-2 font-mono text-xs uppercase text-[#A9543B]">
                            0–3s Hook:
                          </span>
                          &ldquo;{generatedEpisode.openingHook}&rdquo;
                        </p>
                      </div>

                      <div className="space-y-4">
                        {generatedEpisode.scenes.map((scene) => {
                          const isPromptOpen =
                            expandedVeoScene === scene.sceneNumber;
                          return (
                            <div
                              key={scene.sceneNumber}
                              className="rounded-lg border border-[#E4DCCE] bg-[#F8F5EF] p-5 space-y-3"
                            >
                              <div className="flex flex-wrap items-baseline justify-between gap-2">
                                <h5 className="font-display text-lg font-medium text-[#292724]">
                                  <span className="mr-2 font-mono text-xs text-[#A9543B]">
                                    SCENE 0{scene.sceneNumber}
                                  </span>
                                  {scene.sceneTitle}
                                </h5>
                                <span className="font-mono text-xs text-[#736C62] tabular-nums">
                                  {scene.startSeconds}s – {scene.endSeconds}s ·{' '}
                                  {scene.environment}
                                </span>
                              </div>

                              <p className="text-sm leading-relaxed text-[#292724]">
                                <strong className="text-xs uppercase tracking-wide text-[#736C62]">
                                  Narration:{' '}
                                </strong>
                                {scene.narration}
                              </p>

                              {scene.dialogue.length > 0 && (
                                <div className="space-y-1.5 border-l-2 border-[#C66D52] pl-3.5">
                                  {scene.dialogue.map((line, dIdx) => (
                                    <p
                                      key={`${scene.sceneNumber}-${dIdx}`}
                                      className="text-sm text-[#292724]"
                                    >
                                      <strong className="text-[#A9543B]">
                                        {line.speaker}
                                      </strong>{' '}
                                      <span className="text-xs text-[#736C62]">
                                        ({line.emotion})
                                      </span>
                                      : &ldquo;{line.line}&rdquo;
                                    </p>
                                  ))}
                                </div>
                              )}

                              <div className="grid grid-cols-1 gap-2 border-t border-[#E6DDD0] pt-3 text-xs text-[#5C564E] sm:grid-cols-2">
                                <p>
                                  <strong className="text-[#292724]">
                                    Actions &amp; Reactions:
                                  </strong>{' '}
                                  {scene.characterActions}
                                </p>
                                <p>
                                  <strong className="text-[#292724]">
                                    Camera:
                                  </strong>{' '}
                                  {scene.cameraDirection}
                                </p>
                                <p>
                                  <strong className="text-[#292724]">
                                    Music / Audio Cue:
                                  </strong>{' '}
                                  {scene.audioAndMusicCue}
                                </p>
                                <p>
                                  <strong className="text-[#292724]">
                                    SFX &amp; Subtitle:
                                  </strong>{' '}
                                  {scene.sfxCue} · &ldquo;{scene.subtitleText}
                                  &rdquo;
                                </p>
                              </div>

                              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setExpandedVeoScene(
                                      isPromptOpen ? null : scene.sceneNumber,
                                    )
                                  }
                                  className="text-xs font-medium text-[#A9543B] underline hover:text-[#292724] cursor-pointer"
                                >
                                  {isPromptOpen
                                    ? 'Hide Veo / Flow 9:16 clip prompt'
                                    : 'View Veo / Flow 9:16 clip prompt'}
                                </button>

                                {isPromptOpen && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleCopyVeoPrompt(
                                        scene.sceneNumber,
                                        scene.veoClipPrompt,
                                      )
                                    }
                                    className="inline-flex items-center gap-1 rounded border border-[#DDD3C3] bg-[#FBF9F4] px-2.5 py-1 text-[11px] font-medium text-[#292724] hover:border-[#C66D52] cursor-pointer"
                                  >
                                    <Copy
                                      className="h-3 w-3"
                                      aria-hidden="true"
                                    />
                                    <span>
                                      {copiedScene === scene.sceneNumber
                                        ? 'Copied'
                                        : 'Copy Veo prompt'}
                                    </span>
                                  </button>
                                )}
                              </div>

                              {isPromptOpen && (
                                <p className="rounded border border-[#DDD3C3] bg-[#FBF9F4] p-3 font-mono text-[11px] leading-relaxed text-[#4B4640]">
                                  {scene.veoClipPrompt}
                                </p>
                              )}
                            </div>
                          );
                        })}
                      </div>

                      <div className="rounded-md border border-[#D5DFCD] bg-[#EEF3EA] p-4 text-sm text-[#292724]">
                        <strong className="text-xs uppercase tracking-wide text-[#3F4E36]">
                          Episode Takeaway:{' '}
                        </strong>
                        {generatedEpisode.moralTakeaway}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* MODE 3: SLIDES (Sequential Storyboard Synced With Generated Episode + Fullscreen Viewer) */}
              {careerMode === 'slides' && activeSlide && (
                <div className="rounded-lg border border-[#E4DCCE] bg-[#FBF9F4] p-6 sm:p-8">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#ECE4D6] pb-4">
                    <div>
                      <p className="text-xs font-semibold tracking-[0.12em] uppercase text-[#55644B]">
                        Slides Storyboard · Scene{' '}
                        <span className="font-mono tabular-nums">
                          {activeSlide.sceneNumber} / {totalSlides}
                        </span>
                        {generatedEpisode ? ' · Synced with Gemini Script' : ''}
                      </p>
                      <h3 className="mt-1 font-display text-xl font-medium text-[#292724]">
                        {activeSlide.environment}
                      </h3>
                    </div>

                    <div className="flex items-center gap-2">
                      {!generatedEpisode && (
                        <button
                          type="button"
                          onClick={handleGenerateEpisodeScript}
                          disabled={scriptLoading}
                          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md bg-[#292724] px-3 py-1.5 text-xs font-medium text-[#F8F5EF] hover:bg-[#3E3A35] disabled:opacity-50 cursor-pointer"
                        >
                          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>
                            {scriptLoading
                              ? 'Generating…'
                              : 'Sync with Gemini Script'}
                          </span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setSlideFullscreen(true)}
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-[#DDD3C3] bg-[#F8F5EF] px-3 py-1.5 text-xs font-medium text-[#292724] hover:border-[#C66D52] cursor-pointer"
                      >
                        <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Full-screen view</span>
                      </button>
                    </div>
                  </div>

                  {/* Progress Indicator */}
                  <div className="mt-4 flex gap-1.5" aria-hidden="true">
                    {syncedSlides.map((s, idx) => (
                      <div
                        key={s.id}
                        className={`h-1 flex-1 rounded-full transition-colors duration-150 ${
                          idx <= slideIndex ? 'bg-[#C66D52]' : 'bg-[#E4DCCE]'
                        }`}
                      />
                    ))}
                  </div>

                  <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-12 items-center">
                    <div className="md:col-span-5">
                      {activeSlide.conceptImage ? (
                        <div className="mx-auto max-w-[260px] overflow-hidden rounded-lg border border-[#DDD3C3] bg-[#292724]">
                          <div className="relative aspect-[3/4]">
                            <img
                              src={activeSlide.conceptImage}
                              alt={
                                activeSlide.conceptImageAlt ??
                                `${career.mentor.name} 3D story slide`
                              }
                              referrerPolicy="no-referrer"
                              className="h-full w-full object-cover object-top"
                            />
                            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#1D1B18]/95 via-[#1D1B18]/75 to-transparent p-3.5">
                              <p className="text-center text-xs font-semibold leading-snug text-[#F7DC79]">
                                &ldquo;{activeSlide.captionPreview}&rdquo;
                              </p>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="mx-auto flex aspect-[3/4] max-w-[260px] flex-col justify-between rounded-lg border border-dashed border-[#CFC4B2] bg-[#F4EFE6] p-5">
                          <span className="font-mono text-xs text-[#736C62] tabular-nums">
                            SCENE 0{activeSlide.sceneNumber}
                          </span>
                          <div className="space-y-2 text-center">
                            <p className="font-display text-base font-medium text-[#292724]">
                              {activeSlide.speaker}
                            </p>
                            <p className="text-xs leading-relaxed text-[#5C564E]">
                              {protagonist.label} · Roblox-storytime 3D scene
                              frame synced with your Watch episode script.
                            </p>
                          </div>
                          <p className="text-center text-[11px] font-medium text-[#A9543B]">
                            Static storyboard slide · Not a video
                          </p>
                        </div>
                      )}
                    </div>

                    <div className="md:col-span-7 space-y-4">
                      <div>
                        <p className="text-xs text-[#736C62]">
                          Speaker: {activeSlide.speaker}
                        </p>
                        <blockquote className="mt-2 font-display text-lg leading-relaxed text-[#292724]">
                          &ldquo;{activeSlide.captionPreview}&rdquo;
                        </blockquote>
                      </div>

                      <div className="border-t border-[#ECE4D6] pt-3 text-xs leading-relaxed text-[#5C564E] space-y-1.5">
                        <p>
                          <strong className="text-[#292724]">
                            Camera note:
                          </strong>{' '}
                          {activeSlide.cameraNote}
                        </p>
                        <p>
                          <strong className="text-[#292724]">
                            Sync status:
                          </strong>{' '}
                          {activeSlide.statusNote}
                        </p>
                      </div>

                      <div className="flex items-center justify-between border-t border-[#ECE4D6] pt-4">
                        <button
                          type="button"
                          onClick={() =>
                            setSlideIndex((prev) => Math.max(prev - 1, 0))
                          }
                          disabled={slideIndex === 0}
                          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md border border-[#DDD3C3] bg-[#F8F5EF] px-3.5 py-2 text-xs font-medium text-[#292724] disabled:opacity-40 hover:border-[#C66D52] cursor-pointer disabled:cursor-not-allowed"
                        >
                          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                          <span>Previous</span>
                        </button>

                        <span className="font-mono text-xs text-[#736C62] tabular-nums">
                          {slideIndex + 1} / {totalSlides}
                        </span>

                        <button
                          type="button"
                          onClick={() =>
                            setSlideIndex((prev) =>
                              Math.min(prev + 1, totalSlides - 1),
                            )
                          }
                          disabled={slideIndex === totalSlides - 1}
                          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md border border-[#DDD3C3] bg-[#F8F5EF] px-3.5 py-2 text-xs font-medium text-[#292724] disabled:opacity-40 hover:border-[#C66D52] cursor-pointer disabled:cursor-not-allowed"
                        >
                          <span>Next</span>
                          <ChevronRight
                            className="h-4 w-4"
                            aria-hidden="true"
                          />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </section>

            {/* Right Column: Individual Career Mentor powered by Shared Gemini Service */}
            <aside className="lg:col-span-4">
              <div className="flex h-full flex-col rounded-lg border border-[#E3D5CA] bg-[#F4EAE3] p-5 sm:p-6">
                <div className="border-b border-[#E3D5CA] pb-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold tracking-[0.12em] uppercase text-[#A9543B]">
                      Career Mentor
                    </span>
                    <MessageSquare
                      className="h-4 w-4 text-[#A9543B]"
                      aria-hidden="true"
                    />
                  </div>
                  <h3 className="mt-1.5 font-display text-xl font-medium text-[#292724]">
                    {career.mentor.name}
                  </h3>
                  <p className="text-xs text-[#5C564E]">
                    {career.mentor.roleTitle}
                  </p>
                </div>

                {/* Mentor Greeting + Live Gemini Conversation */}
                <div className="mt-4 flex-1 space-y-3 overflow-y-auto max-h-[420px] pr-1">
                  <div className="rounded-md border border-[#E4D7CD] bg-[#FBF9F4] p-3.5 text-sm leading-relaxed text-[#292724]">
                    <p className="text-[11px] font-medium text-[#A9543B]">
                      {career.mentor.name}
                    </p>
                    <p className="mt-1">{career.mentor.greeting}</p>
                  </div>

                  {mentorMessages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`rounded-md p-3.5 text-sm leading-relaxed whitespace-pre-wrap ${
                        msg.role === 'user'
                          ? 'ml-4 bg-[#292724] text-[#F8F5EF]'
                          : 'mr-2 border border-[#E4D7CD] bg-[#FBF9F4] text-[#292724]'
                      }`}
                    >
                      <p
                        className={`text-[11px] font-medium ${
                          msg.role === 'user'
                            ? 'text-[#D7B66D]'
                            : 'text-[#A9543B]'
                        }`}
                      >
                        {msg.role === 'user'
                          ? state.studentName
                          : career.mentor.name}
                      </p>
                      <p className="mt-1">{msg.content}</p>
                    </div>
                  ))}

                  {mentorLoading && (
                    <div className="flex items-center gap-2 rounded-md border border-[#E4D7CD] bg-[#FBF9F4] p-3 text-xs text-[#5C564E]">
                      <Loader2
                        className="h-3.5 w-3.5 animate-spin text-[#C66D52]"
                        aria-hidden="true"
                      />
                      <span>{career.mentor.name} is replying via Gemini…</span>
                    </div>
                  )}

                  {mentorError && (
                    <div
                      role="alert"
                      className="rounded-md border border-[#D49B8C] bg-[#FBF4F1] p-3 text-xs text-[#8A3222]"
                    >
                      <div className="flex items-start gap-2">
                        <AlertCircle
                          className="mt-0.5 h-4 w-4 shrink-0"
                          aria-hidden="true"
                        />
                        <div className="space-y-2">
                          <p>{mentorError}</p>
                          {lastMentorPrompt && (
                            <button
                              type="button"
                              onClick={() =>
                                handleSendMentorMessage(lastMentorPrompt)
                              }
                              className="inline-flex items-center gap-1 font-semibold underline hover:text-[#292724] cursor-pointer"
                            >
                              <RefreshCw
                                className="h-3 w-3"
                                aria-hidden="true"
                              />
                              <span>Retry message</span>
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Suggested Starter Questions */}
                {mentorMessages.length === 0 && (
                  <div className="mt-4 border-t border-[#E3D5CA] pt-3 space-y-1.5">
                    <p className="text-[11px] font-medium text-[#736C62]">
                      Ask {career.mentor.name}:
                    </p>
                    {career.mentor.sampleQuestions.map((q) => (
                      <button
                        key={q}
                        type="button"
                        disabled={mentorLoading}
                        onClick={() => handleSendMentorMessage(q)}
                        className="block w-full rounded border border-[#E3D5CA] bg-[#FBF9F4] px-3 py-2 text-left text-xs text-[#292724] transition-colors duration-150 hover:border-[#C66D52] cursor-pointer disabled:opacity-50"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                )}

                {/* Mentor Message Input */}
                <form
                  onSubmit={(event) => {
                    event.preventDefault();
                    handleSendMentorMessage();
                  }}
                  className="mt-4 flex gap-2 border-t border-[#E3D5CA] pt-4"
                >
                  <input
                    type="text"
                    value={mentorInput}
                    onChange={(event) => setMentorInput(event.target.value)}
                    placeholder={`Ask ${career.mentor.name} anything…`}
                    disabled={mentorLoading}
                    aria-label={`Ask ${career.mentor.name}`}
                    className="min-h-[42px] flex-1 rounded-md border border-[#D8C7BA] bg-[#FBF9F4] px-3 py-2 text-sm text-[#292724] placeholder:text-[#8E847A] focus:border-[#C66D52] focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={mentorLoading || !mentorInput.trim()}
                    aria-label="Send message to mentor"
                    className="inline-flex h-[42px] w-[42px] items-center justify-center rounded-md bg-[#292724] text-[#F8F5EF] transition-colors duration-150 hover:bg-[#3E3A35] disabled:opacity-40 shrink-0 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <Send className="h-4 w-4" aria-hidden="true" />
                  </button>
                </form>
              </div>
            </aside>
          </div>
        </div>
      ) : (
        /* TAB 2: Aptitude Assessment & Real Gemini Recommendations */
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <section className="space-y-6 lg:col-span-7">
            <div className="rounded-lg border border-[#E4DCCE] bg-[#FBF9F4] p-6 sm:p-7 space-y-5">
              <div>
                <h2 className="font-display text-2xl font-medium text-[#292724]">
                  Your background &amp; skills
                </h2>
                <p className="mt-1 text-sm text-[#5C564E]">
                  Shared automatically with Roadmap and NextPath Guide so every
                  recommendation reflects where you actually are today.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="discover-education"
                    className="block text-xs font-medium text-[#292724]"
                  >
                    Current education stage
                  </label>
                  <input
                    id="discover-education"
                    type="text"
                    value={educationInput}
                    onChange={(e) => setEducationInput(e.target.value)}
                    placeholder="e.g., 2nd-year Undergraduate"
                    className="mt-1.5 block w-full min-h-[42px] rounded-md border border-[#D8CEBE] bg-[#F8F5EF] px-3.5 py-2 text-sm text-[#292724] placeholder:text-[#988F82] focus:border-[#C66D52] focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="discover-field"
                    className="block text-xs font-medium text-[#292724]"
                  >
                    Stream, major, or subjects
                  </label>
                  <input
                    id="discover-field"
                    type="text"
                    value={fieldInput}
                    onChange={(e) => setFieldInput(e.target.value)}
                    placeholder="e.g., Computer Science & Economics"
                    className="mt-1.5 block w-full min-h-[42px] rounded-md border border-[#D8CEBE] bg-[#F8F5EF] px-3.5 py-2 text-sm text-[#292724] placeholder:text-[#988F82] focus:border-[#C66D52] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="discover-skills"
                  className="block text-xs font-medium text-[#292724]"
                >
                  Existing skills you already practice
                </label>
                <div className="mt-1.5 flex gap-2">
                  <input
                    id="discover-skills"
                    type="text"
                    value={skillDraft}
                    onChange={(e) => setSkillDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddSkill();
                      }
                    }}
                    placeholder="e.g., Python, Figma, Public Speaking"
                    className="min-h-[42px] flex-1 rounded-md border border-[#D8CEBE] bg-[#F8F5EF] px-3.5 py-2 text-sm text-[#292724] placeholder:text-[#988F82] focus:border-[#C66D52] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleAddSkill}
                    className="min-h-[42px] rounded-md border border-[#292724] bg-[#292724] px-4 py-2 text-xs font-medium text-[#F8F5EF] hover:bg-[#3E3A35] cursor-pointer"
                  >
                    Add skill
                  </button>
                </div>

                {state.existingSkills.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {state.existingSkills.map((skill) => (
                      <button
                        key={skill}
                        type="button"
                        onClick={() => handleRemoveSkill(skill)}
                        title="Remove skill"
                        className="inline-flex items-center gap-1.5 rounded border border-[#DDD3C3] bg-[#F8F5EF] px-2.5 py-1 text-xs text-[#292724] hover:border-[#C66D52] cursor-pointer"
                      >
                        <span>{skill}</span>
                        <span aria-hidden="true" className="text-[#A9543B]">
                          ×
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Aptitude Questions */}
            <div className="rounded-lg border border-[#E4DCCE] bg-[#FBF9F4] p-6 sm:p-7 space-y-6">
              <div className="flex items-baseline justify-between gap-4">
                <h2 className="font-display text-2xl font-medium text-[#292724]">
                  Aptitude &amp; interest reflection
                </h2>
                <span className="font-mono text-xs text-[#736C62] tabular-nums">
                  {answeredCount} / {APTITUDE_QUESTIONS.length} answered
                </span>
              </div>

              <div className="space-y-6">
                {APTITUDE_QUESTIONS.map((q, qIdx) => {
                  const selectedVal = state.assessmentAnswers[q.id];
                  return (
                    <fieldset
                      key={q.id}
                      className="border-t border-[#ECE4D6] pt-5 first:border-t-0 first:pt-0"
                    >
                      <legend className="text-sm font-semibold text-[#292724]">
                        <span className="mr-2 font-mono text-xs text-[#A9543B] tabular-nums">
                          0{qIdx + 1}
                        </span>
                        {q.prompt}
                      </legend>
                      <div className="mt-3 grid grid-cols-1 gap-2">
                        {q.options.map((opt) => {
                          const isChecked = selectedVal === opt.value;
                          return (
                            <button
                              key={opt.value}
                              type="button"
                              onClick={() => handleAnswerChange(q.id, opt.value)}
                              className={`flex min-h-[42px] items-center justify-between gap-3 rounded-md border px-3.5 py-2.5 text-left text-sm transition-colors duration-150 cursor-pointer ${
                                isChecked
                                  ? 'border-[#C66D52] bg-[#F4E9E2] font-medium text-[#292724]'
                                  : 'border-[#E4DCCE] bg-[#F8F5EF] text-[#4B4640] hover:border-[#C66D52]/60'
                              }`}
                            >
                              <span>{opt.label}</span>
                              {isChecked && (
                                <Check
                                  className="h-4 w-4 text-[#A9543B] shrink-0"
                                  aria-hidden="true"
                                />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </fieldset>
                  );
                })}
              </div>

              <div className="border-t border-[#ECE4D6] pt-5 flex flex-wrap items-center justify-between gap-4">
                <p className="text-xs text-[#736C62]">
                  Uses server-side Gemini analysis across all 8 NextPath tracks.
                </p>
                <button
                  type="button"
                  disabled={recLoading || answeredCount === 0}
                  onClick={handleRunRecommendations}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-[#292724] px-5 py-2.5 text-sm font-medium text-[#F8F5EF] transition-colors duration-150 hover:bg-[#3E3A35] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                >
                  {recLoading ? (
                    <>
                      <Loader2
                        className="h-4 w-4 animate-spin"
                        aria-hidden="true"
                      />
                      <span>Analyzing with Gemini…</span>
                    </>
                  ) : (
                    <>
                      <span>Get Personalized Recommendations</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </>
                  )}
                </button>
              </div>
            </div>
          </section>

          {/* Right Column: Live Gemini Recommendations */}
          <aside className="lg:col-span-5 space-y-5">
            {recError && (
              <div
                role="alert"
                className="rounded-lg border border-[#D49B8C] bg-[#FBF4F1] p-5 text-sm text-[#8A3222]"
              >
                <div className="flex items-start gap-2.5">
                  <AlertCircle
                    className="mt-0.5 h-4 w-4 shrink-0"
                    aria-hidden="true"
                  />
                  <div className="space-y-2.5">
                    <p>{recError}</p>
                    <button
                      type="button"
                      onClick={handleRunRecommendations}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold underline hover:text-[#292724] cursor-pointer"
                    >
                      <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Retry Gemini analysis</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {state.discoverRecommendations.length > 0 ? (
              <div className="rounded-lg border border-[#E4DCCE] bg-[#FBF9F4] p-6 space-y-5">
                <div>
                  <p className="text-xs font-semibold tracking-[0.12em] uppercase text-[#55644B]">
                    Gemini Recommendation Report
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-[#292724]">
                    {state.discoverOverallInsight}
                  </p>
                </div>

                <div className="divide-y divide-[#ECE4D6]">
                  {state.discoverRecommendations.map((rec, idx) => (
                    <div
                      key={rec.careerId}
                      className="py-5 first:pt-2 last:pb-0"
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <h3 className="font-display text-lg font-medium text-[#292724]">
                          <span className="mr-2 font-mono text-xs text-[#A9543B] tabular-nums">
                            0{idx + 1}
                          </span>
                          {rec.careerTitle}
                        </h3>
                      </div>
                      <p className="mt-2 text-sm leading-relaxed text-[#4B4640]">
                        {rec.whyItFits}
                      </p>

                      {rec.skillGapsToClose.length > 0 && (
                        <p className="mt-2.5 text-xs text-[#736C62]">
                          <strong className="text-[#292724]">
                            Skills to grow:
                          </strong>{' '}
                          {rec.skillGapsToClose.join(' · ')}
                        </p>
                      )}

                      <p className="mt-1.5 text-xs text-[#55644B]">
                        <strong className="text-[#292724]">First step:</strong>{' '}
                        {rec.firstStep}
                      </p>

                      <div className="mt-3.5 flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setViewedCareerId(rec.careerId);
                            handleSetTargetCareer(rec.careerId);
                            setActiveTab('explore');
                          }}
                          className="min-h-[36px] rounded border border-[#DDD3C3] bg-[#F8F5EF] px-3 py-1.5 text-xs font-medium text-[#292724] hover:border-[#C66D52] cursor-pointer"
                        >
                          Read &amp; Meet Mentor
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            handleSetTargetCareer(rec.careerId);
                            onNavigate('roadmap');
                          }}
                          className="min-h-[36px] rounded bg-[#292724] px-3 py-1.5 text-xs font-medium text-[#F8F5EF] hover:bg-[#3E3A35] cursor-pointer"
                        >
                          Build Roadmap →
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="rounded-lg border border-[#E4DCCE] bg-[#FBF9F4] p-6">
                <p className="text-xs font-semibold tracking-[0.12em] uppercase text-[#736C62]">
                  Awaiting your answers
                </p>
                <h3 className="mt-2 font-display text-xl font-medium text-[#292724]">
                  No recommendations generated yet
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#5C564E]">
                  Answer at least one reflection question on the left and run
                  the Gemini analysis. NextPath Guide will explain which careers
                  fit your working style, identify real skill gaps, and carry
                  your choice directly into Roadmap.
                </p>
              </div>
            )}
          </aside>
        </div>
      )}

      {/* Fullscreen Slides Modal */}
      {slideFullscreen && activeSlide && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${career.title} slide ${activeSlide.sceneNumber}`}
          className="fixed inset-0 z-50 flex flex-col bg-[#1F1D1A] text-[#F8F5EF] p-5 sm:p-8"
        >
          <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4 border-b border-[#F8F5EF]/15 pb-4">
            <div className="text-xs sm:text-sm">
              <span className="font-mono text-[#D7B66D] tabular-nums">
                Scene {activeSlide.sceneNumber} / {totalSlides}
              </span>
              <span className="mx-2 opacity-40">·</span>
              <span>{career.title} Storyboard</span>
            </div>
            <button
              type="button"
              onClick={() => setSlideFullscreen(false)}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md border border-[#F8F5EF]/25 px-3.5 py-2 text-xs font-medium text-[#F8F5EF] hover:bg-[#F8F5EF]/10 cursor-pointer"
            >
              <Minimize2 className="h-4 w-4" aria-hidden="true" />
              <span>Exit full screen</span>
            </button>
          </div>

          <div className="mx-auto flex flex-1 w-full max-w-5xl flex-col items-center justify-center gap-6 py-6 md:flex-row md:gap-10">
            <div className="w-full max-w-[300px] shrink-0">
              {activeSlide.conceptImage ? (
                <div className="overflow-hidden rounded-lg border border-[#F8F5EF]/20">
                  <img
                    src={activeSlide.conceptImage}
                    alt={activeSlide.conceptImageAlt ?? activeSlide.environment}
                    referrerPolicy="no-referrer"
                    className="aspect-[3/4] w-full object-cover object-top"
                  />
                </div>
              ) : (
                <div className="flex aspect-[3/4] flex-col items-center justify-center rounded-lg border border-dashed border-[#F8F5EF]/30 bg-[#2A2723] p-6 text-center">
                  <p className="font-display text-lg text-[#FAF7F2]">
                    {activeSlide.speaker}
                  </p>
                  <p className="mt-2 text-xs text-[#CFC7BA]">
                    {protagonist.label} · Synced storyboard frame
                  </p>
                </div>
              )}
            </div>

            <div className="max-w-lg space-y-4">
              <p className="text-xs uppercase tracking-[0.14em] text-[#D7B66D]">
                {activeSlide.environment}
              </p>
              <blockquote className="font-display text-2xl leading-snug text-[#FAF7F2]">
                &ldquo;{activeSlide.captionPreview}&rdquo;
              </blockquote>
              <p className="text-xs leading-relaxed text-[#CFC7BA]">
                {activeSlide.cameraNote} — {activeSlide.statusNote}
              </p>
            </div>
          </div>

          <div className="mx-auto flex w-full max-w-5xl items-center justify-between border-t border-[#F8F5EF]/15 pt-4">
            <button
              type="button"
              onClick={() => setSlideIndex((prev) => Math.max(prev - 1, 0))}
              disabled={slideIndex === 0}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-md border border-[#F8F5EF]/25 px-4 py-2 text-sm disabled:opacity-35 hover:bg-[#F8F5EF]/10 cursor-pointer disabled:cursor-not-allowed"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              <span>Previous</span>
            </button>
            <span className="font-mono text-xs text-[#CFC7BA] tabular-nums">
              {slideIndex + 1} / {totalSlides}
            </span>
            <button
              type="button"
              onClick={() =>
                setSlideIndex((prev) => Math.min(prev + 1, totalSlides - 1))
              }
              disabled={slideIndex === totalSlides - 1}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-md border border-[#F8F5EF]/25 px-4 py-2 text-sm disabled:opacity-35 hover:bg-[#F8F5EF]/10 cursor-pointer disabled:cursor-not-allowed"
            >
              <span>Next</span>
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
