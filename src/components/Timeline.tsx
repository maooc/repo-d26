import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Subtitle, DragState, DragType } from '../types';
import SubtitleItem from './SubtitleItem';
import { msToPixels, pixelsToMs, formatTimeShort } from '../utils/timeUtils';

interface TimelineProps {
  subtitles: Subtitle[];
  totalDuration: number;
  currentTime: number;
  selectedSubtitleId: string | null;
  overlappingIds: Set<string>;
  onCurrentTimeChange: (time: number) => void;
  onSubtitleUpdate: (id: string, subtitle: Partial<Subtitle>) => void;
  onSubtitleDelete: (id: string) => void;
  onSelectSubtitle: (id: string | null) => void;
}

const Timeline: React.FC<TimelineProps> = ({
  subtitles,
  totalDuration,
  currentTime,
  selectedSubtitleId,
  overlappingIds,
  onCurrentTimeChange,
  onSubtitleUpdate,
  onSubtitleDelete,
  onSelectSubtitle,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState(0);
  const [dragState, setDragState] = useState<DragState>({
    isDragging: false,
    type: null,
    subtitleId: null,
    startX: 0,
    startLeft: 0,
    startWidth: 0,
    startStartTime: 0,
    startEndTime: 0,
  });

  useEffect(() => {
    const updateWidth = () => {
      if (containerRef.current) {
        setContainerWidth(containerRef.current.clientWidth);
      }
    };

    updateWidth();
    window.addEventListener('resize', updateWidth);
    return () => window.removeEventListener('resize', updateWidth);
  }, []);

  const handleTrackClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (containerRef.current && !dragState.isDragging) {
        const rect = containerRef.current.getBoundingClientRect();
        const clickX = e.clientX - rect.left;
        const time = pixelsToMs(clickX, totalDuration, containerWidth);
        onCurrentTimeChange(Math.max(0, Math.min(time, totalDuration)));
        onSelectSubtitle(null);
      }
    },
    [containerWidth, totalDuration, dragState.isDragging, onCurrentTimeChange, onSelectSubtitle]
  );

  const handleDragStart = useCallback(
    (id: string, type: DragType, e: React.MouseEvent) => {
      e.preventDefault();
      const subtitle = subtitles.find((s) => s.id === id);
      if (!subtitle || !containerRef.current) return;

      const rect = containerRef.current.getBoundingClientRect();
      const left = msToPixels(subtitle.startTime, totalDuration, containerWidth);
      const width = msToPixels(
        subtitle.endTime - subtitle.startTime,
        totalDuration,
        containerWidth
      );

      setDragState({
        isDragging: true,
        type,
        subtitleId: id,
        startX: e.clientX - rect.left,
        startLeft: left,
        startWidth: width,
        startStartTime: subtitle.startTime,
        startEndTime: subtitle.endTime,
      });
      onSelectSubtitle(id);
    },
    [subtitles, totalDuration, containerWidth, onSelectSubtitle]
  );

  useEffect(() => {
    if (!dragState.isDragging || !containerRef.current) return;

    const handleMouseMove = (e: MouseEvent) => {
      const rect = containerRef.current!.getBoundingClientRect();
      const currentX = e.clientX - rect.left;
      const deltaX = currentX - dragState.startX;

      const subtitle = subtitles.find((s) => s.id === dragState.subtitleId);
      if (!subtitle) return;

      let newStartTime = subtitle.startTime;
      let newEndTime = subtitle.endTime;

      if (dragState.type === 'move') {
        const deltaMs = pixelsToMs(deltaX, totalDuration, containerWidth);
        newStartTime = Math.max(0, dragState.startStartTime + deltaMs);
        newEndTime = Math.min(
          totalDuration,
          dragState.startEndTime + deltaMs
        );
      } else if (dragState.type === 'left') {
        const newLeft = Math.max(0, dragState.startLeft + deltaX);
        newStartTime = pixelsToMs(newLeft, totalDuration, containerWidth);
        newStartTime = Math.min(newStartTime, subtitle.endTime - 100);
      } else if (dragState.type === 'right') {
        const newRight = Math.min(
          containerWidth,
          dragState.startLeft + dragState.startWidth + deltaX
        );
        newEndTime = pixelsToMs(newRight, totalDuration, containerWidth);
        newEndTime = Math.max(newEndTime, subtitle.startTime + 100);
      }

      onSubtitleUpdate(subtitle.id, { startTime: newStartTime, endTime: newEndTime });
    };

    const handleMouseUp = () => {
      setDragState({
        isDragging: false,
        type: null,
        subtitleId: null,
        startX: 0,
        startLeft: 0,
        startWidth: 0,
        startStartTime: 0,
        startEndTime: 0,
      });
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [dragState, subtitles, totalDuration, containerWidth, onSubtitleUpdate]);

  const playheadPosition = msToPixels(currentTime, totalDuration, containerWidth);

  const LABEL_WIDTH = 50;
  const LABEL_HALF_WIDTH = LABEL_WIDTH / 2;
  const RULER_PADDING = 20;
  
  const getOptimalInterval = useCallback(() => {
    const availableWidth = Math.max(0, containerWidth - RULER_PADDING * 2);
    if (availableWidth <= 0) return 10000;
    
    const minLabelSpacing = LABEL_WIDTH + 15;
    const maxMarkers = Math.floor(availableWidth / minLabelSpacing);
    
    if (maxMarkers <= 0) return totalDuration;
    
    const idealInterval = totalDuration / maxMarkers;
    
    const intervals = [
      1000,
      5000,
      10000,
      15000,
      30000,
      60000,
      120000,
      300000,
      600000,
    ];
    
    let optimalInterval = intervals[0];
    for (const interval of intervals) {
      if (interval >= idealInterval) {
        optimalInterval = interval;
        break;
      }
      optimalInterval = interval;
    }
    
    return optimalInterval;
  }, [totalDuration, containerWidth]);

  const renderTimeMarkers = () => {
    const markers = [];
    const interval = getOptimalInterval();
    const availableWidth = Math.max(0, containerWidth - RULER_PADDING * 2);
    const safeLeftBound = RULER_PADDING + LABEL_HALF_WIDTH;
    const safeRightBound = containerWidth - RULER_PADDING - LABEL_HALF_WIDTH;
    
    for (let time = 0; time <= totalDuration; time += interval) {
      const relativePosition = availableWidth > 0 
        ? (time / totalDuration) * availableWidth 
        : 0;
      const position = RULER_PADDING + relativePosition;
      
      const isFirst = time === 0;
      const isLast = time >= totalDuration - interval / 2;
      
      let labelClass = 'timeline__marker-label';
      if (isFirst) labelClass += ' timeline__marker-label--first';
      if (isLast) labelClass += ' timeline__marker-label--last';
      
      const isWithinBounds = position >= safeLeftBound || isFirst;
      const isNotTooFarRight = position <= safeRightBound || isLast;
      
      if (isWithinBounds && isNotTooFarRight) {
        markers.push(
          <div
            key={time}
            className="timeline__marker"
            style={{ left: `${position}px` }}
          >
            <span className={labelClass}>{formatTimeShort(time)}</span>
          </div>
        );
      }
    }
    return markers;
  };

  return (
    <div className="timeline">
      <div className="timeline__ruler">
        {renderTimeMarkers()}
      </div>
      
      <div
        ref={containerRef}
        className="timeline__track"
        onClick={handleTrackClick}
      >
        <div
          className="timeline__playhead"
          style={{ left: `${playheadPosition}px` }}
        >
          <div className="timeline__playhead-line" />
          <div className="timeline__playhead-head" />
        </div>
        
        {subtitles.map((subtitle) => (
          <SubtitleItem
            key={subtitle.id}
            subtitle={subtitle}
            totalDuration={totalDuration}
            containerWidth={containerWidth}
            isOverlapping={overlappingIds.has(subtitle.id)}
            isSelected={selectedSubtitleId === subtitle.id}
            onSelect={onSelectSubtitle}
            onDragStart={handleDragStart}
            onDelete={onSubtitleDelete}
          />
        ))}
      </div>
    </div>
  );
};

export default Timeline;
