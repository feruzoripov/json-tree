import { FC, useState } from "react";
import { FileNode } from "./index";
import { classNames } from "@/utility/classNames";
import { useApp } from "@/store/useApp";
import { useFileStore } from "@/store/useFile";
import { useVersion } from "@/store/useVersion";

interface FileTreeNodeProps {
  node: FileNode;
  depth: number;
  activeFilePath: string | null;
}

export const FileTreeNode: FC<FileTreeNodeProps> = ({
  node,
  depth,
  activeFilePath,
}) => {
  const [expanded, setExpanded] = useState(depth < 1);
  const setContents = useApp((s) => s.setContents);
  const setActiveFile = useFileStore((s) => s.setActiveFile);
  const clearVersions = useVersion((s) => s.clearVersions);
  const saveVersion = useVersion((s) => s.saveVersion);

  const isDir = node.type === "directory";
  const isActive = node.path === activeFilePath;

  const handleClick = async () => {
    if (isDir) {
      setExpanded(!expanded);
      return;
    }

    // Load file content
    try {
      const res = await fetch(
        `/api/file?path=${encodeURIComponent(node.path)}`,
      );
      if (!res.ok) throw new Error("Failed to load file");
      const { content } = await res.json();

      setActiveFile(node.path);
      clearVersions();
      saveVersion(content, "Initial");
      setContents({ contents: content, hasChanges: false });
    } catch (e) {
      // eslint-disable-next-line no-console
      console.error("Failed to load file:", e);
    }
  };

  // Extract a shorter display name from the file
  const displayName = isDir
    ? formatDirName(node.name)
    : formatFileName(node.name);

  return (
    <div>
      <div
        className={classNames(
          "flex cursor-pointer items-center gap-1.5 rounded-sm px-1 py-[4px]",
          isActive
            ? "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300"
            : "text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-zinc-700/50",
        )}
        style={{ paddingLeft: `${depth * 14 + 6}px` }}
        onClick={handleClick}
        title={node.name}
      >
        {/* Chevron for directories */}
        <span className="flex h-3 w-3 flex-shrink-0 items-center justify-center">
          {isDir ? (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 16 16"
              fill="currentColor"
              className={classNames(
                "h-3 w-3 transition-transform duration-150",
                expanded ? "rotate-90" : "",
              )}
            >
              <path d="M6 3l5 5-5 5V3z" />
            </svg>
          ) : (
            <span className="h-3 w-3" />
          )}
        </span>

        {/* Icon */}
        <span className="flex-shrink-0">
          {isDir ? (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 20 20"
              fill="currentColor"
              className="h-3.5 w-3.5 text-yellow-500"
            >
              <path d="M3.75 3A1.75 1.75 0 002 4.75v3.26a3.235 3.235 0 011.75-.51h12.5c.644 0 1.245.188 1.75.51V6.75A1.75 1.75 0 0016.25 5h-4.836a.25.25 0 01-.177-.073L9.823 3.513A1.75 1.75 0 008.586 3H3.75zM3.75 9A1.75 1.75 0 002 10.75v4.5c0 .966.784 1.75 1.75 1.75h12.5A1.75 1.75 0 0018 15.25v-4.5A1.75 1.75 0 0016.25 9H3.75z" />
            </svg>
          ) : (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 20 20"
              fill="currentColor"
              className="h-3.5 w-3.5 text-blue-400"
            >
              <path d="M3 3.5A1.5 1.5 0 014.5 2h6.879a1.5 1.5 0 011.06.44l4.122 4.12A1.5 1.5 0 0117 7.622V16.5a1.5 1.5 0 01-1.5 1.5h-11A1.5 1.5 0 013 16.5v-13z" />
            </svg>
          )}
        </span>

        {/* Name */}
        <span className="truncate">{displayName}</span>
      </div>

      {/* Children */}
      {isDir && expanded && node.children && (
        <div>
          {node.children.map((child) => (
            <FileTreeNode
              key={child.path}
              node={child}
              depth={depth + 1}
              activeFilePath={activeFilePath}
            />
          ))}
        </div>
      )}
    </div>
  );
};

/** Make folder names more readable */
function formatDirName(name: string): string {
  return name.replace(/_diseases$/, "").replace(/_/g, " ");
}

/** Extract the disease name from the long filename */
function formatFileName(name: string): string {
  // Pattern: disease_name_DATE_TIME_version_model_profile_blind.json
  const match = name.match(/^(.+?)_\d{4}-\d{2}-\d{2}_/);
  if (match) {
    return match[1].replace(/_/g, " ");
  }
  return name.replace(/\.json$/, "").replace(/_/g, " ");
}
