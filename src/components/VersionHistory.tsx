import { FC, Fragment } from "react";
import { Dialog, Transition } from "@headlessui/react";
import { useVersion, Version } from "@/store/useVersion";
import { useApp } from "@/store/useApp";

interface VersionHistoryProps {
  isOpen: boolean;
  onClose: () => void;
}

export const VersionHistory: FC<VersionHistoryProps> = ({
  isOpen,
  onClose,
}) => {
  const versions = useVersion((s) => s.versions);
  const currentVersionId = useVersion((s) => s.currentVersionId);
  const restoreVersion = useVersion((s) => s.restoreVersion);

  const handleRestore = (version: Version) => {
    restoreVersion(version.id);
    useApp.getState().setContents({
      contents: version.json,
      hasChanges: true,
    });
    onClose();
  };

  return (
    <Transition appear show={isOpen} as={Fragment}>
      <Dialog as="div" className="relative z-[100]" onClose={onClose}>
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-200"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-150"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-black/40" />
        </Transition.Child>
        <div className="fixed inset-0 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-4">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-200"
              enterFrom="opacity-0 scale-95"
              enterTo="opacity-100 scale-100"
              leave="ease-in duration-150"
              leaveFrom="opacity-100 scale-100"
              leaveTo="opacity-0 scale-95"
            >
              <Dialog.Panel className="w-full max-w-sm rounded-lg border border-zinc-300 bg-white p-5 shadow-xl dark:border-zinc-600 dark:bg-[#1e1e2e]">
                <Dialog.Title className="mb-3 text-sm font-semibold text-gray-800 dark:text-gray-200">
                  Version History
                </Dialog.Title>

                {versions.length === 0 ? (
                  <p className="py-4 text-center text-xs text-gray-500 dark:text-gray-400">
                    No versions saved yet. Edit a node to create the first
                    version.
                  </p>
                ) : (
                  <div className="max-h-72 overflow-y-auto">
                    {[...versions].reverse().map((v) => (
                      <div
                        key={v.id}
                        className={`flex items-center justify-between rounded px-3 py-2 text-xs ${
                          v.id === currentVersionId
                            ? "bg-blue-50 dark:bg-blue-900/20"
                            : "hover:bg-gray-50 dark:hover:bg-zinc-700/50"
                        }`}
                      >
                        <div>
                          <span className="font-medium text-gray-800 dark:text-gray-200">
                            {v.label}
                          </span>
                          <span className="ml-2 text-gray-400">
                            {new Date(v.timestamp).toLocaleTimeString()}
                          </span>
                        </div>
                        <button
                          className="rounded px-2 py-1 text-blue-600 hover:bg-blue-100 dark:text-blue-400 dark:hover:bg-blue-900/30"
                          onClick={() => handleRestore(v)}
                          disabled={v.id === currentVersionId}
                        >
                          {v.id === currentVersionId ? "Current" : "Restore"}
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <div className="mt-4 flex justify-end">
                  <button
                    className="rounded px-3 py-1.5 text-xs text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-zinc-700"
                    onClick={onClose}
                  >
                    Close
                  </button>
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
};
