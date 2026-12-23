import { redirect } from 'next/navigation';
import { createClient as createSupabaseAdmin } from '@supabase/supabase-js';
import { createClient } from './supabase/server';

const ROLE_PRIORITY = { owner: 0, admin: 1, student: 2 };

export function resolveRoles(roleRows) {
  const roles = (roleRows || [])
    .map((r) => String(r?.role || '').trim().toLowerCase())
    .filter(Boolean)
    .sort((a, b) => (ROLE_PRIORITY[a] ?? 9) - (ROLE_PRIORITY[b] ?? 9));
  const isOwner = roles.includes('owner');
  const isAdmin = isOwner || roles.includes('admin');
  return {
    roles: roles.length ? roles : ['student'],
    isOwner,
    isAdmin,
  };
}
export async function getSessionContext() {
  const supabase = await createClient();
  if (!supabase) {
    return { configured: false, user: null, profile: null, roles: ['student'], isAdmin: false, isOwner: false };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { configured: true, user: null, profile: null, roles: [], isAdmin: false, isOwner: false };
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() || '';
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() || '';
  const hasServiceKey = Boolean(supabaseUrl && serviceRoleKey);
  const roleClient = hasServiceKey
    ? createSupabaseAdmin(supabaseUrl, serviceRoleKey, {
        auth: { persistSession: false, autoRefreshToken: false },
      })
    : supabase;

  let [{ data: profile }, { data: roleRows, error: roleError }] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', user.id).maybeSingle(),
    roleClient.from('user_roles').select('role').eq('user_id', user.id),
  ]);

  if (roleError || !roleRows?.length) {
    if (roleError) {
      console.error('[KALVI Auth] service-role user_roles query error:', roleError.message);
    }
    if (roleClient !== supabase) {
      const fallback = await supabase.from('user_roles').select('role').eq('user_id', user.id);
      if (fallback.error) {
        console.error('[KALVI Auth] fallback user_roles query error:', fallback.error.message);
      }
      if (!fallback.error && fallback.data?.length) {
        roleRows = fallback.data;
      }
    }
  }

  const { roles, isOwner, isAdmin } = resolveRoles(roleRows);
  console.info('[KALVI Auth] resolved', {
    hasServiceKey,
    rowCount: roleRows?.length ?? 0,
    roles,
    isOwner,
    isAdmin,
  });

  return {
    configured: true,
    user,
    profile,
    roles,
    isAdmin,
    isOwner,
  };
}

export async function requireStudent() {
  const ctx = await getSessionContext();
  if (!ctx.configured) {
    return ctx;
  }
  if (!ctx.user) {
    redirect('/login');
  }
  return ctx;
}

export async function requireAdmin() {
  const ctx = await getSessionContext();
  if (!ctx.configured) {
    return ctx;
  }
  if (!ctx.user) {
    redirect('/owner');
  }
  if (!ctx.isAdmin) {
    redirect('/dashboard?error=unauthorized');
  }
  return ctx;
}
