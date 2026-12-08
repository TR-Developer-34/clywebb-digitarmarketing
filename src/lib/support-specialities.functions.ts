import { createServerFn } from '@tanstack/react-start';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { validSupportCategory } from '@/lib/support-categories';
export const listSupportSpecialities = createServerFn({ method: 'GET' })
.middleware([requireSupabaseAuth]).handler(async ({ context }) => {
 const { data: admin } = await context.supabase.rpc('has_role', { _user_id: context.userId, _role: 'admin' });
 const { data: mod } = await context.supabase.rpc('has_role', { _user_id: context.userId, _role: 'moderator' });
 if (!admin && !mod) throw new Error('Yetkiniz yok.');
 const { data: assignments, error } = await context.supabase.from('moderator_support_assignments').select('moderator_id, category');
 if (error) throw new Error('Görevler alınamadı.');
 if (!admin) return { admin: false, members: [{ id: context.userId, name: 'Destek alanım', category: assignments?.[0]?.category ?? null }] };
 const { data: roles, error: roleError } = await context.supabase.from('user_roles').select('user_id').eq('role','moderator');
 if (roleError) throw new Error('Moderatörler alınamadı.');
 const ids = (roles ?? []).map(r => r.user_id);
 const { data: profiles } = ids.length ? await context.supabase.from('profiles').select('id, full_name').in('id',ids) : { data: [] };
 return { admin: true, members: ids.map(id => ({ id, name: profiles?.find(p => p.id===id)?.full_name ?? id.slice(0,8), category: assignments?.find(a => a.moderator_id===id)?.category ?? null })) };
});
export const assignSupportSpeciality = createServerFn({ method: 'POST' })
.middleware([requireSupabaseAuth]).inputValidator((input: { moderatorId: string; category: string }) => {
 if (!input?.moderatorId || !validSupportCategory(input.category)) throw new Error('Geçersiz destek alanı.');
 return input;
}).handler(async ({ data, context }) => {
 const { data: admin } = await context.supabase.rpc('has_role', { _user_id: context.userId, _role: 'admin' });
 if (!admin) throw new Error('Yalnızca admin destek alanı atayabilir.');
 const { error } = await context.supabase.from('moderator_support_assignments').upsert({ moderator_id: data.moderatorId, category: data.category, updated_at: new Date().toISOString() });
 if (error) throw new Error('Görev atanamadı.');
 return { ok: true };
});
