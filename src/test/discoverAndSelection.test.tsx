import React, {useState} from 'react';
import {render, screen, waitFor} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {describe, expect, it, vi} from 'vitest';
import {DiscoverView} from '../components/DiscoverView.tsx';
import {APTITUDE_QUESTIONS, CAREER_PROFILES} from '../data/careers.ts';
import * as careerAiClient from '../services/careerAiClient.ts';
import {createEmptyStudentState} from '../store/studentStore.ts';
import type {ActiveView, StudentState} from '../types/careerOS.ts';

function DiscoverHarness({
  initialState,
  onNavigate = vi.fn(),
}: {
  initialState?: Partial<StudentState>;
  onNavigate?: (view: ActiveView) => void;
}) {
  const [state, setState] = useState<StudentState>({
    ...createEmptyStudentState('Tanvee'),
    ...initialState,
  });

  return (
    <DiscoverView
      state={state}
      onUpdateState={(updater) => setState((prev) => updater(prev))}
      onNavigate={onNavigate}
    />
  );
}

describe('DiscoverView — career discovery, selection, and mocked AI recommendations', () => {
  it('renders all 8 careers, lets students switch careers, and switches Read/Watch/Slides modes', async () => {
    const user = userEvent.setup();
    render(<DiscoverHarness />);

    for (const profile of CAREER_PROFILES) {
      const escaped = profile.title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      expect(
        screen.getByRole('button', {name: new RegExp(`^${escaped}$`, 'i')}),
      ).toBeInTheDocument();
    }

    // Switch to Data Analyst
    await user.click(screen.getByRole('button', {name: /^Data Analyst$/i}));
    expect(
      screen.getByRole('heading', {level: 2, name: 'Data Analyst'}),
    ).toBeInTheDocument();

    // Switch to Watch and Slides modes
    const watchTab = screen.getByRole('tab', {name: /Watch/i});
    await user.click(watchTab);
    expect(watchTab).toHaveAttribute('aria-selected', 'true');
    expect(
      screen.getByText(/Watch Mode · Viral Roblox AI Storytime Engine/i),
    ).toBeInTheDocument();

    const slidesTab = screen.getByRole('tab', {name: /Slides/i});
    await user.click(slidesTab);
    expect(slidesTab).toHaveAttribute('aria-selected', 'true');
  });

  it('sets a selected career as Target Career and navigates to Roadmap', async () => {
    const user = userEvent.setup();
    const onNavigate = vi.fn();
    render(<DiscoverHarness onNavigate={onNavigate} />);

    await user.click(
      screen.getByRole('button', {name: /^Cybersecurity Analyst$/i}),
    );

    const setTargetBtn = screen.getByRole('button', {
      name: /Set as Target Career/i,
    });
    await user.click(setTargetBtn);

    expect(
      screen.getByRole('button', {name: /Active Target Career/i}),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', {name: /Cybersecurity Analyst\s*·\s*Goal/i}),
    ).toBeInTheDocument();

    await user.click(
      screen.getByRole('button', {name: /Next: Build Roadmap/i}),
    );
    expect(onNavigate).toHaveBeenCalledWith('roadmap');
  });

  it('adds/removes skills, gates AI match until an aptitude question is answered, and renders mocked Gemini recommendations', async () => {
    const user = userEvent.setup();
    const recSpy = vi
      .spyOn(careerAiClient, 'requestDiscoverRecommendations')
      .mockResolvedValue({
        overallInsight:
          'You combine analytical thinking with strong system-building instincts.',
        recommendations: [
          {
            careerId: 'ai-ml-engineer',
            careerTitle: 'AI/ML Engineer',
            whyItFits: 'Matches your Python skills and interest in intelligent systems.',
            strengthsMatched: ['Python'],
            skillGapsToClose: ['Model Evaluation', 'PyTorch'],
            firstStep: 'Train and evaluate a small text classifier.',
          },
        ],
      });

    render(<DiscoverHarness />);

    await user.click(screen.getByRole('tab', {name: /Aptitude & AI Match/i}));

    // Button disabled before answering any reflection question
    const analyzeBtn = screen.getByRole('button', {
      name: /Get Personalized Recommendations/i,
    });
    expect(analyzeBtn).toBeDisabled();

    // Add and verify skill, then add a second skill and remove it
    const skillInput = screen.getByLabelText(/Existing skills you already practice/i);
    await user.type(skillInput, 'Python');
    await user.click(screen.getByRole('button', {name: /Add skill/i}));
    expect(screen.getByRole('button', {name: /Python/i})).toBeInTheDocument();

    await user.type(skillInput, 'Figma');
    await user.click(screen.getByRole('button', {name: /Add skill/i}));
    await user.click(screen.getByRole('button', {name: /Figma/i}));
    expect(screen.queryByRole('button', {name: /Figma/i})).not.toBeInTheDocument();

    // Answer first aptitude question -> enables recommendation button
    await user.click(
      screen.getByRole('button', {
        name: APTITUDE_QUESTIONS[0].options[5].label,
      }),
    );
    expect(analyzeBtn).toBeEnabled();

    await user.click(analyzeBtn);

    await waitFor(() => {
      expect(
        screen.getByText(
          /You combine analytical thinking with strong system-building instincts/i,
        ),
      ).toBeInTheDocument();
    });

    expect(screen.getByText('AI/ML Engineer')).toBeInTheDocument();
    expect(screen.getByText(/Model Evaluation · PyTorch/i)).toBeInTheDocument();
    expect(recSpy).toHaveBeenCalledTimes(1);
  });

  it('shows an accessible error alert when mocked Gemini recommendation request fails', async () => {
    const user = userEvent.setup();
    vi.spyOn(
      careerAiClient,
      'requestDiscoverRecommendations',
    ).mockRejectedValue(
      new careerAiClient.CareerAiError(
        'Gemini rate limit reached. Please retry shortly.',
        429,
        'RATE_LIMITED',
        true,
      ),
    );

    render(<DiscoverHarness />);

    await user.click(screen.getByRole('tab', {name: /Aptitude & AI Match/i}));
    await user.click(
      screen.getByRole('button', {
        name: APTITUDE_QUESTIONS[0].options[0].label,
      }),
    );
    await user.click(
      screen.getByRole('button', {name: /Get Personalized Recommendations/i}),
    );

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent(
      'Gemini rate limit reached. Please retry shortly.',
    );
    expect(
      screen.getByRole('button', {name: /Retry Gemini analysis/i}),
    ).toBeInTheDocument();
  });
});
