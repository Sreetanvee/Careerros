import {describe, expect, it, vi} from 'vitest';
import {
  askCareerAgent,
  buildStudentContextPayload,
  CareerAiError,
  checkAiHealth,
  requestCareerRoadmap,
  requestDiscoverRecommendations,
} from '../services/careerAiClient.ts';
import {createEmptyStudentState} from '../store/studentStore.ts';
import type {StudentState} from '../types/careerOS.ts';

function mockFetchResponse(options: {
  ok: boolean;
  status: number;
  jsonBody?: unknown;
  rejectJson?: boolean;
}) {
  return vi.spyOn(globalThis, 'fetch').mockResolvedValue({
    ok: options.ok,
    status: options.status,
    json: options.rejectJson
      ? vi.fn().mockRejectedValue(new SyntaxError('Unexpected token'))
      : vi.fn().mockResolvedValue(options.jsonBody),
  } as unknown as Response);
}

describe('careerAiClient (mocked Gemini API layer)', () => {
  it('builds an accurate student context payload from StudentState', () => {
    const state: StudentState = {
      ...createEmptyStudentState('Riya'),
      educationLevel: 'B.Tech 2nd Year',
      fieldOfStudy: 'CSE',
      selectedCareerId: 'product-manager',
      existingSkills: ['SQL', 'Wireframing'],
      identifiedSkillGaps: ['Prioritization'],
      roadmap: {
        careerId: 'product-manager',
        careerTitle: 'Product Manager',
        timeframe: 'Next 6 to 12 months',
        generatedAt: '2026-01-01T00:00:00.000Z',
        rationale: 'Structured path.',
        prioritySkills: ['User Research'],
        qualificationsAndCertifications: [],
        alternativePathways: [],
        milestones: [
          {
            id: '1',
            horizon: 'short-term',
            title: 'Interview 5 users',
            timeframe: 'Week 2',
            description: 'Conduct user interviews.',
            whyItMatters: 'Builds empathy.',
            completed: true,
          },
          {
            id: '2',
            horizon: 'long-term',
            title: 'Write a PRD',
            timeframe: 'Month 2',
            description: 'Draft product requirements.',
            whyItMatters: 'Clarifies scope.',
            completed: false,
          },
        ],
      },
      weeklyPlan: {
        generatedAt: '2026-01-02T00:00:00.000Z',
        weekTheme: 'Discovery week',
        summary: 'Talk to users.',
        actions: [
          {
            id: 'a1',
            dayRange: 'Mon-Tue',
            title: 'Draft questions',
            buildingBlock: 'DISCOVER',
            estimatedMinutes: 30,
            whyRecommended: 'Prepares interviews.',
            completed: true,
          },
          {
            id: 'a2',
            dayRange: 'Wed-Thu',
            title: 'Synthesize notes',
            buildingBlock: 'ROADMAP',
            estimatedMinutes: 45,
            whyRecommended: 'Finds patterns.',
            completed: false,
          },
        ],
      },
      savedProjects: [
        {
          id: 'p1',
          title: 'Campus Dining Teardown',
          careerTitle: 'Product Manager',
          notes: 'Case study',
          createdAt: '2026-01-03T00:00:00.000Z',
        },
      ],
      trackedOpportunities: [
        {
          id: 'o1',
          title: 'Product Case Competition',
          category: 'Opportunity',
          note: 'Team of 3',
          createdAt: '2026-01-04T00:00:00.000Z',
        },
      ],
    };

    const payload = buildStudentContextPayload(state);

    expect(payload.studentName).toBe('Riya');
    expect(payload.selectedCareerTitle).toBe('Product Manager');
    expect(payload.roadmapSummary).toEqual({
      targetCareerTitle: 'Product Manager',
      completedMilestones: ['Interview 5 users'],
      pendingMilestones: ['Write a PRD'],
    });
    expect(payload.weeklyPlanCompletedCount).toBe(1);
    expect(payload.weeklyPlanTotalCount).toBe(2);
    expect(payload.savedProjectsCount).toBe(1);
    expect(payload.trackedOpportunitiesCount).toBe(1);
  });

  it('checkAiHealth succeeds on 200 OK and throws CareerAiError on non-OK status', async () => {
    mockFetchResponse({
      ok: true,
      status: 200,
      jsonBody: {ok: true, configured: true, model: 'gemini-4-hydrogen'},
    });

    const health = await checkAiHealth();
    expect(health).toEqual({
      ok: true,
      configured: true,
      model: 'gemini-4-hydrogen',
    });

    mockFetchResponse({ok: false, status: 503, jsonBody: {}});
    await expect(checkAiHealth()).rejects.toMatchObject({
      name: 'CareerAiError',
      status: 503,
      code: 'HEALTH_CHECK_FAILED',
      retryable: true,
    });
  });

  it('askCareerAgent posts mocked payload and returns structured Gemini agent reply', async () => {
    const mockReply = {
      reply: 'Start with a small end-to-end project.',
      whyRecommended: 'Matches your current skill set.',
      suggestedNextAction: 'Log one project in Build and Showcase.',
      referencedBlocks: ['BUILD AND SHOWCASE'],
      identifiedSkillGaps: ['Automated Testing'],
    };
    const fetchSpy = mockFetchResponse({
      ok: true,
      status: 200,
      jsonBody: mockReply,
    });

    const result = await askCareerAgent({
      state: createEmptyStudentState('Maya'),
      message: 'What should I build next?',
      history: [],
    });

    expect(result).toEqual(mockReply);
    expect(fetchSpy).toHaveBeenCalledWith(
      '/api/ai/agent',
      expect.objectContaining({
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
      }),
    );
  });

  it('maps HTTP 400 validation errors into non-retryable CareerAiError', async () => {
    mockFetchResponse({
      ok: false,
      status: 400,
      jsonBody: {
        error: 'Please enter a question or goal for NextPath Guide.',
        code: 'INVALID_INPUT',
        retryable: false,
      },
    });

    await expect(
      askCareerAgent({
        state: createEmptyStudentState('Maya'),
        message: '',
        history: [],
      }),
    ).rejects.toMatchObject({
      name: 'CareerAiError',
      message: 'Please enter a question or goal for NextPath Guide.',
      status: 400,
      code: 'INVALID_INPUT',
      retryable: false,
    });
  });

  it('handles non-JSON 500 server responses with fallback CareerAiError', async () => {
    mockFetchResponse({
      ok: false,
      status: 500,
      rejectJson: true,
    });

    await expect(
      requestCareerRoadmap({
        state: createEmptyStudentState('Maya'),
        targetCareerTitle: 'Software Engineer',
        targetCareerDescription: 'Build reliable systems.',
        timeframe: 'Next 6 to 12 months',
      }),
    ).rejects.toMatchObject({
      name: 'CareerAiError',
      message: 'Request failed with status 500.',
      status: 500,
      code: 'HTTP_ERROR',
      retryable: true,
    });
  });

  it('converts network rejections into retryable NETWORK_ERROR CareerAiError', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(
      new TypeError('Failed to fetch'),
    );

    await expect(
      requestDiscoverRecommendations({
        state: createEmptyStudentState('Maya'),
        assessmentAnswers: {problemStyle: 'coding'},
        availableCareers: [
          {id: 'software-engineer', title: 'Software Engineer', summary: 'Code'},
        ],
      }),
    ).rejects.toThrow(CareerAiError);

    vi.spyOn(globalThis, 'fetch').mockRejectedValue(
      new TypeError('Failed to fetch'),
    );

    await expect(
      requestDiscoverRecommendations({
        state: createEmptyStudentState('Maya'),
        assessmentAnswers: {problemStyle: 'coding'},
        availableCareers: [
          {id: 'software-engineer', title: 'Software Engineer', summary: 'Code'},
        ],
      }),
    ).rejects.toMatchObject({
      code: 'NETWORK_ERROR',
      status: 0,
      retryable: true,
      message:
        'Unable to reach the NextPath server. Check your connection and try again.',
    });
  });
});
