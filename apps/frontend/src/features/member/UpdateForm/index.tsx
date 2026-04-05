'use client';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { usePostMembersUpdate, postDepartmentsList } from '@repo/api_client';
import type { Member } from '@repo/api_client';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';

const schema = z.object({
  number: z.coerce.number().int().min(1, '番号を入力してください'),
  name: z.string().min(1, '名前を入力してください'),
  departmentId: z.string().min(1, '部門を選択してください'),
  note: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

interface MemberUpdateFormProps {
  member: Member | null;
  onClose: () => void;
}

export function MemberUpdateForm({ member, onClose }: MemberUpdateFormProps) {
  const queryClient = useQueryClient();
  const { mutateAsync } = usePostMembersUpdate();

  const { data: departmentsData } = useQuery({
    queryKey: ['departments-all'],
    queryFn: () => postDepartmentsList({ page: 1, limit: 100 }),
  });

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  useEffect(() => {
    if (member) {
      reset({
        number: member.number,
        name: member.name,
        departmentId: member.departmentId,
        note: member.note ?? '',
      });
    }
  }, [member, reset]);

  const onSubmit = async (data: FormData) => {
    if (!member) return;
    try {
      await mutateAsync({
        data: { id: member.id, number: data.number, name: data.name, departmentId: data.departmentId, note: data.note ?? null },
      });
      toast.success('従業員を更新しました');
      queryClient.invalidateQueries({ queryKey: ['members'] });
      onClose();
    } catch {
      toast.error('更新に失敗しました');
    }
  };

  return (
    <Sheet open={!!member} onOpenChange={(v) => { if (!v) onClose(); }}>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>従業員編集</SheetTitle>
        </SheetHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 mt-4">
          <div className="space-y-2">
            <Label htmlFor="edit-member-number">番号</Label>
            <Input id="edit-member-number" type="number" {...register('number')} />
            {errors.number && <p className="text-destructive text-sm">{errors.number.message}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="edit-member-name">名前</Label>
            <Input id="edit-member-name" {...register('name')} />
            {errors.name && <p className="text-destructive text-sm">{errors.name.message}</p>}
          </div>
          <div className="space-y-2">
            <Label>部門</Label>
            <Select
              value={member?.departmentId}
              onValueChange={(v) => setValue('departmentId', v)}
            >
              <SelectTrigger>
                <SelectValue placeholder="部門を選択" />
              </SelectTrigger>
              <SelectContent>
                {(departmentsData?.data ?? []).map((d) => (
                  <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.departmentId && <p className="text-destructive text-sm">{errors.departmentId.message}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="edit-member-note">備考</Label>
            <Textarea id="edit-member-note" {...register('note')} />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={onClose}>
              キャンセル
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? '更新中...' : '更新'}
            </Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  );
}
