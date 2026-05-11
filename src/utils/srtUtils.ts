import { Subtitle } from '../types';
import { parseTime, formatTimeSRT } from './timeUtils';

const parseTimeLine = (timeLine: string): { startTime: number; endTime: number } | null => {
  const fullMatch = timeLine.match(/(\d{2}:\d{2}:\d{2}[,\.]\d{3})\s*-->\s*(\d{2}:\d{2}:\d{2}[,\.]\d{3})/);
  if (fullMatch) {
    return {
      startTime: parseTime(fullMatch[1]),
      endTime: parseTime(fullMatch[2]),
    };
  }

  const shortMatch = timeLine.match(/(\d{2}:\d{2}[,\.]\d{3})\s*-->\s*(\d{2}:\d{2}[,\.]\d{3})/);
  if (shortMatch) {
    return {
      startTime: parseTime(shortMatch[1]),
      endTime: parseTime(shortMatch[2]),
    };
  }

  const noMsMatch = timeLine.match(/(\d{2}:\d{2}:\d{2})\s*-->\s*(\d{2}:\d{2}:\d{2})/);
  if (noMsMatch) {
    return {
      startTime: parseTime(noMsMatch[1] + ',000'),
      endTime: parseTime(noMsMatch[2] + ',000'),
    };
  }

  const shortNoMsMatch = timeLine.match(/(\d{2}:\d{2})\s*-->\s*(\d{2}:\d{2})/);
  if (shortNoMsMatch) {
    return {
      startTime: parseTime(shortNoMsMatch[1] + ',000'),
      endTime: parseTime(shortNoMsMatch[2] + ',000'),
    };
  }

  return null;
};

export const parseSRT = (srtContent: string): Subtitle[] => {
  const subtitles: Subtitle[] = [];
  const blocks = srtContent.trim().split(/\n\n+/);

  for (const block of blocks) {
    const lines = block.split('\n');
    if (lines.length >= 2) {
      let timeLineIndex = 1;
      let timeResult = parseTimeLine(lines[1]);
      
      if (!timeResult && lines.length >= 3) {
        timeResult = parseTimeLine(lines[1]);
        if (!timeResult) {
          timeLineIndex = 0;
          timeResult = parseTimeLine(lines[0]);
        }
      }
      
      if (timeResult) {
        const content = lines.slice(timeLineIndex + 1).join('\n');

        subtitles.push({
          id: `imported-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          startTime: timeResult.startTime,
          endTime: timeResult.endTime,
          content: content || '字幕',
        });
      }
    }
  }

  return subtitles;
};

export const generateSRT = (subtitles: Subtitle[]): string => {
  const sortedSubtitles = [...subtitles].sort((a, b) => a.startTime - b.startTime);
  
  const srtLines: string[] = [];
  
  sortedSubtitles.forEach((subtitle, index) => {
    srtLines.push((index + 1).toString());
    srtLines.push(`${formatTimeSRT(subtitle.startTime)} --> ${formatTimeSRT(subtitle.endTime)}`);
    srtLines.push(subtitle.content);
    srtLines.push('');
  });

  return srtLines.join('\n').trim();
};
