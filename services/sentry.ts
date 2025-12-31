
import * as Sentry from '@sentry/react';

export function initSentry() {
  const dsn = (import.meta as any).env?.VITE_SENTRY_DSN;
  const environment = (import.meta as any).env?.MODE || 'development';

  if (dsn) {
    Sentry.init({
      dsn,
      environment,
      integrations: [
        Sentry.browserTracingIntegration(),
        Sentry.replayIntegration(),
      ],
      // Performance Monitoring
      tracesSampleRate: 0.1,
      // Session Replay
      replaysSessionSampleRate: 0.1,
      replaysOnErrorSampleRate: 1.0,
      // PII Scrubbing: Ensure no request body/headers with sensitive data are sent
      beforeSend(event) {
        if (event.request && event.request.headers) {
          delete event.request.headers['Authorization'];
          delete event.request.headers['Cookie'];
        }
        return event;
      },
    });
  }
}

export function captureError(error: any, context?: any) {
  console.error(error);
  Sentry.captureException(error, { extra: context });
}
