import { useRegisterSW } from "virtual:pwa-register/react";

// Starts the service worker, and offers a reload when a new version has been
// downloaded. It never reloads by itself, which could lose half-typed text.
export default function UpdateNotice() {
  const { needRefresh, updateServiceWorker } = useRegisterSW({
    onRegisteredSW(_url, registration) {
      // An installed app can stay open for days, so look again on every return.
      document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "visible" && navigator.onLine) {
          registration?.update().catch(() => {}); // no connection: try next time
        }
      });
    },
  });
  const [updateReady, setUpdateReady] = needRefresh;
  if (!updateReady) return null;

  return (
    <div className="update-notice" role="status">
      <span className="grow">A new version of Life XP is ready.</span>
      <button className="button button-accent" onClick={() => void updateServiceWorker()}>
        Update now
      </button>
      <button className="button" onClick={() => setUpdateReady(false)}>
        Later
      </button>
    </div>
  );
}
