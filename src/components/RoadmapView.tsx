import React, {useState} from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  Loader2,
  Map,
  RefreshCw,
} from 'lucide-react';
import {CAREER_PROFILES, getCareerById} from '../data/careers.ts';
import {
  CareerAiError,
  requestCareerRoadmap,
} from '../services/careerAiClient.ts';
import type {
  ActiveView,
  RoadmapMilestone,
  SavedRoadmap,
  StudentState,
} from '../types/careerOS.ts';

interface RoadmapViewProps {
  state: StudentState;
  onUpdateState: (updater: (prev: StudentState) => StudentState) => void;
  onNavigate: (view: ActiveView) => void;
}

const TIMEFRAMES = [
  'Next 3 months',
  'Next 6 to 12 months',
  '18-month graduation plan',
];

export function RoadmapView({
  state,
  onUpdateState,
  onNavigate,
}: RoadmapViewProps) {
  const [selectedCareerId, setSelectedCareerId] = useState<string>(
    state.selectedCareerId ??
      state.roadmap?.careerId ??
      CAREER_PROFILES[0].id,
  );
  const [timeframe, setTimeframe] = useState<string>(
    state.roadmap?.timeframe ?? TIMEFRAMES[1],
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const targetCareer =
    getCareerById(selectedCareerId) ?? CAREER_PROFILES[0];

  const handleCareerSelect = (careerId: string) => {
    setSelectedCareerId(careerId);
    const found = getCareerById(careerId);
    if (found) {
      onUpdateState((prev) => ({
        ...prev,
        selectedCareerId: found.id,
        careerInterests: prev.careerInterests.includes(found.title)
          ? prev.careerInterests
          : [...prev.careerInterests, found.title],
      }));
    }
  };

  const handleGenerateRoadmap = async () => {
    if (loading) return;
    setError(null);
    setLoading(true);

    try {
      const generated = await requestCareerRoadmap({
        state: {
          ...state,
          selectedCareerId: targetCareer.id,
        },
        targetCareerTitle: targetCareer.title,
        targetCareerDescription: targetCareer.summary,
        timeframe,
      });

      const milestones: RoadmapMilestone[] = [
        ...generated.shortTermMilestones.map((m, idx) => ({
          id: `st-${Date.now()}-${idx}`,
          horizon: 'short-term' as const,
          title: m.title,
          timeframe: m.timeframe,
          description: m.description,
          whyItMatters: m.whyItMatters,
          completed: false,
        })),
        ...generated.longTermMilestones.map((m, idx) => ({
          id: `lt-${Date.now()}-${idx}`,
          horizon: 'long-term' as const,
          title: m.title,
          timeframe: m.timeframe,
          description: m.description,
          whyItMatters: m.whyItMatters,
          completed: false,
        })),
      ];

      const saved: SavedRoadmap = {
        careerId: targetCareer.id,
        careerTitle: targetCareer.title,
        timeframe,
        generatedAt: new Date().toISOString(),
        rationale: generated.rationale,
        prioritySkills: generated.prioritySkills,
        qualificationsAndCertifications:
          generated.qualificationsAndCertifications,
        alternativePathways: generated.alternativePathways,
        milestones,
      };

      onUpdateState((prev) => ({
        ...prev,
        selectedCareerId: targetCareer.id,
        identifiedSkillGaps: Array.from(
          new Set([...generated.prioritySkills, ...prev.identifiedSkillGaps]),
        ).slice(0, 10),
        roadmap: saved,
      }));
    } catch (err) {
      setError(
        err instanceof CareerAiError
          ? err.message
          : 'Could not generate your roadmap right now.',
      );
    } finally {
      setLoading(false);
    }
  };

  const handleToggleMilestone = (milestoneId: string) => {
    onUpdateState((prev) => {
      if (!prev.roadmap) return prev;
      return {
        ...prev,
        roadmap: {
          ...prev.roadmap,
          milestones: prev.roadmap.milestones.map((m) =>
            m.id === milestoneId
              ? {
                  ...m,
                  completed: !m.completed,
                  completedAt: !m.completed
                    ? new Date().toISOString()
                    : undefined,
                }
              : m,
          ),
        },
      };
    });
  };

  const roadmap = state.roadmap;
  const roadmapMatchesTarget = roadmap?.careerId === targetCareer.id;
  const shortTerm =
    roadmap?.milestones.filter((m) => m.horizon === 'short-term') ?? [];
  const longTerm =
    roadmap?.milestones.filter((m) => m.horizon === 'long-term') ?? [];
  const completedCount =
    roadmap?.milestones.filter((m) => m.completed).length ?? 0;
  const totalCount = roadmap?.milestones.length ?? 0;

  return (
    <div className="mx-auto w-full max-w-6xl px-5 py-7 sm:px-8 lg:py-9">
      {/* Top Bar */}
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
            <span className="font-mono text-[#55644B]">02</span> ROADMAP · Step
            2 of 3 in the connected journey
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigate('discover')}
            className="min-h-[38px] rounded-md border border-[#E4DCCE] bg-[#FBF9F4] px-3.5 py-1.5 text-xs font-medium text-[#5C564E] hover:border-[#C66D52] hover:text-[#292724] whitespace-nowrap cursor-pointer"
          >
            ← Back to Discover
          </button>
          <button
            type="button"
            onClick={() => onNavigate('ai-career-agent')}
            className="min-h-[38px] rounded-md bg-[#292724] px-3.5 py-1.5 text-xs font-medium text-[#F8F5EF] hover:bg-[#3E3A35] whitespace-nowrap cursor-pointer"
          >
            Open AI Career Agent →
          </button>
        </div>
      </div>

      {/* Header */}
      <header className="mt-6">
        <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#55644B]">
          Building Block 02 · ROADMAP
        </p>
        <h1
          className="mt-2 font-display text-3xl font-medium tracking-[-0.02em] text-[#292724] sm:text-4xl"
          style={{textWrap: 'balance'}}
        >
          Your step-by-step career plan, {state.studentName}.
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#5C564E] sm:text-base">
          Generate a tailored Gemini roadmap for your target career. Every
          milestone you complete updates your Career Passport and adapts NextPath
          Guide automatically.
        </p>
      </header>

      {/* Roadmap Generator Control Panel */}
      <section className="mt-7 rounded-lg border border-[#E4DCCE] bg-[#FBF9F4] p-6">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-12 items-end">
          <div className="md:col-span-5">
            <label
              htmlFor="roadmap-career-select"
              className="block text-xs font-medium text-[#292724]"
            >
              Target career goal
            </label>
            <select
              id="roadmap-career-select"
              value={selectedCareerId}
              onChange={(e) => handleCareerSelect(e.target.value)}
              className="mt-1.5 block w-full min-h-[44px] rounded-md border border-[#D8CEBE] bg-[#F8F5EF] px-3.5 py-2 text-sm text-[#292724] focus:border-[#C66D52] focus:outline-none"
            >
              {CAREER_PROFILES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-4">
            <label
              htmlFor="roadmap-timeframe-select"
              className="block text-xs font-medium text-[#292724]"
            >
              Planning horizon
            </label>
            <select
              id="roadmap-timeframe-select"
              value={timeframe}
              onChange={(e) => setTimeframe(e.target.value)}
              className="mt-1.5 block w-full min-h-[44px] rounded-md border border-[#D8CEBE] bg-[#F8F5EF] px-3.5 py-2 text-sm text-[#292724] focus:border-[#C66D52] focus:outline-none"
            >
              {TIMEFRAMES.map((tf) => (
                <option key={tf} value={tf}>
                  {tf}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <button
              type="button"
              disabled={loading}
              onClick={handleGenerateRoadmap}
              className="inline-flex w-full min-h-[44px] items-center justify-center gap-2 rounded-md bg-[#292724] px-4 py-2.5 text-sm font-medium text-[#F8F5EF] transition-colors duration-150 hover:bg-[#3E3A35] disabled:opacity-50 whitespace-nowrap cursor-pointer disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Building…</span>
                </>
              ) : (
                <>
                  <Map className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>
                    {roadmap && roadmapMatchesTarget
                      ? 'Regenerate Plan'
                      : 'Generate Roadmap'}
                  </span>
                </>
              )}
            </button>
          </div>
        </div>

        {roadmap && !roadmapMatchesTarget && (
          <p className="mt-4 border-t border-[#ECE4D6] pt-3.5 text-xs text-[#A9543B]">
            Your target career changed to{' '}
            <strong>{targetCareer.title}</strong>, while your saved roadmap is
            currently for <strong>{roadmap.careerTitle}</strong>. Click{' '}
            <strong>Generate Roadmap</strong> to adapt your plan to your new
            goal.
          </p>
        )}
      </section>

      {/* Error State */}
      {error && (
        <div
          role="alert"
          className="mt-6 rounded-lg border border-[#D49B8C] bg-[#FBF4F1] p-5 text-sm text-[#8A3222]"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle
              className="mt-0.5 h-4 w-4 shrink-0"
              aria-hidden="true"
            />
            <div className="space-y-2">
              <p>{error}</p>
              <button
                type="button"
                onClick={handleGenerateRoadmap}
                className="inline-flex items-center gap-1.5 text-xs font-semibold underline hover:text-[#292724] cursor-pointer"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Retry roadmap generation</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Populated Roadmap */}
      {roadmap ? (
        <div className="mt-8 space-y-8">
          {/* Overview & Progress Bar */}
          <section className="rounded-lg border border-[#E4DCCE] bg-[#FBF9F4] p-6 sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="max-w-3xl">
                <p className="text-xs text-[#736C62]">
                  Active Plan · {roadmap.careerTitle} · {roadmap.timeframe}
                </p>
                <h2 className="mt-1 font-display text-2xl font-medium text-[#292724]">
                  Why this sequence fits you right now
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#4B4640]">
                  {roadmap.rationale}
                </p>
              </div>

              <div className="text-left sm:text-right shrink-0">
                <p className="font-mono text-2xl font-medium text-[#292724] tabular-nums">
                  {completedCount} / {totalCount}
                </p>
                <p className="text-xs text-[#736C62]">milestones completed</p>
              </div>
            </div>

            {/* Clean Progress Track */}
            <div className="mt-5 h-1.5 w-full overflow-hidden rounded-full bg-[#EAE2D3]">
              <div
                className="h-full rounded-full bg-[#87977C] transition-all duration-300"
                style={{
                  width:
                    totalCount > 0
                      ? `${Math.round((completedCount / totalCount) * 100)}%`
                      : '0%',
                }}
              />
            </div>
          </section>

          {/* Milestones Grid */}
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <section className="space-y-8 lg:col-span-8">
              {/* Short-Term */}
              <div className="rounded-lg border border-[#E4DCCE] bg-[#FBF9F4] p-6 sm:p-7">
                <p className="text-xs font-semibold tracking-[0.12em] uppercase text-[#A9543B]">
                  Phase 01 · Short-Term Milestones
                </p>
                <ul className="mt-4 divide-y divide-[#EFE8DC]">
                  {shortTerm.map((m) => (
                    <li key={m.id} className="py-4 first:pt-1 last:pb-0">
                      <button
                        type="button"
                        onClick={() => handleToggleMilestone(m.id)}
                        className="flex w-full items-start gap-3.5 text-left cursor-pointer group"
                      >
                        <span
                          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors duration-150 ${
                            m.completed
                              ? 'border-[#87977C] bg-[#87977C] text-white'
                              : 'border-[#C8BFA8] bg-[#F8F5EF] group-hover:border-[#C66D52]'
                          }`}
                        >
                          {m.completed && (
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                        </span>
                        <div className="flex-1">
                          <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <span
                              className={`font-display text-base font-medium ${
                                m.completed
                                  ? 'line-through text-[#736C62]'
                                  : 'text-[#292724]'
                              }`}
                            >
                              {m.title}
                            </span>
                            <span className="font-mono text-xs text-[#736C62] tabular-nums">
                              {m.timeframe}
                            </span>
                          </div>
                          <p className="mt-1 text-sm leading-relaxed text-[#5C564E]">
                            {m.description}
                          </p>
                          <p className="mt-1.5 text-xs text-[#55644B]">
                            Why it matters: {m.whyItMatters}
                          </p>
                        </div>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Long-Term */}
              <div className="rounded-lg border border-[#E4DCCE] bg-[#FBF9F4] p-6 sm:p-7">
                <p className="text-xs font-semibold tracking-[0.12em] uppercase text-[#55644B]">
                  Phase 02 · Long-Term Progression
                </p>
                <ul className="mt-4 divide-y divide-[#EFE8DC]">
                  {longTerm.map((m) => (
                    <li key={m.id} className="py-4 first:pt-1 last:pb-0">
                      <button
                        type="button"
                        onClick={() => handleToggleMilestone(m.id)}
                        className="flex w-full items-start gap-3.5 text-left cursor-pointer group"
                      >
                        <span
                          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors duration-150 ${
                            m.completed
                              ? 'border-[#87977C] bg-[#87977C] text-white'
                              : 'border-[#C8BFA8] bg-[#F8F5EF] group-hover:border-[#C66D52]'
                          }`}
                        >
                          {m.completed && (
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                        </span>
                        <div className="flex-1">
                          <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <span
                              className={`font-display text-base font-medium ${
                                m.completed
                                  ? 'line-through text-[#736C62]'
                                  : 'text-[#292724]'
                              }`}
                            >
                              {m.title}
                            </span>
                            <span className="font-mono text-xs text-[#736C62] tabular-nums">
                              {m.timeframe}
                            </span>
                          </div>
                          <p className="mt-1 text-sm leading-relaxed text-[#5C564E]">
                            {m.description}
                          </p>
                          <p className="mt-1.5 text-xs text-[#55644B]">
                            Why it matters: {m.whyItMatters}
                          </p>
                        </div>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            {/* Right Supporting Details */}
            <aside className="space-y-6 lg:col-span-4">
              <div className="rounded-lg border border-[#E4DCCE] bg-[#FBF9F4] p-6 space-y-6">
                <div>
                  <h3 className="font-display text-lg font-medium text-[#292724]">
                    Priority skills to build
                  </h3>
                  <ul className="mt-2.5 space-y-1.5 text-sm text-[#4B4640]">
                    {roadmap.prioritySkills.map((skill) => (
                      <li key={skill}>· {skill}</li>
                    ))}
                  </ul>
                </div>

                <div className="border-t border-[#ECE4D6] pt-5">
                  <h3 className="font-display text-lg font-medium text-[#292724]">
                    Qualifications &amp; certifications
                  </h3>
                  <ul className="mt-2.5 space-y-1.5 text-sm text-[#4B4640]">
                    {roadmap.qualificationsAndCertifications.map((q) => (
                      <li key={q}>· {q}</li>
                    ))}
                  </ul>
                </div>

                <div className="border-t border-[#ECE4D6] pt-5">
                  <h3 className="font-display text-lg font-medium text-[#292724]">
                    Alternative pathways
                  </h3>
                  <ul className="mt-2.5 space-y-1.5 text-sm text-[#4B4640]">
                    {roadmap.alternativePathways.map((alt) => (
                      <li key={alt}>· {alt}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="rounded-lg border border-[#E3D5CA] bg-[#F4EAE3] p-6">
                <p className="text-xs font-semibold tracking-[0.12em] uppercase text-[#A9543B]">
                  Connected Step 03
                </p>
                <h3 className="mt-1.5 font-display text-xl font-medium text-[#292724]">
                  Turn this into a Weekly Plan
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#5C564E]">
                  NextPath Guide reads your active milestones and helps break
                  this roadmap into realistic actions for this week.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('ai-career-agent')}
                  className="mt-4 inline-flex w-full min-h-[42px] items-center justify-center gap-2 rounded-md bg-[#292724] px-4 py-2 text-sm font-medium text-[#F8F5EF] hover:bg-[#3E3A35] cursor-pointer"
                >
                  <span>Open Your AI Career Agent</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </aside>
          </div>
        </div>
      ) : (
        <section className="mt-8 rounded-lg border border-[#E4DCCE] bg-[#FBF9F4] p-8">
          <p className="text-xs font-semibold tracking-[0.12em] uppercase text-[#736C62]">
            Ready to plan
          </p>
          <h2 className="mt-2 font-display text-2xl font-medium text-[#292724]">
            No roadmap generated yet
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#5C564E]">
            Choose your target career above and click{' '}
            <strong className="text-[#292724]">Generate Roadmap</strong>.
            NextPath Guide will use Gemini with your real saved education,
            skills, and assessment answers to build a personalized short-term
            and long-term plan—with zero pre-fabricated milestones.
          </p>
        </section>
      )}
    </div>
  );
}
