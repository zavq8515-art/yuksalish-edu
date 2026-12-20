export function isSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

  if (!url || !key) return false;
  if (url.includes("YOUR_PROJECT_ID")) return false;
  if (
    key.includes("SHU_YERGA_") ||
    key.includes("YOUR_SUPABASE_")
  ) {
    return false;
  }

  return url.startsWith("https://") && key.length > 20;
}
