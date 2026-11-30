export interface AnalyticsEventMap {
  lab_completed: {
    lab_slug: string;
    lab_index: string;
    locale: "es" | "en";
  };
  newsletter_subscribe: {
    provider: string;
    locale: "es" | "en";
    status: "success" | "error";
  };
  click_operations_bridge: {
    source: string;
  };
  click_portfolio: {
    location: "footer";
  };
}

type GtagWindow = Window & {
  gtag?: (...args: unknown[]) => void;
};

/**
 * Safely dispatches a typed analytics event to Google Analytics (gtag) when
 * running in the browser and gtag is available.
 */
export function trackEvent<K extends keyof AnalyticsEventMap>(
  eventName: K,
  params: AnalyticsEventMap[K]
): void {
  if (typeof window === "undefined") {
    return;
  }

  (window as GtagWindow).gtag?.("event", eventName, params);
}
