'use client';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { usePostDepartmentsUpdate, postCompaniesList } from '@repo/api-client';
import type { Department } from '@repo/api-client';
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
  name: z.string().min(1, '部門名を入力してください'),
  companyId: z.string().min(1, '企業を選択してください'),
  note: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

interface DepartmentUpdateFormProps {
  department: Department | null;
  onClose: () => void;
}

export function DepartmentUpdateForm({ department, onClose }: DepartmentUpdateFormProps) {
  const queryClient = useQueryClient();
  const { mutateAsync } = usePostDepartmentsUpdate();

  const { data: companiesData } = useQuery({
    queryKey: ['companies-all'],
    queryFn: () => postCompaniesList({ page: 1, limit: 100 }),
  });

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  useEffect(() => {
    if (department) {
      reset({
        number: department.number,
        name: department.name,
        companyId: department.companyId,
        note: department.note ?? '',
      });
    }
  }, [department, reset]);

  const onSubmit = async (data: FormData) => {
    if (!department) return;
    try {
      await mutateAsync({
        data: { id: department.id, number: data.number, name: data.name, companyId: data.companyId, note: data.note ?? null },
      });
      toast.success('部門を更新しました');
      queryClient.invalidateQueries({ queryKey: ['departments'] });
      onClose();
    } catch {
      toast.error('更新に失敗しました');
    }
  };

  return (
    <Sheet open={!!department} onOpenChange={(v) => { if (!v) onClose(); }}>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>部門編集</SheetTitle>
        </SheetHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 mt-4">
          <div className="space-y-2">
            <Label htmlFor="edit-dept-number">番号</Label>
            <Input id="edit-dept-number" type="number" {...register('number')} />
            {errors.number && <p className="text-destructive text-sm">{errors.number.message}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="edit-dept-name">部門名</Label>
            <Input id="edit-dept-name" {...register('name')} />
            {errors.name && <p className="text-destructive text-sm">{errors.name.message}</p>}
          </div>
          <div className="space-y-2">
            <Label>企業</Label>
            <Select
              value={department?.companyId}
              onValueChange={(v) => setValue('companyId', v)}
            >
              <SelectTrigger>
                <SelectValue placeholder="企業を選択" />
              </SelectTrigger>
              <SelectContent>
                {(companiesData?.data ?? []).map((c) => (
                  <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.companyId && <p className="text-destructive text-sm">{errors.companyId.message}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="edit-dept-note">備考</Label>
            <Textarea id="edit-dept-note" {...register('note')} />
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
