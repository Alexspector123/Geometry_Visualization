import {
  disposeGraphOwner,
  IGraphJob,
  IGraphMessage,
  submitGraphJob,
} from '@/core/workers/graphWorkerClient';
import { notify, notifyID } from '@/util';
import { useCallback, useEffect, useRef } from 'react';

type GraphRequest = Omit<IGraphJob, 'ownerId'>;

export const useGraphWorker = (ownerId: string) => {
  const isPendingRef = useRef(false);

  useEffect(
    () => () => {
      disposeGraphOwner(ownerId);
      notify.dismiss(notifyID.graphError(ownerId));
      notify.dismiss(notifyID.truncated(ownerId));
    },
    [ownerId],
  );

  const calculate = useCallback(
    (request: GraphRequest, onMessage: (message: IGraphMessage) => void) => {
      isPendingRef.current = true;

      submitGraphJob({ ownerId, ...request }, (message) => {
        if (message.type === 'ERROR') {
          isPendingRef.current = false;
          console.error(`useGraphWorker(${ownerId}):`, message.error);
          notify.error('Could not plot that expression', {
            id: notifyID.graphError(ownerId),
            description: message.error,
          });
          return;
        }
        if (message.type === '2D' || message.type === '3D_DONE') isPendingRef.current = false;

        if (message.type === '2D') {
          notify.dismiss(notifyID.graphError(ownerId));
          if (message.data?.truncated) {
            notify.warning('Curve is incomplete', {
              id: notifyID.truncated(ownerId),
              description: 'The solver hit its budget. Zoom in to resolve more detail.',
            });
          } else {
            notify.dismiss(notifyID.truncated(ownerId));
          }
        }

        onMessage(message);
      });
    },
    [ownerId],
  );

  return { calculate, isPendingRef };
};
