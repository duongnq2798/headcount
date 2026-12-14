/** Shapes from the official Pi Platform API (github.com/pi-apps/pi-platform-docs). */
export type PiScope = "username" | "payments" | "wallet_address" | "in_app_notifications";

export interface PiUserDTO {
  uid: string;
  username?: string;
  credentials: {
    scopes: PiScope[];
    valid_until: { timestamp: number; iso8601: string };
  };
}

export interface PiPaymentDTO {
  identifier: string;
  user_uid: string;
  amount: number;
  memo: string;
  metadata: Record<string, unknown>;
  from_address: string;
  to_address: string;
  direction: "user_to_app" | "app_to_user";
  created_at: string;
  network: "Pi Network" | "Pi Testnet";
  status: {
    developer_approved: boolean;
    transaction_verified: boolean;
    developer_completed: boolean;
    cancelled: boolean;
    user_cancelled: boolean;
  };
  transaction: null | { txid: string; verified: boolean; _link: string };
}

export interface PiNotification {
  title: string;
  body: string;
  user_uid: string;
  /** Must start with "/". Opened inside the app when the user taps the notification. */
  subroute: string;
}

export class PiApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly body?: unknown,
  ) {
    super(message);
    this.name = "PiApiError";
  }
}

/** Everything the server needs from Pi. Swappable so tests can run without the network. */
export interface PiPlatform {
  me(accessToken: string): Promise<PiUserDTO>;
  getPayment(paymentId: string): Promise<PiPaymentDTO>;
  approvePayment(paymentId: string): Promise<PiPaymentDTO>;
  completePayment(paymentId: string, txid: string): Promise<PiPaymentDTO>;
  cancelPayment(paymentId: string): Promise<PiPaymentDTO>;
  notify(notifications: PiNotification[]): Promise<void>;
}
