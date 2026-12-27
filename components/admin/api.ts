import { PortfolioData } from "@/types/portfolio";

export type Content = Omit<PortfolioData, "admin">;
export type ContentType = keyof Content;

/** Sends a change. Resolves to an error message, or null when it was stored. */
export async function send(url: string, method: string, body?: unknown): Promise<string | null> {
  try {
    const response = await fetch(url, {
      method,
      headers: body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    if (response.ok) return null;
    if (response.status === 401) {
      return "Your session has ended. Sign in again in another tab, then retry.";
    }
    const result = await response.json().catch(() => null);
    return result?.error || "The change was not saved. Try again.";
  } catch {
    return "Could not reach the server. Check your connection and try again.";
  }
}

export function saveContent<T extends ContentType>(type: T, data: Content[T]) {
  return send("/api/admin/content", "PUT", { type, data });
}

/** What every panel gets: the stored value, and a save that updates it only on success. */
export interface PanelProps<T> {
  value: T;
  save: (next: T, done: string) => Promise<string | null>;
}
