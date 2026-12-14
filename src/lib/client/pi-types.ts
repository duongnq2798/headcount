/** The subset of the official Pi JS SDK (https://sdk.minepi.com/pi-sdk.js) we use. */
export interface PiAuthResult {
  accessToken: string;
  user: { uid: string; username?: string };
}

export interface PiPaymentLike {
  identifier: string;
  transaction: null | { txid: string };
}

export interface PiPaymentCallbacks {
  onReadyForServerApproval: (paymentId: string) => void;
  onReadyForServerCompletion: (paymentId: string, txid: string) => void;
  onCancel: (paymentId: string) => void;
  onError: (error: Error, payment?: PiPaymentLike) => void;
}

export interface PiSdk {
  init(opts: { version: string; sandbox?: boolean }): void | Promise<void>;
  authenticate(scopes: string[], onIncompletePaymentFound: (p: PiPaymentLike) => void): Promise<PiAuthResult>;
  createPayment(data: { amount: number; memo: string; metadata: Record<string, unknown> }, cb: PiPaymentCallbacks): void;
  openShareDialog?(title: string, message: string): void;
}

declare global {
  interface Window {
    Pi?: PiSdk;
  }
}
