import React, {useState} from 'react';
import {Check, Copy, Download, Smartphone, Terminal, WifiOff, X} from 'lucide-react';
import {usePWAInstall} from '../hooks/usePWAInstall';
import {useOnlineStatus} from '../hooks/useOnlineStatus';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="no-print fixed bottom-16 left-4 z-50 flex items-center gap-2 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-900 shadow-sm md:bottom-4 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-100"
    >
      <WifiOff className="h-3.5 w-3.5 shrink-0" />
      <span>Offline Mode — Study data cached locally</span>
    </div>
  );
};

interface AndroidAppModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AndroidAppModal: React.FC<AndroidAppModalProps> = ({isOpen, onClose}) => {
  const {isInstallable, isInstalled, isIOS, install} = usePWAInstall();
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  if (!isOpen) return null;

  const currentUrl = typeof window !== 'undefined' ? window.location.origin : '';
  const buildCmd = 'npm install --legacy-peer-deps && npm run build && npx cap sync android && cd android && ./gradlew assembleDebug';

  const handleCopy = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // Clipboard blocked in some embedded frames
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="android-apk-modal-title"
      className="no-print fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-t-2xl border border-slate-200 bg-white p-6 shadow-xl sm:rounded-2xl dark:border-slate-800 dark:bg-slate-900"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4 dark:border-slate-800">
          <div>
            <h2
              id="android-apk-modal-title"
              className="text-lg font-bold text-slate-900 dark:text-slate-100"
            >
              Android App &amp; APK Build Guide
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Install directly on your phone offline or compile a signed Android APK from the configured Capacitor project.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 space-y-5">
          {/* Method 1: Instant PWA Install */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Smartphone className="h-4 w-4 text-sky-600 dark:text-sky-400" />
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  1. Instant Android &amp; Mobile Install (Offline PWA)
                </h3>
              </div>
              {isInstalled && (
                <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                  Installed
                </span>
              )}
            </div>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              {isIOS
                ? 'On iPhone/iPad Safari, tap Share and select "Add to Home Screen" for full offline access.'
                : 'Works immediately on Android Chrome with zero PC setup. Installs an icon on your home screen with offline caching for all Modules 1–81 MCQs.'}
            </p>
            {isInstallable && !isInstalled && (
              <button
                type="button"
                onClick={install}
                className="mt-3 inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-sky-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-sky-700"
              >
                <Download className="h-4 w-4" />
                Install App Now
              </button>
            )}
            {!isInstallable && !isInstalled && !isIOS && (
              <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                Open this app link in Android Chrome, tap the browser menu (three dots), and choose &ldquo;Install app&rdquo; or &ldquo;Add to Home screen&rdquo;.
              </p>
            )}
          </div>

          {/* Method 2: No-PC Cloud APK via PWABuilder */}
          <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              2. Generate Downloadable .APK Online (No Android Studio)
            </h3>
            <ol className="mt-2 list-decimal space-y-1.5 pl-4 text-sm text-slate-600 dark:text-slate-400">
              <li>Copy your app&rsquo;s live public URL (open the app outside the editor preview or share link).</li>
              <li>
                Open <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs dark:bg-slate-800">pwabuilder.com</code>, paste the URL, and click <strong>Start</strong>.
              </li>
              <li>Choose <strong>Package for Stores &rarr; Android &rarr; Generate</strong> to download a ready-to-install <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs dark:bg-slate-800">.apk</code> package.</li>
            </ol>
            {currentUrl && (
              <div className="mt-3 flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 dark:border-slate-800 dark:bg-slate-950">
                <span className="truncate font-mono text-xs text-slate-700 dark:text-slate-300">
                  {currentUrl}
                </span>
                <button
                  type="button"
                  onClick={() => handleCopy(currentUrl, 'url')}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium text-sky-700 hover:bg-sky-50 dark:text-sky-400 dark:hover:bg-sky-950"
                >
                  {copiedKey === 'url' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {copiedKey === 'url' ? 'Copied' : 'Copy URL'}
                </button>
              </div>
            )}
          </div>

          {/* Method 3: Capacitor Local / GitHub Actions APK */}
          <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center gap-2">
              <Terminal className="h-4 w-4 text-sky-600 dark:text-sky-400" />
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                3. Compile Native Capacitor APK (Local or GitHub Actions)
              </h3>
            </div>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              This project is preconfigured with <code className="text-xs">capacitor.config.json</code> (ID: <code className="text-xs">pk.edu.vu.cs101prep</code>), the <code className="text-xs">android/</code> Gradle project, and a GitHub Actions workflow (<code className="text-xs">.github/workflows/build-android-apk.yml</code>).
            </p>
            <div className="mt-3 rounded-lg border border-slate-200 bg-slate-950 p-3 text-slate-100 dark:border-slate-800">
              <div className="flex items-center justify-between gap-2">
                <code className="overflow-x-auto whitespace-nowrap font-mono text-xs">
                  {buildCmd}
                </code>
                <button
                  type="button"
                  onClick={() => handleCopy(buildCmd, 'cmd')}
                  className="inline-flex shrink-0 items-center gap-1 rounded px-2 py-1 text-xs font-medium text-sky-400 hover:bg-slate-800"
                >
                  {copiedKey === 'cmd' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {copiedKey === 'cmd' ? 'Copied' : 'Copy'}
                </button>
              </div>
            </div>
            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
              Output APK path: <code className="font-mono">android/app/build/outputs/apk/debug/app-debug.apk</code>. Pushing to GitHub also builds and attaches this APK automatically under the Actions tab.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
