const API_ORIGIN = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "");

interface ApiRequestOptions {
  noStore?: boolean;
}

export class ApiError extends Error {
  readonly status: number;
  readonly body: unknown;

  constructor(status: number, message: string, body: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.body = body;
  }
}

export interface HealthResponse {
  status: string;
  checks?: {
    database?: "ok" | "error";
    redis?: "ok" | "error";
  };
}

export interface SessionEventRequest {
  eventId: string;
  source: "client" | "assistant" | "system";
  type: string;
  payload: Record<string, unknown>;
  clientTs: number;
}

export interface CreateSessionRequest {
  mood: string;
  context: string;
}

function buildApiUrl(path: string): string {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const apiPath = normalizedPath.startsWith("/api/") ? normalizedPath : `/api${normalizedPath}`;
  return API_ORIGIN ? `${API_ORIGIN}${apiPath}` : apiPath;
}

async function request<T>(
  path: string,
  init?: RequestInit,
  options: ApiRequestOptions = { noStore: true },
): Promise<T> {
  const headers = new Headers(init?.headers);
  if (init?.body !== undefined && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(buildApiUrl(path), {
    ...init,
    headers,
    cache: options.noStore ? "no-store" : init?.cache,
  });

  const contentType = response.headers.get("content-type") ?? "";
  const isJson = contentType.includes("application/json");
  const body = isJson ? await response.json() : await response.text();

  if (!response.ok) {
    throw new ApiError(response.status, `API error: ${response.status} ${response.statusText}`, body);
  }
  return body as T;
}

export async function serverFetch<T>(path: string, init?: RequestInit): Promise<T> {
  return request<T>(path, init);
}

export async function clientFetch<T>(path: string, init?: RequestInit): Promise<T> {
  return request<T>(path, init);
}

export const apiClient = {
  getHealth: () => request<HealthResponse>("/v1/health", { method: "GET" }),
  getReadiness: () => request<HealthResponse>("/v1/ready", { method: "GET" }),

  listSessions: (query = "") =>
    request<unknown>(`/v1/sessions${query ? `?${query}` : ""}`, { method: "GET" }),
  getSession: (sessionId: string) => request<unknown>(`/v1/sessions/${sessionId}`, { method: "GET" }),
  createSession: (payload: CreateSessionRequest) =>
    request<unknown>("/v1/sessions", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  appendEvent: (sessionId: string, payload: SessionEventRequest) =>
    request<unknown>(`/v1/sessions/${sessionId}/events`, {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  completeSession: (sessionId: string) =>
    request<unknown>(`/v1/sessions/${sessionId}/complete`, { method: "POST" }),
  getTranscript: (sessionId: string) =>
    request<unknown>(`/v1/sessions/${sessionId}/transcript`, { method: "GET" }),
};
