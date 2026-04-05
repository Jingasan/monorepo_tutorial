'use client';
import { useState } from 'react';
import type { Member } from '@repo/api_client';
import { Button } from '@/components/ui/button';
import { MemberList } from '@/features/member/List';
import { MemberAddForm } from '@/features/member/AddForm';
import { MemberUpdateForm } from '@/features/member/UpdateForm';
import { MemberDeleteDialog } from '@/features/member/DeleteDialog';

export default function MembersPage() {
  const [page, setPage] = useState(1);
  const [addOpen, setAddOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Member | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Member | null>(null);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">従業員</h1>
        <Button onClick={() => setAddOpen(true)}>追加</Button>
      </div>

      <MemberList
        page={page}
        onPageChange={setPage}
        onEdit={setEditTarget}
        onDelete={setDeleteTarget}
      />

      <MemberAddForm open={addOpen} onClose={() => setAddOpen(false)} />
      <MemberUpdateForm member={editTarget} onClose={() => setEditTarget(null)} />
      <MemberDeleteDialog member={deleteTarget} onClose={() => setDeleteTarget(null)} />
    </div>
  );
}
