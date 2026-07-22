import { env } from "@/lib/env";

export async function fetchDataApi(path: string, init?: RequestInit) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8_000);
  try {
    const response = await fetch(`${env.METEORA_DATA_API_URL}${path}`, {
      ...init,
      signal: controller.signal,
      headers: { accept: "application/json", ...(init?.headers ?? {}) },
      next: { revalidate: 60 }
    });
    if (!response.ok) return { ok: false as const, status: response.status, data: null };
    return { ok: true as const, status: response.status, data: (await response.json()) as unknown };
  } catch (error) {
    return { ok: false as const, status: 0, data: null, error };
  } finally {
    clearTimeout(timeout);
  }
}
