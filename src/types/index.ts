export interface Subtitle {
  id: string;
  startTime: number;
  endTime: number;
  content: string;
}

export interface OverlapIssue {
  subtitle1: string;
  subtitle2: string;
  overlapStart: number;
  overlapEnd: number;
}

export type DragType = 'move' | 'left' | 'right' | null;

export interface DragState {
  isDragging: boolean;
  type: DragType;
  subtitleId: string | null;
  startX: number;
  startLeft: number;
  startWidth: number;
  startStartTime: number;
  startEndTime: number;
}