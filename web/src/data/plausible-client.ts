import { init, track } from "@plausible-analytics/tracker";

let plausibleInitialized = false;

export type PlausibleCustomGoal =
  | "Internal Link"
  | "Newsletter Subscribe"
  | "Start Playback"
  | "Shop Order"
  | "Site Search";

/**
 * Create a CSS class name used by Plausible to automatically track custom goals
 *
 * TBD: Add goal subtype?
 */
export const customGoalTrackingClass = (goal: PlausibleCustomGoal) =>
  `plausible-event-name=${goal.replaceAll(" ", "+")}`;

export function trackCustomGoal(
  goal: PlausibleCustomGoal,
  callback?: () => void,
) {
  if (typeof window === "undefined") {
    console.error(
      `Trying to track Plausible event (${goal}) outside of client context.`,
    );
  } else {
    if (!plausibleInitialized) {
      init({ domain: "ohlasy.info" });
      plausibleInitialized = true;
    }
    track(goal, { callback });
  }
}
