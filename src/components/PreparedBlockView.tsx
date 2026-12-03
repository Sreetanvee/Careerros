import React, {useState} from 'react';
import {ArrowLeft, ArrowRight, Plus} from 'lucide-react';
import {getCareerById} from '../data/careers.ts';
import type {
  ActiveView,
  OfficialBlockMeta,
  StudentState,
} from '../types/careerOS.ts';

interface PreparedBlockViewProps {
  block: OfficialBlockMeta;
  state: StudentState;
  onUpdateState: (updater: (prev: StudentState) => StudentState) => void;
  onNavigate: (view: ActiveView) => void;
}

export function PreparedBlockView({
  block,
  state,
  onUpdateState,
  onNavigate,
}: PreparedBlockViewProps) {
  const [entryTitle, setEntryTitle] = useState('');
  const [entryDetail, setEntryDetail] = useState('');

  const selectedCareer = getCareerById(state.selectedCareerId);

  const handleSaveProject = (event: React.FormEvent) => {
    event.preventDefault();
    if (!entryTitle.trim()) return;
    onUpdateState((prev) => ({
      ...prev,
      savedProjects: [
        {
          id: `proj-${Date.now()}`,
          title: entryTitle.trim(),
          careerTitle: selectedCareer?.title ?? 'General',
          notes: entryDetail.trim() || 'Logged in Build and Showcase',
          createdAt: new Date().toISOString(),
        },
        ...prev.savedProjects,
      ],
    }));
    setEntryTitle('');
    setEntryDetail('');
  };

  const handleSaveOpportunity = (event: React.FormEvent) => {
    event.preventDefault();
    if (!entryTitle.trim()) return;
    onUpdateState((prev) => ({
      ...prev,
      trackedOpportunities: [
        {
          id: `opp-${Date.now()}`,
          title: entryTitle.trim(),
          category:
            block.id === 'internships-and-jobs'
              ? 'Internship / Role'
              : 'Opportunity',
          note: entryDetail.trim() || 'Added manually by student',
          createdAt: new Date().toISOString(),
        },
        ...prev.trackedOpportunities,
      ],
    }));
    setEntryTitle('');
    setEntryDetail('');
  };

  return (
    <div className="mx-auto w-full max-w-4xl px-5 py-8 sm:px-8 lg:py-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="inline-flex min-h-[40px] items-center gap-2 rounded-md border border-[#DDD3C3] bg-[#FBF9F4] px-4 py-2 text-sm font-medium text-[#292724] transition-colors duration-150 hover:border-[#C66D52] hover:text-[#A9543B] whitespace-nowrap cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Back to Home</span>
        </button>

        <span className="text-xs text-[#736C62]">
          Official Building Block{' '}
          <span className="font-mono text-[#A9543B]">{block.number}</span> of 08
          · Architecture prepared
        </span>
      </div>

      <article className="mt-6 rounded-lg border border-[#E4DCCE] bg-[#FBF9F4] p-7 sm:p-10 space-y-7">
        <div>
          <p className="text-xs font-semibold tracking-[0.14em] uppercase text-[#A9543B]">
            Building Block {block.number} · Planned Next-Phase Module
          </p>
          <h1 className="mt-2 font-display text-3xl font-medium tracking-[-0.02em] text-[#292724] sm:text-4xl">
            {block.officialName}
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-[#5C564E]">
            {block.purpose}
          </p>
        </div>

        {/* Honest Implementation Scope Note */}
        <div className="rounded-md border border-[#E4DCCE] bg-[#F8F5EF] p-5 text-sm leading-relaxed text-[#4B4640]">
          <p className="font-medium text-[#292724]">
            Current implementation status
          </p>
          <p className="mt-1">
            Following the recommended strategy, NextPath currently delivers the
            complete end-to-end journey across{' '}
            <strong className="text-[#292724]">
              DISCOVER → ROADMAP → YOUR AI CAREER AGENT
            </strong>{' '}
            (plus Career Reality Lab and Career Passport). Dedicated workflows
            for <strong className="text-[#292724]">{block.officialName}</strong>{' '}
            are prepared here for subsequent development—no fake courses,
            fabricated live opportunities, or invented deadlines are simulated.
          </p>
        </div>

        {/* Contextual Real Data Connection */}
        {block.id === 'learn-and-upskill' && (
          <div className="border-t border-[#ECE4D6] pt-6">
            <h2 className="font-display text-xl font-medium text-[#292724]">
              Your real skill gaps from Discover &amp; Roadmap
            </h2>
            {state.identifiedSkillGaps.length > 0 ? (
              <ul className="mt-3 divide-y divide-[#EFE8DC]">
                {state.identifiedSkillGaps.map((gap, idx) => (
                  <li
                    key={gap}
                    className="flex items-baseline gap-3 py-2.5 text-sm text-[#292724]"
                  >
                    <span className="font-mono text-xs text-[#55644B] tabular-nums">
                      0{idx + 1}
                    </span>
                    <span>{gap}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-sm text-[#5C564E]">
                Run the Discover aptitude match or generate a Roadmap to
                populate your personal skill-gap list here.
              </p>
            )}
          </div>
        )}

        {block.id === 'build-and-showcase' && (
          <div className="border-t border-[#ECE4D6] pt-6 space-y-4">
            <h2 className="font-display text-xl font-medium text-[#292724]">
              Log a real project you want to build or showcase
            </h2>
            <form
              onSubmit={handleSaveProject}
              className="grid grid-cols-1 gap-3 sm:grid-cols-12"
            >
              <input
                type="text"
                value={entryTitle}
                onChange={(e) => setEntryTitle(e.target.value)}
                placeholder="Project title (e.g., Campus Transit Feedback Teardown)"
                className="min-h-[42px] rounded-md border border-[#D8CEBE] bg-[#F8F5EF] px-3.5 py-2 text-sm text-[#292724] sm:col-span-5"
              />
              <input
                type="text"
                value={entryDetail}
                onChange={(e) => setEntryDetail(e.target.value)}
                placeholder="Short goal or GitHub note"
                className="min-h-[42px] rounded-md border border-[#D8CEBE] bg-[#F8F5EF] px-3.5 py-2 text-sm text-[#292724] sm:col-span-5"
              />
              <button
                type="submit"
                className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-md bg-[#292724] px-4 py-2 text-xs font-medium text-[#F8F5EF] hover:bg-[#3E3A35] sm:col-span-2 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Log</span>
              </button>
            </form>

            {state.savedProjects.length > 0 && (
              <ul className="divide-y divide-[#EFE8DC] pt-2">
                {state.savedProjects.map((p) => (
                  <li key={p.id} className="py-2.5 text-sm">
                    <p className="font-medium text-[#292724]">{p.title}</p>
                    <p className="text-xs text-[#736C62]">
                      {p.careerTitle} · {p.notes}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {(block.id === 'opportunities' ||
          block.id === 'internships-and-jobs') && (
          <div className="border-t border-[#ECE4D6] pt-6 space-y-4">
            <h2 className="font-display text-xl font-medium text-[#292724]">
              Track a real opportunity you discovered
            </h2>
            <p className="text-xs leading-relaxed text-[#736C62]">
              NextPath does not fabricate live internship postings, hackathons,
              or deadlines. Log real opportunities you find so NextPath Guide
              can help evaluate your eligibility and preparation steps.
            </p>
            <form
              onSubmit={handleSaveOpportunity}
              className="grid grid-cols-1 gap-3 sm:grid-cols-12"
            >
              <input
                type="text"
                value={entryTitle}
                onChange={(e) => setEntryTitle(e.target.value)}
                placeholder="Opportunity name (e.g., Local Civic Tech Hackathon)"
                className="min-h-[42px] rounded-md border border-[#D8CEBE] bg-[#F8F5EF] px-3.5 py-2 text-sm text-[#292724] sm:col-span-5"
              />
              <input
                type="text"
                value={entryDetail}
                onChange={(e) => setEntryDetail(e.target.value)}
                placeholder="Your deadline or eligibility note"
                className="min-h-[42px] rounded-md border border-[#D8CEBE] bg-[#F8F5EF] px-3.5 py-2 text-sm text-[#292724] sm:col-span-5"
              />
              <button
                type="submit"
                className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-md bg-[#292724] px-4 py-2 text-xs font-medium text-[#F8F5EF] hover:bg-[#3E3A35] sm:col-span-2 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Save</span>
              </button>
            </form>

            {state.trackedOpportunities.length > 0 && (
              <ul className="divide-y divide-[#EFE8DC] pt-2">
                {state.trackedOpportunities.map((o) => (
                  <li key={o.id} className="py-2.5 text-sm">
                    <p className="font-medium text-[#292724]">{o.title}</p>
                    <p className="text-xs text-[#736C62]">
                      {o.category} · {o.note}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {/* Direct Connection to Building Block 8: Your AI Career Agent */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#ECE4D6] pt-6">
          <p className="text-sm text-[#5C564E]">
            Need live Gemini guidance for{' '}
            <strong className="text-[#292724]">{block.officialName}</strong>{' '}
            right now? NextPath Guide is already connected.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('ai-career-agent')}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-md bg-[#292724] px-5 py-2 text-sm font-medium text-[#F8F5EF] hover:bg-[#3E3A35] whitespace-nowrap cursor-pointer"
          >
            <span>Consult Your AI Career Agent</span>
            <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </button>
        </div>
      </article>
    </div>
  );
}
