import {
  disposeGraphOwner,
  IGraphJob,
  IGraphMessage,
  submitGraphJob,
} from '@/core/workers/graphWorkerClient';
import { useCallback, useEffect, useRef } from 'react';

type GraphRequest = Omit<IGraphJob, 'ownerId'>;

export const useGraphWorker = (ownerId: string) => {
  const isPendingRef = useRef(false);

  useEffect(() => () => disposeGraphOwner(ownerId), [ownerId]);

  const calculate = useCallback(
    (request: GraphRequest, onMessage: (message: IGraphMessage) => void) => {
      isPendingRef.current = true;

      submitGraphJob({ ownerId, ...request }, (message) => {
        if (message.type === 'ERROR') {
          isPendingRef.current = false;
          console.error(`useGraphWorker(${ownerId}):`, message.error);
          return;
        }
        if (message.type === '2D' || message.type === '3D_DONE') isPendingRef.current = false;

        onMessage(message);
      });
    },
    [ownerId],
  );

  return { calculate, isPendingRef };
};
