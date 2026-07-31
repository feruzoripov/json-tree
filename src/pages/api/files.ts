import type { NextApiRequest, NextApiResponse } from "next";
import fs from "fs";
import path from "path";

const BASE_DIR = path.join(process.cwd(), "trial_diseases");

export interface FileNode {
  name: string;
  path: string; // relative to trial_diseases
  type: "file" | "directory";
  children?: FileNode[];
}

function buildTree(dirPath: string, relativePath: string = ""): FileNode[] {
  const entries = fs.readdirSync(dirPath, { withFileTypes: true });
  const nodes: FileNode[] = [];

  for (const entry of entries) {
    if (entry.name.startsWith(".")) continue; // skip hidden files

    const entryRelPath = relativePath
      ? `${relativePath}/${entry.name}`
      : entry.name;

    if (entry.isDirectory()) {
      nodes.push({
        name: entry.name,
        path: entryRelPath,
        type: "directory",
        children: buildTree(path.join(dirPath, entry.name), entryRelPath),
      });
    } else if (entry.name.endsWith(".json")) {
      nodes.push({
        name: entry.name,
        path: entryRelPath,
        type: "file",
      });
    }
  }

  // Sort: directories first, then files alphabetically
  nodes.sort((a, b) => {
    if (a.type !== b.type) return a.type === "directory" ? -1 : 1;
    return a.name.localeCompare(b.name);
  });

  return nodes;
}

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === "GET") {
    try {
      if (!fs.existsSync(BASE_DIR)) {
        return res
          .status(404)
          .json({ error: "trial_diseases directory not found" });
      }
      const tree = buildTree(BASE_DIR);
      return res.status(200).json(tree);
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  }

  return res.status(405).json({ error: "Method not allowed" });
}
