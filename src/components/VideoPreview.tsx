import React from 'react';
import { Subtitle } from '../types';
import { formatTimeShort } from '../utils/timeUtils';

interface VideoPreviewProps {
  currentTime: number;
  totalDuration: number;
  subtitles: Subtitle[];
}

const VideoPreview: React.FC<VideoPreviewProps> = ({
  currentTime,
  totalDuration,
  subtitles,
}) => {
  const activeSubtitle = subtitles.find(
    (s) => currentTime >= s.startTime && currentTime < s.endTime
  );

  return (
    <div className="video-preview">
      <div className="video-preview__screen">
        <div className="video-preview__placeholder">
          <span className="video-preview__icon">▶</span>
          <span className="video-preview__text">模拟视频预览区域</span>
        </div>
        
        {activeSubtitle && (
          <div className="video-preview__subtitle">
            {activeSubtitle.content}
          </div>
        )}
      </div>
      
      <div className="video-preview__info">
        <span className="video-preview__time">
          当前时间: {formatTimeShort(currentTime)} / {formatTimeShort(totalDuration)}
        </span>
      </div>
    </div>
  );
};

export default VideoPreview;
