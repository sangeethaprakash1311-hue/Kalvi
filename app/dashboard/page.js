import Link from 'next/link';
import { requireStudent } from '../../lib/auth';
import { createClient } from '../../lib/supabase/server';
import SignOutButton from '../../components/SignOutButton';

export const metadata = { title: 'Student Dashboard — KALVI' };

export default async function DashboardPage() {
  const ctx = await requireStudent();
  let attempts = [];
  let bookmarkCount = 0;

  if (ctx.configured && ctx.user) {
    const supabase = await createClient();
    const [{ data: att }, { count }] = await Promise.all([
      supabase
        .from('quiz_attempts')
        .select('id, quiz_type, total_questions, correct_count, accuracy_percent, submitted_at')
        .eq('user_id', ctx.user.id)
        .order('submitted_at', { ascending: false })
        .limit(10),
      supabase
        .from('bookmarks')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', ctx.user.id),
    ]);
    attempts = att || [];
    bookmarkCount = count || 0;
  }

  return (
    <div className="shell antialiased" data-theme={ctx.profile?.preferred_theme || 'sage'} style={{ minHeight: '100vh', padding: '32px' }}>
      <main className="main" style={{ maxWidth: '960px', margin: '0 auto' }}>
        <header className="topbar">
          <div>
            <span className="eyebrow">STUDENT DASHBOARD</span>
            <h1>Welcome, {ctx.profile?.full_name || ctx.user?.email || 'Learner'}</h1>
          </div>
          <div className="header-actions" style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
            <Link href="/" className="chip">← Learning Workspace</Link>
            {ctx.isAdmin && <Link href="/admin" className="primary">Admin Portal</Link>}
            {ctx.user && <SignOutButton />}
          </div>
        </header>

        {!ctx.configured && (
          <div className="feedback" style={{ marginBottom: '20px' }}>
            <strong>Preview Mode:</strong> Supabase environment variables are not configured yet. Add them to <code>.env.local</code> to enable live student accounts.
          </div>
        )}

        <section className="stats" style={{ marginBottom: '24px' }}>
          <div><span>Quizzes completed</span><strong>{attempts.length}</strong></div>
          <div><span>Saved bookmarks</span><strong>{bookmarkCount}</strong></div>
          <div><span>Role</span><strong style={{ textTransform: 'capitalize' }}>{ctx.roles[0] || 'student'}</strong></div>
        </section>

        <section className="quiz-panel">
          <div className="section-line" style={{ marginBottom: '12px' }}>
            <span className="eyebrow">RECENT QUIZ ATTEMPTS</span>
            <Link href="/" className="text-link">Take today&apos;s quiz →</Link>
          </div>
          {attempts.length === 0 ? (
            <p style={{ opacity: 0.75 }}>No quiz attempts recorded yet. Start a daily quiz from the learning workspace!</p>
          ) : (
            <div style={{ display: 'grid', gap: '10px' }}>
              {attempts.map((a) => (
                <div key={a.id} className="section-line" style={{ padding: '10px 0', borderBottom: '1px solid rgba(0,0,0,0.08)' }}>
                  <span><strong style={{ textTransform: 'capitalize' }}>{a.quiz_type}</strong> · {a.correct_count}/{a.total_questions}</span>
                  <span>{a.accuracy_percent}%</span>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
