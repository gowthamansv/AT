/* =================================
   MANUFACTURING ENQUIRY SERVICE

   Integration point for "Request a manufacturing quote".

   Production requirements (supabase/migrations/*_manufacturing_enquiries.sql):
   1. VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in the hosting environment
   2. Table   public.manufacturing_enquiries   (insert-only for visitors)
   3. Storage bucket  manufacturing-uploads   (private, insert-only for visitors)
   4. A way for FWF to be notified of new enquiries (dashboard / webhook)
================================= */
import { supabase, isSupabaseConfigured } from "../lib/supabaseClient";

export { isSupabaseConfigured };

const BUCKET = "manufacturing-uploads";
const safeName = (name) => name.toLowerCase().replace(/[^a-z0-9.]+/g, "-").replace(/-+/g, "-").slice(-80);
const newId = () => crypto.randomUUID?.() || `${Date.now()}-${Math.random().toString(16).slice(2)}`;

/**
 * @returns {{ ok: true, id } | { ok: false, reason: "not-configured" | "upload" | "insert", error? }}
 */
export async function submitManufacturingEnquiry(form, files = []) {
  if (!isSupabaseConfigured) return { ok: false, reason: "not-configured" };

  const id = newId();
  const filePaths = [];
  for (const [i, file] of files.entries()) {
    const path = `${id}/${i + 1}-${safeName(file.name)}`;
    const { error } = await supabase.storage.from(BUCKET).upload(path, file, { contentType: file.type || "application/octet-stream", upsert: false });
    if (error) return { ok: false, reason: "upload", error: error.message };
    filePaths.push(path);
  }

  const { error } = await supabase.from("manufacturing_enquiries").insert({
    id,
    full_name: form.name.trim(),
    email: form.email.trim(),
    phone: form.phone.trim(),
    product_name: form.product.trim(),
    material_preference: form.material || null,
    quantity: form.quantity ? Number(form.quantity) : null,
    project_description: form.description.trim(),
    attachment_paths: filePaths,
    source: "website/manufacturing",
  });
  if (error) return { ok: false, reason: "insert", error: error.message };
  return { ok: true, id };
}
