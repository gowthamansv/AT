import { create } from "zustand";
import { persist } from "zustand/middleware";
import { BASE_BUILD, defaultVariants, describeSelection, findOption, groupById } from "../data/componentCatalogue";

/* =================================================================
   CONFIGURATOR STATE (Zustand)

   One store drives the 3D assembly, the part strip, the paint panel,
   the summary and saving — so they can never disagree.

   selections: { [groupId]: { optionId, variants?, custom? } }
   History:    past / future snapshots → undo / redo
   changeLog:  human-readable component-selection history
================================================================= */

const HISTORY_LIMIT = 60;
const DEFAULT_NAME = "MY SUPREME DH";

/* Fill gaps / drop invalid entries so the bike is always complete */
export function normalizeSelections(sel = {}) {
  const out = {};
  for (const [groupId, base] of Object.entries(BASE_BUILD)) {
    const s = sel[groupId];
    out[groupId] = s && findOption(groupId, s.optionId) ? s : base;
  }
  return out;
}

const clone = (o) => JSON.parse(JSON.stringify(o));

export const useConfigurator = create(
  persist(
    (set, get) => {
      /* Apply a change: push undo snapshot, clear redo, log it */
      const commit = (nextSelections, log) => {
        const { selections, past, changeLog } = get();
        const last = changeLog[0];
        const coalesce = log?.coalesceKey && last?.coalesceKey === log.coalesceKey && Date.now() - last.at < 1200;
        set({
          selections: nextSelections,
          past: coalesce ? past : [...past, selections].slice(-HISTORY_LIMIT),
          future: [],
          compare: false,
          changeLog: log
            ? coalesce
              ? [{ ...log, from: last.from, at: Date.now() }, ...changeLog.slice(1)]
              : [{ ...log, at: Date.now() }, ...changeLog].slice(0, 100)
            : changeLog,
        });
      };

      const logEntry = (groupId, before, after, coalesceKey) => ({
        groupId,
        label: groupById[groupId]?.label,
        from: describeSelection(groupId, before),
        to: describeSelection(groupId, after),
        coalesceKey,
      });

      return {
        modelSlug: null,
        buildName: DEFAULT_NAME,
        selections: clone(BASE_BUILD),
        past: [],
        future: [],
        changeLog: [],
        savedBuilds: [],

        // UI (not persisted)
        panel: null, // "parts" | "paint" | null
        activeCategory: null,
        activeGroup: null,
        brandFilter: "all",
        spec: null, // { groupId, optionId }
        drawer: null, // "summary" | "save" | "quote" | "share"
        compare: false,
        studio: "dark",
        turntable: false,
        cameraCommand: null,
        captureFn: null,

        /* ---------- model / build lifecycle ---------- */
        initModel: (slug, sharedSelections) => {
          const s = get();
          if (sharedSelections) {
            set({ modelSlug: slug, selections: normalizeSelections(sharedSelections), past: [], future: [], changeLog: [] });
          } else if (s.modelSlug !== slug) {
            set({ modelSlug: slug, selections: clone(BASE_BUILD), past: [], future: [], changeLog: [], buildName: DEFAULT_NAME });
          } else {
            set({ selections: normalizeSelections(s.selections) });
          }
        },

        /* ---------- configuration changes ---------- */
        select: (groupId, optionId) => {
          const { selections } = get();
          const option = findOption(groupId, optionId);
          if (!option || selections[groupId]?.optionId === optionId) return;
          const before = selections[groupId];
          const prevVariants = before?.variants || {};
          // keep compatible variant values (e.g. wheel size) when swapping products
          const variants = defaultVariants(option);
          for (const v of option.variants || []) if (v.values.includes(prevVariants[v.key])) variants[v.key] = prevVariants[v.key];
          const after = { optionId, ...(Object.keys(variants).length ? { variants } : {}), ...(optionId === "custom" ? { custom: before?.custom || "#e10600" } : {}) };
          commit({ ...selections, [groupId]: after }, logEntry(groupId, before, after));
        },

        setVariant: (groupId, key, value) => {
          const { selections } = get();
          const before = selections[groupId];
          if (!before || before.variants?.[key] === value) return;
          const after = { ...before, variants: { ...before.variants, [key]: value } };
          commit({ ...selections, [groupId]: after }, logEntry(groupId, before, after));
        },

        setCustomColour: (groupId, hex) => {
          const { selections } = get();
          const before = selections[groupId];
          const after = { optionId: "custom", custom: hex };
          commit({ ...selections, [groupId]: after }, logEntry(groupId, before, after, `custom-${groupId}`));
        },

        undo: () => {
          const { past, future, selections } = get();
          if (!past.length) return;
          set({ selections: past[past.length - 1], past: past.slice(0, -1), future: [selections, ...future], compare: false });
        },
        redo: () => {
          const { past, future, selections } = get();
          if (!future.length) return;
          set({ selections: future[0], future: future.slice(1), past: [...past, selections], compare: false });
        },
        resetToBase: () => {
          const { selections } = get();
          commit(clone(BASE_BUILD), { groupId: null, label: "Build", from: "Custom", to: "Reset to base build" });
          set({ buildName: DEFAULT_NAME });
          return selections;
        },
        loadSelections: (sel, name) => {
          commit(normalizeSelections(sel), { groupId: null, label: "Build", from: "—", to: `Loaded “${name}”` });
          if (name) set({ buildName: name });
        },

        setBuildName: (name) => set({ buildName: name.slice(0, 40) }),

        /* ---------- saved builds (this device; Supabase handled by services) ---------- */
        upsertSavedBuild: (build) =>
          set((s) => ({ savedBuilds: [build, ...s.savedBuilds.filter((b) => b.id !== build.id)].slice(0, 30) })),
        deleteSavedBuild: (id) => set((s) => ({ savedBuilds: s.savedBuilds.filter((b) => b.id !== id) })),

        /* ---------- UI ---------- */
        openPanel: (panel) => set((s) => ({ panel: s.panel === panel ? null : panel, spec: null })),
        openCategory: (categoryId, groupId = null) => set({ panel: "parts", activeCategory: categoryId, activeGroup: groupId, brandFilter: "all", spec: null }),
        closeCategory: () => set({ activeCategory: null, activeGroup: null, spec: null }),
        setActiveGroup: (groupId) => set({ activeGroup: groupId, brandFilter: "all" }),
        setBrandFilter: (brand) => set({ brandFilter: brand }),
        openSpec: (groupId, optionId) => set({ spec: { groupId, optionId } }),
        closeSpec: () => set({ spec: null }),
        openDrawer: (drawer) => set((s) => ({ drawer: s.drawer === drawer ? null : drawer })),
        closeDrawer: () => set({ drawer: null }),
        toggleCompare: () => set((s) => ({ compare: !s.compare })),
        toggleStudio: () => set((s) => ({ studio: s.studio === "dark" ? "light" : "dark" })),
        toggleTurntable: () => set((s) => ({ turntable: !s.turntable })),
        camera: (cmd) => set({ cameraCommand: { ...cmd, id: Date.now() + Math.random() } }),
        setCaptureFn: (fn) => set({ captureFn: fn }),
      };
    },
    {
      name: "fwf-technical-hub-v2",
      version: 2,
      partialize: (s) => ({
        modelSlug: s.modelSlug,
        buildName: s.buildName,
        selections: s.selections,
        changeLog: s.changeLog.slice(0, 40),
        savedBuilds: s.savedBuilds,
        studio: s.studio,
      }),
      merge: (persisted, current) => ({
        ...current,
        ...persisted,
        selections: normalizeSelections(persisted?.selections),
      }),
    }
  )
);

/* Number of groups that differ from the base build */
export const countChanges = (selections) =>
  Object.keys(BASE_BUILD).filter((g) => JSON.stringify(selections[g]) !== JSON.stringify(BASE_BUILD[g])).length;
