import React from 'react';
import { Subtitle, DragType } from '../types';
import { formatTimeShort, msToPixels } from '../utils/timeUtils';

interface SubtitleItemProps {
  subtitle: Subtitle;
  totalDuration: number;
  containerWidth: number;
  isOverlapping: boolean;
  isSelected: boolean;
  onSelect: (id: string) => void;
  onDragStart: (id: string, type: DragType, e: React.MouseEvent) => void;
  onDelete: (id: string) => void;
}

const SubtitleItem: React.FC<SubtitleItemProps> = ({
  subtitle,
  totalDuration,
  containerWidth,
  isOverlapping,
  isSelected,
  onSelect,
  onDragStart,
  onDelete,
}) => {
  const left = msToPixels(subtitle.startTime, totalDuration, containerWidth);
  const width = msToPixels(
    subtitle.endTime - subtitle.startTime,
    totalDuration,
    containerWidth
  );

  const MIN_WIDTH = 80;
  const isNarrow = width < 120;
  const isVeryNarrow = width < MIN_WIDTH + 20;

  let sizeClass = '';
  if (isVeryNarrow) sizeClass = 'subtitle-item--very-narrow';
  else if (isNarrow) sizeClass = 'subtitle-item--narrow';

  return (
    <div
      className={`subtitle-item ${isOverlapping ? 'subtitle-item--overlapping' : ''} ${isSelected ? 'subtitle-item--selected' : ''} ${sizeClass}`}
      style={{
        left: `${left}px`,
        width: `${Math.max(width, MIN_WIDTH)}px`,
      }}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(subtitle.id);
      }}
    >
      <div
        className="subtitle-item__resize-handle subtitle-item__resize-handle--left"
        onMouseDown={(e) => {
          e.stopPropagation();
          onDragStart(subtitle.id, 'left', e);
        }}
      />
      
      <div
        className="subtitle-item__content"
        onMouseDown={(e) => {
          e.stopPropagation();
          onDragStart(subtitle.id, 'move', e);
        }}
      >
        <span className="subtitle-item__text">{subtitle.content}</span>
        {!isVeryNarrow && (
          <span className="subtitle-item__time">
            {formatTimeShort(subtitle.startTime)} - {formatTimeShort(subtitle.endTime)}
          </span>
        )}
      </div>
      
      <div
        className="subtitle-item__resize-handle subtitle-item__resize-handle--right"
        onMouseDown={(e) => {
          e.stopPropagation();
          onDragStart(subtitle.id, 'right', e);
        }}
      />
      
      {!isNarrow && (
        <button
          className="subtitle-item__delete"
          onClick={(e) => {
            e.stopPropagation();
            onDelete(subtitle.id);
          }}
          title="删除字幕"
        >
          ×
        </button>
      )}
    </div>
  );
};

export default SubtitleItem;
