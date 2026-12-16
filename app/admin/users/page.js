import { requireAdmin } from '../../../lib/auth';
import AdminShell from '../../../components/AdminShell';

export const metadata = { title: 'Users & Roles — KALVI Admin' };

export default async function AdminUsersPage() {
  await requireAdmin();
  return (
    <AdminShell title="Users & Roles" eyebrow="PHASE 04 · ACCESS CONTROL">
      <section className="quiz-panel">
        <h2>Student &amp; Administrator Accounts</h2>
        <p style={{ opacity: 0.8, marginTop: '8px' }}>
          View registered students and manage owner/admin role assignments (owner-only privilege).
        </p>
      </section>
    </AdminShell>
  );
}
