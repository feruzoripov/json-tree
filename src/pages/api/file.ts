import type { NextApiRequest, NextApiResponse } from "next";
import fs from "fs";
import path from "path";

const BASE_DIR = path.join(process.cwd(), "trial_diseases");

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  const filePath = req.query.path as string;

  if (!filePath) {
    return res.status(400).json({ error: "path query parameter is required" });
  }

  // Prevent path traversal attacks
  const resolved = path.resolve(BASE_DIR, filePath);
  if (!resolved.startsWith(BASE_DIR)) {
    return res.status(403).json({ error: "Access denied" });
  }

  if (req.method === "GET") {
    try {
      if (!fs.existsSync(resolved)) {
        return res.status(404).json({ error: "File not found" });
      }
      const content = fs.readFileSync(resolved, "utf-8");
      return res.status(200).json({ content });
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  }

  if (req.method === "PUT") {
    try {
      const { content } = req.body;
      if (typeof content !== "string") {
        return res.status(400).json({ error: "content must be a string" });
      }
      fs.writeFileSync(resolved, content, "utf-8");
      return res.status(200).json({ success: true });
    } catch (error: any) {
      return res.status(500).json({ error: error.message });
    }
  }

  return res.status(405).json({ error: "Method not allowed" });
}
