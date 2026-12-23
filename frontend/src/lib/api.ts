const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8080/api';

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

interface ApiFetchOptions extends RequestInit {
  token?: string | null;
}

export async function apiFetch<T>(path: string, options: ApiFetchOptions = {}): Promise<T> {
  const { token, headers, ...rest } = options;

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...rest,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
  });

  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new ApiError(response.status, body?.message ?? response.statusText);
  }

  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

export interface CanvasDto {
  id: string;
  title: string;
  dimension: '2d' | '3d';
  visibility: 'PRIVATE' | 'PUBLIC';
  shareToken: string | null;
  thumbnail_url: string;
  viewport_config: Record<string, any> | null;
  state: unknown[] | null;
  updatedAt: string;
  createdAt: string;
  userId: string;
}

export const canvasApi = {
  create: (
    token: string,
    data: Partial<CanvasDto> & { dimension: '2d' | '3d'; viewport_config: Record<string, any> },
  ) => apiFetch<CanvasDto>('/canvas', { method: 'POST', token, body: JSON.stringify(data) }),

  list: (
    token: string,
    opts: { dimension?: '2d' | '3d'; search?: string; sort?: 'recent' | 'alphabetical' } = {},
  ) => {
    const params = new URLSearchParams();
    if (opts.dimension) params.set('dimension', opts.dimension);
    if (opts.search) params.set('search', opts.search);
    if (opts.sort) params.set('sort', opts.sort);
    const qs = params.toString();
    return apiFetch<CanvasDto[]>(`/canvas${qs ? `?${qs}` : ''}`, { token });
  },

  get: (
    id: string,
    opts: { mode?: 'view' | 'edit'; token?: string; authToken?: string | null },
  ) => {
    const params = new URLSearchParams();
    if (opts.mode) params.set('mode', opts.mode);
    if (opts.token) params.set('token', opts.token);
    const qs = params.toString();
    return apiFetch<CanvasDto>(`/canvas/${id}${qs ? `?${qs}` : ''}`, {
      token: opts.authToken,
    });
  },

  update: (id: string, authToken: string, data: Partial<CanvasDto>) =>
    apiFetch<CanvasDto>(`/canvas/${id}`, {
      method: 'PATCH',
      token: authToken,
      body: JSON.stringify(data),
    }),

  share: (id: string, authToken: string) =>
    apiFetch<CanvasDto>(`/canvas/${id}/share`, { method: 'POST', token: authToken }),

  remove: (id: string, authToken: string) =>
    apiFetch<void>(`/canvas/${id}`, { method: 'DELETE', token: authToken }),
};
