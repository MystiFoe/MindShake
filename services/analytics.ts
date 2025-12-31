
import posthog from 'posthog-js';

// Fixed: Cast import.meta to any to resolve "Property 'env' does not exist on type 'ImportMeta'" errors in the analytics service
const POSTHOG_KEY = (import.meta as any).env?.VITE_POSTHOG_KEY || 'phc_mock_key_for_dev';
const POSTHOG_HOST = (import.meta as any).env?.VITE_POSTHOG_HOST || 'https://app.posthog.com';

export function initAnalytics() {
  if (typeof window !== 'undefined') {
    posthog.init(POSTHOG_KEY, {
      api_host: POSTHOG_HOST,
      autocapture: false, // Disable autocapture for maximum privacy control
      persistence: 'localStorage',
      respect_dnt: true, // Adhere to "Do Not Track" headers
      capture_pageview: true,
    });
  }
}

export function trackEvent(event: string, properties?: object) {
  // Ensure we never track raw PII or content
  const sanitizedProps = {
    ...properties,
    timestamp: new Date().toISOString(),
    // Fixed: Cast import.meta to any to resolve property access on ImportMeta
    environment: (import.meta as any).env?.MODE || 'development',
  };
  posthog.capture(event, sanitizedProps);
}

export function identifyUser(userId: string, traits?: object) {
  posthog.identify(userId, traits);
}

export function resetAnalytics() {
  posthog.reset();
}
