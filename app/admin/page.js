import Link from 'next/link';
import { requireAdmin } from '../../lib/auth';
import { createClient } from '../../lib/supabase/server';
import AdminShell from '../../components/AdminShell';

export const metadata = { title: 'Admin Overview — KALVI' };

export default async function AdminOverviewPage() {
  const ctx = await requireAdmin();
  let stats = { totalQuestions: 0, publishedQuestions: 0, draftQuestions: 0, students: 0, attempts: 0 };
  let recentLogs = [];

  if (ctx.configured && ctx.user) {
    const supabase = await createClient();
    const [
      { count: totalQ },
      { count: pubQ },
      { count: draftQ },
      { count: stud },
      { count: att },
      { data: logs },
    ] = await Promise.all([
      supabase.from('questions').select('*', { count: 'exact', head: true }),
      supabase.from('questions').select('*', { count: 'exact', head: true }).eq('status', 'published'),
      supabase.from('questions').select('*', { count: 'exact', head: true }).eq('status', 'draft'),
      supabase.from('profiles').select('*', { count: 'exact', head: true }),
      supabase.from('quiz_attempts').select('*', { count: 'exact', head: true }),
      supabase.from('audit_logs').select('id, action, target_type, created_at').order('created_at', { ascending: false }).limit(8),
    ]);
    stats = {
      totalQuestions: totalQ || 0,
      publishedQuestions: pubQ || 0,
      draftQuestions: draftQ || 0,
      students: stud || 0,
      attempts: att || 0,
    };
    recentLogs = logs || [];
  }

  return (
    <AdminShell title="Dashboard Overview" eyebrow="OWNER & ADMIN PORTAL">
      {!ctx.configured && (
        <div className="feedback" style={{ marginBottom: '20px' }}>
          <strong>Supabase not configured:</strong> Add your Supabase credentials to <code>.env.local</code> to connect live database metrics.
        </div>
      )}

      <section className="stats" style={{ marginBottom: '24px' }}>
        <div><span>Total questions</span><strong>{stats.totalQuestions}</strong></div>
        <div><span>Published</span><strong>{stats.publishedQuestions}</strong></div>
        <div><span>Drafts</span><strong>{stats.draftQuestions}</strong></div>
        <div><span>Registered users</span><strong>{stats.students}</strong></div>
        <div><span>Quiz attempts</span><strong>{stats.attempts}</strong></div>
      </section>

      <div className="feature-grid" style={{ marginBottom: '24px' }}>
        <Link href="/admin/questions" className="feature" style={{ textDecoration: 'none' }}>
          <div className="feature-icon violet">▤</div>
          <h3>Manage Questions</h3>
          <p>Create, edit, publish or archive MCQs, True/False and short-answer questions.</p>
          <span className="arrow">↗</span>
        </Link>
        <Link href="/admin/import-export" className="feature" style={{ textDecoration: 'none' }}>
          <div className="feature-icon mint">⇄</div>
          <h3>Import &amp; Export</h3>
          <p>Bulk import Excel, CSV, JSON or PDF question banks with validation.</p>
          <span className="arrow">↗</span>
        </Link>
        <Link href="/admin/books" className="feature" style={{ textDecoration: 'none' }}>
          <div className="feature-icon blue">▥</div>
          <h3>Digital Library</h3>
          <p>Upload PDFs and cover images to Supabase Storage.</p>
          <span className="arrow">↗</span>
        </Link>
        <Link href="/admin/thirukkural" className="feature" style={{ textDecoration: 'none' }}>
          <div className="feature-icon gold">❋</div>
          <h3>Thirukkural &amp; Quotes</h3>
          <p>Manage daily educational quotes and Thirukkural collection.</p>
          <span className="arrow">↗</span>
        </Link>
      </div>

      <section className="quiz-panel">
        <div className="section-line" style={{ marginBottom: '12px' }}>
          <span className="eyebrow">RECENT AUDIT ACTIVITY</span>
          <Link href="/admin/audit-logs" className="text-link">View all logs →</Link>
        </div>
        {recentLogs.length === 0 ? (
          <p style={{ opacity: 0.75 }}>No audit activity recorded yet.</p>
        ) : (
          <div style={{ display: 'grid', gap: '8px' }}>
            {recentLogs.map((log) => (
              <div key={log.id} className="section-line" style={{ padding: '8px 0', borderBottom: '1px solid rgba(0,0,0,0.06)' }}>
                <span><strong>{log.action}</strong> · {log.target_type}</span>
                <small>{new Date(log.created_at).toLocaleString()}</small>
              </div>
            ))}
          </div>
        )}
      </section>
    </AdminShell>
  );
}
