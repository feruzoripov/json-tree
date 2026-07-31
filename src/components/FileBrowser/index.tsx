import { useEffect, useState } from "react";
import { FileTreeNode } from "./FileTreeNode";
import { useFileStore } from "@/store/useFile";

export interface FileNode {
  name: string;
  path: string;
  type: "file" | "directory";
  children?: FileNode[];
}

export default function FileBrowser() {
  const [tree, setTree] = useState<FileNode[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const activeFilePath = useFileStore((s) => s.activeFilePath);

  useEffect(() => {
    fetchTree();
  }, []);

  const fetchTree = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/files");
      if (!res.ok) throw new Error("Failed to load files");
      const data: FileNode[] = await res.json();
      setTree(data);
      setError(null);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-full flex-col overflow-hidden">
      <div className="flex items-center justify-between border-b border-zinc-200 px-3 py-2 dark:border-zinc-700">
        <span className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
          Trial Diseases
        </span>
      </div>
      <div className="flex-1 overflow-y-auto py-1 text-xs">
        {loading && (
          <p className="px-3 py-4 text-center text-gray-400">Loading...</p>
        )}
        {error && <p className="px-3 py-4 text-center text-red-400">{error}</p>}
        {!loading &&
          !error &&
          tree.map((node) => (
            <FileTreeNode
              key={node.path}
              node={node}
              depth={0}
              activeFilePath={activeFilePath}
            />
          ))}
      </div>
    </div>
  );
}
