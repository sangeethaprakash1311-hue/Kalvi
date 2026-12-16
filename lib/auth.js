import { redirect } from 'next/navigation';
import { createClient } from './supabase/server';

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

  const [{ data: profile }, { data: roleRows }] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', user.id).maybeSingle(),
    supabase.from('user_roles').select('role').eq('user_id', user.id),
  ]);

  const roles = (roleRows || []).map((r) => r.role);
  const isOwner = roles.includes('owner');
  const isAdmin = isOwner || roles.includes('admin');

  return {
    configured: true,
    user,
    profile,
    roles: roles.length ? roles : ['student'],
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
