import React, {useMemo, useState} from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  Filter,
  FlaskConical,
  Loader2,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
} from 'lucide-react';
import {CAREER_PROFILES} from '../data/careers.ts';
import {
  BUILTIN_REALITY_SCENARIOS,
  getUniqueSkillAreas,
  REALITY_DIFFICULTIES,
} from '../data/realityScenarios.ts';
import {
  CareerAiError,
  requestGenerateRealityScenario,
  requestRealityLabFeedback,
} from '../services/careerAiClient.ts';
import type {
  ActiveView,
  RealityDecisionOption,
  RealityDifficulty,
  RealityLabFeedbackResult,
  RealityScenario,
  SavedRealityLabRun,
  StudentState,
} from '../types/careerOS.ts';

const EXPERIENCE_EDITORIAL_IMAGE =
  '/src/assets/images/career_experience_editorial_1796232931360.jpg';

interface RealityLabViewProps {
  state: StudentState;
  onUpdateState: (updater: (prev: StudentState) => StudentState) => void;
  onNavigate: (view: ActiveView) => void;
}

interface ActiveDecisionRecord {
  stage: string;
  choiceTitle: string;
  tradeoff: string;
  outcome: string;
}

export function RealityLabView({
  state,
  onUpdateState,
  onNavigate,
}: RealityLabViewProps) {
  const allScenarios = useMemo<RealityScenario[]>(
    () => [...state.customRealityScenarios, ...BUILTIN_REALITY_SCENARIOS],
    [state.customRealityScenarios],
  );

  // Library filter state
  const [selectedCareerFilter, setSelectedCareerFilter] =
    useState<string>('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState<
    RealityDifficulty | 'all'
  >('all');
  const [selectedSkill, setSelectedSkill] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Gemini scenario generator state
  const [showGenerator, setShowGenerator] = useState(false);
  const [genCareerId, setGenCareerId] = useState(
    state.selectedCareerId &&
      CAREER_PROFILES.some((c) => c.id === state.selectedCareerId)
      ? state.selectedCareerId
      : CAREER_PROFILES[0].id,
  );
  const [genDifficulty, setGenDifficulty] =
    useState<RealityDifficulty>('Intermediate');
  const [genSkillFocus, setGenSkillFocus] = useState('');
  const [genLoading, setGenLoading] = useState(false);
  const [genError, setGenError] = useState<string | null>(null);

  // Active simulation state (null = browsing scenario library)
  const [activeScenarioId, setActiveScenarioId] = useState<string | null>(null);
  const [stageIndex, setStageIndex] = useState(0);
  const [chosenOption, setChosenOption] =
    useState<RealityDecisionOption | null>(null);
  const [decisions, setDecisions] = useState<ActiveDecisionRecord[]>([]);
  const [finished, setFinished] = useState(false);
  const [feedbackLoading, setFeedbackLoading] = useState(false);
  const [feedbackError, setFeedbackError] = useState<string | null>(null);
  const [latestFeedback, setLatestFeedback] =
    useState<RealityLabFeedbackResult | null>(null);

  const completedScenarioIds = useMemo(
    () => new Set(state.realityLabRuns.map((r) => r.scenarioId)),
    [state.realityLabRuns],
  );

  const skillAreas = useMemo(
    () => getUniqueSkillAreas(allScenarios),
    [allScenarios],
  );

  const filteredScenarios = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return allScenarios.filter((item) => {
      if (
        selectedCareerFilter !== 'all' &&
        item.careerId !== selectedCareerFilter
      ) {
        return false;
      }
      if (
        selectedDifficulty !== 'all' &&
        item.difficulty !== selectedDifficulty
      ) {
        return false;
      }
      if (selectedSkill !== 'all' && item.skillArea !== selectedSkill) {
        return false;
      }
      if (query) {
        const hay =
          `${item.title} ${item.careerTitle} ${item.skillArea} ${item.brief} ${item.problemStatement}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });
  }, [
    allScenarios,
    selectedCareerFilter,
    selectedDifficulty,
    selectedSkill,
    searchQuery,
  ]);

  const activeScenario = useMemo(
    () =>
      activeScenarioId
        ? allScenarios.find((s) => s.id === activeScenarioId) ?? null
        : null,
    [activeScenarioId, allScenarios],
  );

  const currentStage = activeScenario?.stages[stageIndex];

  const handleOpenScenario = (scenarioId: string) => {
    // Opening a simulation NEVER writes to Career Passport — only full completion does.
    setActiveScenarioId(scenarioId);
    setStageIndex(0);
    setChosenOption(null);
    setDecisions([]);
    setFinished(false);
    setFeedbackError(null);
    setLatestFeedback(null);
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const handleBackToLibrary = () => {
    setActiveScenarioId(null);
    setStageIndex(0);
    setChosenOption(null);
    setDecisions([]);
    setFinished(false);
    setFeedbackError(null);
    setLatestFeedback(null);
  };

  const handleChooseOption = (option: RealityDecisionOption) => {
    if (chosenOption) return;
    setChosenOption(option);
  };

  const fetchFeedbackAndSave = async (
    scenario: RealityScenario,
    finalDecisions: ActiveDecisionRecord[],
  ) => {
    setFeedbackLoading(true);
    setFeedbackError(null);

    try {
      const feedback = await requestRealityLabFeedback({
        state,
        scenarioTitle: scenario.title,
        careerTitle: scenario.careerTitle,
        decisions: finalDecisions,
      });

      const runRecord: SavedRealityLabRun = {
        id: `sim-${Date.now()}`,
        scenarioId: scenario.id,
        scenarioTitle: scenario.title,
        careerId: scenario.careerId,
        careerTitle: scenario.careerTitle,
        difficulty: scenario.difficulty,
        skillArea: scenario.skillArea,
        completedAt: new Date().toISOString(),
        decisions: finalDecisions,
        feedback,
      };

      setLatestFeedback(feedback);
      onUpdateState((prev) => ({
        ...prev,
        realityLabRuns: [runRecord, ...prev.realityLabRuns],
      }));
    } catch (error) {
      setFeedbackError(
        error instanceof CareerAiError
          ? error.message
          : 'Unable to fetch Gemini feedback for this simulation right now.',
      );
    } finally {
      setFeedbackLoading(false);
    }
  };

  const handleNextStage = () => {
    if (!activeScenario || !chosenOption || !currentStage) return;
    const nextDecisions: ActiveDecisionRecord[] = [
      ...decisions,
      {
        stage: currentStage.stageTitle,
        choiceTitle: chosenOption.title,
        tradeoff: chosenOption.tradeoff,
        outcome: chosenOption.consequence,
      },
    ];
    setDecisions(nextDecisions);
    setChosenOption(null);

    if (stageIndex + 1 < activeScenario.stages.length) {
      setStageIndex(stageIndex + 1);
    } else {
      setFinished(true);
      fetchFeedbackAndSave(activeScenario, nextDecisions);
    }
  };

  const handleGenerateScenario = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();
    if (genLoading) return;
    const careerObj =
      CAREER_PROFILES.find((c) => c.id === genCareerId) ?? CAREER_PROFILES[0];
    setGenLoading(true);
    setGenError(null);

    try {
      const created = await requestGenerateRealityScenario({
        state,
        careerId: careerObj.id,
        careerTitle: careerObj.title,
        difficulty: genDifficulty,
        skillFocus: genSkillFocus.trim() || undefined,
      });

      onUpdateState((prev) => ({
        ...prev,
        customRealityScenarios: [created, ...prev.customRealityScenarios],
      }));

      setGenSkillFocus('');
      setShowGenerator(false);
      handleOpenScenario(created.id);
    } catch (error) {
      setGenError(
        error instanceof CareerAiError
          ? error.message
          : 'Unable to generate a new scenario with Gemini right now.',
      );
    } finally {
      setGenLoading(false);
    }
  };

  const handleResetFilters = () => {
    setSelectedCareerFilter('all');
    setSelectedDifficulty('all');
    setSelectedSkill('all');
    setSearchQuery('');
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-5 py-7 sm:px-8 lg:py-9">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E4DCCE] pb-5">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() =>
              activeScenario ? handleBackToLibrary() : onNavigate('home')
            }
            className="inline-flex min-h-[40px] items-center gap-2 rounded-md border border-[#DDD3C3] bg-[#FBF9F4] px-3.5 py-2 text-sm font-medium text-[#292724] hover:border-[#C66D52] hover:text-[#A9543B] whitespace-nowrap cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              {activeScenario ? 'Back to All Scenarios' : 'Back to Home'}
            </span>
          </button>
          <span className="text-xs text-[#736C62]">
            NextPath Innovation · {allScenarios.length} simulations across 8
            careers
          </span>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('career-passport')}
          className="min-h-[38px] rounded-md border border-[#E4DCCE] bg-[#FBF9F4] px-3.5 py-1.5 text-xs font-medium text-[#292724] hover:border-[#C66D52] whitespace-nowrap cursor-pointer"
        >
          View Career Passport ({state.realityLabRuns.length} completed)
        </button>
      </div>

      {/* MODE A: SCENARIO LIBRARY BROWSER */}
      {!activeScenario ? (
        <>
          {/* Editorial Masthead Banner */}
          <section className="mt-6 grid grid-cols-1 overflow-hidden rounded-lg border border-[#E4DCCE] bg-[#FBF9F4] lg:grid-cols-12">
            <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-8">
              <div>
                <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#A9543B]">
                  CAREER REALITY LAB
                </p>
                <h1
                  className="mt-2 font-display text-3xl font-medium tracking-[-0.02em] text-[#292724] sm:text-4xl"
                  style={{textWrap: 'balance'}}
                >
                  Practice real workplace trade-offs across all eight careers.
                </h1>
                <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-[#5C564E]">
                  Explore {BUILTIN_REALITY_SCENARIOS.length} built-in workplace
                  simulations—five distinct scenarios per career—or generate
                  custom scenarios on demand with Gemini. Only completed
                  simulations are recorded in your Career Passport.
                </p>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#ECE4D6] pt-4">
                <div className="flex flex-wrap items-center gap-4 text-xs text-[#5C564E]">
                  <span>
                    <strong className="font-mono text-[#292724] tabular-nums">
                      {BUILTIN_REALITY_SCENARIOS.length}
                    </strong>{' '}
                    library scenarios
                  </span>
                  <span aria-hidden="true" className="text-[#D4C7B8]">
                    ·
                  </span>
                  <span>
                    <strong className="font-mono text-[#292724] tabular-nums">
                      {state.customRealityScenarios.length}
                    </strong>{' '}
                    Gemini custom
                  </span>
                  <span aria-hidden="true" className="text-[#D4C7B8]">
                    ·
                  </span>
                  <span>
                    <strong className="font-mono text-[#55644B] tabular-nums">
                      {completedScenarioIds.size}
                    </strong>{' '}
                    unique completed
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setShowGenerator((prev) => !prev);
                    setGenError(null);
                  }}
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-md bg-[#292724] px-4 py-2 text-xs font-medium text-[#F8F5EF] hover:bg-[#3E3A35] cursor-pointer whitespace-nowrap"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {showGenerator
                      ? 'Close Generator'
                      : 'Generate Scenario with Gemini'}
                  </span>
                </button>
              </div>
            </div>

            <div className="relative min-h-[190px] border-t border-[#E4DCCE] bg-[#F4EFE6] lg:col-span-4 lg:border-t-0 lg:border-l">
              <img
                src={EXPERIENCE_EDITORIAL_IMAGE}
                alt="Minimalist editorial illustration of an architectural drafting desk, brass lamp, and geometric project cards"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover object-center"
              />
            </div>
          </section>

          {/* On-Demand Gemini Scenario Generator */}
          {showGenerator && (
            <section className="mt-6 rounded-lg border border-[#D8C7BA] bg-[#F4EAE3] p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#A9543B]">
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Gemini On-Demand Simulation Studio</span>
                  </p>
                  <h2 className="mt-1 font-display text-xl font-medium text-[#292724]">
                    Generate a fresh 3-stage workplace scenario
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-[#5C564E]">
                    Gemini creates a new realistic brief, problem statement, and
                    three trade-off stages tailored to your chosen career and
                    skill focus.
                  </p>
                </div>
              </div>

              <form
                onSubmit={handleGenerateScenario}
                className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-12"
              >
                <div className="sm:col-span-4">
                  <label
                    htmlFor="gen-career"
                    className="block text-xs font-medium text-[#292724]"
                  >
                    Career track
                  </label>
                  <select
                    id="gen-career"
                    value={genCareerId}
                    onChange={(e) => setGenCareerId(e.target.value)}
                    disabled={genLoading}
                    className="mt-1.5 block min-h-[42px] w-full rounded-md border border-[#D8C7BA] bg-[#FBF9F4] px-3 py-2 text-sm text-[#292724] focus:border-[#C66D52] focus:outline-none"
                  >
                    {CAREER_PROFILES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-3">
                  <label
                    htmlFor="gen-difficulty"
                    className="block text-xs font-medium text-[#292724]"
                  >
                    Difficulty
                  </label>
                  <select
                    id="gen-difficulty"
                    value={genDifficulty}
                    onChange={(e) =>
                      setGenDifficulty(e.target.value as RealityDifficulty)
                    }
                    disabled={genLoading}
                    className="mt-1.5 block min-h-[42px] w-full rounded-md border border-[#D8C7BA] bg-[#FBF9F4] px-3 py-2 text-sm text-[#292724] focus:border-[#C66D52] focus:outline-none"
                  >
                    {REALITY_DIFFICULTIES.map((diff) => (
                      <option key={diff} value={diff}>
                        {diff}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-5">
                  <label
                    htmlFor="gen-skill-focus"
                    className="block text-xs font-medium text-[#292724]"
                  >
                    Skill focus{' '}
                    <span className="font-normal text-[#736C62]">
                      (optional)
                    </span>
                  </label>
                  <input
                    id="gen-skill-focus"
                    type="text"
                    value={genSkillFocus}
                    onChange={(e) => setGenSkillFocus(e.target.value)}
                    disabled={genLoading}
                    placeholder="e.g., Incident communication, A/B test ethics, cloud cost cap"
                    className="mt-1.5 block min-h-[42px] w-full rounded-md border border-[#D8C7BA] bg-[#FBF9F4] px-3.5 py-2 text-sm text-[#292724] placeholder:text-[#8E847A] focus:border-[#C66D52] focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-12 flex flex-wrap items-center justify-between gap-3 pt-1">
                  {genError ? (
                    <p
                      role="alert"
                      className="flex items-center gap-1.5 text-xs text-[#8A3222]"
                    >
                      <AlertCircle
                        className="h-3.5 w-3.5 shrink-0"
                        aria-hidden="true"
                      />
                      <span>{genError}</span>
                    </p>
                  ) : (
                    <span className="text-xs text-[#5C564E]">
                      Saved to your browser library once generated.
                    </span>
                  )}

                  <button
                    type="submit"
                    disabled={genLoading}
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-md bg-[#292724] px-5 py-2 text-sm font-medium text-[#F8F5EF] hover:bg-[#3E3A35] disabled:opacity-50 cursor-pointer"
                  >
                    {genLoading ? (
                      <>
                        <Loader2
                          className="h-4 w-4 animate-spin"
                          aria-hidden="true"
                        />
                        <span>Generating with Gemini…</span>
                      </>
                    ) : (
                      <>
                        <span>Create &amp; Launch Simulation</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </>
                    )}
                  </button>
                </div>
              </form>
            </section>
          )}

          {/* Career Filter Tabs */}
          <section className="mt-7 space-y-4">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSelectedCareerFilter('all')}
                className={`min-h-[38px] rounded-md border px-3.5 py-1.5 text-xs font-medium transition-colors duration-150 cursor-pointer ${
                  selectedCareerFilter === 'all'
                    ? 'border-[#292724] bg-[#292724] text-[#F8F5EF]'
                    : 'border-[#E4DCCE] bg-[#FBF9F4] text-[#5C564E] hover:border-[#C66D52] hover:text-[#292724]'
                }`}
              >
                All 8 Careers ({allScenarios.length})
              </button>
              {CAREER_PROFILES.map((career) => {
                const count = allScenarios.filter(
                  (s) => s.careerId === career.id,
                ).length;
                const active = selectedCareerFilter === career.id;
                return (
                  <button
                    key={career.id}
                    type="button"
                    onClick={() => setSelectedCareerFilter(career.id)}
                    className={`min-h-[38px] rounded-md border px-3.5 py-1.5 text-xs font-medium transition-colors duration-150 cursor-pointer ${
                      active
                        ? 'border-[#C66D52] bg-[#F4E9E2] text-[#292724] font-semibold'
                        : 'border-[#E4DCCE] bg-[#FBF9F4] text-[#5C564E] hover:border-[#C66D52]/60 hover:text-[#292724]'
                    }`}
                  >
                    {career.title} ({count})
                  </button>
                );
              })}
            </div>

            {/* Difficulty, Skill Area & Search Filters */}
            <div className="grid grid-cols-1 gap-3 rounded-lg border border-[#E4DCCE] bg-[#FBF9F4] p-4 sm:grid-cols-12 items-end">
              <div className="sm:col-span-5">
                <label
                  htmlFor="scenario-search"
                  className="block text-[11px] font-semibold uppercase tracking-wide text-[#736C62]"
                >
                  Search scenarios
                </label>
                <div className="relative mt-1">
                  <Search
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8E847A]"
                    aria-hidden="true"
                  />
                  <input
                    id="scenario-search"
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Filter by problem, title, or skill…"
                    className="min-h-[40px] w-full rounded-md border border-[#DDD3C3] bg-[#F8F5EF] py-2 pl-9 pr-3 text-sm text-[#292724] placeholder:text-[#988F82] focus:border-[#C66D52] focus:outline-none"
                  />
                </div>
              </div>

              <div className="sm:col-span-3">
                <label
                  htmlFor="scenario-difficulty"
                  className="block text-[11px] font-semibold uppercase tracking-wide text-[#736C62]"
                >
                  Difficulty
                </label>
                <select
                  id="scenario-difficulty"
                  value={selectedDifficulty}
                  onChange={(e) =>
                    setSelectedDifficulty(
                      e.target.value as RealityDifficulty | 'all',
                    )
                  }
                  className="mt-1 min-h-[40px] w-full rounded-md border border-[#DDD3C3] bg-[#F8F5EF] px-3 py-2 text-sm text-[#292724] focus:border-[#C66D52] focus:outline-none"
                >
                  <option value="all">All difficulties</option>
                  {REALITY_DIFFICULTIES.map((diff) => (
                    <option key={diff} value={diff}>
                      {diff}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-4">
                <label
                  htmlFor="scenario-skill"
                  className="block text-[11px] font-semibold uppercase tracking-wide text-[#736C62]"
                >
                  Skill area
                </label>
                <select
                  id="scenario-skill"
                  value={selectedSkill}
                  onChange={(e) => setSelectedSkill(e.target.value)}
                  className="mt-1 min-h-[40px] w-full rounded-md border border-[#DDD3C3] bg-[#F8F5EF] px-3 py-2 text-sm text-[#292724] focus:border-[#C66D52] focus:outline-none"
                >
                  <option value="all">All skill areas</option>
                  {skillAreas.map((skill) => (
                    <option key={skill} value={skill}>
                      {skill}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Result Counter */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#736C62]">
              <p className="inline-flex items-center gap-1.5">
                <Filter className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  Showing{' '}
                  <strong className="font-mono text-[#292724] tabular-nums">
                    {filteredScenarios.length}
                  </strong>{' '}
                  of{' '}
                  <strong className="font-mono text-[#292724] tabular-nums">
                    {allScenarios.length}
                  </strong>{' '}
                  workplace scenarios
                </span>
              </p>
              {(selectedCareerFilter !== 'all' ||
                selectedDifficulty !== 'all' ||
                selectedSkill !== 'all' ||
                searchQuery.trim() !== '') && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="font-medium text-[#A9543B] underline hover:text-[#292724] cursor-pointer"
                >
                  Clear filters
                </button>
              )}
            </div>

            {/* Scenario Cards Grid */}
            {filteredScenarios.length > 0 ? (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {filteredScenarios.map((item) => {
                  const isCompleted = completedScenarioIds.has(item.id);
                  return (
                    <article
                      key={item.id}
                      className="flex flex-col justify-between rounded-lg border border-[#E4DCCE] bg-[#FBF9F4] p-5 transition-colors duration-150 hover:border-[#C66D52]"
                    >
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                          <span className="font-semibold uppercase tracking-wide text-[#A9543B]">
                            {item.careerTitle}
                          </span>
                          <div className="flex items-center gap-2 font-mono text-[#736C62]">
                            <span>{item.difficulty}</span>
                            {item.source === 'gemini-generated' && (
                              <span className="text-[#55644B] font-semibold">
                                · Gemini Custom
                              </span>
                            )}
                            {isCompleted && (
                              <span className="inline-flex items-center gap-1 text-[#3F4E36] font-semibold">
                                · <Check className="h-3 w-3" aria-hidden="true" />
                                Done
                              </span>
                            )}
                          </div>
                        </div>

                        <h3 className="mt-2 font-display text-lg font-medium text-[#292724] leading-snug">
                          {item.title}
                        </h3>
                        <p className="mt-1.5 text-xs leading-relaxed text-[#5C564E]">
                          {item.problemStatement}
                        </p>
                      </div>

                      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#ECE4D6] pt-3.5">
                        <span className="text-xs text-[#736C62]">
                          Skill: <strong className="font-medium text-[#292724]">{item.skillArea}</strong>
                        </span>
                        <button
                          type="button"
                          onClick={() => handleOpenScenario(item.id)}
                          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md bg-[#292724] px-3.5 py-1.5 text-xs font-medium text-[#F8F5EF] hover:bg-[#3E3A35] cursor-pointer whitespace-nowrap"
                        >
                          <span>
                            {isCompleted ? 'Replay Simulation' : 'Start Simulation'}
                          </span>
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              <div className="rounded-lg border border-[#E4DCCE] bg-[#FBF9F4] p-8 text-center space-y-3">
                <p className="font-display text-lg font-medium text-[#292724]">
                  No scenarios match those filters
                </p>
                <p className="text-sm text-[#5C564E]">
                  Clear your filters or generate a brand-new scenario for this
                  combination using Gemini.
                </p>
                <div className="flex justify-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="min-h-[38px] rounded-md border border-[#DDD3C3] bg-[#F8F5EF] px-4 py-1.5 text-xs font-medium text-[#292724] hover:border-[#C66D52] cursor-pointer"
                  >
                    Reset filters
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowGenerator(true)}
                    className="min-h-[38px] rounded-md bg-[#292724] px-4 py-1.5 text-xs font-medium text-[#F8F5EF] hover:bg-[#3E3A35] cursor-pointer"
                  >
                    Generate with Gemini
                  </button>
                </div>
              </div>
            )}
          </section>
        </>
      ) : !finished && currentStage ? (
        /* MODE B: ACTIVE 3-STAGE WORKPLACE SIMULATION */
        <section className="mt-6 rounded-lg border border-[#E4DCCE] bg-[#FBF9F4] p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#ECE4D6] pb-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-[#A9543B]">
                {activeScenario.careerTitle} · {activeScenario.difficulty} ·{' '}
                {activeScenario.skillArea}
              </p>
              <h1 className="mt-1 font-display text-2xl font-medium text-[#292724] sm:text-3xl">
                {activeScenario.title}
              </h1>
              <p className="mt-1 text-xs text-[#736C62]">
                {currentStage.stageTitle}
              </p>
            </div>
            <span className="font-mono text-xs text-[#736C62] tabular-nums">
              Decision {stageIndex + 1} / {activeScenario.stages.length}
            </span>
          </div>

          {/* Progress Bar */}
          <div className="flex gap-2" aria-hidden="true">
            {activeScenario.stages.map((st, idx) => (
              <div
                key={st.id}
                className={`h-1.5 flex-1 rounded-full ${
                  idx < stageIndex
                    ? 'bg-[#87977C]'
                    : idx === stageIndex
                      ? 'bg-[#C66D52]'
                      : 'bg-[#E4DCCE]'
                }`}
              />
            ))}
          </div>

          {/* Brief & Problem Statement */}
          <div className="grid grid-cols-1 gap-3 rounded-md border border-[#EAE2D3] bg-[#F8F5EF] p-4 sm:grid-cols-2">
            <div className="text-sm leading-relaxed text-[#4B4640]">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-[#736C62]">
                Workplace context
              </p>
              <p className="mt-1">{activeScenario.brief}</p>
            </div>
            <div className="border-t border-[#E4DCCE] pt-3 text-sm leading-relaxed text-[#292724] sm:border-t-0 sm:border-l sm:pt-0 sm:pl-4">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-[#A9543B]">
                Core problem statement
              </p>
              <p className="mt-1 font-medium">{activeScenario.problemStatement}</p>
            </div>
          </div>

          {/* Earlier Decisions Trace (if on stage 2 or 3) */}
          {decisions.length > 0 && (
            <div className="rounded-md border border-[#EAE2D3] bg-[#F5F1E8] px-4 py-3 text-xs text-[#5C564E]">
              <span className="font-semibold uppercase tracking-wide text-[#736C62]">
                Your earlier calls:{' '}
              </span>
              {decisions.map((d, i) => (
                <span key={d.stage}>
                  {i > 0 ? ' → ' : ''}
                  <strong className="text-[#292724]">{d.choiceTitle}</strong>
                </span>
              ))}
            </div>
          )}

          {/* Current Decision Prompt */}
          <p className="text-base font-medium leading-relaxed text-[#292724]">
            {currentStage.situation}
          </p>

          {/* Decision Options */}
          <div className="space-y-3">
            {currentStage.options.map((opt) => {
              const isSelected = chosenOption?.id === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={Boolean(chosenOption)}
                  onClick={() => handleChooseOption(opt)}
                  className={`block w-full rounded-lg border p-4 text-left transition-colors duration-150 cursor-pointer disabled:cursor-default ${
                    isSelected
                      ? 'border-[#C66D52] bg-[#F4E9E2]'
                      : chosenOption
                        ? 'border-[#ECE4D6] bg-[#F8F5EF] opacity-55'
                        : 'border-[#E4DCCE] bg-[#F8F5EF] hover:border-[#C66D52]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className="font-display text-base font-medium text-[#292724]">
                      {opt.title}
                    </span>
                    {isSelected && (
                      <Check
                        className="mt-0.5 h-4 w-4 text-[#A9543B] shrink-0"
                        aria-hidden="true"
                      />
                    )}
                  </div>
                  <p className="mt-1 text-sm text-[#5C564E]">{opt.detail}</p>
                </button>
              );
            })}
          </div>

          {/* Revealed Trade-off & Immediate Consequence */}
          {chosenOption && (
            <div className="rounded-lg border border-[#D8CEBE] bg-[#F3EFE6] p-5 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#A9543B]">
                    Trade-Off You Accepted
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#292724]">
                    {chosenOption.tradeoff}
                  </p>
                </div>
                <div className="border-t border-[#DFD5C5] pt-3 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#55644B]">
                    Immediate Workplace Consequence
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#292724]">
                    {chosenOption.consequence}
                  </p>
                </div>
              </div>

              <div className="flex justify-end pt-1">
                <button
                  type="button"
                  onClick={handleNextStage}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-md bg-[#292724] px-5 py-2 text-sm font-medium text-[#F8F5EF] hover:bg-[#3E3A35] cursor-pointer"
                >
                  <span>
                    {stageIndex + 1 < activeScenario.stages.length
                      ? 'Continue to Next Decision'
                      : 'Complete & Get Gemini Reasoning Review'}
                  </span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}
        </section>
      ) : (
        /* MODE C: SIMULATION COMPLETE + FULL GEMINI EVALUATION */
        <section className="mt-6 rounded-lg border border-[#E4DCCE] bg-[#FBF9F4] p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#ECE4D6] pb-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-[#55644B]">
                Simulation Complete · {activeScenario.careerTitle} ·{' '}
                {activeScenario.difficulty}
              </p>
              <h2 className="mt-1 font-display text-2xl font-medium text-[#292724]">
                {activeScenario.title}
              </h2>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => handleOpenScenario(activeScenario.id)}
                className="min-h-[38px] rounded-md border border-[#DDD3C3] bg-[#F8F5EF] px-3.5 py-1.5 text-xs font-medium text-[#292724] hover:border-[#C66D52] cursor-pointer"
              >
                Retry With Different Decisions
              </button>
              <button
                type="button"
                onClick={handleBackToLibrary}
                className="min-h-[38px] rounded-md border border-[#E4DCCE] bg-[#FBF9F4] px-3.5 py-1.5 text-xs font-medium text-[#5C564E] hover:border-[#C66D52] hover:text-[#292724] cursor-pointer"
              >
                Explore Another Scenario
              </button>
            </div>
          </div>

          {feedbackLoading && (
            <div className="flex items-center gap-3 rounded-md border border-[#E4DCCE] bg-[#F8F5EF] p-5 text-sm text-[#5C564E]">
              <Loader2
                className="h-5 w-5 animate-spin text-[#C66D52]"
                aria-hidden="true"
              />
              <span>
                NextPath Guide is evaluating your trade-offs and reasoning via
                Gemini…
              </span>
            </div>
          )}

          {feedbackError && (
            <div
              role="alert"
              className="rounded-md border border-[#D49B8C] bg-[#FBF4F1] p-4 text-sm text-[#8A3222]"
            >
              <div className="flex items-start gap-2.5">
                <AlertCircle
                  className="mt-0.5 h-4 w-4 shrink-0"
                  aria-hidden="true"
                />
                <div className="space-y-2">
                  <p>{feedbackError}</p>
                  <button
                    type="button"
                    onClick={() =>
                      fetchFeedbackAndSave(activeScenario, decisions)
                    }
                    className="inline-flex items-center gap-1.5 text-xs font-semibold underline cursor-pointer"
                  >
                    <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Retry Gemini evaluation</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {latestFeedback && (
            <div className="space-y-6">
              <p className="text-sm leading-relaxed text-[#292724]">
                {latestFeedback.summary}
              </p>

              <div className="grid grid-cols-1 gap-5 border-t border-[#ECE4D6] pt-5 md:grid-cols-2 lg:grid-cols-4">
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-[#55644B]">
                    Demonstrated skills
                  </h3>
                  <ul className="mt-2 space-y-1.5 text-sm text-[#292724]">
                    {latestFeedback.demonstratedSkills.map((s) => (
                      <li key={s}>· {s}</li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-[#A9543B]">
                    Strengths observed
                  </h3>
                  <ul className="mt-2 space-y-1.5 text-sm text-[#292724]">
                    {latestFeedback.strengthsObserved.map((s) => (
                      <li key={s}>· {s}</li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-[#736C62]">
                    Skills to develop
                  </h3>
                  <ul className="mt-2 space-y-1.5 text-sm text-[#4B4640]">
                    {latestFeedback.growthAreas.map((g) => (
                      <li key={g}>· {g}</li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-[#8C6D2E]">
                    Improvement suggestions
                  </h3>
                  <ul className="mt-2 space-y-1.5 text-sm text-[#4B4640]">
                    {(latestFeedback.improvementSuggestions ?? []).map(
                      (tip) => (
                        <li key={tip}>· {tip}</li>
                      ),
                    )}
                  </ul>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 rounded-md border border-[#E3D5CA] bg-[#F4EAE3] p-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#A9543B]">
                    Recorded in Career Passport
                  </p>
                  <p className="mt-1 text-sm text-[#292724]">
                    {latestFeedback.recommendedNextStep}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => onNavigate('career-passport')}
                    className="min-h-[40px] rounded-md border border-[#292724] bg-[#FBF9F4] px-4 py-2 text-xs font-medium text-[#292724] hover:bg-[#F8F5EF] cursor-pointer"
                  >
                    Open Career Passport
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('ai-career-agent')}
                    className="min-h-[40px] rounded-md bg-[#292724] px-4 py-2 text-xs font-medium text-[#F8F5EF] hover:bg-[#3E3A35] cursor-pointer"
                  >
                    Discuss with AI Agent
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Complete Decision & Trade-Off Trace */}
          <div className="border-t border-[#ECE4D6] pt-5">
            <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[#736C62]">
              <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Your decision &amp; trade-off log</span>
            </h3>
            <ol className="mt-3 divide-y divide-[#EFE8DC]">
              {decisions.map((d, idx) => (
                <li key={d.stage} className="py-3 first:pt-0 text-sm">
                  <p className="font-medium text-[#292724]">
                    <span className="mr-2 font-mono text-xs text-[#A9543B]">
                      0{idx + 1}
                    </span>
                    {d.choiceTitle}
                  </p>
                  <p className="mt-1 text-xs text-[#736C62]">
                    <strong className="text-[#4B4640]">Trade-off:</strong>{' '}
                    {d.tradeoff}
                  </p>
                  <p className="mt-0.5 text-xs text-[#5C564E]">
                    <strong className="text-[#4B4640]">Outcome:</strong>{' '}
                    {d.outcome}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}
    </div>
  );
}
