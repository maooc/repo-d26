import React, { useState, useEffect, useCallback } from 'react';
import VideoPreview from './components/VideoPreview';
import Timeline from './components/Timeline';
import ControlPanel from './components/ControlPanel';
import IssuePanel from './components/IssuePanel';
import SubtitleEditor from './components/SubtitleEditor';
import SRTEditorPanel, { SAMPLE_SRT } from './components/SRTEditorPanel';
import { Subtitle, OverlapIssue } from './types';
import { detectOverlaps } from './utils/collisionUtils';
import { generateSRT, parseSRT } from './utils/srtUtils';
import { saveToLocalStorage, loadFromLocalStorage } from './utils/storageUtils';
import './App.css';

const DEFAULT_DURATION = 5 * 60 * 1000;

const getSampleSubtitles = (): Subtitle[] => {
  return parseSRT(SAMPLE_SRT);
};

const App: React.FC = () => {
  const [subtitles, setSubtitles] = useState<Subtitle[]>([]);
  const [totalDuration, setTotalDuration] = useState(DEFAULT_DURATION);
  const [currentTime, setCurrentTime] = useState(0);
  const [selectedSubtitleId, setSelectedSubtitleId] = useState<string | null>(null);
  const [overlappingIds, setOverlappingIds] = useState<Set<string>>(new Set());
  const [issues, setIssues] = useState<OverlapIssue[]>([]);
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    const saved = loadFromLocalStorage();
    if (saved && saved.subtitles.length > 0) {
      setSubtitles(saved.subtitles);
      setTotalDuration(saved.totalDuration);
    } else {
      const sampleSubs = getSampleSubtitles();
      if (sampleSubs.length > 0) {
        const maxEndTime = Math.max(...sampleSubs.map((s) => s.endTime));
        setTotalDuration(Math.max(maxEndTime + 30000, DEFAULT_DURATION));
        setSubtitles(sampleSubs);
      }
    }
    setIsInitialized(true);
  }, []);

  useEffect(() => {
    if (isInitialized) {
      saveToLocalStorage({ subtitles, totalDuration });
    }
  }, [subtitles, totalDuration, isInitialized]);

  useEffect(() => {
    const detectedIssues = detectOverlaps(subtitles);
    setIssues(detectedIssues);
    
    const ids = new Set<string>();
    detectedIssues.forEach((issue) => {
      ids.add(issue.subtitle1);
      ids.add(issue.subtitle2);
    });
    setOverlappingIds(ids);
  }, [subtitles]);

  const handleAddSubtitle = useCallback(() => {
    const duration = 5000;
    let startTime = 0;
    const sortedSubtitles = [...subtitles].sort((a, b) => a.endTime - b.endTime);
    
    if (sortedSubtitles.length > 0) {
      const lastEndTime = sortedSubtitles[sortedSubtitles.length - 1].endTime;
      startTime = Math.min(lastEndTime, totalDuration - duration);
    }

    const newSubtitle: Subtitle = {
      id: `subtitle-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      startTime,
      endTime: Math.min(startTime + duration, totalDuration),
      content: '新字幕',
    };

    setSubtitles((prev) => [...prev, newSubtitle]);
    setSelectedSubtitleId(newSubtitle.id);
  }, [subtitles, totalDuration]);

  const handleSubtitleUpdate = useCallback((id: string, updates: Partial<Subtitle>) => {
    setSubtitles((prev) =>
      prev.map((s) => (s.id === id ? { ...s, ...updates } : s))
    );
  }, []);

  const handleSubtitleDelete = useCallback((id: string) => {
    setSubtitles((prev) => prev.filter((s) => s.id !== id));
    if (selectedSubtitleId === id) {
      setSelectedSubtitleId(null);
    }
  }, [selectedSubtitleId]);

  const handleSortSubtitles = useCallback(() => {
    const sorted = [...subtitles].sort((a, b) => a.startTime - b.startTime);
    let lastEndTime = 0;
    
    const adjusted = sorted.map((s, index) => {
      if (index === 0) {
        lastEndTime = s.endTime;
        return s;
      }
      
      const duration = s.endTime - s.startTime;
      const newStartTime = Math.max(lastEndTime, s.startTime);
      const newEndTime = Math.min(newStartTime + duration, totalDuration);
      
      lastEndTime = newEndTime;
      return { ...s, startTime: newStartTime, endTime: newEndTime };
    });
    
    setSubtitles(adjusted);
  }, [subtitles, totalDuration]);

  const handleImportSRT = useCallback(async (newSubtitles: Subtitle[]) => {
    if (newSubtitles.length > 0) {
      const maxEndTime = Math.max(...newSubtitles.map((s) => s.endTime));
      setTotalDuration(Math.max(maxEndTime + 30000, DEFAULT_DURATION));
      setSubtitles(newSubtitles);
      setCurrentTime(0);
      setSelectedSubtitleId(null);
    }
  }, []);

  const handleExportSRT = useCallback(() => {
    return generateSRT(subtitles);
  }, [subtitles]);

  const handleClearAll = useCallback(() => {
    if (window.confirm('确定要清空所有字幕吗？此操作不可撤销。')) {
      setSubtitles([]);
      setSelectedSubtitleId(null);
    }
  }, []);

  const handleTotalDurationChange = useCallback((duration: number) => {
    setTotalDuration(duration);
    setSubtitles((prev) =>
      prev.map((s) => ({
        ...s,
        startTime: Math.min(s.startTime, duration - 1000),
        endTime: Math.min(s.endTime, duration),
      }))
    );
    setCurrentTime((prev) => Math.min(prev, duration));
  }, []);

  const selectedSubtitle = subtitles.find((s) => s.id === selectedSubtitleId) || null;

  return (
    <div className="app">
      <header className="app__header">
        <h1 className="app__title">字幕时间轴编辑器</h1>
      </header>

      <main className="app__main">
        <div className="app__preview-section">
          <VideoPreview
            currentTime={currentTime}
            totalDuration={totalDuration}
            subtitles={subtitles}
          />
        </div>

        <div className="app__control-section">
          <ControlPanel
            onAddSubtitle={handleAddSubtitle}
            onSortSubtitles={handleSortSubtitles}
            onImportSRT={handleImportSRT}
            onExportSRT={handleExportSRT}
            onClearAll={handleClearAll}
            onTotalDurationChange={handleTotalDurationChange}
            totalDuration={totalDuration}
          />
        </div>

        <div className="app__editor-section">
          <SubtitleEditor
            subtitle={selectedSubtitle}
            onUpdate={handleSubtitleUpdate}
            onClose={() => setSelectedSubtitleId(null)}
          />
        </div>

        <div className="app__timeline-section">
          <Timeline
            subtitles={subtitles}
            totalDuration={totalDuration}
            currentTime={currentTime}
            selectedSubtitleId={selectedSubtitleId}
            overlappingIds={overlappingIds}
            onCurrentTimeChange={setCurrentTime}
            onSubtitleUpdate={handleSubtitleUpdate}
            onSubtitleDelete={handleSubtitleDelete}
            onSelectSubtitle={setSelectedSubtitleId}
          />
        </div>

        <div className="app__issue-section">
          <IssuePanel
            issues={issues}
            subtitles={subtitles.map((s) => ({ id: s.id, content: s.content }))}
          />
        </div>

        <div className="app__srt-section">
          <SRTEditorPanel
            subtitles={subtitles}
            onImportSubtitles={handleImportSRT}
          />
        </div>
      </main>
    </div>
  );
};

export default App;
