import React, { useState, useEffect } from 'react';
import { Subtitle } from '../types';
import { parseSRT, generateSRT } from '../utils/srtUtils';

export const SAMPLE_SRT = `1
00:00:01,000 --> 00:00:04,500
欢迎使用字幕时间轴编辑器

2
00:00:05,000 --> 00:00:09,000
这是一个功能强大的字幕编辑工具

3
00:00:10,000 --> 00:00:14,500
支持拖拽调整时间位置

4
00:00:15,000 --> 00:00:19,000
支持左右边缘缩放调整时长

5
00:00:20,000 --> 00:00:25,000
时间格式支持 SRT 标准格式
HH:MM:SS,mmm 例如：00:01:23,456

6
00:00:26,000 --> 00:00:30,000
导入导出完全兼容标准 SRT 文件
`;

interface SRTEditorPanelProps {
  subtitles: Subtitle[];
  onImportSubtitles: (subtitles: Subtitle[]) => void;
}

const SRTEditorPanel: React.FC<SRTEditorPanelProps> = ({
  subtitles,
  onImportSubtitles,
}) => {
  const [srtText, setSrtText] = useState(SAMPLE_SRT);
  const [isExpanded, setIsExpanded] = useState(true);
  const [importMessage, setImportMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const [hasImported, setHasImported] = useState(false);

  useEffect(() => {
    if (subtitles.length > 0 && hasImported) {
      setSrtText(generateSRT(subtitles));
    }
  }, [subtitles, hasImported]);

  const handleLoadSample = () => {
    setSrtText(SAMPLE_SRT);
    setImportMessage(null);
  };

  const handleImport = () => {
    try {
      const parsed = parseSRT(srtText);
      if (parsed.length > 0) {
        setHasImported(true);
        onImportSubtitles(parsed);
        setImportMessage({ type: 'success', text: `成功导入 ${parsed.length} 条字幕` });
        setTimeout(() => setImportMessage(null), 3000);
      } else {
        setImportMessage({ type: 'error', text: '未能解析任何字幕，请检查 SRT 格式' });
      }
    } catch (error) {
      setImportMessage({ type: 'error', text: '解析失败，请检查 SRT 格式' });
    }
  };

  const handleRefresh = () => {
    setSrtText(generateSRT(subtitles));
    setImportMessage(null);
  };

  const handleCopy = async () => {
    const text = generateSRT(subtitles);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleDownload = () => {
    const content = generateSRT(subtitles);
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'subtitles.srt';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="srt-editor-panel">
      <div
        className="srt-editor-panel__header"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <span className="srt-editor-panel__title">SRT 文本编辑器</span>
        <span className="srt-editor-panel__toggle">
          {isExpanded ? '− 收起' : '+ 展开'}
        </span>
      </div>

      {isExpanded && (
        <div className="srt-editor-panel__content">
          <div className="srt-editor-panel__actions">
            <button
              className="srt-editor-panel__btn srt-editor-panel__btn--sample"
              onClick={handleLoadSample}
            >
              📝 加载示例
            </button>
            <button
              className="srt-editor-panel__btn srt-editor-panel__btn--import"
              onClick={handleImport}
            >
              ⬇ 从文本导入
            </button>
            <button
              className="srt-editor-panel__btn"
              onClick={handleRefresh}
            >
              🔄 刷新
            </button>
            <button
              className="srt-editor-panel__btn"
              onClick={handleCopy}
            >
              {copied ? '✓ 已复制' : '📋 复制'}
            </button>
            <button
              className="srt-editor-panel__btn"
              onClick={handleDownload}
            >
              💾 下载文件
            </button>
          </div>

          {importMessage && (
            <div
              className={`srt-editor-panel__message srt-editor-panel__message--${importMessage.type}`}
            >
              {importMessage.text}
            </div>
          )}

          <div className="srt-editor-panel__text-area-container">
            <textarea
              className="srt-editor-panel__textarea"
              value={srtText}
              onChange={(e) => setSrtText(e.target.value)}
              placeholder={`在此粘贴 SRT 文本，或点击"加载示例"查看格式\n\nSRT 格式示例：\n1\n00:00:01,000 --> 00:00:04,000\n第一行字幕内容\n\n2\n00:00:05,000 --> 00:00:08,000\n第二行字幕内容`}
              rows={12}
              spellCheck={false}
            />
          </div>

          <div className="srt-editor-panel__help">
            <div className="srt-editor-panel__help-title">SRT 格式说明：</div>
            <div className="srt-editor-panel__help-content">
              <pre>{`1                    ← 序号（从1开始）
00:00:01,000 --> 00:00:04,500  ← 时间格式：时:分:秒,毫秒
字幕内容第一行         ← 字幕文本
字幕内容第二行         ← 支持多行

（每个字幕块之间用空行分隔）`}</pre>
            </div>
            <div className="srt-editor-panel__help-note">
              支持的时间格式：
              <ul>
                <li><code>00:01:23,456</code> - 完整格式（推荐）</li>
                <li><code>01:23,456</code> - 省略小时</li>
                <li><code>00:01:23</code> - 省略毫秒</li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SRTEditorPanel;
