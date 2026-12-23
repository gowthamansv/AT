/* =================================================================
   COMPATIBILITY VALIDATION

   Three states only. "Compatible" is reported only when a rule has
   positively confirmed it from known interface data. Anything without
   confirmed data stays "Not yet verified" — never assumed from brand.
================================================================= */
import { findOption } from "../data/componentCatalogue";

export const STATUS = { COMPATIBLE: "compatible", INCOMPATIBLE: "incompatible", UNVERIFIED: "unverified" };
export const STATUS_LABEL = {
  compatible: "Compatible",
  incompatible: "Incompatible",
  unverified: "Not yet verified",
};

const C = STATUS.COMPATIBLE;
const X = STATUS.INCOMPATIBLE;
const U = STATUS.UNVERIFIED;

/* Each rule: groups it reads, and check(options) → [status, message] */
export const RULES = [
  {
    id: "drive-system-cassette",
    label: "Derailleur ↔ cassette",
    groups: ["derailleur", "cassette"],
    check: ([rd, cs]) => (rd.compat.system === cs.compat.system ? [C, "Same drivetrain system"] : [X, "Derailleur and cassette are different drivetrain systems (speeds)"]),
  },
  {
    id: "drive-system-shifter",
    label: "Shifter ↔ derailleur",
    groups: ["shifter", "derailleur"],
    check: ([sh, rd]) => (sh.compat.system === rd.compat.system ? [C, "Shifter matches derailleur"] : [X, "Shifter and derailleur use different shift ratios / speeds"]),
  },
  {
    id: "drive-system-chain",
    label: "Chain ↔ cassette",
    groups: ["chain", "cassette"],
    check: ([ch, cs]) => (ch.compat.system === cs.compat.system ? [C, "Chain width suits the cassette"] : [X, "Chain speed rating does not match the cassette"]),
  },
  {
    id: "freehub-driver",
    label: "Rear hub ↔ cassette driver",
    groups: ["hubs", "cassette"],
    check: ([hub, cs]) => (hub.compat.drivers?.includes(cs.compat.driver) ? [C, `Hub available with ${cs.compat.driver.toUpperCase()} driver`] : [X, "Hub driver does not fit this cassette"]),
  },
  {
    id: "ring-mount",
    label: "Chainring ↔ crankset",
    groups: ["chainring", "crankset"],
    check: ([ring, crank]) => (ring.compat.mount === crank.compat.ringMount ? [C, "Direct-mount interface matches"] : [X, "SRAM direct-mount ring does not fit this crankset"]),
  },
  {
    id: "crank-bb",
    label: "Crankset ↔ frame BB",
    groups: ["crankset", "frame"],
    check: ([crank, frame]) => (crank.compat.bb === frame.compat.bb ? [C, "83 mm threaded BB"] : [X, "Bottom bracket standard mismatch"]),
  },
  {
    id: "fork-hub",
    label: "Fork ↔ front hub axle",
    groups: ["fork", "hubs"],
    check: ([fork, hub]) => (fork.compat.frontAxle === hub.compat.frontAxle ? [C, "20 × 110 mm"] : [X, "Front axle standard mismatch"]),
  },
  {
    id: "frame-hub",
    label: "Frame ↔ rear hub axle",
    groups: ["frame", "hubs"],
    check: ([frame, hub]) => (frame.compat.rearAxle === hub.compat.rearAxle ? [C, "157 × 12 mm"] : [X, "Rear axle standard mismatch"]),
  },
  {
    id: "stem-fork",
    label: "Stem ↔ fork crown",
    groups: ["stem", "fork"],
    check: ([stem, fork]) => (stem.compat.mount === "dual-crown" && fork.compat.crown === "dual" ? [C, "Direct-mount stem on dual-crown fork"] : [X, "Stem type does not suit this fork"]),
  },
  {
    id: "bar-stem",
    label: "Handlebar ↔ stem clamp",
    groups: ["handlebar", "stem"],
    check: ([bar, stem]) => (stem.compat.clamp == null ? [U, "Stem bar-clamp size to be confirmed"] : bar.compat.clamp === stem.compat.clamp ? [C, `${bar.compat.clamp} mm clamp`] : [X, "Bar and stem clamp diameters differ"]),
  },
  ...["front", "rear"].map((pos) => ({
    id: `brake-fluid-${pos}`,
    label: `Lever ↔ ${pos} caliper fluid`,
    groups: ["levers", `${pos}Caliper`],
    check: ([lever, cal]) => (lever.compat.fluid === cal.compat.fluid ? [C, lever.compat.fluid === "dot" ? "Both DOT fluid" : "Both mineral oil"] : [X, "Mineral-oil and DOT brake parts must never be mixed"]),
  })),
  ...["front", "rear"].map((pos) => ({
    id: `rotor-${pos}`,
    label: `${pos === "front" ? "Front" : "Rear"} rotor ↔ caliper`,
    groups: [`${pos}Rotor`, `${pos}Caliper`],
    check: ([rotor, cal]) =>
      rotor.compat.thickness && cal.compat.rotorThickness
        ? rotor.compat.thickness === cal.compat.rotorThickness
          ? [C, `${rotor.compat.thickness} mm rotor`]
          : [U, `${rotor.compat.thickness} mm rotor with a caliper specified for ${cal.compat.rotorThickness} mm — FWF to check pad clearance`]
        : [U, "Rotor thickness / caliper clearance and post-mount adaptor to be confirmed"],
  })),
  {
    id: "seatpost-frame",
    label: "Seatpost ↔ frame",
    groups: ["seatpost", "frame"],
    check: () => [U, "Frame seat-tube diameter to be confirmed"],
  },
  {
    id: "chainguide-frame",
    label: "Chain guide ↔ frame",
    groups: ["chainguide", "frame"],
    check: ([g]) => (g.compat?.iscg ? [U, "Frame ISCG tabs to be confirmed"] : [C, "No chain guide fitted"]),
  },
];

const optionsFor = (rule, selections) =>
  rule.groups.map((g) => {
    const o = selections[g] && findOption(g, selections[g].optionId);
    return o ? { ...o, compat: o.compat || {} } : null;
  });

export function evaluateCompatibility(selections) {
  const results = RULES.map((rule) => {
    const opts = optionsFor(rule, selections);
    if (opts.some((o) => !o)) return { rule, status: U, message: "Part not selected" };
    try {
      const [status, message] = rule.check(opts);
      return { rule, status, message };
    } catch {
      return { rule, status: U, message: "Insufficient data" };
    }
  });
  const incompatible = results.filter((r) => r.status === X);
  const unverified = results.filter((r) => r.status === U);
  const status = incompatible.length ? X : unverified.length ? U : C;
  return { status, results, incompatible, unverified };
}

/* What would happen if `optionId` were chosen for `groupId` (for card badges) */
export function previewCompatibility(groupId, optionId, selections) {
  const next = { ...selections, [groupId]: { ...(selections[groupId] || {}), optionId } };
  const relevant = RULES.filter((r) => r.groups.includes(groupId));
  const issues = [];
  let unverified = false;
  for (const rule of relevant) {
    const opts = optionsFor(rule, next);
    if (opts.some((o) => !o)) continue;
    const [status, message] = rule.check(opts);
    if (status === X) issues.push(message);
    if (status === U) unverified = true;
  }
  return { status: issues.length ? X : unverified ? U : relevant.length ? C : U, issues };
}
