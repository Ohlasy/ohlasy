import type { RoutingSchema } from "@ohlasy/backend/app";
import {
  init as plausibleInit,
  track as trackEvent,
} from "@plausible-analytics/tracker";
import { hc } from "hono/client";
import { useState } from "react";

export type SubscriptionProps = {
  /** Address to subscribe */
  email: string;
};

export function useNewsletterSubscription() {
  type State = "idle" | "subscribing" | "subscribed" | "failed";
  const [state, setState] = useState<State>("idle");

  async function subscribe({ email }: SubscriptionProps) {
    setState("subscribing");
    plausibleInit({ domain: "ohlasy.info" });
    const client = hc<RoutingSchema>("https://api.ohlasy.info");
    const response = await client.newsletter.subscribe.$post({
      json: { email },
    });
    if (response.ok) {
      trackEvent("Newsletter Subscribe", {});
      setState("subscribed");
    } else {
      setState("failed");
    }
  }

  return { state, subscribe };
}
