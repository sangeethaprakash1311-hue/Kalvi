import { requireAdmin } from '../../../lib/auth';
import AdminShell from '../../../components/AdminShell';

export const metadata = { title: 'Quizzes — KALVI Admin' };

export default async function AdminQuizzesPage() {
  await requireAdmin();
  return (
    <AdminShell title="Quiz Competitions" eyebrow="PHASE 06 · QUIZ MANAGEMENT">
      <section className="quiz-panel">
        <h2>Daily, Category, Timed &amp; Competition Quizzes</h2>
        <p style={{ opacity: 0.8, marginTop: '8px' }}>
          Configure daily rotations, timed examinations, and scheduled quiz competitions with server-side scoring and protected answer keys.
        </p>
      </section>
    </AdminShell>
  );
}
