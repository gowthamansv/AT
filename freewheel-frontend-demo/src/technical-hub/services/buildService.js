/* =================================================================
   BUILD SERVICE — saving, sharing and quotation requests

   Saved builds are always kept on this device. When Supabase is
   configured they are also written to `saved_builds` /
   `saved_build_components`, and quotations to `quotation_requests`
   (see supabase/migrations/*_technical_hub.sql).
================================================================= */
import { supabase, isSupabaseConfigured } from "../../lib/supabaseClient";
import { allGroups, BASE_BUILD, describeSelection, findOption } from "../data/componentCatalogue";
import { evaluateCompatibility } from "../utils/compatibility";
import { calculateBuildPrice } from "../utils/pricing";

export { isSupabaseConfigured };

export const newId = () =>
  (crypto.randomUUID?.() || `${Date.now().toString(16)}-${Math.random().toString(16).slice(2)}`);

/* Structured, manufacturer-ready description of a build */
export function buildSummary({ modelSlug, buildName, selections }) {
  const compat = evaluateCompatibility(selections);
  const price = calculateBuildPrice(selections);
  return {
    model: modelSlug,
    name: buildName,
    generatedAt: new Date().toISOString(),
    compatibility: {
      status: compat.status,
      incompatible: compat.incompatible.map((r) => ({ rule: r.rule.label, message: r.message })),
      unverified: compat.unverified.map((r) => ({ rule: r.rule.label, message: r.message })),
    },
    estimatedPrice: price.label,
    components: allGroups
      .filter((g) => selections[g.id])
      .map((g) => {
        const sel = selections[g.id];
        const o = findOption(g.id, sel.optionId);
        return {
          category: g.categoryId,
          group: g.id,
          label: g.label,
          type: g.type,
          optionId: sel.optionId,
          brand: g.type === "product" ? o?.brand : null,
          model: g.type === "product" ? o?.model : null,
          value: describeSelection(g.id, sel),
          variants: sel.variants || null,
          customColour: sel.custom || null,
        };
      }),
  };
}

export async function saveBuildRemote(build) {
  if (!isSupabaseConfigured) return { remote: false };
  const summary = buildSummary(build);
  const { error } = await supabase.from("saved_builds").upsert({
    id: build.id,
    model_slug: build.modelSlug,
    name: build.buildName,
    configuration: build.selections,
    compatibility_status: summary.compatibility.status,
  });
  if (error) return { remote: false, error: error.message };
  await supabase.from("saved_build_components").delete().eq("build_id", build.id);
  const rows = summary.components.map((c) => ({
    build_id: build.id,
    group_id: c.group,
    category_id: c.category,
    option_id: c.optionId,
    variants: c.variants,
    custom_colour: c.customColour,
  }));
  const { error: e2 } = await supabase.from("saved_build_components").insert(rows);
  return { remote: !e2, error: e2?.message };
}

export async function submitQuotation({ contact, build }) {
  const summary = buildSummary(build);
  if (!isSupabaseConfigured) return { sent: false, reason: "not-configured", summary };
  const { error } = await supabase.from("quotation_requests").insert({
    model_slug: build.modelSlug,
    build_name: build.buildName,
    configuration: build.selections,
    summary,
    customer_name: contact.name,
    email: contact.email,
    phone: contact.phone || null,
    city: contact.city || null,
    notes: contact.notes || null,
    compatibility_status: summary.compatibility.status,
  });
  return error ? { sent: false, reason: "error", error: error.message, summary } : { sent: true, summary };
}

/* ---------- share links: configuration encoded in the URL ---------- */
const toB64Url = (s) => btoa(unescape(encodeURIComponent(s))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const fromB64Url = (s) => decodeURIComponent(escape(atob(s.replace(/-/g, "+").replace(/_/g, "/"))));

/* Only the groups that differ from the base build are encoded (short links) */
export function encodeBuild(selections, name) {
  const diff = Object.fromEntries(Object.entries(selections).filter(([g, sel]) => JSON.stringify(sel) !== JSON.stringify(BASE_BUILD[g])));
  return toB64Url(JSON.stringify({ v: 2, n: name, d: diff }));
}

export function decodeBuild(param) {
  try {
    const data = JSON.parse(fromB64Url(param));
    if (data?.d) return { selections: { ...BASE_BUILD, ...data.d }, name: data.n };
    return data?.s ? { selections: data.s, name: data.n } : null;
  } catch {
    return null;
  }
}

export function shareUrl(modelSlug, selections, name) {
  return `${location.origin}/customization/${modelSlug}?build=${encodeBuild(selections, name)}`;
}

export function downloadFile(filename, content, type = "application/json") {
  const a = document.createElement("a");
  a.href = content.startsWith?.("data:") ? content : URL.createObjectURL(new Blob([content], { type }));
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
}
