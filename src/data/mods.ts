import raw from "./mods.json";
import type { ModGroup, PatchNote } from "./types";

export interface ModsData {
  groups: ModGroup[];
  patches: PatchNote[];
}

export const modsData = raw as ModsData;
export const modGroups = modsData.groups;
export const patchNotes = modsData.patches;

export const totalModFilesCount = modGroups.reduce(
  (acc, g) => acc + g.releases.reduce((rAcc, r) => rAcc + r.items.length, 0),
  0
);

export const allModVersions = [
  ...new Set(modGroups.flatMap((g) => g.releases.map((r) => r.minecraft))),
].sort((a, b) => b.localeCompare(a, undefined, { numeric: true }));
