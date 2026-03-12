const API_BASE = "http://localhost:8000";
export const WS_BASE = "ws://localhost:8000";

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

async function request<T>(path: string, init: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { "Content-Type": "application/json", ...(init.headers ?? {}) },
    ...init,
  });

  if (!res.ok) {
    const message = `Request to ${path} failed: ${res.status} ${res.statusText}`;
    throw new ApiError(message, res.status);
  }

  if (res.status === 204) {
    // No content
    return undefined as unknown as T;
  }

  return (await res.json()) as T;
}

export const api = {
  get<T>(path: string) {
    return request<T>(path, { method: "GET" });
  },

  post<TResponse, TBody = unknown>(path: string, body: TBody) {
    return request<TResponse>(path, {
      method: "POST",
      body: JSON.stringify(body),
    });
  },

  put<TResponse, TBody = unknown>(path: string, body: TBody) {
    return request<TResponse>(path, {
      method: "PUT",
      body: JSON.stringify(body),
    });
  },
};

