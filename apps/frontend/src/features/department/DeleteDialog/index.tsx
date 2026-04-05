'use client';
import { useQueryClient } from '@tanstack/react-query';
import { usePostDepartmentsDelete } from '@repo/api-client';
import type { Department } from '@repo/api-client';
import { toast } from 'sonner';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

interface DepartmentDeleteDialogProps {
  department: Department | null;
  onClose: () => void;
}

export function DepartmentDeleteDialog({ department, onClose }: DepartmentDeleteDialogProps) {
  const queryClient = useQueryClient();
  const { mutateAsync } = usePostDepartmentsDelete();

  const handleDelete = async () => {
    if (!department) return;
    try {
      await mutateAsync({ data: { id: department.id } });
      toast.success('部門を削除しました');
      queryClient.invalidateQueries({ queryKey: ['departments'] });
      onClose();
    } catch (e: unknown) {
      const message =
        e instanceof Error ? e.message : '削除に失敗しました（従業員が存在する場合は削除できません）';
      toast.error(message);
      onClose();
    }
  };

  return (
    <AlertDialog open={!!department} onOpenChange={(v) => { if (!v) onClose(); }}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>部門を削除しますか？</AlertDialogTitle>
          <AlertDialogDescription>
            「{department?.name}」を削除します。従業員が存在する場合は削除できません。
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={onClose}>キャンセル</AlertDialogCancel>
          <AlertDialogAction onClick={handleDelete}>削除</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
