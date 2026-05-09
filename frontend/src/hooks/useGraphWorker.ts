import { useCallback, useEffect, useRef, useState } from 'react';

export const useGraphWorker = () => {
  const workerRef = useRef<Worker | null>(null);
  const [isPending, setIsPending] = useState(false);

  const calculate = useCallback((payload: any, onDone: (data: any) => void) => {
    if (workerRef.current) {
      workerRef.current.terminate();
    }

    workerRef.current = new Worker(new URL('../core/workers/graph.worker.ts', import.meta.url));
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

  useEffect(() => {
    return () => workerRef.current?.terminate();
  }, []);

  return { calculate, isPending };
};
