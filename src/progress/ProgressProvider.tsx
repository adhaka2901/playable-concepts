import { createContext, use, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';

import { deviceStorage, type KeyValueStorage } from '@/platform/storage';

import { parse, progressFor, serialize, type ConceptProgress, type Progress } from './progress';

const KEY = 'playable-concepts/progress';

interface ProgressContextValue {
  progress: Progress;
  /** True when the device refused to save, for example in some private windows. */
  saveFailed: boolean;
  update: (id: string, change: (concept: ConceptProgress) => ConceptProgress) => void;
}

const ProgressContext = createContext<ProgressContextValue | null>(null);

export function ProgressProvider({
  children,
  storage = deviceStorage,
}: {
  children: ReactNode;
  storage?: KeyValueStorage;
}) {
  const [progress, setProgress] = useState<Progress | null>(null);
  const [saveFailed, setSaveFailed] = useState(false);

  useEffect(() => {
    let current = true;
    storage.read(KEY).then(
      (text) => current && setProgress(parse(text)),
      () => {
        if (!current) return;
        setProgress({});
        setSaveFailed(true);
      },
    );
    return () => {
      current = false;
    };
  }, [storage]);

  useEffect(() => {
    if (progress === null || Object.keys(progress).length === 0) return;
    storage.write(KEY, serialize(progress)).then(
      () => setSaveFailed(false),
      () => setSaveFailed(true),
    );
  }, [progress, storage]);

  const update = useCallback<ProgressContextValue['update']>((id, change) => {
    setProgress((old) => ({ ...old, [id]: change(progressFor(old ?? {}, id)) }));
  }, []);

  const value = useMemo(
    () => (progress === null ? null : { progress, saveFailed, update }),
    [progress, saveFailed, update],
  );

  // Wait for saved progress, so the app never flashes "Start" at someone halfway through.
  return value === null ? null : <ProgressContext value={value}>{children}</ProgressContext>;
}

export function useProgress(): ProgressContextValue {
  const value = use(ProgressContext);
  if (value === null) throw new Error('useProgress needs a ProgressProvider above it');
  return value;
}
