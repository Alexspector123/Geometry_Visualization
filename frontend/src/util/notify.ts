import { toast } from 'sonner';

const DURATION = 2500;
const ERROR_DURATION = 5000;

export interface NotifyOptions {
  description?: string;
  id?: string | number;
  duration?: number;
}

export const notify = {
  success: (title: string, option?: NotifyOptions) =>
    toast.success(title, { duration: DURATION, ...option }),
  info: (title: string, option?: NotifyOptions) =>
    toast.info(title, { duration: DURATION, ...option }),
  warning: (title: string, option?: NotifyOptions) =>
    toast.warning(title, { duration: ERROR_DURATION, ...option }),
  error: (title: string, option?: NotifyOptions) =>
    toast.error(title, { duration: ERROR_DURATION, ...option }),
  dismiss: (id: string | number) => toast.dismiss(id),
};

export const notifyID = {
  saveError: 'save-error',
  localDraft: 'local-draft',
  graphError: (ownerId: string) => `graph-error:${ownerId}`,
  truncated: (ownerId: string) => `truncated:${ownerId}`,
} as const;
