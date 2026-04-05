'use client';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useQueryClient } from '@tanstack/react-query';
import { usePostCompaniesCreate } from '@repo/api_client';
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

interface CompanyAddFormProps {
  open: boolean;
  onClose: () => void;
}

export function CompanyAddForm({ open, onClose }: CompanyAddFormProps) {
  const queryClient = useQueryClient();
  const { mutateAsync } = usePostCompaniesCreate();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  const onSubmit = async (data: FormData) => {
    try {
      await mutateAsync({ data: { name: data.name, note: data.note ?? null } });
      toast.success('企業を追加しました');
      queryClient.invalidateQueries({ queryKey: ['companies'] });
      reset();
      onClose();
    } catch {
      toast.error('追加に失敗しました');
    }
  };

  return (
    <Sheet open={open} onOpenChange={(v) => { if (!v) { reset(); onClose(); } }}>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>企業追加</SheetTitle>
        </SheetHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 mt-4">
          <div className="space-y-2">
            <Label htmlFor="add-name">企業名</Label>
            <Input id="add-name" {...register('name')} />
            {errors.name && <p className="text-destructive text-sm">{errors.name.message}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="add-note">備考</Label>
            <Textarea id="add-note" {...register('note')} />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => { reset(); onClose(); }}>
              キャンセル
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? '追加中...' : '追加'}
            </Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  );
}
