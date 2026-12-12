import { useRegisterSW } from 'virtual:pwa-register/react';

/**
 * Shows "Ready to work offline" once after install, and an "Update" button when
 * a new version has been downloaded. Updates never apply on their own in the
 * middle of a session; otherwise they apply the next time the app is opened.
 */
export function UpdateBanner() {
  const {
    offlineReady: [offlineReady, setOfflineReady],
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW();

  if (!offlineReady && !needRefresh) return null;
  return (
    <div className="toast" role="status">
      <span>{needRefresh ? 'A new version is ready.' : 'Ready to work offline.'}</span>
      {needRefresh && (
        <button className="btn" onClick={() => updateServiceWorker(true)}>
          Update
        </button>
      )}
      <button
        className="btn ghost"
        onClick={() => {
          setOfflineReady(false);
          setNeedRefresh(false);
        }}
      >
        Close
      </button>
    </div>
  );
}
