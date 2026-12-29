import type { GatewayMethod } from "../payments.constants.ts";

export type PaymentResult = {
  /** open: not paid, but it still can be. */
  status: "open" | "failed" | "paid";
  /** What was really paid, as the gateway says. */
  amountPaise: number;
};

/** What every gateway has to be able to do. The rest of the code knows nothing else about them. */
export type Gateway = {
  method: GatewayMethod;
  /** For people. */
  name: string;
  /** A key the browser may see, when the gateway needs one there. */
  publicKey: string | null;
  /** Announces a payment. Returns the gateway's own id for it. */
  start: (payment: { orderId: string; amountPaise: number }) => Promise<string>;
  /** Asks the gateway itself. The only thing that is believed about a payment. */
  check: (gatewayRef: string) => Promise<PaymentResult>;
  /** Gives all of it back. */
  refund: (gatewayRef: string) => Promise<void>;
  /** Did the gateway really send this message? body: exactly as it arrived. */
  isWebhookGenuine: (body: Buffer, headers: Headers) => boolean;
  /** Which payment the message is about; null when it is about something else. */
  readWebhookRef: (message: unknown) => string | null;
};
