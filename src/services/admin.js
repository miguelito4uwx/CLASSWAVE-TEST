import { supabase } from '../lib/supabaseClient'

// Everything here only works for a signed-in user whose profiles.role is
// 'owner' — enforced server-side by the profiles_select_owner /
// profiles_update_owner / classes_select_owner RLS policies in
// supabase/policies.sql. A non-owner calling these just gets empty results,
// not an error, because RLS silently filters rows rather than rejecting the
// query.
//
// IMPORTANT — what this can't do: sign the owner in AS another account.
// True "switch accounts" (assuming someone else's literal session) requires
// Supabase's service_role key, which must never exist in browser code — any
// static site (GitHub Pages included) that shipped it would let anyone open
// dev tools and take over every account on the platform. What this DOES let
// an owner do: see every account and class, and change a user's role. If
// you need real session-swapping later, that has to go through a
// server-side Edge Function using admin.generateLink() with the service
// role key kept in Supabase secrets — see README.md -> "Owner account".

export async function listAllProfiles() {
  const { data, error } = await supabase
    .from('profiles')
    .select('id, full_name, email, role, created_at')
    .order('created_at', { ascending: false })
  if (error) throw error
  return data ?? []
}

export async function setUserRole(userId, role) {
  if (role !== 'student' && role !== 'teacher') {
    // Deliberately not allowed through the UI: granting/revoking 'owner'
    // requires the SQL editor, so a compromised or mistaken click in the
    // app can never mint a new owner account.
    throw new Error("Role must be 'student' or 'teacher'. Owner access is granted via SQL only.")
  }
  const { data, error } = await supabase
    .from('profiles')
    .update({ role })
    .eq('id', userId)
    .select()
    .single()
  if (error) throw error
  return data
}

export async function listAllClasses() {
  const { data, error } = await supabase
    .from('classes')
    .select('id, name, subject, class_code, teacher_id, created_at')
    .order('created_at', { ascending: false })
  if (error) throw error
  return data ?? []
}
