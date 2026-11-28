// Optional cloud accounts via Supabase. Leave empty to run in local-only mode.
// The anon key is public by design (row-level security protects the data) - never put a service_role key here.
export default {
  supabaseUrl: "",
  supabaseAnonKey: "",
};
