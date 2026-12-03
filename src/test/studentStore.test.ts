import {describe, expect, it} from 'vitest';
import {
  clearStudentSession,
  createEmptyStudentState,
  loadStudentState,
  persistStudentState,
  STUDENT_NAME_STORAGE_KEY,
} from '../store/studentStore.ts';
import type {StudentState} from '../types/careerOS.ts';

const STATE_KEY = 'careeros_student_state_v1';

describe('studentStore persistence', () => {
  it('creates an empty student state with safe defaults', () => {
    const state = createEmptyStudentState('Maya Patel');

    expect(state.studentName).toBe('Maya Patel');
    expect(state.selectedCareerId).toBeNull();
    expect(state.roadmap).toBeNull();
    expect(state.savedProjects).toEqual([]);
    expect(state.trackedOpportunities).toEqual([]);
    expect(state.realityLabRuns).toEqual([]);
  });

  it('persists and reloads student progress including roadmap milestones, projects, and opportunities', () => {
    const original: StudentState = {
      ...createEmptyStudentState('Aarav Rao'),
      educationLevel: 'B.Tech 3rd Year',
      fieldOfStudy: 'Computer Science',
      selectedCareerId: 'software-engineer',
      careerInterests: ['Software Engineer'],
      existingSkills: ['TypeScript', 'SQL'],
      roadmap: {
        careerId: 'software-engineer',
        careerTitle: 'Software Engineer',
        timeframe: 'Next 6 to 12 months',
        generatedAt: '2026-01-10T10:00:00.000Z',
        rationale: 'Focus on fundamentals and shipped projects.',
        prioritySkills: ['System Design', 'Testing'],
        qualificationsAndCertifications: ['B.Tech CSE'],
        alternativePathways: ['Open-source contributions'],
        milestones: [
          {
            id: 'm1',
            horizon: 'short-term',
            title: 'Build REST API with tests',
            timeframe: 'Month 1',
            description: 'Create and test an Express API.',
            whyItMatters: 'Proves backend reliability.',
            completed: true,
            completedAt: '2026-01-15T12:00:00.000Z',
          },
        ],
      },
      savedProjects: [
        {
          id: 'proj-1',
          title: 'Campus Bus Tracker',
          careerTitle: 'Software Engineer',
          notes: 'Live map + ETA notifications',
          createdAt: '2026-01-12T08:00:00.000Z',
        },
      ],
      trackedOpportunities: [
        {
          id: 'opp-1',
          title: 'Spring Civic Hackathon',
          category: 'Opportunity',
          note: 'Deadline April 20',
          createdAt: '2026-01-14T09:00:00.000Z',
        },
      ],
    };

    persistStudentState(original);
    const reloaded = loadStudentState();

    expect(reloaded.studentName).toBe('Aarav Rao');
    expect(reloaded.selectedCareerId).toBe('software-engineer');
    expect(reloaded.roadmap?.milestones[0].completed).toBe(true);
    expect(reloaded.savedProjects).toHaveLength(1);
    expect(reloaded.savedProjects[0].title).toBe('Campus Bus Tracker');
    expect(reloaded.trackedOpportunities).toHaveLength(1);
    expect(reloaded.trackedOpportunities[0].title).toBe('Spring Civic Hackathon');
  });

  it('recovers gracefully when stored JSON is corrupted and preserves legacy student name', () => {
    window.localStorage.setItem(STUDENT_NAME_STORAGE_KEY, '  Priya Nair  ');
    window.localStorage.setItem(STATE_KEY, '{not-valid-json');

    const loaded = loadStudentState();

    expect(loaded.studentName).toBe('Priya Nair');
    expect(loaded.roadmap).toBeNull();
    expect(loaded.savedProjects).toEqual([]);
  });

  it('sanitizes invalid field types in stored state', () => {
    window.localStorage.setItem(
      STATE_KEY,
      JSON.stringify({
        studentName: 'Dev',
        profileGender: 'invalid-gender',
        avatarChoice: 'unknown-avatar',
        existingSkills: 'not-an-array',
        savedProjects: null,
        trackedOpportunities: 42,
      }),
    );

    const loaded = loadStudentState();

    expect(loaded.studentName).toBe('Dev');
    expect(loaded.profileGender).toBe('unspecified');
    expect(loaded.avatarChoice).toBe('female-lead');
    expect(loaded.existingSkills).toEqual([]);
    expect(loaded.savedProjects).toEqual([]);
    expect(loaded.trackedOpportunities).toEqual([]);
  });

  it('clears all stored session keys on clearStudentSession', () => {
    persistStudentState(createEmptyStudentState('Neha'));
    expect(window.localStorage.getItem(STUDENT_NAME_STORAGE_KEY)).toBe('Neha');
    expect(window.localStorage.getItem(STATE_KEY)).not.toBeNull();

    clearStudentSession();

    expect(window.localStorage.getItem(STUDENT_NAME_STORAGE_KEY)).toBeNull();
    expect(window.localStorage.getItem(STATE_KEY)).toBeNull();
    expect(loadStudentState().studentName).toBe('');
  });
});
