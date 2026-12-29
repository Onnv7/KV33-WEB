import { useEffect, useState } from 'react';
import { AppError } from '@/shared/errors/app-error';
import { dailyWordApi } from './daily-word.api';
import type { Outline, TemplateSettings } from './types/daily-word.types';

export function useWordOutline(settings: TemplateSettings, date: string) {
  const [outline, setOutline] = useState<Outline>();
  const [result, setResult] = useState<{
    settings: TemplateSettings;
    date: string;
    attempt: number;
    error?: string;
  }>();
  const [attempt, setAttempt] = useState(0);
  const canLoad = Boolean(date) && settings.autoTime !== '';

  useEffect(() => {
    if (!canLoad) return;

    let current = true;
    const timer = setTimeout(async () => {
      try {
        const data = await dailyWordApi.outline(settings, date);
        if (!current) return;
        setOutline(data);
        setResult({ settings, date, attempt });
      } catch (error) {
        if (!current) return;
        setResult({
          settings,
          date,
          attempt,
          error:
            (error instanceof AppError && error.message) ||
            'Không tải được số liệu cho mẫu báo cáo.',
        });
      }
    }, 400);

    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [settings, date, canLoad, attempt]);

  const settled =
    result?.settings === settings &&
    result.date === date &&
    result.attempt === attempt;

  return {
    outline,
    loading: canLoad && !settled,
    error: settled ? result.error : undefined,
    retry: () => setAttempt((count) => count + 1),
  };
}
