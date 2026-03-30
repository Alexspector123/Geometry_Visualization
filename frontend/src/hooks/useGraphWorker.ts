import { useCallback, useEffect, useRef, useState } from 'react';

export const useGraphWorker = () => {
  const workerRef = useRef<Worker | null>(null);
  const [isPending, setIsPending] = useState(false);

  useEffect(() => {
    workerRef.current = new Worker(new URL('../core/workers/graph.worker.ts', import.meta.url));
    return () => workerRef.current?.terminate();
  }, []);

  const calculate = useCallback((payload: any, onDone: (data: any) => void) => {
    if (!workerRef.current) return;

    setIsPending(true);

    workerRef.current.onmessage = (e) => {
      setIsPending(false);
      if (e.data.type === 'ERROR') {
        console.error(e.data.error);
        return;
      }
      onDone(e.data);
    };

    workerRef.current.postMessage(payload);
  }, []);
  return { calculate, isPending };
};
