import { useCallback, useEffect, useRef, useState } from 'react';

export const useGraphWorker = () => {
  const workerRef = useRef<Worker | null>(null);
  const jobIdRef = useRef(0);
  const [isPending, setIsPending] = useState(false);

  useEffect(() => {
    workerRef.current = new Worker(new URL('../core/workers/graph.worker.ts', import.meta.url));
    return () => workerRef.current?.terminate();
  }, []);

  const calculate = useCallback((payload: any, onMessage: (message: any) => void) => {
    if (!workerRef.current) return;

    const jobId = ++jobIdRef.current;
    setIsPending(true);

    workerRef.current.onmessage = (e) => {
      const message = e.data;
      if (message.jobId !== jobIdRef.current) return; // left over from a superseded job

      if (message.type === 'ERROR') {
        setIsPending(false);
        console.error(message.error);
        return;
      }
      if (message.type === '2D' || message.type === '3D_DONE') setIsPending(false);

      onMessage(message);
    };

    workerRef.current.postMessage({ ...payload, jobId });
  }, []);

  return { calculate, isPending };
};
