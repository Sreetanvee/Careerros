import React, {useEffect, useRef, useState} from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  ChevronDown,
  Compass,
  FlaskConical,
  LogOut,
  Map,
  Menu,
  MessageSquare,
  X,
} from 'lucide-react';
import {
  getCareerById,
  OFFICIAL_BUILDING_BLOCKS,
} from './data/careers.ts';
import {
  clearStudentSession,
  createEmptyStudentState,
  loadStudentState,
  persistStudentState,
} from './store/studentStore.ts';
import type {
  ActiveView,
  ProtagonistAvatarChoice,
  StudentProfileGender,
  StudentState,
} from './types/careerOS.ts';
import {DiscoverView} from './components/DiscoverView.tsx';
import {RoadmapView} from './components/RoadmapView.tsx';
import {AiCareerAgentView} from './components/AiCareerAgentView.tsx';
import {RealityLabView} from './components/RealityLabView.tsx';
import {CareerPassportView} from './components/CareerPassportView.tsx';
import {PreparedBlockView} from './components/PreparedBlockView.tsx';

// Original editorial illustrations in the NextPath palette (zero human portraits / zero stock photos)
const EXPERIENCE_EDITORIAL_IMAGE =
  '/src/assets/images/career_experience_editorial_1796232931360.jpg';
const DISCOVER_EDITORIAL_IMAGE =
  '/src/assets/images/career_discover_editorial_1796227117662.jpg';
const BUILD_STUDIO_IMAGE =
  '/src/assets/images/career_build_studio_1796227097500.jpg';

function getTimeOfDayGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

function formatTodayDate(): string {
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  }).format(new Date());
}

function getInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'S';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function BrandMark() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect
        x="2"
        y="2"
        width="20"
        height="20"
        rx="3"
        stroke="#292724"
        strokeWidth="1.5"
      />
      <path
        d="M7.5 16.5L16.5 7.5"
        stroke="#C66D52"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      <path
        d="M11 7.5H16.5V13"
        stroke="#C66D52"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="7.5" cy="16.5" r="1.5" fill="#292724" />
    </svg>
  );
}

interface WelcomeScreenProps {
  onContinue: (
    studentName: string,
    educationLevel: string,
    profileGender: StudentProfileGender,
  ) => void;
}

function WelcomeScreen({onContinue}: WelcomeScreenProps) {
  const [nameInput, setNameInput] = useState('');
  const [educationInput, setEducationInput] = useState('');
  const [genderInput, setGenderInput] =
    useState<StudentProfileGender>('unspecified');
  const [validationError, setValidationError] = useState('');

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = nameInput.trim();
    if (!trimmed) {
      setValidationError('Please enter your name to open your workspace.');
      return;
    }
    setValidationError('');
    onContinue(trimmed, educationInput.trim(), genderInput);
  };

  return (
    <div className="min-h-screen bg-[#F8F5EF] text-[#292724] flex flex-col">
      <header className="border-b border-[#E4DCCE] bg-[#F8F5EF]">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-6 lg:px-10">
          <div className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
            <BrandMark />
            <span className="font-display text-lg font-semibold tracking-tight text-[#292724]">
              NextPath
            </span>
          </div>
          <span className="hidden sm:inline text-xs tracking-wide text-[#736C62] whitespace-nowrap shrink-0">
            Personal career operating system for students
          </span>
        </div>
      </header>

      <main className="flex flex-1 items-center py-10 md:py-16">
        <div className="mx-auto grid w-full max-w-6xl grid-cols-1 items-stretch gap-10 px-6 lg:grid-cols-12 lg:gap-14 lg:px-10">
          <section className="flex flex-col justify-between lg:col-span-7">
            <div>
              <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#A9543B]">
                NextPath Editorial Edition
              </p>
              <h1
                className="mt-4 font-display text-4xl font-medium tracking-[-0.02em] text-[#292724] sm:text-5xl leading-[1.08]"
                style={{textWrap: 'balance'}}
              >
                Your future isn&apos;t something you find.{' '}
                <span className="italic text-[#A9543B]">
                  It&apos;s something you build.
                </span>
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-[#5C564E]">
                Explore possibilities, experience real careers, and discover
                what you&apos;re capable of—guided by NextPath Guide across all
                eight building blocks.
              </p>
            </div>

            <div className="mt-10 border-t border-[#E4DCCE] pt-6">
              <p className="text-xs font-medium tracking-[0.1em] uppercase text-[#736C62]">
                Connected journey ready today
              </p>
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="border-t-2 border-[#C66D52] pt-3">
                  <p className="font-display text-base font-medium text-[#292724]">
                    01 · Discover
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#5C564E]">
                    Read, Watch, Slides, Aptitude Match, and dedicated mentors
                    like Joanzo.
                  </p>
                </div>
                <div className="border-t-2 border-[#87977C] pt-3">
                  <p className="font-display text-base font-medium text-[#292724]">
                    02 · Roadmap
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#5C564E]">
                    Gemini-crafted milestones, skills, qualifications, and
                    alternative pathways.
                  </p>
                </div>
                <div className="border-t-2 border-[#D7B66D] pt-3">
                  <p className="font-display text-base font-medium text-[#292724]">
                    08 · AI Career Agent
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#5C564E]">
                    NextPath Guide connecting your real progress into weekly
                    action plans.
                  </p>
                </div>
              </div>
            </div>
          </section>

          <section className="flex flex-col justify-center lg:col-span-5">
            <div className="rounded-lg border border-[#E4DCCE] bg-[#FBF9F4] p-8 shadow-[0_2px_12px_rgba(41,39,36,0.04)] sm:p-10">
              <p className="font-mono text-xs text-[#736C62]">00 · Begin</p>
              <h2 className="mt-2 font-display text-2xl font-medium tracking-tight text-[#292724]">
                Enter your workspace
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#5C564E]">
                Add your name so NextPath Guide and mentors personalize your
                experience right away.
              </p>

              <form onSubmit={handleSubmit} noValidate className="mt-7 space-y-5">
                <div>
                  <label
                    htmlFor="student-name"
                    className="block text-sm font-medium text-[#292724]"
                  >
                    Student name
                  </label>
                  <input
                    id="student-name"
                    name="studentName"
                    type="text"
                    autoComplete="name"
                    autoFocus
                    value={nameInput}
                    onChange={(event) => {
                      setNameInput(event.target.value);
                      if (validationError) setValidationError('');
                    }}
                    placeholder="e.g., Maya Patel"
                    aria-invalid={Boolean(validationError)}
                    aria-describedby={
                      validationError ? 'student-name-error' : undefined
                    }
                    className="mt-2 block w-full min-h-[44px] rounded-md border border-[#D8CEBE] bg-[#F8F5EF] px-4 py-2.5 text-base text-[#292724] placeholder:text-[#988F82] transition-colors duration-150 focus:border-[#C66D52] focus:bg-[#FBF9F4] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C66D52]/25"
                  />
                  {validationError && (
                    <p
                      id="student-name-error"
                      role="alert"
                      className="mt-2 text-sm text-[#A93B2C]"
                    >
                      {validationError}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="student-education"
                    className="block text-sm font-medium text-[#292724]"
                  >
                    Education stage{' '}
                    <span className="font-normal text-[#736C62]">
                      (optional)
                    </span>
                  </label>
                  <input
                    id="student-education"
                    name="educationLevel"
                    type="text"
                    value={educationInput}
                    onChange={(event) => setEducationInput(event.target.value)}
                    placeholder="e.g., High School Senior or B.Tech 2nd Year"
                    className="mt-2 block w-full min-h-[44px] rounded-md border border-[#D8CEBE] bg-[#F8F5EF] px-4 py-2.5 text-sm text-[#292724] placeholder:text-[#988F82] transition-colors duration-150 focus:border-[#C66D52] focus:bg-[#FBF9F4] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C66D52]/25"
                  />
                </div>

                <div>
                  <span className="block text-sm font-medium text-[#292724]">
                    Career story protagonist{' '}
                    <span className="font-normal text-[#736C62]">
                      (optional, for Watch &amp; Slides)
                    </span>
                  </span>
                  <div className="mt-2 grid grid-cols-3 gap-2">
                    {(
                      [
                        {value: 'female', label: 'Female'},
                        {value: 'male', label: 'Male'},
                        {value: 'unspecified', label: 'Choose later'},
                      ] as Array<{value: StudentProfileGender; label: string}>
                    ).map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setGenderInput(opt.value)}
                        className={`min-h-[40px] rounded-md border px-3 py-2 text-xs font-medium transition-colors duration-150 cursor-pointer ${
                          genderInput === opt.value
                            ? 'border-[#C66D52] bg-[#F4E9E2] text-[#292724]'
                            : 'border-[#D8CEBE] bg-[#F8F5EF] text-[#5C564E] hover:border-[#C66D52]/60'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="submit"
                  className="inline-flex w-full min-h-[44px] items-center justify-center gap-2 rounded-md bg-[#292724] px-6 py-3 text-sm font-medium text-[#F8F5EF] transition-colors duration-150 hover:bg-[#3E3A35] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C66D52] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FBF9F4] whitespace-nowrap cursor-pointer"
                >
                  <span>Continue</span>
                  <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </button>
              </form>

              <p className="mt-6 border-t border-[#EAE2D3] pt-5 text-xs leading-relaxed text-[#736C62]">
                Saved locally in this browser—no password or sign-up required.
              </p>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

interface HomeViewProps {
  state: StudentState;
  onNavigate: (view: ActiveView) => void;
}

const SECONDARY_OFFICIAL_LINKS: Array<{view: ActiveView; label: string}> = [
  {view: 'learn-and-upskill', label: '03 Learn and Upskill'},
  {view: 'build-and-showcase', label: '04 Build and Showcase'},
  {view: 'opportunities', label: '05 Opportunities'},
  {view: 'professional-identity', label: '06 Professional Identity'},
  {view: 'internships-and-jobs', label: '07 Internships and Jobs'},
  {view: 'career-passport', label: 'Career Passport'},
];

function HomeView({state, onNavigate}: HomeViewProps) {
  const greeting = getTimeOfDayGreeting();
  const todayLabel = formatTodayDate();
  const selectedCareer = getCareerById(state.selectedCareerId);
  const completedMilestones =
    state.roadmap?.milestones.filter((m) => m.completed).length ?? 0;
  const totalMilestones = state.roadmap?.milestones.length ?? 0;

  return (
    <div className="mx-auto flex h-full w-full max-w-[1360px] flex-col justify-between px-5 py-4 sm:px-8 lg:px-10 lg:py-5">
      {/* Editorial Welcome Masthead */}
      <section className="grid grid-cols-1 items-end gap-3 pb-4 lg:grid-cols-12 lg:gap-10 lg:pb-4">
        <div className="lg:col-span-8">
          <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-[#5C564E]">
            <span className="font-medium text-[#A9543B]">
              {greeting}, {state.studentName}
            </span>
            <span aria-hidden="true" className="text-[#C7BEB0]">
              ·
            </span>
            <span className="text-[#736C62]">{todayLabel}</span>
            {selectedCareer && (
              <>
                <span aria-hidden="true" className="text-[#C7BEB0]">
                  ·
                </span>
                <span className="text-[#55644B] font-medium">
                  Focus: {selectedCareer.title}
                </span>
              </>
            )}
          </div>

          <h1
            className="mt-1.5 font-display text-3xl font-medium tracking-[-0.02em] text-[#292724] sm:text-4xl lg:text-[2.2rem] xl:text-[2.55rem] leading-[1.08]"
            style={{textWrap: 'balance'}}
          >
            Your future isn&apos;t something you find.{' '}
            <span className="italic text-[#A9543B]">
              It&apos;s something you build.
            </span>
          </h1>
        </div>

        <div className="lg:col-span-4 lg:pb-0.5">
          <p className="max-w-md text-sm leading-relaxed text-[#5C564E] xl:text-[15px]">
            Explore possibilities, experience real careers, and discover what
            you&apos;re capable of.
          </p>
        </div>
      </section>

      {/* Asymmetrical Editorial Workspace Grid — Zero Human Portraits / Zero Stock Photos */}
      <section
        aria-label="Primary NextPath experiences"
        className="grid flex-1 min-h-0 grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-5"
      >
        {/* Left Dominant Panel: EXPERIENCE (Career Reality Lab) with Original Editorial Drafting Illustration */}
        <button
          type="button"
          onClick={() => onNavigate('career-reality-lab')}
          className="group flex min-h-[320px] flex-col overflow-hidden rounded-lg border border-[#E4DCCE] bg-[#FBF9F4] text-left shadow-[0_2px_10px_rgba(41,39,36,0.05)] transition-all duration-200 ease-out hover:-translate-y-0.5 hover:border-[#C66D52] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C66D52] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F8F5EF] lg:col-span-6 lg:min-h-0 cursor-pointer"
        >
          <div className="relative flex-1 min-h-[190px] w-full overflow-hidden border-b border-[#EAE2D3] bg-[#F4EFE6]">
            <img
              src={EXPERIENCE_EDITORIAL_IMAGE}
              alt="Original editorial illustration of an architectural drafting desk, brass lamp, open brief binder, and connected geometric workflow cards"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.025]"
            />
          </div>

          <div className="shrink-0 p-5 xl:p-6">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs tracking-[0.14em] uppercase text-[#A9543B]">
                <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="font-semibold">
                  Experience · Career Reality Lab
                </span>
              </div>
              <span className="font-mono text-xs text-[#736C62] tabular-nums">
                {state.realityLabRuns.length} completed
              </span>
            </div>

            <h2 className="mt-2 font-display text-2xl font-medium tracking-[-0.01em] text-[#292724] xl:text-[1.7rem] leading-tight">
              Enter realistic workplace simulations
            </h2>
            <p className="mt-1.5 max-w-lg text-sm leading-relaxed text-[#5C564E]">
              Make sequential career decisions inside real workplace briefs, see
              consequences unfold, and earn Gemini skill feedback for your
              Career Passport.
            </p>

            <div className="mt-4 flex items-center justify-between border-t border-[#ECE4D6] pt-3">
              <span className="text-xs text-[#736C62]">
                40 scenarios across 8 careers · Gemini generator
              </span>
              <span className="inline-flex items-center gap-1.5 text-sm font-medium text-[#A9543B] whitespace-nowrap">
                <span>Enter lab</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-150 ease-out group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </span>
            </div>
          </div>
        </button>

        {/* Right Asymmetrical Stack: DISCOVER (top) + ROADMAP & YOUR AI CAREER AGENT (bottom split) */}
        <div className="grid min-h-0 grid-cols-1 gap-4 lg:col-span-6 lg:grid-rows-2 lg:gap-5">
          {/* Top Right: 01 DISCOVER */}
          <button
            type="button"
            onClick={() => onNavigate('discover')}
            className="group grid min-h-[200px] grid-cols-1 overflow-hidden rounded-lg border border-[#E4DCCE] bg-[#FBF9F4] text-left shadow-[0_1px_6px_rgba(41,39,36,0.04)] transition-all duration-200 ease-out hover:-translate-y-0.5 hover:border-[#C66D52] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C66D52] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F8F5EF] sm:grid-cols-12 lg:min-h-0 cursor-pointer"
          >
            <div className="flex flex-col justify-between p-5 sm:col-span-7 xl:p-6">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs tracking-[0.14em] uppercase text-[#A9543B]">
                    <span className="font-mono tabular-nums">01</span>
                    <span aria-hidden="true" className="text-[#D4C7B8]">
                      ·
                    </span>
                    <span className="font-semibold">Discover</span>
                  </div>
                  <Compass
                    className="h-4 w-4 text-[#C66D52] shrink-0"
                    aria-hidden="true"
                  />
                </div>

                <h2 className="mt-2.5 font-display text-xl font-medium tracking-[-0.01em] text-[#292724] xl:text-2xl">
                  Explore careers &amp; meet mentors
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-[#5C564E]">
                  Explore Read, Watch, and Slides, take your aptitude match, and
                  talk with mentors like Joanzo.
                </p>
              </div>

              <div className="mt-3.5 flex items-center justify-between border-t border-[#ECE4D6] pt-3">
                <span className="text-xs text-[#736C62]">
                  Read · Watch · Slides · Mentors
                </span>
                <span className="inline-flex items-center gap-1.5 text-sm font-medium text-[#A9543B] whitespace-nowrap">
                  <span>Open Discover</span>
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-150 ease-out group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </span>
              </div>
            </div>

            <div className="relative min-h-[140px] overflow-hidden border-t border-[#ECE4D6] bg-[#F5F0E6] sm:col-span-5 sm:min-h-0 sm:border-t-0 sm:border-l">
              <img
                src={DISCOVER_EDITORIAL_IMAGE}
                alt="Editorial illustration of an open notebook with a compass rose and intersecting career pathways"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
              />
            </div>
          </button>

          {/* Bottom Right: Asymmetric Split — 02 ROADMAP + 08 YOUR AI CAREER AGENT */}
          <div className="grid min-h-0 grid-cols-1 gap-4 sm:grid-cols-12 lg:gap-5">
            {/* 02 ROADMAP (Build & Progression Aesthetic) */}
            <button
              type="button"
              onClick={() => onNavigate('roadmap')}
              className="group flex flex-col justify-between overflow-hidden rounded-lg border border-[#E3D5CA] bg-[#F4EAE3] p-5 text-left shadow-[0_1px_6px_rgba(41,39,36,0.04)] transition-all duration-200 ease-out hover:-translate-y-0.5 hover:border-[#87977C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C66D52] sm:col-span-6 cursor-pointer"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs tracking-[0.14em] uppercase text-[#55644B]">
                    <span className="font-mono tabular-nums">02</span>
                    <span aria-hidden="true" className="text-[#C7BCB2]">
                      ·
                    </span>
                    <span className="font-semibold">Roadmap</span>
                  </div>
                  <Map
                    className="h-4 w-4 text-[#55644B] shrink-0"
                    aria-hidden="true"
                  />
                </div>

                <h2 className="mt-2.5 font-display text-xl font-medium text-[#292724]">
                  Build your step-by-step plan
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-[#5C564E]">
                  {totalMilestones > 0
                    ? `${completedMilestones} of ${totalMilestones} milestones completed for ${state.roadmap?.careerTitle}.`
                    : 'Generate milestones, skills, certifications, and alternative paths.'}
                </p>

                {/* Progress-oriented architectural bars */}
                <div className="mt-3.5 grid grid-cols-3 gap-1.5" aria-hidden="true">
                  <div>
                    <div className="h-1 w-full rounded-full bg-[#87977C]" />
                    <span className="mt-1 block text-[10px] font-medium text-[#55644B]">
                      Discover
                    </span>
                  </div>
                  <div>
                    <div className="h-1 w-full rounded-full bg-[#D7B66D]" />
                    <span className="mt-1 block text-[10px] font-medium text-[#6C5D36]">
                      Plan
                    </span>
                  </div>
                  <div>
                    <div className="h-1 w-full rounded-full bg-[#C66D52]/65" />
                    <span className="mt-1 block text-[10px] font-medium text-[#736C62]">
                      Build
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between border-t border-[#E6D8CD] pt-2.5">
                <div className="h-7 w-10 overflow-hidden rounded border border-[#E0CFC3] bg-[#F8F3E8] shrink-0">
                  <img
                    src={BUILD_STUDIO_IMAGE}
                    alt="Minimalist ascending milestone blocks illustration"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#292724] group-hover:text-[#55644B] whitespace-nowrap">
                  <span>Open Roadmap</span>
                  <ArrowRight
                    className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </span>
              </div>
            </button>

            {/* 08 YOUR AI CAREER AGENT — Central NextPath Guide */}
            <button
              type="button"
              onClick={() => onNavigate('ai-career-agent')}
              className="group flex flex-col justify-between rounded-lg border border-[#D8CEBE] bg-[#F1ECE2] p-5 text-left shadow-[0_1px_6px_rgba(41,39,36,0.04)] transition-all duration-200 ease-out hover:-translate-y-0.5 hover:border-[#C66D52] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C66D52] sm:col-span-6 cursor-pointer"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs tracking-[0.14em] uppercase text-[#A9543B]">
                    <span className="font-mono tabular-nums">08</span>
                    <span aria-hidden="true" className="text-[#C7BEB0]">
                      ·
                    </span>
                    <span className="font-semibold">AI Career Agent</span>
                  </div>
                  <MessageSquare
                    className="h-4 w-4 text-[#A9543B] shrink-0"
                    aria-hidden="true"
                  />
                </div>

                <h2 className="mt-2.5 font-display text-xl font-medium text-[#292724]">
                  NextPath Guide
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-[#5C564E]">
                  Central Gemini intelligence connecting all 8 blocks,
                  diagnosing skill gaps, and building your weekly action plan.
                </p>
              </div>

              <div className="mt-3 flex items-center justify-between border-t border-[#E0D7C7] pt-3">
                <span className="text-[11px] font-medium text-[#55644B]">
                  Live Gemini agent
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#A9543B] whitespace-nowrap">
                  <span>Open Guide</span>
                  <ArrowRight
                    className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </span>
              </div>
            </button>
          </div>
        </div>
      </section>

      {/* Bottom Editorial Strip: Direct Access to Remaining Official Building Blocks & Career Passport */}
      <footer className="mt-4 flex flex-wrap items-center justify-between gap-x-5 gap-y-1.5 border-t border-[#E4DCCE] pt-3">
        <span className="text-[11px] font-semibold tracking-[0.12em] uppercase text-[#736C62] whitespace-nowrap">
          All Building Blocks
        </span>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          {SECONDARY_OFFICIAL_LINKS.map((item, idx) => (
            <React.Fragment key={item.view}>
              {idx > 0 && (
                <span
                  aria-hidden="true"
                  className="hidden md:inline text-[#D5CBB9]"
                >
                  ·
                </span>
              )}
              <button
                type="button"
                onClick={() => onNavigate(item.view)}
                className="group inline-flex items-center gap-1 text-xs font-medium text-[#292724] transition-colors duration-150 hover:text-[#A9543B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C66D52] rounded whitespace-nowrap cursor-pointer"
              >
                <span>{item.label}</span>
                <ArrowUpRight
                  className="h-3 w-3 text-[#8E8579] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#A9543B]"
                  aria-hidden="true"
                />
              </button>
            </React.Fragment>
          ))}
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  const [studentState, setStudentState] = useState<StudentState>(() =>
    loadStudentState(),
  );
  const [activeView, setActiveView] = useState<ActiveView>('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [blocksMenuOpen, setBlocksMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  const blocksMenuRef = useRef<HTMLDivElement>(null);
  const profileMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    persistStudentState(studentState);
  }, [studentState]);

  useEffect(() => {
    window.scrollTo({top: 0, behavior: 'auto'});
  }, [activeView, studentState.studentName]);

  useEffect(() => {
    if (!blocksMenuOpen && !profileMenuOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (blocksMenuRef.current && !blocksMenuRef.current.contains(target)) {
        setBlocksMenuOpen(false);
      }
      if (profileMenuRef.current && !profileMenuRef.current.contains(target)) {
        setProfileMenuOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setBlocksMenuOpen(false);
        setProfileMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [blocksMenuOpen, profileMenuOpen]);

  const handleUpdateState = (updater: (prev: StudentState) => StudentState) => {
    setStudentState((prev) => updater(prev));
  };

  const handleContinue = (
    name: string,
    educationLevel: string,
    profileGender: StudentProfileGender,
  ) => {
    const defaultAvatar: ProtagonistAvatarChoice =
      profileGender === 'female'
        ? 'female-lead'
        : profileGender === 'male'
          ? 'male-lead'
          : 'neutral-studio';
    const fresh: StudentState = {
      ...createEmptyStudentState(name),
      educationLevel,
      profileGender,
      avatarChoice: defaultAvatar,
    };
    setStudentState(fresh);
    setActiveView('home');
  };

  const handleSwitchStudent = () => {
    clearStudentSession();
    setStudentState(createEmptyStudentState(''));
    setActiveView('home');
    setMobileMenuOpen(false);
    setProfileMenuOpen(false);
    setBlocksMenuOpen(false);
  };

  const handleNavigate = (view: ActiveView) => {
    setActiveView(view);
    setMobileMenuOpen(false);
    setProfileMenuOpen(false);
    setBlocksMenuOpen(false);
  };

  if (!studentState.studentName) {
    return <WelcomeScreen onContinue={handleContinue} />;
  }

  const initials = getInitials(studentState.studentName);
  const isHome = activeView === 'home';

  const preparedBlock = OFFICIAL_BUILDING_BLOCKS.find(
    (b) => b.id === activeView && b.status === 'planned',
  );

  const isSecondaryOfficialActive = Boolean(preparedBlock);

  return (
    <div
      className={`min-h-screen bg-[#F8F5EF] text-[#292724] flex flex-col overflow-x-hidden ${
        isHome
          ? 'lg:[@media(min-height:680px)]:h-screen lg:[@media(min-height:680px)]:overflow-hidden'
          : ''
      }`}
    >
      {/* Compact Horizontal Top Navigation Bar */}
      <header className="sticky top-0 z-30 shrink-0 border-b border-[#E4DCCE] bg-[#F8F5EF]/95 backdrop-blur-xs">
        <div className="mx-auto flex h-[60px] max-w-[1360px] items-center justify-between gap-4 px-5 sm:px-8 lg:px-10">
          {/* Left: NextPath Logo */}
          <button
            type="button"
            onClick={() => handleNavigate('home')}
            className="inline-flex items-center gap-2.5 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C66D52] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <BrandMark />
            <span className="font-display text-lg font-semibold tracking-tight text-[#292724]">
              NextPath
            </span>
          </button>

          {/* Center: Clean Horizontal Navigation */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-6"
          >
            {(
              [
                {label: 'Home', view: 'home'},
                {label: 'Discover', view: 'discover'},
                {label: 'Roadmap', view: 'roadmap'},
                {label: 'AI Career Agent', view: 'ai-career-agent'},
                {label: 'Reality Lab', view: 'career-reality-lab'},
                {label: 'Career Passport', view: 'career-passport'},
              ] as Array<{label: string; view: ActiveView}>
            ).map((item) => {
              const isActive = activeView === item.view;
              return (
                <button
                  key={item.view}
                  type="button"
                  onClick={() => handleNavigate(item.view)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative py-1.5 text-sm transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C66D52] rounded cursor-pointer ${
                    isActive
                      ? 'font-semibold text-[#292724]'
                      : 'font-medium text-[#5C564E] hover:text-[#292724]'
                  }`}
                >
                  <span>{item.label}</span>
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 -bottom-[17px] h-[2px] bg-[#C66D52]"
                    />
                  )}
                </button>
              );
            })}

            {/* All 8 Official Building Blocks Directory Menu */}
            <div ref={blocksMenuRef} className="relative">
              <button
                type="button"
                onClick={() => setBlocksMenuOpen((prev) => !prev)}
                aria-expanded={blocksMenuOpen}
                aria-haspopup="menu"
                className={`relative inline-flex items-center gap-1 py-1.5 text-sm transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C66D52] rounded cursor-pointer ${
                  isSecondaryOfficialActive
                    ? 'font-semibold text-[#292724]'
                    : 'font-medium text-[#5C564E] hover:text-[#292724]'
                }`}
              >
                <span>All 8 Blocks</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform duration-150 ${
                    blocksMenuOpen ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
                {isSecondaryOfficialActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[17px] h-[2px] bg-[#C66D52]"
                  />
                )}
              </button>

              {blocksMenuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-3 w-72 rounded-lg border border-[#E4DCCE] bg-[#FBF9F4] p-2 shadow-[0_8px_24px_rgba(41,39,36,0.1)]"
                >
                  <p className="border-b border-[#ECE4D6] px-3 py-2 text-[11px] font-semibold tracking-wider uppercase text-[#736C62]">
                    Official 8 Building Blocks
                  </p>
                  <div className="py-1">
                    {OFFICIAL_BUILDING_BLOCKS.map((block) => (
                      <button
                        key={block.id}
                        type="button"
                        role="menuitem"
                        onClick={() => handleNavigate(block.id)}
                        className={`flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-xs transition-colors duration-150 cursor-pointer ${
                          activeView === block.id
                            ? 'bg-[#F4EAE3] font-semibold text-[#A9543B]'
                            : 'text-[#292724] hover:bg-[#F2ECE1]'
                        }`}
                      >
                        <span className="flex items-center gap-2.5">
                          <span className="font-mono text-[#A9543B] tabular-nums">
                            {block.number}
                          </span>
                          <span>{block.officialName}</span>
                        </span>
                        <span className="text-[11px] text-[#736C62]">
                          {block.status === 'active' ? 'Live' : 'Prepared'}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </nav>

          {/* Right: Student Profile/Avatar + Mobile Drawer Button */}
          <div className="flex items-center gap-2 shrink-0">
            <div ref={profileMenuRef} className="relative">
              <button
                type="button"
                onClick={() => setProfileMenuOpen((prev) => !prev)}
                aria-expanded={profileMenuOpen}
                aria-haspopup="menu"
                aria-label={`Student profile for ${studentState.studentName}`}
                className="inline-flex min-h-[40px] items-center gap-2.5 rounded-md border border-[#E4DCCE] bg-[#FBF9F4] py-1 pl-1.5 pr-2.5 text-sm text-[#292724] transition-colors duration-150 hover:border-[#C66D52] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C66D52] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span
                  aria-hidden="true"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-[#DEC9BD] bg-[#F4E7DF] font-display text-xs font-semibold text-[#292724] shrink-0"
                >
                  {initials}
                </span>
                <span className="hidden sm:inline max-w-[115px] truncate font-medium text-[#292724]">
                  {studentState.studentName}
                </span>
                <ChevronDown
                  className={`h-3.5 w-3.5 text-[#736C62] transition-transform duration-150 ${
                    profileMenuOpen ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>

              {profileMenuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-60 rounded-lg border border-[#E4DCCE] bg-[#FBF9F4] p-2 shadow-[0_8px_24px_rgba(41,39,36,0.1)]"
                >
                  <div className="border-b border-[#ECE4D6] px-3 py-2.5">
                    <p className="text-[11px] font-medium tracking-wide uppercase text-[#736C62]">
                      Student Profile
                    </p>
                    <p className="mt-0.5 truncate font-display text-sm font-medium text-[#292724]">
                      {studentState.studentName}
                    </p>
                    {studentState.educationLevel && (
                      <p className="mt-0.5 truncate text-xs text-[#736C62]">
                        {studentState.educationLevel}
                      </p>
                    )}
                  </div>

                  <div className="py-1">
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => handleNavigate('career-passport')}
                      className="flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-left text-sm text-[#292724] hover:bg-[#F2ECE1] cursor-pointer"
                    >
                      <Award
                        className="h-4 w-4 text-[#C66D52] shrink-0"
                        aria-hidden="true"
                      />
                      <span>Career Passport</span>
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => handleNavigate('ai-career-agent')}
                      className="flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-left text-sm text-[#292724] hover:bg-[#F2ECE1] cursor-pointer"
                    >
                      <MessageSquare
                        className="h-4 w-4 text-[#87977C] shrink-0"
                        aria-hidden="true"
                      />
                      <span>Your AI Career Agent</span>
                    </button>
                  </div>

                  <div className="border-t border-[#ECE4D6] pt-1">
                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleSwitchStudent}
                      className="flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-left text-sm font-medium text-[#A9543B] hover:bg-[#F4E9E2] cursor-pointer"
                    >
                      <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>Switch student</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={
                mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'
              }
              aria-expanded={mobileMenuOpen}
              className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#E4DCCE] bg-[#FBF9F4] text-[#292724] transition-colors duration-150 hover:border-[#C66D52] lg:hidden cursor-pointer"
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Responsive Menu */}
        {mobileMenuOpen && (
          <nav
            aria-label="Mobile navigation"
            className="max-h-[80vh] overflow-y-auto border-t border-[#E4DCCE] bg-[#FBF9F4] px-5 py-4 lg:hidden"
          >
            <div className="space-y-1">
              <button
                type="button"
                onClick={() => handleNavigate('home')}
                className={`flex w-full min-h-[42px] items-center justify-between rounded-md px-3 py-2 text-sm cursor-pointer ${
                  activeView === 'home'
                    ? 'bg-[#F4EAE3] font-semibold text-[#A9543B]'
                    : 'font-medium text-[#292724] hover:bg-[#F2ECE1]'
                }`}
              >
                <span>Home</span>
                <ArrowRight className="h-3.5 w-3.5 opacity-60" aria-hidden="true" />
              </button>

              <p className="px-3 pt-3 pb-1 text-[11px] font-semibold tracking-wider uppercase text-[#736C62]">
                8 Official Building Blocks
              </p>
              {OFFICIAL_BUILDING_BLOCKS.map((block) => (
                <button
                  key={block.id}
                  type="button"
                  onClick={() => handleNavigate(block.id)}
                  className={`flex w-full min-h-[42px] items-center justify-between rounded-md px-3 py-2 text-sm cursor-pointer ${
                    activeView === block.id
                      ? 'bg-[#F4EAE3] font-semibold text-[#A9543B]'
                      : 'font-medium text-[#292724] hover:bg-[#F2ECE1]'
                  }`}
                >
                  <span>
                    <span className="mr-2 font-mono text-xs text-[#A9543B]">
                      {block.number}
                    </span>
                    {block.officialName}
                  </span>
                  <span className="text-[11px] text-[#736C62]">
                    {block.status === 'active' ? 'Live' : 'Prepared'}
                  </span>
                </button>
              ))}

              <p className="px-3 pt-3 pb-1 text-[11px] font-semibold tracking-wider uppercase text-[#736C62]">
                NextPath Innovations
              </p>
              <button
                type="button"
                onClick={() => handleNavigate('career-reality-lab')}
                className={`flex w-full min-h-[42px] items-center justify-between rounded-md px-3 py-2 text-sm cursor-pointer ${
                  activeView === 'career-reality-lab'
                    ? 'bg-[#F4EAE3] font-semibold text-[#A9543B]'
                    : 'font-medium text-[#292724] hover:bg-[#F2ECE1]'
                }`}
              >
                <span>Career Reality Lab</span>
                <ArrowRight className="h-3.5 w-3.5 opacity-60" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => handleNavigate('career-passport')}
                className={`flex w-full min-h-[42px] items-center justify-between rounded-md px-3 py-2 text-sm cursor-pointer ${
                  activeView === 'career-passport'
                    ? 'bg-[#F4EAE3] font-semibold text-[#A9543B]'
                    : 'font-medium text-[#292724] hover:bg-[#F2ECE1]'
                }`}
              >
                <span>Career Passport</span>
                <ArrowRight className="h-3.5 w-3.5 opacity-60" aria-hidden="true" />
              </button>
            </div>
          </nav>
        )}
      </header>

      {/* Main Content Viewport */}
      <main className={`flex-1 ${isHome ? 'flex flex-col min-h-0' : ''}`}>
        {activeView === 'home' && (
          <HomeView state={studentState} onNavigate={handleNavigate} />
        )}
        {activeView === 'discover' && (
          <DiscoverView
            state={studentState}
            onUpdateState={handleUpdateState}
            onNavigate={handleNavigate}
          />
        )}
        {activeView === 'roadmap' && (
          <RoadmapView
            state={studentState}
            onUpdateState={handleUpdateState}
            onNavigate={handleNavigate}
          />
        )}
        {activeView === 'ai-career-agent' && (
          <AiCareerAgentView
            state={studentState}
            onUpdateState={handleUpdateState}
            onNavigate={handleNavigate}
          />
        )}
        {activeView === 'career-reality-lab' && (
          <RealityLabView
            state={studentState}
            onUpdateState={handleUpdateState}
            onNavigate={handleNavigate}
          />
        )}
        {activeView === 'career-passport' && (
          <CareerPassportView
            state={studentState}
            onNavigate={handleNavigate}
          />
        )}
        {preparedBlock && (
          <PreparedBlockView
            block={preparedBlock}
            state={studentState}
            onUpdateState={handleUpdateState}
            onNavigate={handleNavigate}
          />
        )}
      </main>
    </div>
  );
}
