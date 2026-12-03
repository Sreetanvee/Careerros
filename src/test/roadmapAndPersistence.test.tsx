import React, {useEffect, useState} from 'react';
import {render, screen, waitFor} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {describe, expect, it, vi} from 'vitest';
import {RoadmapView} from '../components/RoadmapView.tsx';
import * as careerAiClient from '../services/careerAiClient.ts';
import {
  createEmptyStudentState,
  loadStudentState,
  persistStudentState,
} from '../store/studentStore.ts';
import type {ActiveView, StudentState} from '../types/careerOS.ts';

function RoadmapHarness({
  initialState,
  onNavigate = vi.fn(),
}: {
  initialState?: Partial<StudentState>;
  onNavigate?: (view: ActiveView) => void;
}) {
  const [state, setState] = useState<StudentState>({
    ...createEmptyStudentState('Kiran'),
    selectedCareerId: 'software-engineer',
    ...initialState,
  });

  useEffect(() => {
    persistStudentState(state);
  }, [state]);

  return (
    <RoadmapView
      state={state}
      onUpdateState={(updater) => setState((prev) => updater(prev))}
      onNavigate={onNavigate}
    />
  );
}

describe('RoadmapView — roadmap generation, task completion, and progress persistence', () => {
  it('shows empty state before generation and creates a roadmap via mocked Gemini API', async () => {
    const user = userEvent.setup();
    const roadmapSpy = vi
      .spyOn(careerAiClient, 'requestCareerRoadmap')
      .mockResolvedValue({
        rationale: 'Starts with core TypeScript and API testing skills.',
        prioritySkills: ['TypeScript', 'Automated Testing'],
        qualificationsAndCertifications: ['B.Tech CSE'],
        alternativePathways: ['Open-source engineering fellowship'],
        shortTermMilestones: [
          {
            title: 'Ship a tested REST API',
            timeframe: 'Weeks 1–4',
            description: 'Build an Express backend with Vitest tests.',
            whyItMatters: 'Demonstrates production readiness.',
          },
        ],
        longTermMilestones: [
          {
            title: 'Complete a summer internship',
            timeframe: 'Months 4–6',
            description: 'Apply with two deployed projects.',
            whyItMatters: 'Provides real team engineering experience.',
          },
        ],
      });

    render(<RoadmapHarness />);

    expect(screen.getByText(/No roadmap generated yet/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', {name: /Generate Roadmap/i}));

    await waitFor(() => {
      expect(screen.getByText('Ship a tested REST API')).toBeInTheDocument();
    });

    expect(
      screen.getByText('Complete a summer internship'),
    ).toBeInTheDocument();
    expect(screen.getByText('0 / 2')).toBeInTheDocument();
    expect(roadmapSpy).toHaveBeenCalledTimes(1);
  });

  it('toggles milestone completion and persists updated progress to localStorage', async () => {
    const user = userEvent.setup();
    render(
      <RoadmapHarness
        initialState={{
          roadmap: {
            careerId: 'software-engineer',
            careerTitle: 'Software Engineer',
            timeframe: 'Next 6 to 12 months',
            generatedAt: '2026-02-01T00:00:00.000Z',
            rationale: 'Balanced theory and shipped work.',
            prioritySkills: ['DSA', 'Git'],
            qualificationsAndCertifications: ['CS Degree'],
            alternativePathways: ['Coding Bootcamps'],
            milestones: [
              {
                id: 'st-1',
                horizon: 'short-term',
                title: 'Master Git branching',
                timeframe: 'Week 1',
                description: 'Practice PRs and rebasing.',
                whyItMatters: 'Essential team workflow.',
                completed: false,
              },
              {
                id: 'lt-1',
                horizon: 'long-term',
                title: 'Deploy full-stack capstone',
                timeframe: 'Month 4',
                description: 'Launch live app with CI.',
                whyItMatters: 'Strong portfolio anchor.',
                completed: false,
              },
            ],
          },
        }}
      />,
    );

    expect(screen.getByText('0 / 2')).toBeInTheDocument();

    // Complete first milestone
    await user.click(
      screen.getByRole('button', {name: /Master Git branching/i}),
    );
    expect(screen.getByText('1 / 2')).toBeInTheDocument();

    // Verify persisted state in localStorage reflects completion
    const persistedAfterFirst = loadStudentState();
    expect(persistedAfterFirst.roadmap?.milestones[0].completed).toBe(true);
    expect(persistedAfterFirst.roadmap?.milestones[0].completedAt).toBeTruthy();
    expect(persistedAfterFirst.roadmap?.milestones[1].completed).toBe(false);

    // Complete second milestone, then uncheck first milestone
    await user.click(
      screen.getByRole('button', {name: /Deploy full-stack capstone/i}),
    );
    expect(screen.getByText('2 / 2')).toBeInTheDocument();

    await user.click(
      screen.getByRole('button', {name: /Master Git branching/i}),
    );
    expect(screen.getByText('1 / 2')).toBeInTheDocument();

    const persistedAfterToggleBack = loadStudentState();
    expect(persistedAfterToggleBack.roadmap?.milestones[0].completed).toBe(
      false,
    );
    expect(persistedAfterToggleBack.roadmap?.milestones[1].completed).toBe(
      true,
    );
  });

  it('warns when the selected target career differs from the saved roadmap career', async () => {
    const user = userEvent.setup();
    render(
      <RoadmapHarness
        initialState={{
          selectedCareerId: 'software-engineer',
          roadmap: {
            careerId: 'software-engineer',
            careerTitle: 'Software Engineer',
            timeframe: 'Next 6 to 12 months',
            generatedAt: '2026-02-01T00:00:00.000Z',
            rationale: 'SWE path.',
            prioritySkills: ['Testing'],
            qualificationsAndCertifications: [],
            alternativePathways: [],
            milestones: [],
          },
        }}
      />,
    );

    await user.selectOptions(
      screen.getByLabelText(/Target career goal/i),
      'data-analyst',
    );

    expect(
      screen.getByText(/Your target career changed to/i),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', {name: /Generate Roadmap/i}),
    ).toBeInTheDocument();
  });

  it('displays an error alert and supports retry when mocked Gemini roadmap generation fails', async () => {
    const user = userEvent.setup();
    const spy = vi
      .spyOn(careerAiClient, 'requestCareerRoadmap')
      .mockRejectedValueOnce(
        new careerAiClient.CareerAiError(
          'Gemini service temporarily unavailable.',
          503,
          'SERVICE_UNAVAILABLE',
          true,
        ),
      )
      .mockResolvedValueOnce({
        rationale: 'Recovered roadmap after retry.',
        prioritySkills: ['SQL'],
        qualificationsAndCertifications: [],
        alternativePathways: [],
        shortTermMilestones: [
          {
            title: 'Write 20 SQL queries',
            timeframe: 'Week 2',
            description: 'Practice joins and window functions.',
            whyItMatters: 'Core analytics foundation.',
          },
        ],
        longTermMilestones: [],
      });

    render(<RoadmapHarness />);

    await user.click(screen.getByRole('button', {name: /Generate Roadmap/i}));

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('Gemini service temporarily unavailable.');

    await user.click(
      screen.getByRole('button', {name: /Retry roadmap generation/i}),
    );

    await waitFor(() => {
      expect(screen.getByText('Write 20 SQL queries')).toBeInTheDocument();
    });
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(spy).toHaveBeenCalledTimes(2);
  });
});
