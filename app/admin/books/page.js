import { requireAdmin } from '../../../lib/auth';
import AdminShell from '../../../components/AdminShell';

export const metadata = { title: 'Digital Library — KALVI Admin' };

export default async function AdminBooksPage() {
  await requireAdmin();
  return (
    <AdminShell title="Digital Library" eyebrow="PHASE 08 · SUPABASE STORAGE">
      <section className="quiz-panel">
        <h2>PDF &amp; Cover Image Management</h2>
        <p style={{ opacity: 0.8, marginTop: '8px' }}>
          Upload authorized PDF books and cover images to Supabase Storage, set metadata, and toggle publication status.
        </p>
      </section>
    </AdminShell>
  );
}
