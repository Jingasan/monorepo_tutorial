'use client';
import { useQueryClient } from '@tanstack/react-query';
import { usePostCompaniesDelete } from '@repo/api_client';
import type { Company } from '@repo/api_client';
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

interface CompanyDeleteDialogProps {
  company: Company | null;
  onClose: () => void;
}

export function CompanyDeleteDialog({ company, onClose }: CompanyDeleteDialogProps) {
  const queryClient = useQueryClient();
  const { mutateAsync } = usePostCompaniesDelete();

  const handleDelete = async () => {
    if (!company) return;
    try {
      await mutateAsync({ data: { id: company.id } });
      toast.success('企業を削除しました');
      queryClient.invalidateQueries({ queryKey: ['companies'] });
      onClose();
    } catch (e: unknown) {
      const message =
        e instanceof Error ? e.message : '削除に失敗しました';
      toast.error(message);
      onClose();
    }
  };

  return (
    <AlertDialog open={!!company} onOpenChange={(v) => { if (!v) onClose(); }}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>企業を削除しますか？</AlertDialogTitle>
          <AlertDialogDescription>
            「{company?.name}」を削除します。この操作は取り消せません。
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
