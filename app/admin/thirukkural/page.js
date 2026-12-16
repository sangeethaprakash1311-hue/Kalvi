import { requireAdmin } from '../../../lib/auth';
import AdminShell from '../../../components/AdminShell';

export const metadata = { title: 'Thirukkural — KALVI Admin' };

export default async function AdminThirukkuralPage() {
  await requireAdmin();
  return (
    <AdminShell title="Thirukkural & Daily Quotes" eyebrow="PHASE 09 · CLASSICAL TAMIL">
      <section className="quiz-panel">
        <h2>1,330 Thirukkural &amp; Daily Educational Quotes</h2>
        <p style={{ opacity: 0.8, marginTop: '8px' }}>
          Manage verified Thirukkural couplets and schedule daily educational quotes (Asia/Kolkata timezone).
        </p>
      </section>
    </AdminShell>
  );
}
