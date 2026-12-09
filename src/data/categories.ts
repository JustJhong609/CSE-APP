import type { CategoryId } from '../types';

export interface CategoryMeta {
  id: CategoryId;
  name: string;
  shortName: string;
  subtitle: string;
  topics: string[];
}

export const CATEGORIES: CategoryMeta[] = [
  {
    id: 'numerical',
    name: 'Numerical Ability',
    shortName: 'Numerical',
    subtitle: 'Operations, word problems & number series',
    topics: [
      'Basic Operations',
      'Fractions',
      'Decimals',
      'Percentage',
      'Ratio',
      'Average',
      'Age',
      'Work',
      'Distance',
      'Simple Interest',
      'Number Series',
    ],
  },
  {
    id: 'verbal',
    name: 'Verbal Ability',
    shortName: 'Verbal',
    subtitle: 'English & Filipino comprehension and grammar',
    topics: [
      'Vocabulary',
      'Grammar',
      'Sentence Completion',
      'Paragraph Organization',
      'Reading Comprehension',
    ],
  },
  {
    id: 'analytical',
    name: 'Analytical Ability',
    shortName: 'Analytical',
    subtitle: 'Logic, analogies, abstract & data reasoning',
    topics: [
      'Analogies',
      'Logic',
      'Assumptions and Conclusions',
      'Abstract Reasoning',
      'Data Interpretation',
    ],
  },
  {
    id: 'general-info',
    name: 'General Information',
    shortName: 'Gen Info',
    subtitle: '1987 Constitution, RA 6713, rights & environment',
    topics: [
      '1987 Constitution',
      'RA 6713',
      'Peace and Human Rights',
      'Environmental Protection',
    ],
  },
];

export function getCategoryMeta(id: CategoryId): CategoryMeta {
  const found = CATEGORIES.find((c) => c.id === id);
  if (!found) {
    throw new Error(`Unknown category: ${id}`);
  }
  return found;
}

export function topicKey(category: CategoryId, topic: string): string {
  return `${category}:${topic}`;
}
