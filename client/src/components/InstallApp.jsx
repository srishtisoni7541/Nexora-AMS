import { useEffect, useState } from "react";
import { Download, X, Smartphone } from "lucide-react";

const InstallApp = () => {
  const [installPrompt, setInstallPrompt] = useState(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);

  useEffect(() => {
    const handleBeforeInstall = (event) => {
      event.preventDefault();
      setInstallPrompt(event);
    };

    const handleInstalled = () => {
      setIsInstalled(true);
      setInstallPrompt(null);
    };

    if (window.matchMedia("(display-mode: standalone)").matches) {
      setIsInstalled(true);
    }

    window.addEventListener("beforeinstallprompt", handleBeforeInstall);
    window.addEventListener("appinstalled", handleInstalled);

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
      window.removeEventListener("appinstalled", handleInstalled);
    };
  }, []);

const handleInstall = async () => {
  if (!installPrompt) {
    return;
  }

  await installPrompt.prompt();

  const result = await installPrompt.userChoice;

  if (result.outcome === "accepted") {
    setIsInstalled(true);
  }

  setInstallPrompt(null);
};

  if (isInstalled || isDismissed) return null;

  return (
    <div className="fixed bottom-6 right-6 z-[9999] w-[320px] max-w-[calc(100vw-32px)] animate-in slide-in-from-bottom-5 duration-300">
      <div className="relative rounded-2xl border border-gray-200 bg-white p-4 shadow-2xl dark:border-gray-700 dark:bg-gray-900">

        <button
          onClick={() => setIsDismissed(true)}
          className="absolute right-3 top-3 rounded-lg p-1 text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
        >
          <X size={17} />
        </button>

        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-400">
            <Smartphone size={23} />
          </div>

          <div>
            <h3 className="text-sm font-bold text-gray-900 dark:text-white">
              Install CWS AMS
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Access your attendance faster
            </p>
          </div>
        </div>

        <button
          onClick={handleInstall}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
        >
          <Download size={17} />
          Install App
        </button>
      </div>
    </div>
  );
};

export default InstallApp;