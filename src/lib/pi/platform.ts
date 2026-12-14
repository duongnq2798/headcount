import { PiApiError, type PiNotification, type PiPaymentDTO, type PiPlatform, type PiUserDTO } from "./types";

/**
 * Thin client for https://api.minepi.com/v2. User calls use the user's access
 * token (Bearer); payment and notification calls use the Server API Key
 * (`Authorization: Key ...`), which never leaves the server.
 */
export class HttpPiPlatform implements PiPlatform {
  constructor(
    private readonly apiKey: string,
    private readonly base = "https://api.minepi.com/v2",
    private readonly timeoutMs = 15_000,
  ) {}

  private async request<T>(path: string, init: RequestInit & { auth: string }): Promise<T> {
    const { auth, ...rest } = init;
    const res = await fetch(`${this.base}${path}`, {
      ...rest,
      headers: { Authorization: auth, "Content-Type": "application/json", ...(rest.headers ?? {}) },
      signal: AbortSignal.timeout(this.timeoutMs),
      cache: "no-store",
    });
    const text = await res.text();
    let body: unknown = undefined;
    try {
      body = text ? JSON.parse(text) : undefined;
    } catch {
      body = text;
    }
    if (!res.ok) throw new PiApiError(`Pi API ${path} failed with ${res.status}`, res.status, body);
    return body as T;
  }

  private key() {
    if (!this.apiKey) throw new PiApiError("PI_API_KEY is not configured", 500);
    return `Key ${this.apiKey}`;
  }

  me(accessToken: string) {
    return this.request<PiUserDTO>("/me", { method: "GET", auth: `Bearer ${accessToken}` });
  }
  getPayment(id: string) {
    return this.request<PiPaymentDTO>(`/payments/${encodeURIComponent(id)}`, { method: "GET", auth: this.key() });
  }
  approvePayment(id: string) {
    return this.request<PiPaymentDTO>(`/payments/${encodeURIComponent(id)}/approve`, { method: "POST", auth: this.key() });
  }
  completePayment(id: string, txid: string) {
    return this.request<PiPaymentDTO>(`/payments/${encodeURIComponent(id)}/complete`, {
      method: "POST",
      auth: this.key(),
      body: JSON.stringify({ txid }),
    });
  }
  cancelPayment(id: string) {
    return this.request<PiPaymentDTO>(`/payments/${encodeURIComponent(id)}/cancel`, { method: "POST", auth: this.key() });
  }
  async notify(notifications: PiNotification[]) {
    for (let i = 0; i < notifications.length; i += 256) {
      await this.request("/in_app_notifications/notify", {
        method: "POST",
        auth: this.key(),
        body: JSON.stringify({ notifications: notifications.slice(i, i + 256) }),
      });
    }
  }
}
