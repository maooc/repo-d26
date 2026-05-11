import React, { useRef } from 'react';
import { Subtitle } from '../types';
import { parseSRT } from '../utils/srtUtils';

interface ControlPanelProps {
  onAddSubtitle: () => void;
  onSortSubtitles: () => void;
  onImportSRT: (subtitles: Subtitle[]) => void;
  onExportSRT: () => string;
  onClearAll: () => void;
  onTotalDurationChange: (duration: number) => void;
  totalDuration: number;
}

const ControlPanel: React.FC<ControlPanelProps> = ({
  onAddSubtitle,
  onSortSubtitles,
  onImportSRT,
  onExportSRT,
  onClearAll,
  onTotalDurationChange,
  totalDuration,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const content = event.target?.result as string;
        try {
          const subtitles = parseSRT(content);
          if (subtitles.length > 0) {
            onImportSRT(subtitles);
          } else {
            alert('解析 SRT 文件失败，请检查文件格式');
          }
        } catch (error) {
          alert('解析 SRT 文件失败，请检查文件格式');
        }
      };
      reader.readAsText(file);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleExport = () => {
    const srtContent = onExportSRT();
    const blob = new Blob([srtContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'subtitles.srt';
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleDurationChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const minutes = parseInt(e.target.value, 10) || 1;
    onTotalDurationChange(minutes * 60 * 1000);
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="control-panel">
      <div className="control-panel__group">
        <span className="control-panel__label">总时长(分钟):</span>
        <input
          type="number"
          className="control-panel__input"
          value={Math.floor(totalDuration / 60000)}
          onChange={handleDurationChange}
          min="1"
          max="600"
        />
      </div>
      
      <div className="control-panel__actions">
        <button
          className="control-panel__btn control-panel__btn--primary"
          onClick={onAddSubtitle}
        >
          + 新增字幕
        </button>
        
        <button
          className="control-panel__btn"
          onClick={onSortSubtitles}
        >
          自动排序
        </button>
        
        <button
          className="control-panel__btn"
          onClick={handleImportClick}
        >
          导入 SRT
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept=".srt,.txt"
          onChange={handleFileChange}
          style={{ display: 'none' }}
        />
        
        <button
          className="control-panel__btn"
          onClick={handleExport}
        >
          导出 SRT
        </button>
        
        <button
          className="control-panel__btn control-panel__btn--danger"
          onClick={onClearAll}
        >
          清空所有
        </button>
      </div>
    </div>
  );
};

export default ControlPanel;
