import { PiApiError, type PiNotification, type PiPaymentDTO, type PiPlatform, type PiUserDTO } from "./types";

/**
 * In-memory stand-in for the Pi Platform API, used ONLY by automated tests and
 * by local development with NEXT_PUBLIC_PI_MOCK=1 (refused in production by
 * env.ts). It mirrors the documented state machine: created -> approved ->
 * transaction submitted -> completed, or cancelled. It moves no Pi.
 */
export class MockPiPlatform implements PiPlatform {
  payments = new Map<string, PiPaymentDTO>();
  sentNotifications: PiNotification[] = [];
  network: PiPaymentDTO["network"] = "Pi Testnet";
  private seq = 0;

  /** Mock access tokens are `mock:<uid>:<username>`. */
  async me(accessToken: string): Promise<PiUserDTO> {
    const m = /^mock:([A-Za-z0-9_-]{1,64}):([A-Za-z0-9_.-]{1,40})$/.exec(accessToken);
    if (!m) throw new PiApiError("invalid token", 401);
    return {
      uid: m[1],
      username: m[2],
      credentials: {
        scopes: ["username", "payments", "in_app_notifications"],
        valid_until: { timestamp: Date.now() / 1000 + 3600, iso8601: new Date(Date.now() + 3600e3).toISOString() },
      },
    };
  }

  /** Simulates the user confirming Pi.createPayment in the wallet. */
  createUserPayment(input: { uid: string; amount: number; memo: string; metadata: Record<string, unknown> }): PiPaymentDTO {
    const id = `mockpay_${++this.seq}_${Math.random().toString(36).slice(2, 8)}`;
    const p: PiPaymentDTO = {
      identifier: id,
      user_uid: input.uid,
      amount: input.amount,
      memo: input.memo,
      metadata: input.metadata,
      from_address: "GMOCKUSER",
      to_address: "GMOCKAPP",
      direction: "user_to_app",
      created_at: new Date().toISOString(),
      network: this.network,
      status: { developer_approved: false, transaction_verified: false, developer_completed: false, cancelled: false, user_cancelled: false },
      transaction: null,
    };
    this.payments.set(id, p);
    return structuredClone(p);
  }

  /** Simulates the user signing and submitting the blockchain transaction after approval. */
  submitTransaction(paymentId: string): string {
    const p = this.must(paymentId);
    if (!p.status.developer_approved) throw new PiApiError("payment not approved", 400);
    const txid = `mocktx_${paymentId}`;
    p.transaction = { txid, verified: true, _link: `https://example.invalid/tx/${txid}` };
    p.status.transaction_verified = true;
    return txid;
  }

  private must(id: string) {
    const p = this.payments.get(id);
    if (!p) throw new PiApiError("payment not found", 404);
    return p;
  }

  async getPayment(id: string) {
    return structuredClone(this.must(id));
  }
  async approvePayment(id: string) {
    const p = this.must(id);
    if (p.status.cancelled) throw new PiApiError("payment cancelled", 400);
    p.status.developer_approved = true;
    return structuredClone(p);
  }
  async completePayment(id: string, txid: string) {
    const p = this.must(id);
    if (!p.transaction || p.transaction.txid !== txid) throw new PiApiError("txid mismatch", 400);
    p.status.developer_completed = true;
    return structuredClone(p);
  }
  async cancelPayment(id: string) {
    const p = this.must(id);
    if (p.status.developer_completed) throw new PiApiError("already completed", 400);
    p.status.cancelled = true;
    return structuredClone(p);
  }
  async notify(n: PiNotification[]) {
    this.sentNotifications.push(...n);
  }
}
