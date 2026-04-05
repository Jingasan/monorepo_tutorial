'use client';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { usePostMembersCreate, postDepartmentsList } from '@repo/api-client';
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

interface MemberAddFormProps {
  open: boolean;
  onClose: () => void;
}

export function MemberAddForm({ open, onClose }: MemberAddFormProps) {
  const queryClient = useQueryClient();
  const { mutateAsync } = usePostMembersCreate();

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

  const onSubmit = async (data: FormData) => {
    try {
      await mutateAsync({
        data: { number: data.number, name: data.name, departmentId: data.departmentId, note: data.note ?? null },
      });
      toast.success('従業員を追加しました');
      queryClient.invalidateQueries({ queryKey: ['members'] });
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
          <SheetTitle>従業員追加</SheetTitle>
        </SheetHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 mt-4">
          <div className="space-y-2">
            <Label htmlFor="add-member-number">番号</Label>
            <Input id="add-member-number" type="number" {...register('number')} />
            {errors.number && <p className="text-destructive text-sm">{errors.number.message}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="add-member-name">名前</Label>
            <Input id="add-member-name" {...register('name')} />
            {errors.name && <p className="text-destructive text-sm">{errors.name.message}</p>}
          </div>
          <div className="space-y-2">
            <Label>部門</Label>
            <Select onValueChange={(v) => setValue('departmentId', v)}>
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
            <Label htmlFor="add-member-note">備考</Label>
            <Textarea id="add-member-note" {...register('note')} />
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
