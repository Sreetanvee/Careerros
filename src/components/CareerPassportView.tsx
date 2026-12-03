import React from 'react';
import {ArrowLeft, ArrowRight, Award} from 'lucide-react';
import {getCareerById} from '../data/careers.ts';
import type {ActiveView, StudentState} from '../types/careerOS.ts';

interface CareerPassportViewProps {
  state: StudentState;
  onNavigate: (view: ActiveView) => void;
}

export function CareerPassportView({
  state,
  onNavigate,
}: CareerPassportViewProps) {
  const selectedCareer = getCareerById(state.selectedCareerId);
  const completedMilestones =
    state.roadmap?.milestones.filter((m) => m.completed) ?? [];
  const demonstratedSkills = Array.from(
    new Set(
      state.realityLabRuns.flatMap(
        (run) => run.feedback?.demonstratedSkills ?? [],
      ),
    ),
  );

  return (
    <div className="mx-auto w-full max-w-5xl px-5 py-7 sm:px-8 lg:py-9">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E4DCCE] pb-5">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-md border border-[#DDD3C3] bg-[#FBF9F4] px-3.5 py-2 text-sm font-medium text-[#292724] hover:border-[#C66D52] hover:text-[#A9543B] whitespace-nowrap cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Back to Home</span>
          </button>
          <span className="text-xs text-[#736C62]">
            NextPath Innovation · Evidence-based student record
          </span>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('ai-career-agent')}
          className="min-h-[38px] rounded-md bg-[#292724] px-3.5 py-1.5 text-xs font-medium text-[#F8F5EF] hover:bg-[#3E3A35] whitespace-nowrap cursor-pointer"
        >
          Review with AI Career Agent
        </button>
      </div>

      {/* Passport Identity Header */}
      <header className="mt-6 rounded-lg border border-[#E4DCCE] bg-[#FBF9F4] p-7 sm:p-9">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#A9543B]">
              CAREER PASSPORT
            </p>
            <h1 className="mt-2 font-display text-3xl font-medium tracking-[-0.02em] text-[#292724] sm:text-4xl">
              {state.studentName}
            </h1>
            <p className="mt-2 text-sm text-[#5C564E]">
              {[
                state.educationLevel || 'Education stage not yet added',
                state.fieldOfStudy || 'Stream not yet added',
                selectedCareer
                  ? `Target: ${selectedCareer.title}`
                  : 'Target career not yet selected',
              ].join(' · ')}
            </p>
          </div>
          <Award className="h-7 w-7 text-[#C66D52] shrink-0" aria-hidden="true" />
        </div>

        <p className="mt-5 border-t border-[#ECE4D6] pt-4 text-xs leading-relaxed text-[#736C62]">
          Career Passport records only genuine activity you complete in NextPath
          (roadmap milestones, Career Reality Lab decisions, and logged projects).
          Nothing is pre-filled or invented.
        </p>

        {/* Honest Summary Counts */}
        <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-[#ECE4D6] pt-5 sm:grid-cols-4">
          <div>
            <dt className="text-xs text-[#736C62]">Completed milestones</dt>
            <dd className="mt-1 font-mono text-2xl font-medium text-[#292724] tabular-nums">
              {completedMilestones.length}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-[#736C62]">Reality Lab simulations</dt>
            <dd className="mt-1 font-mono text-2xl font-medium text-[#292724] tabular-nums">
              {state.realityLabRuns.length}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-[#736C62]">Demonstrated skills</dt>
            <dd className="mt-1 font-mono text-2xl font-medium text-[#292724] tabular-nums">
              {demonstratedSkills.length}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-[#736C62]">Logged projects</dt>
            <dd className="mt-1 font-mono text-2xl font-medium text-[#292724] tabular-nums">
              {state.savedProjects.length}
            </dd>
          </div>
        </dl>
      </header>

      {/* Evidence Sections */}
      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <section className="space-y-6 lg:col-span-7">
          {/* Completed Roadmap Milestones */}
          <div className="rounded-lg border border-[#E4DCCE] bg-[#FBF9F4] p-6">
            <h2 className="font-display text-xl font-medium text-[#292724]">
              Verified Roadmap Milestones
            </h2>
            {completedMilestones.length > 0 ? (
              <ul className="mt-4 divide-y divide-[#EFE8DC]">
                {completedMilestones.map((m) => (
                  <li key={m.id} className="py-3 first:pt-0 last:pb-0">
                    <p className="text-sm font-medium text-[#292724]">
                      {m.title}
                    </p>
                    <p className="mt-0.5 text-xs text-[#736C62]">
                      {state.roadmap?.careerTitle} · {m.timeframe}
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="mt-3 space-y-3">
                <p className="text-sm text-[#5C564E]">
                  No roadmap milestones have been marked complete yet.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('roadmap')}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#A9543B] hover:text-[#292724] cursor-pointer"
                >
                  <span>Go to Roadmap</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>

          {/* Reality Lab Simulation Evidence */}
          <div className="rounded-lg border border-[#E4DCCE] bg-[#FBF9F4] p-6">
            <h2 className="font-display text-xl font-medium text-[#292724]">
              Career Reality Lab Evidence
            </h2>
            {state.realityLabRuns.length > 0 ? (
              <ul className="mt-4 divide-y divide-[#EFE8DC]">
                {state.realityLabRuns.map((run) => (
                  <li key={run.id} className="py-4 first:pt-0 last:pb-0">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <p className="text-sm font-medium text-[#292724]">
                        {run.scenarioTitle}
                      </p>
                      <span className="font-mono text-[11px] text-[#736C62]">
                        {run.difficulty ?? 'Intermediate'}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-[#736C62]">
                      {run.careerTitle}
                      {run.skillArea ? ` · ${run.skillArea}` : ''}
                    </p>
                    {run.feedback && (
                      <p className="mt-2 text-xs leading-relaxed text-[#4B4640]">
                        {run.feedback.summary}
                      </p>
                    )}
                    {run.feedback &&
                      run.feedback.demonstratedSkills.length > 0 && (
                        <p className="mt-2 text-xs text-[#55644B]">
                          Demonstrated:{' '}
                          {run.feedback.demonstratedSkills.join(' · ')}
                        </p>
                      )}
                    {run.feedback &&
                      run.feedback.improvementSuggestions &&
                      run.feedback.improvementSuggestions.length > 0 && (
                        <p className="mt-1 text-xs text-[#736C62]">
                          Next practice focus:{' '}
                          {run.feedback.improvementSuggestions[0]}
                        </p>
                      )}
                  </li>
                ))}
              </ul>
            ) : (
              <div className="mt-3 space-y-3">
                <p className="text-sm text-[#5C564E]">
                  No workplace simulations completed yet. Complete a scenario in
                  Career Reality Lab to record real decision evidence.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('career-reality-lab')}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#A9543B] hover:text-[#292724] cursor-pointer"
                >
                  <span>Enter Career Reality Lab</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        </section>

        {/* Right Skills & Logged Projects */}
        <aside className="space-y-6 lg:col-span-5">
          <div className="rounded-lg border border-[#E4DCCE] bg-[#FBF9F4] p-6 space-y-5">
            <div>
              <h3 className="font-display text-lg font-medium text-[#292724]">
                Self-reported skills
              </h3>
              {state.existingSkills.length > 0 ? (
                <p className="mt-2 text-sm leading-relaxed text-[#4B4640]">
                  {state.existingSkills.join(' · ')}
                </p>
              ) : (
                <p className="mt-2 text-xs text-[#736C62]">
                  Add your current skills in Discover → Aptitude &amp; AI Match.
                </p>
              )}
            </div>

            <div className="border-t border-[#ECE4D6] pt-4">
              <h3 className="font-display text-lg font-medium text-[#292724]">
                Skills demonstrated in simulations
              </h3>
              {demonstratedSkills.length > 0 ? (
                <p className="mt-2 text-sm leading-relaxed text-[#55644B]">
                  {demonstratedSkills.join(' · ')}
                </p>
              ) : (
                <p className="mt-2 text-xs text-[#736C62]">
                  Earned automatically after finishing a Career Reality Lab
                  scenario.
                </p>
              )}
            </div>

            <div className="border-t border-[#ECE4D6] pt-4">
              <h3 className="font-display text-lg font-medium text-[#292724]">
                Current skill gaps being tracked
              </h3>
              {state.identifiedSkillGaps.length > 0 ? (
                <p className="mt-2 text-sm leading-relaxed text-[#4B4640]">
                  {state.identifiedSkillGaps.join(' · ')}
                </p>
              ) : (
                <p className="mt-2 text-xs text-[#736C62]">
                  Identified when you run Discover recommendations, generate a
                  Roadmap, or ask NextPath Guide.
                </p>
              )}
            </div>
          </div>

          <div className="rounded-lg border border-[#E4DCCE] bg-[#FBF9F4] p-6">
            <h3 className="font-display text-lg font-medium text-[#292724]">
              Logged portfolio projects
            </h3>
            {state.savedProjects.length > 0 ? (
              <ul className="mt-3 divide-y divide-[#EFE8DC]">
                {state.savedProjects.map((proj) => (
                  <li key={proj.id} className="py-2.5 first:pt-0 text-sm">
                    <p className="font-medium text-[#292724]">{proj.title}</p>
                    <p className="text-xs text-[#736C62]">{proj.notes}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-xs leading-relaxed text-[#736C62]">
                No projects logged yet. You can record project ideas in Build
                and Showcase.
              </p>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
