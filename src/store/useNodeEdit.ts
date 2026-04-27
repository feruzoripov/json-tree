import { create } from "zustand";

interface EditTarget {
  nodeId: string;
  /** For object nodes */
  pairs?: [string, string][];
  /** For text nodes */
  singleValue?: string;
  nodePath?: string;
}

interface NodeEditState {
  editTarget: EditTarget | null;
  openEdit: (target: EditTarget) => void;
  closeEdit: () => void;
}

export const useNodeEdit = create<NodeEditState>()((set) => ({
  editTarget: null,
  openEdit: (target) => set({ editTarget: target }),
  closeEdit: () => set({ editTarget: null }),
}));
