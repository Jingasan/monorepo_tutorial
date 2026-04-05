'use client';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useQueryClient } from '@tanstack/react-query';
import { usePostCompaniesUpdate } from '@repo/api_client';
import type { Company } from '@repo/api_client';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';

const schema = z.object({
  name: z.string().min(1, '企業名を入力してください'),
  note: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

interface CompanyUpdateFormProps {
  company: Company | null;
  onClose: () => void;
}

export function CompanyUpdateForm({ company, onClose }: CompanyUpdateFormProps) {
  const queryClient = useQueryClient();
  const { mutateAsync } = usePostCompaniesUpdate();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  useEffect(() => {
    if (company) {
      reset({ name: company.name, note: company.note ?? '' });
    }
  }, [company, reset]);

  const onSubmit = async (data: FormData) => {
    if (!company) return;
    try {
      await mutateAsync({ data: { id: company.id, name: data.name, note: data.note ?? null } });
      toast.success('企業を更新しました');
      queryClient.invalidateQueries({ queryKey: ['companies'] });
      onClose();
    } catch {
      toast.error('更新に失敗しました');
    }
  };

  return (
    <Sheet open={!!company} onOpenChange={(v) => { if (!v) onClose(); }}>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>企業編集</SheetTitle>
        </SheetHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 mt-4">
          <div className="space-y-2">
            <Label htmlFor="edit-name">企業名</Label>
            <Input id="edit-name" {...register('name')} />
            {errors.name && <p className="text-destructive text-sm">{errors.name.message}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="edit-note">備考</Label>
            <Textarea id="edit-note" {...register('note')} />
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
