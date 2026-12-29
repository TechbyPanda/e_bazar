import { env } from "#config/env";
import type { GatewayMethod } from "../payments.constants.ts";
import { demoGateway } from "./demo.ts";
import type { Gateway } from "./gateway.ts";

// Another gateway is one more file next to demo.ts and one more line here.
const gateways: Gateway[] = [...(env.DEMO_PAYMENTS === "on" ? [demoGateway] : [])];

export function listGatewayMethods(): GatewayMethod[] {
  return gateways.map(({ method }) => method);
}

/** null: unknown, or its settings are missing. */
export function findGateway(method: string): Gateway | null {
  return gateways.find((gateway) => gateway.method === method.toUpperCase()) ?? null;
}
