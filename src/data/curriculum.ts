import { chapter1 } from './chapter1';
import { chapter2 } from './chapter2';
import { chapter3 } from './chapter3';
import { chapter4 } from './chapter4';
import { ChapterMeta, LessonSection } from '../types/curriculum';

export const CURRICULUM: ChapterMeta[] = [chapter1, chapter2, chapter3, chapter4];

export const ALL_SECTIONS: LessonSection[] = CURRICULUM.flatMap((c) => c.sections);

export const TOTAL_SECTIONS = ALL_SECTIONS.length; // 38 sections total

export function getSectionById(id: string): LessonSection {
  return ALL_SECTIONS.find((s) => s.id === id) ?? ALL_SECTIONS[0];
}

export function getChapterById(id: 1 | 2 | 3 | 4): ChapterMeta {
  return CURRICULUM.find((c) => c.id === id) ?? CURRICULUM[0];
}

export function getAdjacentSections(id: string): {
  prev: LessonSection | null;
  next: LessonSection | null;
} {
  const idx = ALL_SECTIONS.findIndex((s) => s.id === id);
  if (idx === -1) return { prev: null, next: null };
  return {
    prev: idx > 0 ? ALL_SECTIONS[idx - 1] : null,
    next: idx < ALL_SECTIONS.length - 1 ? ALL_SECTIONS[idx + 1] : null,
  };
}
