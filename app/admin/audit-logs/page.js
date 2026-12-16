import { requireAdmin } from '../../../lib/auth';
import AdminShell from '../../../components/AdminShell';

export const metadata = { title: 'Audit Logs — KALVI Admin' };

export default async function AdminAuditLogsPage() {
  await requireAdmin();
  return (
    <AdminShell title="Audit Logs" eyebrow="PHASE 04 · SECURITY">
      <section className="quiz-panel">
        <h2>Administrative Action History</h2>
        <p style={{ opacity: 0.8, marginTop: '8px' }}>
          Immutable log of question publications, imports, role changes, and library uploads.
        </p>
      </section>
    </AdminShell>
  );
}
