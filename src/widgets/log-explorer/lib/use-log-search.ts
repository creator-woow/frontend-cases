'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

import { getMatcherError, LogLine, LogQuery, LOG_LEVELS } from 'entities/log';
import { Nullable } from 'shared/types';

import {
  LogRequestType,
  LogResponse,
  LogResponseType,
  SearchProgress,
} from '../api/types';

const PAGE_SIZE = 100;
const SEARCH_TIMEOUT = 4000;

const ALL_LOGS: LogQuery = { text: '', isRegex: false, levels: LOG_LEVELS };

const createWorker = () =>
  new Worker(new URL('../api/logs.worker.ts', import.meta.url));

export const useLogSearch = () => {
  const workerRef = useRef<Nullable<Worker>>(null);
  const searchIdRef = useRef(0);
  const shownIdRef = useRef(0);
  const sentQueryRef = useRef(ALL_LOGS);
  const pendingPositionRef = useRef<Nullable<number>>(null);
  const isReadyRef = useRef(false);
  const timeoutRef = useRef(0);
  const linesRef = useRef(new Map<number, LogLine>());
  const requestedPagesRef = useRef(new Set<number>());
  const [progress, setProgress] = useState<Nullable<SearchProgress>>(null);
  const [shownQuery, setShownQuery] = useState(ALL_LOGS);
  const [errorMessage, setErrorMessage] = useState<Nullable<string>>(null);
  const [targetPosition, setTargetPosition] = useState({ position: 0 });
  const [, setLoadedPagesCount] = useState(0);

  const showProgress = useCallback((id: number, next: SearchProgress) => {
    const position = pendingPositionRef.current;

    if (shownIdRef.current !== id) linesRef.current.clear();

    shownIdRef.current = id;
    isReadyRef.current = true;
    clearTimeout(timeoutRef.current);
    requestedPagesRef.current.clear();
    setProgress(next);
    setShownQuery(sentQueryRef.current);

    if (position === null || position > next.foundCount) return;

    pendingPositionRef.current = null;
    setTargetPosition({ position });
  }, []);

  const handleResponse = useCallback(
    ({ data }: MessageEvent<LogResponse>) => {
      if (data.id !== searchIdRef.current) return;

      switch (data.type) {
        case LogResponseType.Progress:
          showProgress(data.id, data.progress);
          break;
        case LogResponseType.Lines:
          data.lines.forEach((line, index) =>
            linesRef.current.set(data.from + index, line),
          );
          setLoadedPagesCount((prev) => prev + 1);
          break;
        case LogResponseType.Position:
          setTargetPosition({ position: data.position });
      }
    },
    [showProgress],
  );

  const startWorker = useCallback(() => {
    workerRef.current?.terminate();
    isReadyRef.current = false;
    workerRef.current = createWorker();
    workerRef.current.onmessage = handleResponse;
  }, [handleResponse]);

  const sendQuery = useCallback((query: LogQuery) => {
    searchIdRef.current += 1;
    sentQueryRef.current = query;
    workerRef.current?.postMessage({
      type: LogRequestType.Search,
      id: searchIdRef.current,
      query,
    });
  }, []);

  const search = useCallback(
    (query: LogQuery, position = 0) => {
      const error = getMatcherError(query);

      setErrorMessage(error);

      if (error) return;

      pendingPositionRef.current = position;
      sendQuery(query);
      clearTimeout(timeoutRef.current);

      if (!isReadyRef.current) return;

      timeoutRef.current = window.setTimeout(() => {
        setErrorMessage('This expression takes too long, so it was stopped.');
        startWorker();
        sendQuery(ALL_LOGS);
      }, SEARCH_TIMEOUT);
    },
    [sendQuery, startWorker],
  );

  useEffect(() => {
    startWorker();
    sendQuery(ALL_LOGS);

    return () => {
      clearTimeout(timeoutRef.current);
      workerRef.current?.terminate();
    };
  }, [startWorker, sendQuery]);

  const loadLines = useCallback((from: number, to: number) => {
    const firstPage = Math.floor(from / PAGE_SIZE);
    const lastPage = Math.floor(to / PAGE_SIZE);

    for (let page = firstPage; page <= lastPage; page += 1) {
      if (!requestedPagesRef.current.has(page)) {
        requestedPagesRef.current.add(page);
        workerRef.current?.postMessage({
          type: LogRequestType.ReadLines,
          id: searchIdRef.current,
          from: page * PAGE_SIZE,
          to: (page + 1) * PAGE_SIZE,
        });
      }
    }
  }, []);

  const findTime = useCallback(
    (time: number) =>
      workerRef.current?.postMessage({
        type: LogRequestType.FindTime,
        id: searchIdRef.current,
        time,
      }),
    [],
  );

  return {
    progress,
    shownQuery,
    errorMessage,
    targetPosition,
    search,
    findTime,
    loadLines,
    getLine: (position: number) => linesRef.current.get(position),
  };
};
