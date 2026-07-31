import { useState } from "react";
import {
  DownloadIcon,
  FocusIcon,
  HistoryIcon,
  MoonIcon,
  SaveIcon,
  SunIcon,
  ZoomInIcon,
  ZoomOutIcon,
} from "@/components/icons";
import { useTree } from "@/store/useTree";
import { useHotkeys } from "@/hooks/useHotKeys";
import { useStored } from "@/store/useStored";
import { useVersion } from "@/store/useVersion";
import { useFileStore } from "@/store/useFile";
import { useJson } from "@/store/useJson";
import { DownloadImageModal } from "@/components/modals/DownloadImageModal";
import { VersionHistory } from "@/components/VersionHistory";

export default function Tools() {
  const [isDownloadModalOpen, setIsDownloadModal] = useState<boolean>(false);
  const [isVersionModalOpen, setIsVersionModal] = useState<boolean>(false);
  const centerView = useTree((state) => state.centerView);
  const zoomIn = useTree((state) => state.zoomIn);
  const zoomOut = useTree((state) => state.zoomOut);
  const lightmode = useStored((state) => state.lightmode);
  const setLightTheme = useStored((state) => state.setLightTheme);
  const versionCount = useVersion((state) => state.versions.length);
  const activeFilePath = useFileStore((state) => state.activeFilePath);
  const saving = useFileStore((state) => state.saving);
  const saveToFile = useFileStore((state) => state.saveToFile);

  const handleSaveToFile = () => {
    const json = useJson.getState().json;
    if (json) {
      useVersion.getState().saveVersion(json, undefined);
      saveToFile(json);
    }
  };

  useHotkeys([
    ["mod,shift,+", zoomIn],
    ["mod,shift,-", zoomOut],
    ["mod,shift,c", centerView],
    ["mod,s", handleSaveToFile],
  ]);

  return (
    <div className="hidden items-center gap-2 md:flex">
      <button
        className="h-8 w-8 rounded-md border border-gray-300 p-[5px] text-gray-700 hover:bg-gray-200 dark:border-gray-500 dark:bg-vsdark-500 dark:text-gray-300 dark:hover:border-yellow-400 dark:hover:text-yellow-400"
        type="button"
        aria-label="Zoom In"
        onClick={() => setIsDownloadModal(true)}
      >
        <DownloadIcon />
      </button>
      <DownloadImageModal
        isOpen={isDownloadModalOpen}
        setOpen={setIsDownloadModal}
      />
      <button
        className="hidden h-8 w-8 rounded-md border border-gray-300 p-[5px] text-gray-700 hover:bg-gray-200 dark:border-gray-500 dark:bg-vsdark-500 dark:text-gray-300 dark:hover:border-yellow-400 dark:hover:text-yellow-400 md:inline-block"
        type="button"
        aria-label="Zoom In"
        onClick={zoomIn}
      >
        <ZoomInIcon />
      </button>
      <button
        className="hidden h-8 w-8 rounded-md border border-gray-300 p-[5px] text-gray-700 hover:bg-gray-200 dark:border-gray-500 dark:bg-vsdark-500 dark:text-gray-300 dark:hover:border-yellow-400 dark:hover:text-yellow-400 md:inline-block"
        type="button"
        aria-label="Zoom Out"
        onClick={zoomOut}
      >
        <ZoomOutIcon />
      </button>
      <button
        className="h-8 w-8 rounded-md border border-gray-300 p-[5px] text-gray-700 hover:bg-gray-200 dark:border-gray-500 dark:bg-vsdark-500 dark:text-gray-300 dark:hover:border-yellow-400 dark:hover:text-yellow-400"
        type="button"
        aria-label="focus to center"
        onClick={centerView}
      >
        <FocusIcon />
      </button>
      <button
        className="relative h-8 w-8 rounded-md border border-gray-300 p-[5px] text-gray-700 hover:bg-gray-200 dark:border-gray-500 dark:bg-vsdark-500 dark:text-gray-300 dark:hover:border-yellow-400 dark:hover:text-yellow-400"
        type="button"
        aria-label="Version history"
        onClick={() => setIsVersionModal(true)}
      >
        <HistoryIcon />
        {versionCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-blue-600 text-[9px] text-white">
            {versionCount}
          </span>
        )}
      </button>
      <VersionHistory
        isOpen={isVersionModalOpen}
        onClose={() => setIsVersionModal(false)}
      />
      {activeFilePath && (
        <button
          className="h-8 w-8 rounded-md border border-green-400 p-[5px] text-green-600 hover:bg-green-50 disabled:opacity-50 dark:border-green-600 dark:bg-vsdark-500 dark:text-green-400 dark:hover:border-green-300"
          type="button"
          aria-label="Save to file"
          onClick={handleSaveToFile}
          disabled={saving}
          title={`Save to ${activeFilePath}`}
        >
          <SaveIcon />
        </button>
      )}
      <button
        className="h-8 w-8 rounded-md border border-gray-300 p-[5px] text-gray-700 hover:bg-gray-200 dark:border-gray-500 dark:bg-vsdark-500 dark:text-gray-300 dark:hover:border-yellow-400 dark:hover:text-yellow-400"
        type="button"
        aria-label="Toggle theme"
        onClick={() => setLightTheme(!lightmode)}
      >
        {lightmode ? <MoonIcon /> : <SunIcon />}
      </button>
    </div>
  );
}
