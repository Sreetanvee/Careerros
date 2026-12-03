import type {RealityDifficulty, RealityScenario} from '../types/careerOS.ts';
import {REALITY_SCENARIOS_PART_1} from './realityScenariosPart1.ts';
import {REALITY_SCENARIOS_PART_2} from './realityScenariosPart2.ts';

export const BUILTIN_REALITY_SCENARIOS: RealityScenario[] = [
  ...REALITY_SCENARIOS_PART_1,
  ...REALITY_SCENARIOS_PART_2,
];

export const REALITY_DIFFICULTIES: RealityDifficulty[] = [
  'Foundation',
  'Intermediate',
  'Advanced',
];

export function getUniqueSkillAreas(scenarios: RealityScenario[]): string[] {
  return Array.from(new Set(scenarios.map((s) => s.skillArea))).sort();
}
