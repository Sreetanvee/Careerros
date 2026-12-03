import React, {useState} from 'react';
import {render, screen, waitFor} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {describe, expect, it, vi} from 'vitest';
import App from '../App.tsx';
import {AiCareerAgentView} from '../components/AiCareerAgentView.tsx';
import * as careerAiClient from '../services/careerAiClient.ts';
import {
  createEmptyStudentState,
  loadStudentState,
  persistStudentState,
} from '../store/studentStore.ts';
import type {ActiveView, StudentState} from '../types/careerOS.ts';

function AgentHarness({
  initialState,
  onNavigate = vi.fn(),
}: {
  initialState?: Partial<StudentState>;
  onNavigate?: (view: ActiveView) => void;
}) {
  const [state, setState] = useState<StudentState>({
    ...createEmptyStudentState('Vikram'),
    selectedCareerId: 'software-engineer',
    ...initialState,
  });

  return (
    <AiCareerAgentView
      state={state}
      onUpdateState={(updater) => setState((prev) => updater(prev))}
      onNavigate={onNavigate}
    />
  );
}

describe('App — WelcomeScreen form validation, navigation, and session switching', () => {
  it('validates empty/whitespace student name, clears error on typing, and opens workspace on valid submit', async () => {
    const user = userEvent.setup();
    render(<App />);

    const nameInput = screen.getByLabelText(/Student name/i);
    const continueBtn = screen.getByRole('button', {name: /Continue/i});

    // Submit empty form -> validation error alert
    await user.click(continueBtn);
    const alert = screen.getByRole('alert');
    expect(alert).toHaveTextContent(
      'Please enter your name to open your workspace.',
    );
    expect(nameInput).toHaveAttribute('aria-invalid', 'true');

    // Whitespace-only input still triggers validation error
    await user.type(nameInput, '   ');
    await user.click(continueBtn);
    expect(screen.getByRole('alert')).toBeInTheDocument();

    // Typing valid text clears error
    await user.clear(nameInput);
    await user.type(nameInput, 'Meera Joshi');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();

    await user.type(
      screen.getByLabelText(/Education stage/i),
      'B.Tech 2nd Year',
    );
    await user.click(screen.getByRole('button', {name: 'Female'}));
    await user.click(continueBtn);

    // Workspace Home opens and session persists
    expect(
      screen.getByRole('button', {name: /Student profile for Meera Joshi/i}),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Good (morning|afternoon|evening), Meera Joshi/i),
    ).toBeInTheDocument();
    expect(loadStudentState().studentName).toBe('Meera Joshi');
    expect(loadStudentState().educationLevel).toBe('B.Tech 2nd Year');
    expect(loadStudentState().profileGender).toBe('female');
  });

  it('navigates across Home views, All 8 Blocks dropdown, Escape key closing, and Switch student reset', async () => {
    const user = userEvent.setup();
    persistStudentState(createEmptyStudentState('Meera Joshi'));
    render(<App />);

    // Navigate to Discover from Home card
    await user.click(screen.getByRole('button', {name: /Open Discover/i}));
    expect(
      screen.getByText(/Building Block 01 · DISCOVER/i),
    ).toBeInTheDocument();

    // Open All 8 Blocks dropdown, close with Escape, reopen and navigate to Opportunities
    const blocksBtn = screen.getByRole('button', {name: /All 8 Blocks/i});
    await user.click(blocksBtn);
    expect(screen.getByRole('menu')).toBeInTheDocument();

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();

    await user.click(blocksBtn);
    await user.click(screen.getByRole('menuitem', {name: /OPPORTUNITIES/i}));
    expect(
      screen.getByRole('heading', {level: 1, name: 'OPPORTUNITIES'}),
    ).toBeInTheDocument();

    // Navigate to Career Passport via top nav
    await user.click(screen.getByRole('button', {name: 'Career Passport'}));
    expect(screen.getByText('CAREER PASSPORT')).toBeInTheDocument();

    // Switch student clears session and returns to Welcome screen
    await user.click(
      screen.getByRole('button', {name: /Student profile for Meera Joshi/i}),
    );
    await user.click(screen.getByRole('menuitem', {name: /Switch student/i}));

    expect(
      screen.getByRole('heading', {name: /Enter your workspace/i}),
    ).toBeInTheDocument();
    expect(loadStudentState().studentName).toBe('');
  });
});

describe('AiCareerAgentView — mocked Gemini responses and error handling', () => {
  it('disables submission for empty prompts and renders structured reply with working block navigation', async () => {
    const user = userEvent.setup();
    const onNavigate = vi.fn();
    vi.spyOn(careerAiClient, 'askCareerAgent').mockResolvedValue({
      reply: 'Focus on system testing before applying to internships.',
      whyRecommended: 'Your saved profile shows no completed roadmap milestones yet.',
      suggestedNextAction: 'Generate your Software Engineer roadmap today.',
      referencedBlocks: ['ROADMAP'],
      identifiedSkillGaps: ['Integration Testing'],
    });

    render(<AgentHarness onNavigate={onNavigate} />);

    const input = screen.getByLabelText(/Message NextPath Guide/i);
    const sendBtn = screen.getByRole('button', {name: /Ask Guide/i});
    expect(sendBtn).toBeDisabled();

    await user.type(input, '   ');
    expect(sendBtn).toBeDisabled();

    await user.clear(input);
    await user.type(input, 'What should I prioritize first?');
    expect(sendBtn).toBeEnabled();
    await user.click(sendBtn);

    await waitFor(() => {
      expect(
        screen.getByText(
          'Focus on system testing before applying to internships.',
        ),
      ).toBeInTheDocument();
    });

    expect(
      screen.getByText(/Generate your Software Engineer roadmap today/i),
    ).toBeInTheDocument();

    // Click referenced building block jump link
    await user.click(screen.getByRole('button', {name: 'ROADMAP'}));
    expect(onNavigate).toHaveBeenCalledWith('roadmap');
  });

  it('displays error alert on Gemini failure and retries cleanly without duplicating the user message', async () => {
    const user = userEvent.setup();
    const askSpy = vi
      .spyOn(careerAiClient, 'askCareerAgent')
      .mockRejectedValueOnce(
        new careerAiClient.CareerAiError(
          'Unable to reach the NextPath server. Check your connection and try again.',
          0,
          'NETWORK_ERROR',
          true,
        ),
      )
      .mockResolvedValueOnce({
        reply: 'Recovered answer from NextPath Guide.',
        whyRecommended: 'Based on your goal.',
        suggestedNextAction: 'Open Discover.',
        referencedBlocks: ['DISCOVER'],
        identifiedSkillGaps: [],
      });

    render(<AgentHarness />);

    await user.type(
      screen.getByLabelText(/Message NextPath Guide/i),
      'Help me evaluate my resume',
    );
    await user.click(screen.getByRole('button', {name: /Ask Guide/i}));

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent(
      'Unable to reach the NextPath server. Check your connection and try again.',
    );

    // Retry request succeeds without duplicating user prompt
    await user.click(screen.getByRole('button', {name: /Retry request/i}));

    await waitFor(() => {
      expect(
        screen.getByText('Recovered answer from NextPath Guide.'),
      ).toBeInTheDocument();
    });

    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(screen.getAllByText('Help me evaluate my resume')).toHaveLength(1);
    expect(askSpy).toHaveBeenCalledTimes(2);
  });

  it('handles weekly action plan generation failure and succeeds on retry with checkable tasks', async () => {
    const user = userEvent.setup();
    const planSpy = vi
      .spyOn(careerAiClient, 'requestWeeklyActionPlan')
      .mockRejectedValueOnce(
        new careerAiClient.CareerAiError(
          'Gemini quota exceeded for weekly plan.',
          429,
          'RATE_LIMITED',
          true,
        ),
      )
      .mockResolvedValueOnce({
        weekTheme: 'Portfolio Foundations',
        summary: 'Ship one focused milestone this week.',
        actions: [
          {
            dayRange: 'Mon–Tue',
            title: 'Write unit tests for API client',
            buildingBlock: 'BUILD AND SHOWCASE',
            estimatedMinutes: 60,
            whyRecommended: 'Closes your testing skill gap.',
          },
        ],
      });

    render(<AgentHarness />);

    await user.click(
      screen.getByRole('button', {name: /Generate Weekly Action Plan/i}),
    );

    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('Gemini quota exceeded for weekly plan.');

    await user.click(screen.getByRole('button', {name: /^Retry$/i}));

    await waitFor(() => {
      expect(screen.getByText('Portfolio Foundations')).toBeInTheDocument();
    });

    const actionButton = screen.getByRole('button', {
      name: /Write unit tests for API client/i,
    });
    const actionTitle = screen.getByText('Write unit tests for API client');
    expect(actionTitle.className).not.toContain('line-through');

    await user.click(actionButton);
    expect(actionTitle.className).toContain('line-through');
    expect(planSpy).toHaveBeenCalledTimes(2);
  });
});
