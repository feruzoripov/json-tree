import { create } from "zustand";

interface FileState {
  activeFilePath: string | null;
  saving: boolean;
  lastSavedAt: number | null;
}

interface FileActions {
  setActiveFile: (path: string | null) => void;
  saveToFile: (content: string) => Promise<boolean>;
  setSaving: (saving: boolean) => void;
}

export const useFileStore = create<FileState & FileActions>()((set, get) => ({
  activeFilePath: null,
  saving: false,
  lastSavedAt: null,

  setActiveFile: (path) => set({ activeFilePath: path, lastSavedAt: null }),

  setSaving: (saving) => set({ saving }),

  saveToFile: async (content) => {
    const { activeFilePath } = get();
    if (!activeFilePath) return false;

    set({ saving: true });
    try {
      const res = await fetch(
        `/api/file?path=${encodeURIComponent(activeFilePath)}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ content }),
        },
      );
      const data = await res.json();
      if (data.success) {
        set({ saving: false, lastSavedAt: Date.now() });
        return true;
      }
      set({ saving: false });
      return false;
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error("Failed to save file:", error);
      set({ saving: false });
      return false;
    }
  },
}));
