'use client';
import { useState } from 'react';
import type { Company } from '@repo/api_client';
import { Button } from '@/components/ui/button';
import { CompanyList } from '@/features/company/List';
import { CompanyAddForm } from '@/features/company/AddForm';
import { CompanyUpdateForm } from '@/features/company/UpdateForm';
import { CompanyDeleteDialog } from '@/features/company/DeleteDialog';

export default function CompaniesPage() {
  const [page, setPage] = useState(1);
  const [addOpen, setAddOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Company | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Company | null>(null);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">企業</h1>
        <Button onClick={() => setAddOpen(true)}>追加</Button>
      </div>

      <CompanyList
        page={page}
        onPageChange={setPage}
        onEdit={setEditTarget}
        onDelete={setDeleteTarget}
      />

      <CompanyAddForm open={addOpen} onClose={() => setAddOpen(false)} />
      <CompanyUpdateForm company={editTarget} onClose={() => setEditTarget(null)} />
      <CompanyDeleteDialog company={deleteTarget} onClose={() => setDeleteTarget(null)} />
    </div>
  );
}
