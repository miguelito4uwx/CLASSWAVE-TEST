import { supabase } from '../lib/supabaseClient'
import { getModerationVerdict } from './moderation'

export async function submitSongRequest({ classId, track }) {
  // Ask the server-side moderation function for a verdict before the
  // request ever appears in a class playlist or queue.
  const verdict = await getModerationVerdict(track.id)

  const { data, error } = await supabase
    .from('song_requests')
    .insert({
      class_id: classId,
      track_id: track.id,
      track_title: track.title,
      track_artist: track.artist,
      artwork_url: track.artworkUrl,
      score: verdict.score,
      classification: verdict.classification,
      flagged_themes: verdict.flaggedThemes ?? []
    })
    .select()
    .single()
  if (error) throw error
  return data
}

export async function listClassRequests(classId) {
  const { data, error } = await supabase
    .from('song_requests')
    .select(
      'id, track_title, track_artist, artwork_url, score, classification, flagged_themes, created_at'
    )
    .eq('class_id', classId)
    .order('created_at', { ascending: false })
  if (error) throw error
  return data ?? []
}

export async function listMyRequests() {
  const { data, error } = await supabase
    .from('song_requests')
    .select(
      'id, class_id, track_title, track_artist, artwork_url, score, classification, created_at'
    )
    .order('created_at', { ascending: false })
  if (error) throw error
  return data ?? []
}
