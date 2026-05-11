import React from 'react';
import { OverlapIssue } from '../types';
import { formatTimeShort } from '../utils/timeUtils';

interface IssuePanelProps {
  issues: OverlapIssue[];
  subtitles: Array<{ id: string; content: string }>;
}

const IssuePanel: React.FC<IssuePanelProps> = ({ issues, subtitles }) => {
  if (issues.length === 0) {
    return null;
  }

  const getSubtitleContent = (id: string) => {
    const subtitle = subtitles.find((s) => s.id === id);
    return subtitle ? subtitle.content : '未知字幕';
  };

  return (
    <div className="issue-panel">
      <div className="issue-panel__header">
        <span className="issue-panel__icon">⚠</span>
        <span className="issue-panel__title">时间片段重叠问题 ({issues.length})</span>
      </div>
      
      <div className="issue-panel__list">
        {issues.map((issue, index) => (
          <div key={index} className="issue-panel__item">
            <span className="issue-panel__item-index">{index + 1}.</span>
            <div className="issue-panel__item-content">
              <div className="issue-panel__item-titles">
                <span className="issue-panel__item-title1">
                  "{getSubtitleContent(issue.subtitle1).substring(0, 20)}"
                </span>
                <span className="issue-panel__item-arrow">↔</span>
                <span className="issue-panel__item-title2">
                  "{getSubtitleContent(issue.subtitle2).substring(0, 20)}"
                </span>
              </div>
              <div className="issue-panel__item-time">
                重叠时间段: {formatTimeShort(issue.overlapStart)} - {formatTimeShort(issue.overlapEnd)}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default IssuePanel;
