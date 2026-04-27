import { create } from "zustand";

export interface Version {
  id: number;
  json: string;
  timestamp: number;
  label: string;
}

interface VersionState {
  versions: Version[];
  currentVersionId: number | null;
  nextId: number;
}

interface VersionActions {
  saveVersion: (json: string, label?: string) => void;
  restoreVersion: (id: number) => void;
  getCurrentVersion: () => Version | null;
  clearVersions: () => void;
}

export const useVersion = create<VersionState & VersionActions>()(
  (set, get) => ({
    versions: [],
    currentVersionId: null,
    nextId: 1,

    saveVersion: (json, label) => {
      const { nextId, versions } = get();
      const version: Version = {
        id: nextId,
        json,
        timestamp: Date.now(),
        label: label ?? `v${nextId}`,
      };
      set({
        versions: [...versions, version],
        currentVersionId: nextId,
        nextId: nextId + 1,
      });
    },

    restoreVersion: (id) => {
      const version = get().versions.find((v) => v.id === id);
      if (!version) return;
      set({ currentVersionId: id });
    },

    getCurrentVersion: () => {
      const { versions, currentVersionId } = get();
      return versions.find((v) => v.id === currentVersionId) ?? null;
    },

    clearVersions: () =>
      set({ versions: [], currentVersionId: null, nextId: 1 }),
  }),
);
