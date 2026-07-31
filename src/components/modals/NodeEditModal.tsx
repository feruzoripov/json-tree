import { FC, Fragment, useEffect, useState } from "react";
import { Dialog, Transition } from "@headlessui/react";
import { useApp } from "@/store/useApp";
import { useJson } from "@/store/useJson";
import { useVersion } from "@/store/useVersion";
import { useFileStore } from "@/store/useFile";

interface NodeEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  nodeId: string;
  /** For object nodes: array of [key, value] pairs */
  pairs?: [string, string][];
  /** For text nodes: single value string */
  singleValue?: string;
  /** The path of the node in the JSON tree */
  nodePath?: string;
}

export const NodeEditModal: FC<NodeEditModalProps> = ({
  isOpen,
  onClose,
  nodeId,
  pairs,
  singleValue,
  nodePath,
}) => {
  const [editPairs, setEditPairs] = useState<[string, string][]>([]);
  const [editValue, setEditValue] = useState("");
  const [error, setError] = useState<string | null>(null);

  const isObjectNode = !!pairs;

  useEffect(() => {
    if (pairs) {
      setEditPairs(pairs.map(([k, v]) => [String(k), String(v)]));
    }
    if (singleValue !== undefined) {
      setEditValue(String(singleValue));
    }
    setError(null);
  }, [pairs, singleValue, isOpen]);

  const handlePairChange = (
    index: number,
    field: "key" | "value",
    val: string,
  ) => {
    setEditPairs((prev) => {
      const next = [...prev];
      if (field === "key") next[index] = [val, next[index][1]];
      else next[index] = [next[index][0], val];
      return next;
    });
  };

  const handleSave = () => {
    try {
      const currentJson = useJson.getState().json;
      let parsed = JSON.parse(currentJson);

      if (isObjectNode) {
        const oldPairs = pairs!;
        const pathObj = findObjectByPath(parsed, nodePath, oldPairs);
        if (pathObj === null) {
          setError("Could not locate node in JSON. Edit in the code editor.");
          return;
        }
        // Apply edits: remove old keys, set new keys
        for (let i = 0; i < oldPairs.length; i++) {
          const [oldKey] = oldPairs[i];
          const [newKey, newVal] = editPairs[i];
          if (oldKey !== newKey) {
            delete pathObj[oldKey];
          }
          pathObj[newKey] = parseValue(newVal);
        }
      } else {
        // Single value node — find and replace in the JSON
        const replaced = replaceValueInJson(
          parsed,
          nodePath,
          singleValue!,
          editValue,
        );
        if (!replaced) {
          setError("Could not locate value in JSON. Edit in the code editor.");
          return;
        }
        parsed = replaced;
      }

      const newJson = JSON.stringify(parsed, null, 2);

      // Save version before applying
      useVersion.getState().saveVersion(currentJson, undefined);

      // Update the app
      useApp.getState().setContents({ contents: newJson, hasChanges: true });

      // If editing a file from disk, save it back
      const { activeFilePath, saveToFile } = useFileStore.getState();
      if (activeFilePath) {
        saveToFile(newJson);
      }

      onClose();
    } catch (e: any) {
      setError(e.message || "Failed to save");
    }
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
              <Dialog.Panel className="w-full max-w-md rounded-lg border border-zinc-300 bg-white p-5 shadow-xl dark:border-zinc-600 dark:bg-[#1e1e2e]">
                <Dialog.Title className="mb-3 text-sm font-semibold text-gray-800 dark:text-gray-200">
                  Edit Node
                </Dialog.Title>
                {nodePath && (
                  <p className="mb-3 truncate text-xs text-gray-500 dark:text-gray-400">
                    {nodePath}
                  </p>
                )}

                {isObjectNode ? (
                  <div className="flex flex-col gap-2">
                    {editPairs.map(([key, val], idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <input
                          className="w-1/3 rounded border border-zinc-300 bg-transparent px-2 py-1 text-xs text-gray-800 outline-none focus:border-blue-500 dark:border-zinc-600 dark:text-gray-200"
                          value={key}
                          onChange={(e) =>
                            handlePairChange(idx, "key", e.target.value)
                          }
                          aria-label={`Key ${idx + 1}`}
                        />
                        <span className="text-xs text-gray-400">:</span>
                        <input
                          className="flex-1 rounded border border-zinc-300 bg-transparent px-2 py-1 text-xs text-gray-800 outline-none focus:border-blue-500 dark:border-zinc-600 dark:text-gray-200"
                          value={val}
                          onChange={(e) =>
                            handlePairChange(idx, "value", e.target.value)
                          }
                          aria-label={`Value ${idx + 1}`}
                        />
                      </div>
                    ))}
                  </div>
                ) : (
                  <input
                    className="w-full rounded border border-zinc-300 bg-transparent px-2 py-1.5 text-xs text-gray-800 outline-none focus:border-blue-500 dark:border-zinc-600 dark:text-gray-200"
                    value={editValue}
                    onChange={(e) => setEditValue(e.target.value)}
                    aria-label="Node value"
                    autoFocus
                  />
                )}

                {error && <p className="mt-2 text-xs text-red-500">{error}</p>}

                <div className="mt-4 flex justify-end gap-2">
                  <button
                    className="rounded px-3 py-1.5 text-xs text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-zinc-700"
                    onClick={onClose}
                  >
                    Cancel
                  </button>
                  <button
                    className="rounded bg-blue-600 px-3 py-1.5 text-xs text-white hover:bg-blue-700"
                    onClick={handleSave}
                  >
                    Save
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

/** Try to parse a string value into its proper JSON type */
function parseValue(val: unknown): any {
  const str = String(val);
  if (str === "true") return true;
  if (str === "false") return false;
  if (str === "null") return null;
  const num = Number(str);
  if (!isNaN(num) && str.trim() !== "") return num;
  return str;
}

/**
 * Walk the parsed JSON to find the object containing the given key-value pairs.
 * Uses a simple recursive search matching on the first pair's key+value.
 */
function findObjectByPath(
  obj: any,
  _path: string | undefined,
  pairs: [string, string][],
): Record<string, any> | null {
  if (!pairs.length) return null;
  const [firstKey, firstVal] = pairs[0];

  const search = (current: any): Record<string, any> | null => {
    if (current && typeof current === "object" && !Array.isArray(current)) {
      if (
        firstKey in current &&
        String(current[firstKey]) === String(firstVal)
      ) {
        // Verify all pairs match
        const allMatch = pairs.every(
          ([k, v]) => k in current && String(current[k]) === String(v),
        );
        if (allMatch) return current;
      }
      for (const val of Object.values(current)) {
        const found = search(val);
        if (found) return found;
      }
    }
    if (Array.isArray(current)) {
      for (const item of current) {
        const found = search(item);
        if (found) return found;
      }
    }
    return null;
  };

  return search(obj);
}

/**
 * Replace a primitive value in the JSON tree.
 * Returns the modified root object, or null if not found.
 */
function replaceValueInJson(
  obj: any,
  _path: string | undefined,
  oldValue: string,
  newValue: string,
): any | null {
  const parsedNew = parseValue(newValue);

  const search = (current: any): boolean => {
    if (current && typeof current === "object") {
      for (const key of Object.keys(current)) {
        if (String(current[key]) === oldValue) {
          current[key] = parsedNew;
          return true;
        }
        if (typeof current[key] === "object" && search(current[key])) {
          return true;
        }
      }
    }
    if (Array.isArray(current)) {
      for (let i = 0; i < current.length; i++) {
        if (String(current[i]) === oldValue) {
          current[i] = parsedNew;
          return true;
        }
        if (typeof current[i] === "object" && search(current[i])) {
          return true;
        }
      }
    }
    return false;
  };

  if (search(obj)) return obj;
  return null;
}
