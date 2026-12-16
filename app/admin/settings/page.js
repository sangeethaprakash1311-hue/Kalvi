import { requireAdmin } from '../../../lib/auth';
import AdminShell from '../../../components/AdminShell';

export const metadata = { title: 'Settings — KALVI Admin' };

export default async function AdminSettingsPage() {
  await requireAdmin();
  return (
    <AdminShell title="Site Settings" eyebrow="PHASE 04 · CONFIGURATION">
      <section className="quiz-panel">
        <h2>Platform Configuration</h2>
        <p style={{ opacity: 0.8, marginTop: '8px' }}>
          Configure default theme, daily quiz size, leaderboard privacy, and maintenance mode.
        </p>
      </section>
    </AdminShell>
  );
}
