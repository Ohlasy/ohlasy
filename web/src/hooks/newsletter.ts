import { useState } from "react";
import { trackCustomGoal } from "@/src/data/plausible-client";
import { backend } from "@/src/utils";

export function useNewsletterSubscription() {
  type State = "idle" | "subscribing" | "subscribed" | "failed";
  const [state, setState] = useState<State>("idle");

  async function subscribe(email: string) {
    setState("subscribing");
    const response = await backend.newsletter.subscribe.$post({
      json: { email },
    });
    if (response.ok) {
      trackCustomGoal("Newsletter Subscribe");
      setState("subscribed");
    } else {
      setState("failed");
    }
  }

  return { state, subscribe };
}
