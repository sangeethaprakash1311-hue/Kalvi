import { requireAdmin } from '../../../lib/auth';
import AdminShell from '../../../components/AdminShell';

export const metadata = { title: 'Questions — KALVI Admin' };

export default async function AdminQuestionsPage() {
  await requireAdmin();
  return (
    <AdminShell title="Question Bank" eyebrow="PHASE 05 · QUESTION MANAGEMENT">
      <section className="quiz-panel">
        <h2>Question Management System</h2>
        <p style={{ opacity: 0.8, marginTop: '8px' }}>
          Create, edit, preview, publish, unpublish, schedule, and archive MCQs, True/False, and Short-Answer questions in English and Tamil.
        </p>
        <p style={{ opacity: 0.75, marginTop: '12px', fontSize: '0.9rem' }}>
          Connect Supabase in <code>.env.local</code> and apply <code>supabase/migrations/0001_initial_schema.sql</code> to manage live questions.
        </p>
      </section>
    </AdminShell>
  );
}
