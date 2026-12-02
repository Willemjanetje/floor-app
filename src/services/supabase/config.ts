/** True when both public Supabase values are present. Missing values keep the app local. */
export function hasSupabaseConfig(url: string | undefined, anonKey: string | undefined): boolean {
  return Boolean(url?.trim() && anonKey?.trim());
}
