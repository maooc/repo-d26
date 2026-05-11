import { Subtitle, OverlapIssue } from '../types';

export const checkOverlap = (sub1: Subtitle, sub2: Subtitle): boolean => {
  return sub1.startTime < sub2.endTime && sub2.startTime < sub1.endTime;
};

export const detectOverlaps = (subtitles: Subtitle[]): OverlapIssue[] => {
  const issues: OverlapIssue[] = [];
  const sorted = [...subtitles].sort((a, b) => a.startTime - b.startTime);

  for (let i = 0; i < sorted.length; i++) {
    for (let j = i + 1; j < sorted.length; j++) {
      if (checkOverlap(sorted[i], sorted[j])) {
        const overlapStart = Math.max(sorted[i].startTime, sorted[j].startTime);
        const overlapEnd = Math.min(sorted[i].endTime, sorted[j].endTime);
        
        issues.push({
          subtitle1: sorted[i].id,
          subtitle2: sorted[j].id,
          overlapStart,
          overlapEnd,
        });
      }
    }
  }

  return issues;
};

export const hasOverlapWithOthers = (
  subtitle: Subtitle,
  subtitles: Subtitle[],
  excludeId?: string
): boolean => {
  return subtitles.some((s) => {
    if (s.id === excludeId || s.id === subtitle.id) return false;
    return checkOverlap(subtitle, s);
  });
};
