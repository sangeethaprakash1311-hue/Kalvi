import { requireAdmin } from '../../../lib/auth';
import AdminShell from '../../../components/AdminShell';

export const metadata = { title: 'Import & Export — KALVI Admin' };

export default async function AdminImportExportPage() {
  await requireAdmin();
  return (
    <AdminShell title="Import & Export" eyebrow="PHASE 07 · BULK DATA">
      <section className="quiz-panel">
        <h2>Excel, CSV, JSON &amp; PDF Question Import / Export</h2>
        <p style={{ opacity: 0.8, marginTop: '8px' }}>
          Import questions with Unicode/Tamil support, duplicate detection, row-level validation, and draft-by-default safety. Export banks with formula-injection protection.
        </p>
      </section>
    </AdminShell>
  );
}
