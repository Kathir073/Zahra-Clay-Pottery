export interface HealthResponse {
  status: string;
  service: string;
  version: string;
}

export function getApiBaseUrl(): string {
  const configured = process.env.NEXT_PUBLIC_API_BASE_URL?.trim();
  if (configured && configured.length > 0) {
    return configured.replace(/\/+$/, "");
  }
  return "http://127.0.0.1:5000";
}

export async function fetchBackendHealth(signal?: AbortSignal): Promise<HealthResponse> {
  const url = `${getApiBaseUrl()}/api/v1/health`;
  const response = await fetch(url, {
    method: "GET",
    headers: { Accept: "application/json" },
    cache: "no-store",
    signal,
  });

  if (!response.ok) {
    throw new Error(`Health check failed with status ${response.status}`);
  }

  return (await response.json()) as HealthResponse;
}
