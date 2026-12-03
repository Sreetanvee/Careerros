import React, {useState} from 'react';
import {render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {describe, expect, it, vi} from 'vitest';
import {CareerPassportView} from '../components/CareerPassportView.tsx';
import {PreparedBlockView} from '../components/PreparedBlockView.tsx';
import {RealityLabView} from '../components/RealityLabView.tsx';
import {OFFICIAL_BUILDING_BLOCKS} from '../data/careers.ts';
import {BUILTIN_REALITY_SCENARIOS} from '../data/realityScenarios.ts';
import {createEmptyStudentState} from '../store/studentStore.ts';
import type {
  ActiveView,
  OfficialBlockId,
  StudentState,
} from '../types/careerOS.ts';

function getBlock(id: OfficialBlockId) {
  const block = OFFICIAL_BUILDING_BLOCKS.find((b) => b.id === id);
  if (!block) throw new Error(`Missing block ${id}`);
  return block;
}

function PreparedBlockHarness({
  blockId,
  initialState,
  onNavigate = vi.fn(),
}: {
  blockId: OfficialBlockId;
  initialState?: Partial<StudentState>;
  onNavigate?: (view: ActiveView) => void;
}) {
  const [state, setState] = useState<StudentState>({
    ...createEmptyStudentState('Ananya'),
    selectedCareerId: 'ui-ux-designer',
    ...initialState,
  });

  return (
    <PreparedBlockView
      block={getBlock(blockId)}
      state={state}
      onUpdateState={(updater) => setState((prev) => updater(prev))}
      onNavigate={onNavigate}
    />
  );
}

describe('Build & Showcase — project creation and saving', () => {
  it('saves a new project with title, custom notes, and active career, and rejects blank titles', async () => {
    const user = userEvent.setup();
    render(<PreparedBlockHarness blockId="build-and-showcase" />);

    const titleInput = screen.getByPlaceholderText(/Project title/i);
    const notesInput = screen.getByPlaceholderText(/Short goal or GitHub note/i);
    const submitBtn = screen.getByRole('button', {name: /Log/i});

    // Whitespace-only title should be ignored (validation failure case)
    await user.type(titleInput, '   ');
    await user.click(submitBtn);
    expect(screen.queryByRole('listitem')).not.toBeInTheDocument();

    // Valid project with custom notes
    await user.clear(titleInput);
    await user.type(titleInput, 'Campus Accessibility Audit');
    await user.type(notesInput, 'Figma prototype + WCAG report');
    await user.click(submitBtn);

    expect(screen.getByText('Campus Accessibility Audit')).toBeInTheDocument();
    expect(
      screen.getByText('UI/UX Designer · Figma prototype + WCAG report'),
    ).toBeInTheDocument();
    expect(titleInput).toHaveValue('');
    expect(notesInput).toHaveValue('');

    // Valid project without detail uses fallback note
    await user.type(titleInput, 'Design Token Kit');
    await user.click(submitBtn);
    expect(screen.getByText('Design Token Kit')).toBeInTheDocument();
    expect(
      screen.getByText('UI/UX Designer · Logged in Build and Showcase'),
    ).toBeInTheDocument();
  });
});

describe('Opportunities & Internships — saving, categorization, and validation', () => {
  it('saves opportunities with proper category and ignores blank submissions', async () => {
    const user = userEvent.setup();
    render(<PreparedBlockHarness blockId="opportunities" />);

    const nameInput = screen.getByPlaceholderText(/Opportunity name/i);
    const noteInput = screen.getByPlaceholderText(
      /Your deadline or eligibility note/i,
    );
    const saveBtn = screen.getByRole('button', {name: /Save/i});

    // Blank submission does not create an opportunity
    await user.click(saveBtn);
    expect(screen.queryByRole('listitem')).not.toBeInTheDocument();

    await user.type(nameInput, 'National Civic Tech Hackathon');
    await user.type(noteInput, 'Open to CSE undergrads · May 15');
    await user.click(saveBtn);

    expect(
      screen.getByText('National Civic Tech Hackathon'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('Opportunity · Open to CSE undergrads · May 15'),
    ).toBeInTheDocument();
  });

  it('tags saved entries under Internships and Jobs with the Internship / Role category', async () => {
    const user = userEvent.setup();
    render(<PreparedBlockHarness blockId="internships-and-jobs" />);

    await user.type(
      screen.getByPlaceholderText(/Opportunity name/i),
      'Summer UX Design Intern',
    );
    await user.click(screen.getByRole('button', {name: /Save/i}));

    expect(screen.getByText('Summer UX Design Intern')).toBeInTheDocument();
    expect(
      screen.getByText('Internship / Role · Added manually by student'),
    ).toBeInTheDocument();
  });
});

describe('RealityLabView — multi-filter search across workplace scenarios', () => {
  it('filters scenarios by career track, difficulty, and search query, including zero-match handling', async () => {
    const user = userEvent.setup();
    const state = createEmptyStudentState('Ananya');

    render(
      <RealityLabView
        state={state}
        onUpdateState={vi.fn()}
        onNavigate={vi.fn()}
      />,
    );

    expect(
      screen.getByRole('button', {
        name: new RegExp(`All 8 Careers \\(${BUILTIN_REALITY_SCENARIOS.length}\\)`),
      }),
    ).toBeInTheDocument();

    // Filter by career: Software Engineer
    await user.click(
      screen.getByRole('button', {name: /Software Engineer \(/i}),
    );

    const sweScenarios = BUILTIN_REALITY_SCENARIOS.filter(
      (s) => s.careerId === 'software-engineer',
    );
    expect(screen.getByText(sweScenarios[0].title)).toBeInTheDocument();

    // Narrow further by difficulty: Advanced
    await user.selectOptions(
      screen.getByLabelText(/Difficulty/i),
      'Advanced',
    );
    const sweAdvanced = sweScenarios.filter((s) => s.difficulty === 'Advanced');
    expect(sweAdvanced.length).toBeGreaterThan(0);
    expect(screen.getByText(sweAdvanced[0].title)).toBeInTheDocument();

    // Non-matching search query yields empty filter state
    await user.type(
      screen.getByLabelText(/Search scenarios/i),
      'zzzz-nonexistent-query',
    );
    expect(screen.queryByText(sweAdvanced[0].title)).not.toBeInTheDocument();
  });
});

describe('CareerPassportView — live evidence-based data updates', () => {
  it('renders zero counts and navigation prompts for a fresh student', async () => {
    const user = userEvent.setup();
    const onNavigate = vi.fn();
    render(
      <CareerPassportView
        state={createEmptyStudentState('Saanvi')}
        onNavigate={onNavigate}
      />,
    );

    expect(screen.getByRole('heading', {name: 'Saanvi'})).toBeInTheDocument();
    expect(
      screen.getByText(/No roadmap milestones have been marked complete yet/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/No workplace simulations completed yet/i),
    ).toBeInTheDocument();
    expect(screen.getByText(/No projects logged yet/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', {name: /Go to Roadmap/i}));
    expect(onNavigate).toHaveBeenCalledWith('roadmap');

    await user.click(
      screen.getByRole('button', {name: /Enter Career Reality Lab/i}),
    );
    expect(onNavigate).toHaveBeenCalledWith('career-reality-lab');
  });

  it('reflects completed milestones, deduplicated Reality Lab skills, skill gaps, and saved projects', () => {
    const populated: StudentState = {
      ...createEmptyStudentState('Saanvi'),
      educationLevel: 'B.Tech 3rd Year',
      fieldOfStudy: 'CSE',
      selectedCareerId: 'cloud-engineer',
      existingSkills: ['Linux', 'Docker'],
      identifiedSkillGaps: ['Kubernetes', 'Terraform'],
      roadmap: {
        careerId: 'cloud-engineer',
        careerTitle: 'Cloud Engineer',
        timeframe: 'Next 6 to 12 months',
        generatedAt: '2026-03-01T00:00:00.000Z',
        rationale: 'Infra focus.',
        prioritySkills: ['Terraform'],
        qualificationsAndCertifications: [],
        alternativePathways: [],
        milestones: [
          {
            id: 'm1',
            horizon: 'short-term',
            title: 'Deploy containerized API',
            timeframe: 'Week 2',
            description: 'Containerize and deploy.',
            whyItMatters: 'Core cloud workflow.',
            completed: true,
          },
          {
            id: 'm2',
            horizon: 'long-term',
            title: 'Automate Terraform IaC',
            timeframe: 'Month 3',
            description: 'Provision via code.',
            whyItMatters: 'Reproducible environments.',
            completed: false,
          },
        ],
      },
      realityLabRuns: [
        {
          id: 'run-1',
          scenarioId: 'cloud-1',
          scenarioTitle: 'Regional Outage Failover',
          careerId: 'cloud-engineer',
          careerTitle: 'Cloud Engineer',
          difficulty: 'Intermediate',
          skillArea: 'Incident Response',
          completedAt: '2026-03-02T00:00:00.000Z',
          decisions: [],
          feedback: {
            summary: 'Calmly prioritized customer recovery.',
            demonstratedSkills: ['Incident Triage', 'Root Cause Analysis'],
            strengthsObserved: ['Clear communication'],
            growthAreas: ['Cost estimation'],
            improvementSuggestions: ['Practice postmortem writing'],
            recommendedNextStep: 'Try an Advanced cloud scenario.',
          },
        },
        {
          id: 'run-2',
          scenarioId: 'cloud-2',
          scenarioTitle: 'Auto-Scaling Spike',
          careerId: 'cloud-engineer',
          careerTitle: 'Cloud Engineer',
          difficulty: 'Advanced',
          skillArea: 'Capacity Planning',
          completedAt: '2026-03-03T00:00:00.000Z',
          decisions: [],
          feedback: {
            summary: 'Balanced latency and budget.',
            demonstratedSkills: ['Incident Triage', 'Capacity Planning'],
            strengthsObserved: ['Metric-driven choices'],
            growthAreas: [],
            improvementSuggestions: [],
            recommendedNextStep: 'Share in portfolio.',
          },
        },
      ],
      savedProjects: [
        {
          id: 'proj-1',
          title: 'Multi-Region Health Monitor',
          careerTitle: 'Cloud Engineer',
          notes: 'Prometheus + alert rules',
          createdAt: '2026-03-04T00:00:00.000Z',
        },
      ],
    };

    render(<CareerPassportView state={populated} onNavigate={vi.fn()} />);

    expect(
      screen.getByText(/B\.Tech 3rd Year · CSE · Target: Cloud Engineer/i),
    ).toBeInTheDocument();

    // Verified completed milestone appears, incomplete milestone does not
    expect(screen.getByText('Deploy containerized API')).toBeInTheDocument();
    expect(screen.queryByText('Automate Terraform IaC')).not.toBeInTheDocument();

    // Deduplicated demonstrated skills (3 unique across 2 runs: Incident Triage, Root Cause Analysis, Capacity Planning)
    expect(
      screen.getByText(
        'Incident Triage · Root Cause Analysis · Capacity Planning',
      ),
    ).toBeInTheDocument();

    // Self-reported skills, skill gaps, and logged project
    expect(screen.getByText('Linux · Docker')).toBeInTheDocument();
    expect(screen.getByText('Kubernetes · Terraform')).toBeInTheDocument();
    expect(screen.getByText('Multi-Region Health Monitor')).toBeInTheDocument();
    expect(screen.getByText('Prometheus + alert rules')).toBeInTheDocument();
  });
});
