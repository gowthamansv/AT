/* =================================
   CUSTOMIZATION REQUEST SERVICE

   Integration point for the "Existing bicycle customization" enquiry.

   Production requirements (see supabase/migrations/*_customization_requests.sql):
   1. VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY set in the hosting environment
   2. Table   public.customization_requests  (insert-only for visitors)
   3. Storage bucket  customization-uploads  (private, insert-only for visitors)
   4. Someone at FWF notified of new rows (Supabase dashboard, a Database
      Webhook to email, or an Edge Function) — not handled by the website.
================================= */
import { supabase, isSupabaseConfigured } from "../lib/supabaseClient";

export { isSupabaseConfigured };

const BUCKET = "customization-uploads";

const safeName = (name) => name.toLowerCase().replace(/[^a-z0-9.]+/g, "-").replace(/-+/g, "-").slice(-80);
const newId = () => crypto.randomUUID?.() || `${Date.now()}-${Math.random().toString(16).slice(2)}`;

/**
 * @returns {{ ok: true, id } | { ok: false, reason: "not-configured" | "upload" | "insert", error? }}
 */
export async function submitCustomizationRequest(form, files = []) {
  if (!isSupabaseConfigured) return { ok: false, reason: "not-configured" };

  const id = newId();
  const photoPaths = [];

  for (const [i, file] of files.entries()) {
    const path = `${id}/${i + 1}-${safeName(file.name)}`;
    const { error } = await supabase.storage.from(BUCKET).upload(path, file, { contentType: file.type, upsert: false });
    if (error) return { ok: false, reason: "upload", error: error.message };
    photoPaths.push(path);
  }

  const { error } = await supabase.from("customization_requests").insert({
    id,
    customer_name: form.name.trim(),
    email: form.email.trim(),
    phone: form.phone.trim(),
    manufacturer: form.manufacturer === "Other" ? form.manufacturerOther.trim() : form.manufacturer,
    model: form.model.trim(),
    model_year: form.year || null,
    current_specs: form.currentSpecs.trim() || null,
    modification_areas: form.areas,
    desired_modifications: form.modifications.trim(),
    photo_paths: photoPaths,
    source: "website/customization",
  });
  if (error) return { ok: false, reason: "insert", error: error.message };
  return { ok: true, id };
}
