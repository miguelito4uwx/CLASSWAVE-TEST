import { supabase } from '../lib/supabaseClient'

// Classes a student has joined, or a teacher owns — RLS on the `classes` and
// `class_members` tables decides which rows actually come back.
export async function listMyClasses() {
  const { data, error } = await supabase
    .from('class_members')
    .select('role, classes ( id, name, subject, class_code, banner_color, banner_emoji, created_at )')
    .order('created_at', { ascending: false })
  if (error) throw error
  return data ?? []
}

export async function getClass(classId) {
  const { data, error } = await supabase
    .from('classes')
    .select('id, name, subject, class_code, teacher_id, banner_color, banner_emoji, created_at')
    .eq('id', classId)
    .single()
  if (error) throw error
  return data
}

export async function createClass({ name, subject, bannerColor, bannerEmoji }) {
  const classCode = generateClassCode()
  const { data, error } = await supabase
    .from('classes')
    .insert({
      name,
      subject,
      class_code: classCode,
      ...(bannerColor ? { banner_color: bannerColor } : {}),
      ...(bannerEmoji ? { banner_emoji: bannerEmoji } : {})
    })
    .select()
    .single()
  if (error) throw error
  return data
}

// Teacher-only (enforced by the classes_update_owner RLS policy): change the
// classroom banner shown on the class card and class detail header.
export async function updateClassBanner(classId, { bannerColor, bannerEmoji }) {
  const { data, error } = await supabase
    .from('classes')
    .update({ banner_color: bannerColor, banner_emoji: bannerEmoji })
    .eq('id', classId)
    .select()
    .single()
  if (error) throw error
  return data
}

export async function joinClassByCode(classCode) {
  const { data, error } = await supabase.rpc('join_class_by_code', {
    p_class_code: classCode.trim().toUpperCase()
  })
  if (error) throw error
  return data
}

function generateClassCode() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789' // no O/0/I/1 ambiguity
  let code = ''
  for (let i = 0; i < 6; i++) {
    code += alphabet[Math.floor(Math.random() * alphabet.length)]
  }
  return code
}
