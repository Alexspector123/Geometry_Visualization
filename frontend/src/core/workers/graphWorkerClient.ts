export interface IGraphJob {
  ownerId: string;
  definition: string;
  is3D: boolean;
  bounds: unknown;
  zoom: number;
}

export interface IGraphMessage {
  type: '2D' | '3D_CHUNK' | '3D_DONE' | 'ERROR';
  jobId: number;
  data?: any;
  error?: string;
}

type Handler = (message: IGraphMessage) => void;

const TERMINAL_TYPES: ReadonlySet<string> = new Set(['2D', '3D_DONE', 'ERROR']);

let worker: Worker | null = null;
let nextJobId = 1;

const handlers = new Map<number, Handler>();
// Latest job per owner; results of anything older are dropped on arrival
const activeJobByOwner = new Map<string, number>();

const getWorker = (): Worker => {
  if (worker) return worker;

  worker = new Worker(new URL('./graph.worker.ts', import.meta.url));

  worker.addEventListener('error', (event) =>
    console.error('graph.worker failed', event.message, event.filename, event.lineno),
  );

  worker.addEventListener('message', (event: MessageEvent<IGraphMessage>) => {
    const message = event.data;
    const handler = handlers.get(message.jobId);
    if (!handler) return; // superseded, or its owner unmounted

    if (TERMINAL_TYPES.has(message.type)) handlers.delete(message.jobId);
    handler(message);
  });
  return worker;
};

export const submitGraphJob = (job: IGraphJob, onMessage: Handler): number => {
  const jobId = nextJobId++;

  const superseded = activeJobByOwner.get(job.ownerId);
  if (superseded !== undefined) handlers.delete(superseded);
  activeJobByOwner.set(job.ownerId, jobId);
  handlers.set(jobId, onMessage);

  getWorker().postMessage({ kind: 'SOLVE', jobId, ...job });
  return jobId;
};

// Frees the owner's cached solver in the worker
export const disposeGraphOwner = (ownerId: string): void => {
  const jobId = activeJobByOwner.get(ownerId);
  if (jobId !== undefined) handlers.delete(jobId);
  activeJobByOwner.delete(ownerId);

  worker?.postMessage({ kind: 'DISPOSE', ownerId });
};
