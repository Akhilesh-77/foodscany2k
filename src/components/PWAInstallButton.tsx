import React, { useState } from 'react';
import { CheckCircle2, Download, Share, Smartphone, WifiOff, X } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWA';
import { useApp } from '../context/AppContext';

interface PWAInstallButtonProps {
  variant?: 'sidebar' | 'settings';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ variant = 'sidebar' }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const { showToast } = useApp();
  const [showGuideModal, setShowGuideModal] = useState(false);

  const handleInstallClick = async () => {
    if (isInstallable) {
      const accepted = await install();
      if (accepted) {
        showToast('FOODSCAN Y2K installed on your device', 'success');
      }
      return;
    }
    setShowGuideModal(true);
  };

  if (variant === 'sidebar') {
    // Suppress sidebar install prompt when already running in standalone mode
    if (isInstalled) return null;

    if (!isInstallable && !isIOS) {
      return (
        <button
          type="button"
          onClick={() => setShowGuideModal(true)}
          className="w-full min-h-[44px] flex items-center justify-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-800/70 px-3.5 py-2.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-violet-400 transition-colors whitespace-nowrap"
        >
          <Download className="h-4 w-4 text-violet-600 dark:text-violet-400 shrink-0" />
          Install PWA
        </button>
      );
    }

    return (
      <>
        <button
          type="button"
          onClick={handleInstallClick}
          className="y2k-gloss-btn w-full min-h-[44px] flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold text-white whitespace-nowrap"
        >
          <Download className="h-4 w-4 shrink-0" />
          {isIOS ? 'Install on iOS' : 'Install App'}
        </button>

        {showGuideModal && <InstallGuideModal isIOS={isIOS} onClose={() => setShowGuideModal(false)} />}
      </>
    );
  }

  // Settings page detailed PWA installation card
  return (
    <>
      <div className="y2k-surface rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Install FOODSCAN Y2K App
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 max-w-xl">
              {isInstalled
                ? 'You are running FOODSCAN Y2K as an installed standalone Progressive Web App with offline access to saved snacks and history.'
                : 'Install this web app to your home screen or desktop for full-screen scanning, instant startup, and offline access to your saved snack catalog.'}
            </p>
          </div>
          {isInstalled ? (
            <div className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-700 dark:text-emerald-400 whitespace-nowrap">
              <CheckCircle2 className="h-4 w-4" />
              Installed
            </div>
          ) : (
            <button
              type="button"
              onClick={handleInstallClick}
              className="y2k-gloss-btn min-h-[44px] inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white whitespace-nowrap shrink-0"
            >
              <Download className="h-4 w-4" />
              {isInstallable ? 'Install Now' : isIOS ? 'iOS Install Guide' : 'How to Install'}
            </button>
          )}
        </div>
        <div className="pt-3 border-t border-slate-200/70 dark:border-slate-700/70 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
          <span>Offline App Shell Ready</span>
          <span aria-hidden="true">·</span>
          <span>Local History Persistence</span>
          <span aria-hidden="true">·</span>
          <span>Cached Sample Catalog</span>
        </div>
      </div>

      {showGuideModal && <InstallGuideModal isIOS={isIOS} onClose={() => setShowGuideModal(false)} />}
    </>
  );
};

const InstallGuideModal: React.FC<{ isIOS: boolean; onClose: () => void }> = ({ isIOS, onClose }) => (
  <div
    className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 backdrop-blur-sm p-4"
    role="dialog"
    aria-modal="true"
    aria-labelledby="pwa-guide-title"
  >
    <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-6 shadow-2xl space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Smartphone className="h-5 w-5 text-violet-600 dark:text-violet-400" />
          <h3 id="pwa-guide-title" className="font-display text-lg font-bold text-slate-900 dark:text-white">
            {isIOS ? 'Install on iPhone or iPad' : 'Install FOODSCAN Y2K'}
          </h3>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close installation guide"
          className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {isIOS ? (
        <ol className="space-y-3 text-sm text-slate-600 dark:text-slate-300 list-decimal list-inside">
          <li>
            Tap the <strong className="text-slate-900 dark:text-white inline-flex items-center gap-1"><Share className="h-3.5 w-3.5" /> Share</strong> button in the Safari toolbar.
          </li>
          <li>
            Scroll down and tap <strong className="text-slate-900 dark:text-white">Add to Home Screen</strong>.
          </li>
          <li>
            Tap <strong className="text-slate-900 dark:text-white">Add</strong> in the top-right corner to launch FOODSCAN Y2K full-screen.
          </li>
        </ol>
      ) : (
        <ol className="space-y-3 text-sm text-slate-600 dark:text-slate-300 list-decimal list-inside">
          <li>
            Open the browser address bar or menu (<strong className="text-slate-900 dark:text-white">Chrome, Edge, or Brave</strong>).
          </li>
          <li>
            Select <strong className="text-slate-900 dark:text-white">Install FOODSCAN Y2K</strong> or <strong className="text-slate-900 dark:text-white">Add to Home Screen</strong>.
          </li>
          <li>
            Your saved snacks, scan history, and comparisons remain available offline via the service worker cache.
          </li>
        </ol>
      )}

      <button
        type="button"
        onClick={onClose}
        className="y2k-gloss-btn w-full min-h-[44px] rounded-xl py-2.5 text-sm font-semibold text-white"
      >
        Got It
      </button>
    </div>
  </div>
);

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-20 md:bottom-5 left-4 z-50 flex items-center gap-2 rounded-xl bg-amber-600 px-3.5 py-2 text-xs font-semibold text-white shadow-lg"
    >
      <WifiOff className="h-4 w-4 shrink-0" />
      <span>Offline Mode — Cached catalog and saved history active</span>
    </div>
  );
};
