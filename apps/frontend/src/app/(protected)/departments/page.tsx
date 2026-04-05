'use client';
import { useState } from 'react';
import type { Department } from '@repo/api-client';
import { Button } from '@/components/ui/button';
import { DepartmentList } from '@/features/department/List';
import { DepartmentAddForm } from '@/features/department/AddForm';
import { DepartmentUpdateForm } from '@/features/department/UpdateForm';
import { DepartmentDeleteDialog } from '@/features/department/DeleteDialog';

export default function DepartmentsPage() {
  const [page, setPage] = useState(1);
  const [addOpen, setAddOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Department | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Department | null>(null);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">部門</h1>
        <Button onClick={() => setAddOpen(true)}>追加</Button>
      </div>

      <DepartmentList
        page={page}
        onPageChange={setPage}
        onEdit={setEditTarget}
        onDelete={setDeleteTarget}
      />

      <DepartmentAddForm open={addOpen} onClose={() => setAddOpen(false)} />
      <DepartmentUpdateForm department={editTarget} onClose={() => setEditTarget(null)} />
      <DepartmentDeleteDialog department={deleteTarget} onClose={() => setDeleteTarget(null)} />
    </div>
  );
}
