'use client';
import { useQueryClient } from '@tanstack/react-query';
import { usePostMembersDelete } from '@repo/api-client';
import type { Member } from '@repo/api-client';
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

interface MemberDeleteDialogProps {
  member: Member | null;
  onClose: () => void;
}

export function MemberDeleteDialog({ member, onClose }: MemberDeleteDialogProps) {
  const queryClient = useQueryClient();
  const { mutateAsync } = usePostMembersDelete();

  const handleDelete = async () => {
    if (!member) return;
    try {
      await mutateAsync({ data: { id: member.id } });
      toast.success('従業員を削除しました');
      queryClient.invalidateQueries({ queryKey: ['members'] });
      onClose();
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : '削除に失敗しました';
      toast.error(message);
      onClose();
    }
  };

  return (
    <AlertDialog open={!!member} onOpenChange={(v) => { if (!v) onClose(); }}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>従業員を削除しますか？</AlertDialogTitle>
          <AlertDialogDescription>
            「{member?.name}」を削除します。この操作は取り消せません。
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
