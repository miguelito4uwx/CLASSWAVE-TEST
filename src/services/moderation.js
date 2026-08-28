import { supabase } from '../lib/supabaseClient'

// Fetches the automated classroom-appropriateness verdict for a track from
// your server-side moderation function. That function is responsible for
// talking to whatever licensed content-analysis provider you choose — it
// should return a score and flagged themes, and should NOT pass raw lyric
// text back to the browser. This keeps ClassWave from ever storing or
// displaying full copyrighted lyrics, while still giving students and
// teachers the "why" behind a decision.
export async function getModerationVerdict(trackId) {
  const { data, error } = await supabase.functions.invoke('moderate-track', {
    body: { trackId }
  })
  if (error) throw error
  // Expected shape: { score: 1-10, classification: 'approved'|'review'|'blocked', flaggedThemes: string[] }
  return data
}

export async function listPendingReviews(classId) {
  const { data, error } = await supabase
    .from('song_requests')
    .select(
      'id, track_title, track_artist, artwork_url, score, classification, flagged_themes, requested_by, created_at'
    )
    .eq('class_id', classId)
    .eq('classification', 'review')
    .order('created_at', { ascending: true })
  if (error) throw error
  return data ?? []
}

export async function reviewRequest(requestId, { approve, reason }) {
  const { data, error } = await supabase
    .from('song_requests')
    .update({
      classification: approve ? 'approved' : 'blocked',
      teacher_override_reason: reason ?? null,
      reviewed_at: new Date().toISOString()
    })
    .eq('id', requestId)
    .select()
    .single()
  if (error) throw error
  return data
}
