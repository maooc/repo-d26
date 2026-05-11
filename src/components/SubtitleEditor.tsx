import React, { useState, useEffect } from 'react';
import { Subtitle } from '../types';
import { formatTimeShort, parseTime } from '../utils/timeUtils';

interface SubtitleEditorProps {
  subtitle: Subtitle | null;
  onUpdate: (id: string, updates: Partial<Subtitle>) => void;
  onClose: () => void;
}

const SubtitleEditor: React.FC<SubtitleEditorProps> = ({
  subtitle,
  onUpdate,
  onClose,
}) => {
  const [startTimeStr, setStartTimeStr] = useState('');
  const [endTimeStr, setEndTimeStr] = useState('');
  const [content, setContent] = useState('');

  useEffect(() => {
    if (subtitle) {
      setStartTimeStr(formatTimeShort(subtitle.startTime));
      setEndTimeStr(formatTimeShort(subtitle.endTime));
      setContent(subtitle.content);
    }
  }, [subtitle]);

  if (!subtitle) {
    return (
      <div className="subtitle-editor subtitle-editor--empty">
        <span className="subtitle-editor__hint">选择一个字幕片段进行编辑</span>
      </div>
    );
  }

  const handleStartTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setStartTimeStr(e.target.value);
  };

  const handleEndTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setEndTimeStr(e.target.value);
  };

  const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setContent(e.target.value);
  };

  const handleBlur = () => {
    const startTime = parseTime(startTimeStr);
    const endTime = parseTime(endTimeStr);

    const updates: Partial<Subtitle> = { content };
    if (!isNaN(startTime)) {
      updates.startTime = Math.min(startTime, endTime - 100);
    }
    if (!isNaN(endTime)) {
      updates.endTime = Math.max(endTime, startTime + 100);
    }

    onUpdate(subtitle.id, updates);
  };

  return (
    <div className="subtitle-editor">
      <div className="subtitle-editor__header">
        <span className="subtitle-editor__title">编辑字幕</span>
        <button className="subtitle-editor__close" onClick={onClose}>
          ×
        </button>
      </div>
      
      <div className="subtitle-editor__fields">
        <div className="subtitle-editor__field">
          <label className="subtitle-editor__label">开始时间</label>
          <input
            type="text"
            className="subtitle-editor__input"
            value={startTimeStr}
            onChange={handleStartTimeChange}
            onBlur={handleBlur}
            placeholder="00:00"
          />
        </div>
        
        <div className="subtitle-editor__field">
          <label className="subtitle-editor__label">结束时间</label>
          <input
            type="text"
            className="subtitle-editor__input"
            value={endTimeStr}
            onChange={handleEndTimeChange}
            onBlur={handleBlur}
            placeholder="00:00"
          />
        </div>
        
        <div className="subtitle-editor__field subtitle-editor__field--full">
          <label className="subtitle-editor__label">字幕内容</label>
          <textarea
            className="subtitle-editor__textarea"
            value={content}
            onChange={handleContentChange}
            onBlur={handleBlur}
            placeholder="输入字幕内容..."
            rows={3}
          />
        </div>
      </div>
    </div>
  );
};

export default SubtitleEditor;
