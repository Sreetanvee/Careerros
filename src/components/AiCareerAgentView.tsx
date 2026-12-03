import React, {useState} from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowUpRight,
  Calendar,
  Check,
  Compass,
  Loader2,
  RefreshCw,
  Send,
} from 'lucide-react';
import {getCareerById, OFFICIAL_BUILDING_BLOCKS} from '../data/careers.ts';
import {
  askCareerAgent,
  CareerAiError,
  requestWeeklyActionPlan,
} from '../services/careerAiClient.ts';
import type {
  ActiveView,
  ChatMessage,
  SavedWeeklyPlan,
  StudentState,
} from '../types/careerOS.ts';

interface AiCareerAgentViewProps {
  state: StudentState;
  onUpdateState: (updater: (prev: StudentState) => StudentState) => void;
  onNavigate: (view: ActiveView) => void;
}

const STARTER_PROMPTS = [
  'What is the single most valuable next step for me right now, and why?',
  'Identify my top 3 skill gaps based on my saved profile and roadmap.',
  'Recommend a realistic beginner project I can build to strengthen my portfolio.',
  'How should I explain my current experience in a resume or interview?',
  'I am considering switching my career goal—help me weigh my options.',
];

function mapBlockLabelToView(label: string): ActiveView | null {
  const upper = label.toUpperCase();
  if (upper.includes('DISCOVER')) return 'discover';
  if (upper.includes('ROADMAP')) return 'roadmap';
  if (upper.includes('LEARN')) return 'learn-and-upskill';
  if (upper.includes('BUILD')) return 'build-and-showcase';
  if (upper.includes('OPPORTUNIT')) return 'opportunities';
  if (upper.includes('PROFESSIONAL') || upper.includes('IDENTITY')) {
    return 'professional-identity';
  }
  if (upper.includes('INTERNSHIP') || upper.includes('JOB')) {
    return 'internships-and-jobs';
  }
  if (upper.includes('REALITY')) return 'career-reality-lab';
  if (upper.includes('PASSPORT')) return 'career-passport';
  return null;
}

export function AiCareerAgentView({
  state,
  onUpdateState,
  onNavigate,
}: AiCareerAgentViewProps) {
  const [input, setInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const [lastMessage, setLastMessage] = useState<string | null>(null);

  const [focusNote, setFocusNote] = useState('');
  const [planLoading, setPlanLoading] = useState(false);
  const [planError, setPlanError] = useState<string | null>(null);

  const selectedCareer = getCareerById(state.selectedCareerId);
  const completedMilestones =
    state.roadmap?.milestones.filter((m) => m.completed).length ?? 0;
  const totalMilestones = state.roadmap?.milestones.length ?? 0;

  const handleSendMessage = async (override?: string) => {
    const trimmed = (override ?? input).trim();
    if (!trimmed || chatLoading) return;

    const existing = state.agentMessages;
    const isRetrySameLast =
      existing.length > 0 &&
      existing[existing.length - 1].role === 'user' &&
      existing[existing.length - 1].content === trimmed;

    const userMsg: ChatMessage = {
      id: `agent-user-${Date.now()}`,
      role: 'user',
      content: trimmed,
      createdAt: new Date().toISOString(),
    };

    const nextHistory = isRetrySameLast ? existing : [...existing, userMsg];

    setInput('');
    setChatError(null);
    setLastMessage(trimmed);
    setChatLoading(true);

    if (!isRetrySameLast) {
      onUpdateState((prev) => ({
        ...prev,
        agentMessages: nextHistory,
      }));
    }

    try {
      const response = await askCareerAgent({
        state,
        message: trimmed,
        history: existing,
      });

      const assistantMsg: ChatMessage = {
        id: `agent-reply-${Date.now()}`,
        role: 'assistant',
        content: response.reply,
        createdAt: new Date().toISOString(),
        whyRecommended: response.whyRecommended,
        suggestedNextAction: response.suggestedNextAction,
        referencedBlocks: response.referencedBlocks,
      };

      onUpdateState((prev) => ({
        ...prev,
        agentMessages: [...nextHistory, assistantMsg],
        identifiedSkillGaps:
          response.identifiedSkillGaps.length > 0
            ? Array.from(
                new Set([
                  ...response.identifiedSkillGaps,
                  ...prev.identifiedSkillGaps,
                ]),
              ).slice(0, 10)
            : prev.identifiedSkillGaps,
      }));
      setLastMessage(null);
    } catch (error) {
      setChatError(
        error instanceof CareerAiError
          ? error.message
          : 'NextPath Guide could not respond right now.',
      );
    } finally {
      setChatLoading(false);
    }
  };

  const handleGenerateWeeklyPlan = async () => {
    if (planLoading) return;
    setPlanError(null);
    setPlanLoading(true);

    try {
      const result = await requestWeeklyActionPlan({
        state,
        focusNote: focusNote.trim() || undefined,
      });

      const savedPlan: SavedWeeklyPlan = {
        generatedAt: new Date().toISOString(),
        weekTheme: result.weekTheme,
        summary: result.summary,
        actions: result.actions.map((a, idx) => ({
          id: `wk-${Date.now()}-${idx}`,
          dayRange: a.dayRange,
          title: a.title,
          buildingBlock: a.buildingBlock,
          estimatedMinutes: a.estimatedMinutes,
          whyRecommended: a.whyRecommended,
          completed: false,
        })),
      };

      onUpdateState((prev) => ({
        ...prev,
        weeklyPlan: savedPlan,
      }));
      setFocusNote('');
    } catch (error) {
      setPlanError(
        error instanceof CareerAiError
          ? error.message
          : 'Could not generate a weekly action plan right now.',
      );
    } finally {
      setPlanLoading(false);
    }
  };

  const handleToggleWeeklyAction = (actionId: string) => {
    onUpdateState((prev) => {
      if (!prev.weeklyPlan) return prev;
      return {
        ...prev,
        weeklyPlan: {
          ...prev.weeklyPlan,
          actions: prev.weeklyPlan.actions.map((a) =>
            a.id === actionId ? {...a, completed: !a.completed} : a,
          ),
        },
      };
    });
  };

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
            <span className="font-mono text-[#A9543B]">08</span> YOUR AI CAREER
            AGENT · Central NextPath Guide
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigate('discover')}
            className="min-h-[38px] rounded-md border border-[#E4DCCE] bg-[#FBF9F4] px-3 py-1.5 text-xs font-medium text-[#5C564E] hover:border-[#C66D52] hover:text-[#292724] whitespace-nowrap cursor-pointer"
          >
            Discover
          </button>
          <button
            type="button"
            onClick={() => onNavigate('roadmap')}
            className="min-h-[38px] rounded-md border border-[#E4DCCE] bg-[#FBF9F4] px-3 py-1.5 text-xs font-medium text-[#5C564E] hover:border-[#C66D52] hover:text-[#292724] whitespace-nowrap cursor-pointer"
          >
            Roadmap
          </button>
          <button
            type="button"
            onClick={() => onNavigate('career-passport')}
            className="min-h-[38px] rounded-md border border-[#E4DCCE] bg-[#FBF9F4] px-3 py-1.5 text-xs font-medium text-[#5C564E] hover:border-[#C66D52] hover:text-[#292724] whitespace-nowrap cursor-pointer"
          >
            Career Passport
          </button>
        </div>
      </div>

      {/* Masthead */}
      <header className="mt-6">
        <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#A9543B]">
          Building Block 08 · YOUR AI CAREER AGENT
        </p>
        <h1
          className="mt-2 font-display text-3xl font-medium tracking-[-0.02em] text-[#292724] sm:text-4xl"
          style={{textWrap: 'balance'}}
        >
          NextPath Guide for {state.studentName}
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#5C564E] sm:text-base">
          Your personal Gemini-powered agent connecting all eight building
          blocks, Career Reality Lab, and your Career Passport—grounded strictly
          in your real saved progress.
        </p>
      </header>

      {/* Live Transparent Context Strip (real saved student signals only) */}
      <section
        aria-label="Student context known by NextPath Guide"
        className="mt-6 rounded-lg border border-[#E4DCCE] bg-[#FBF9F4] p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFE8DC] pb-3">
          <p className="text-xs font-semibold tracking-[0.1em] uppercase text-[#736C62]">
            Live context read by NextPath Guide
          </p>
          <span className="text-xs text-[#736C62]">
            Zero invented achievements · Synced from local session
          </span>
        </div>

        <dl className="mt-3.5 grid grid-cols-2 gap-4 text-xs sm:grid-cols-3 lg:grid-cols-5">
          <div>
            <dt className="text-[#736C62]">Target career</dt>
            <dd className="mt-1 font-medium text-[#292724]">
              {selectedCareer ? selectedCareer.title : 'Not selected yet'}
            </dd>
          </div>
          <div>
            <dt className="text-[#736C62]">Education &amp; stream</dt>
            <dd className="mt-1 font-medium text-[#292724]">
              {state.educationLevel || state.fieldOfStudy
                ? [state.educationLevel, state.fieldOfStudy]
                    .filter(Boolean)
                    .join(' · ')
                : 'Add in Discover'}
            </dd>
          </div>
          <div>
            <dt className="text-[#736C62]">Roadmap progress</dt>
            <dd className="mt-1 font-mono font-medium text-[#292724] tabular-nums">
              {totalMilestones > 0
                ? `${completedMilestones} / ${totalMilestones} milestones`
                : 'No plan yet'}
            </dd>
          </div>
          <div>
            <dt className="text-[#736C62]">Skills / gaps noted</dt>
            <dd className="mt-1 font-mono font-medium text-[#292724] tabular-nums">
              {state.existingSkills.length} skills ·{' '}
              {state.identifiedSkillGaps.length} gaps
            </dd>
          </div>
          <div>
            <dt className="text-[#736C62]">Reality Lab runs</dt>
            <dd className="mt-1 font-mono font-medium text-[#292724] tabular-nums">
              {state.realityLabRuns.length} completed
            </dd>
          </div>
        </dl>
      </section>

      {/* Main Split Workspace: Left Conversation + Right Weekly Action Plan */}
      <div className="mt-7 grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
        {/* NextPath Guide Conversation */}
        <section className="rounded-lg border border-[#E4DCCE] bg-[#FBF9F4] p-6 sm:p-7 lg:col-span-7 flex flex-col">
          <div className="flex items-center justify-between border-b border-[#ECE4D6] pb-4">
            <div>
              <h2 className="font-display text-xl font-medium text-[#292724]">
                Ask NextPath Guide
              </h2>
              <p className="mt-0.5 text-xs text-[#736C62]">
                Explains why each recommendation fits your profile and links
                directly to the right building block.
              </p>
            </div>
            <Compass
              className="h-5 w-5 text-[#C66D52] shrink-0"
              aria-hidden="true"
            />
          </div>

          <div className="mt-5 space-y-4 max-h-[480px] overflow-y-auto pr-1">
            {state.agentMessages.length === 0 ? (
              <div className="space-y-4">
                <p className="text-sm leading-relaxed text-[#4B4640]">
                  Hi {state.studentName}—I&apos;m your central NextPath Guide.
                  Ask me to interpret your assessment results, diagnose skill
                  gaps, adapt your roadmap, evaluate an opportunity, or help you
                  prepare for interviews.
                </p>

                <div className="space-y-2 pt-1">
                  <p className="text-xs font-medium text-[#736C62]">
                    Suggested starting questions:
                  </p>
                  {STARTER_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      disabled={chatLoading}
                      onClick={() => handleSendMessage(prompt)}
                      className="block w-full rounded-md border border-[#E4DCCE] bg-[#F8F5EF] px-3.5 py-2.5 text-left text-sm text-[#292724] transition-colors duration-150 hover:border-[#C66D52] cursor-pointer disabled:opacity-50"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              state.agentMessages.map((msg) => (
                <div
                  key={msg.id}
                  className={`rounded-lg p-4 text-sm leading-relaxed ${
                    msg.role === 'user'
                      ? 'ml-6 bg-[#292724] text-[#F8F5EF]'
                      : 'border border-[#E4DCCE] bg-[#F8F5EF] text-[#292724]'
                  }`}
                >
                  <p
                    className={`text-[11px] font-semibold uppercase tracking-wide ${
                      msg.role === 'user'
                        ? 'text-[#D7B66D]'
                        : 'text-[#A9543B]'
                    }`}
                  >
                    {msg.role === 'user'
                      ? state.studentName
                      : 'NextPath Guide'}
                  </p>
                  <p className="mt-1.5 whitespace-pre-wrap">{msg.content}</p>

                  {msg.role === 'assistant' && msg.whyRecommended && (
                    <div className="mt-3.5 border-t border-[#E4DCCE] pt-3 space-y-2 text-xs">
                      <p className="text-[#5C564E]">
                        <strong className="text-[#292724]">
                          Why this is recommended:
                        </strong>{' '}
                        {msg.whyRecommended}
                      </p>
                      {msg.suggestedNextAction && (
                        <p className="text-[#55644B]">
                          <strong className="text-[#292724]">
                            Suggested next step:
                          </strong>{' '}
                          {msg.suggestedNextAction}
                        </p>
                      )}
                      {msg.referencedBlocks &&
                        msg.referencedBlocks.length > 0 && (
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-1">
                            <span className="text-[#736C62]">Jump to:</span>
                            {msg.referencedBlocks.map((blockName) => {
                              const dest = mapBlockLabelToView(blockName);
                              if (!dest) {
                                return (
                                  <span
                                    key={blockName}
                                    className="font-medium text-[#5C564E]"
                                  >
                                    {blockName}
                                  </span>
                                );
                              }
                              return (
                                <button
                                  key={blockName}
                                  type="button"
                                  onClick={() => onNavigate(dest)}
                                  className="inline-flex items-center gap-0.5 font-medium text-[#A9543B] underline hover:text-[#292724] cursor-pointer"
                                >
                                  <span>{blockName}</span>
                                  <ArrowUpRight
                                    className="h-3 w-3"
                                    aria-hidden="true"
                                  />
                                </button>
                              );
                            })}
                          </div>
                        )}
                    </div>
                  )}
                </div>
              ))
            )}

            {chatLoading && (
              <div className="flex items-center gap-2.5 rounded-md border border-[#E4DCCE] bg-[#F8F5EF] p-3.5 text-xs text-[#5C564E]">
                <Loader2
                  className="h-4 w-4 animate-spin text-[#C66D52]"
                  aria-hidden="true"
                />
                <span>
                  NextPath Guide is reasoning over your saved profile via
                  Gemini…
                </span>
              </div>
            )}

            {chatError && (
              <div
                role="alert"
                className="rounded-md border border-[#D49B8C] bg-[#FBF4F1] p-4 text-xs text-[#8A3222]"
              >
                <div className="flex items-start gap-2">
                  <AlertCircle
                    className="mt-0.5 h-4 w-4 shrink-0"
                    aria-hidden="true"
                  />
                  <div className="space-y-2">
                    <p>{chatError}</p>
                    {lastMessage && (
                      <button
                        type="button"
                        onClick={() => handleSendMessage(lastMessage)}
                        className="inline-flex items-center gap-1 font-semibold underline hover:text-[#292724] cursor-pointer"
                      >
                        <RefreshCw className="h-3 w-3" aria-hidden="true" />
                        <span>Retry request</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="mt-5 flex gap-2 border-t border-[#ECE4D6] pt-4"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about careers, skill gaps, projects, interviews, or changing goals…"
              disabled={chatLoading}
              aria-label="Message NextPath Guide"
              className="min-h-[44px] flex-1 rounded-md border border-[#D8CEBE] bg-[#F8F5EF] px-4 py-2.5 text-sm text-[#292724] placeholder:text-[#988F82] focus:border-[#C66D52] focus:outline-none"
            />
            <button
              type="submit"
              disabled={chatLoading || !input.trim()}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-[#292724] px-4 py-2.5 text-sm font-medium text-[#F8F5EF] transition-colors duration-150 hover:bg-[#3E3A35] disabled:opacity-40 whitespace-nowrap cursor-pointer disabled:cursor-not-allowed"
            >
              <span>Ask Guide</span>
              <Send className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>
        </section>

        {/* Right Column: Personalized Weekly Action Plan */}
        <aside className="space-y-6 lg:col-span-5">
          <div className="rounded-lg border border-[#E3D5CA] bg-[#F4EAE3] p-6">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold tracking-[0.12em] uppercase text-[#55644B]">
                Weekly Action Plan
              </p>
              <Calendar className="h-4 w-4 text-[#55644B]" aria-hidden="true" />
            </div>
            <h2 className="mt-1.5 font-display text-xl font-medium text-[#292724]">
              Turn goals into this week&apos;s steps
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-[#5C564E]">
              Generate 4 realistic actions connected directly to your roadmap,
              skill gaps, and available time.
            </p>

            <div className="mt-4 space-y-3">
              <input
                type="text"
                value={focusNote}
                onChange={(e) => setFocusNote(e.target.value)}
                placeholder="Optional focus note (e.g., 4 hours available this week)"
                className="block w-full min-h-[40px] rounded-md border border-[#D8C7BA] bg-[#FBF9F4] px-3 py-2 text-xs text-[#292724] placeholder:text-[#8E847A] focus:border-[#C66D52] focus:outline-none"
              />
              <button
                type="button"
                disabled={planLoading}
                onClick={handleGenerateWeeklyPlan}
                className="inline-flex w-full min-h-[42px] items-center justify-center gap-2 rounded-md bg-[#292724] px-4 py-2 text-sm font-medium text-[#F8F5EF] hover:bg-[#3E3A35] disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
              >
                {planLoading ? (
                  <>
                    <Loader2
                      className="h-4 w-4 animate-spin"
                      aria-hidden="true"
                    />
                    <span>Creating weekly plan…</span>
                  </>
                ) : (
                  <span>
                    {state.weeklyPlan
                      ? 'Refresh Weekly Plan with Gemini'
                      : 'Generate Weekly Action Plan'}
                  </span>
                )}
              </button>
            </div>

            {planError && (
              <div
                role="alert"
                className="mt-4 rounded-md border border-[#D49B8C] bg-[#FBF4F1] p-3 text-xs text-[#8A3222]"
              >
                <p>{planError}</p>
                <button
                  type="button"
                  onClick={handleGenerateWeeklyPlan}
                  className="mt-1.5 inline-flex items-center gap-1 font-semibold underline cursor-pointer"
                >
                  <RefreshCw className="h-3 w-3" aria-hidden="true" />
                  <span>Retry</span>
                </button>
              </div>
            )}

            {state.weeklyPlan && (
              <div className="mt-5 border-t border-[#E3D5CA] pt-4 space-y-4">
                <div>
                  <p className="font-display text-base font-medium text-[#292724]">
                    {state.weeklyPlan.weekTheme}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#5C564E]">
                    {state.weeklyPlan.summary}
                  </p>
                </div>

                <ul className="space-y-3">
                  {state.weeklyPlan.actions.map((item) => (
                    <li
                      key={item.id}
                      className="rounded-md border border-[#E4D7CD] bg-[#FBF9F4] p-3.5"
                    >
                      <button
                        type="button"
                        onClick={() => handleToggleWeeklyAction(item.id)}
                        className="flex w-full items-start gap-3 text-left cursor-pointer group"
                      >
                        <span
                          className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                            item.completed
                              ? 'border-[#87977C] bg-[#87977C] text-white'
                              : 'border-[#C8BFA8] bg-[#F8F5EF] group-hover:border-[#C66D52]'
                          }`}
                        >
                          {item.completed && (
                            <Check className="h-3 w-3" aria-hidden="true" />
                          )}
                        </span>
                        <div className="flex-1">
                          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#736C62]">
                            <span className="font-mono">
                              {item.dayRange} · {item.estimatedMinutes} min
                            </span>
                            <span className="text-[#A9543B]">
                              {item.buildingBlock}
                            </span>
                          </div>
                          <p
                            className={`mt-1 text-sm font-medium ${
                              item.completed
                                ? 'line-through text-[#736C62]'
                                : 'text-[#292724]'
                            }`}
                          >
                            {item.title}
                          </p>
                          <p className="mt-1 text-xs leading-relaxed text-[#5C564E]">
                            Why: {item.whyRecommended}
                          </p>
                        </div>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* All 8 Blocks Connected Map */}
          <div className="rounded-lg border border-[#E4DCCE] bg-[#FBF9F4] p-5">
            <p className="text-xs font-semibold tracking-[0.12em] uppercase text-[#736C62]">
              All 8 Connected Building Blocks
            </p>
            <div className="mt-3 divide-y divide-[#EFE8DC]">
              {OFFICIAL_BUILDING_BLOCKS.map((block) => (
                <button
                  key={block.id}
                  type="button"
                  onClick={() => onNavigate(block.id)}
                  className="flex w-full items-center justify-between py-2 text-left text-xs transition-colors duration-150 hover:text-[#A9543B] cursor-pointer"
                >
                  <span className="flex items-center gap-2.5">
                    <span className="font-mono text-[#A9543B] tabular-nums">
                      {block.number}
                    </span>
                    <span className="font-medium text-[#292724]">
                      {block.officialName}
                    </span>
                  </span>
                  <span className="text-[#736C62]">
                    {block.status === 'active' ? 'Live' : 'Prepared'}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
